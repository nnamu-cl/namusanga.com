#!/usr/bin/env python3
"""Build the canitensor static app from data/gpus.csv + data/SOURCES.md.

Stdlib only. Run from anywhere:  python3 -I gpus/build.py
Writes dist/index.html (self-contained: data, CSS and JS inlined), dist/gpus.json,
and copies the CSV and SOURCES.md into dist/ for download.
"""
import csv
import json
import os
import re
import shutil
import sys
from datetime import date, timezone, datetime

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
SRC = os.path.join(HERE, "src")
DIST = os.path.join(HERE, "dist")

# key, short label, group, kind.  Order = CSV column order after the GPU name.
# kind: num (sortable number, may carry units in text), text, flag (yes/no feature).
COLUMNS = [
    ("arch", "Architecture (die)", "id", "text"),
    ("cc", "Compute capability", "id", "text"),
    ("a_target", "'a' target", "id", "text"),
    ("sms", "SMs", "sm", "num"),
    ("cores_sm", "FP32 cores / SM", "sm", "num"),
    ("tc_gen", "Tensor core gen", "sm", "text"),
    ("thr_sm", "Max threads / SM", "sm", "num"),
    ("regs", "Registers / SM | max per thread", "sm", "text"),
    ("smem_sm", "Shared mem / SM (KB)", "sm", "num"),
    ("smem_blk", "Shared mem / block (KB)", "sm", "num"),
    ("l1", "L1 + shared / SM (KB)", "sm", "num"),
    ("l2", "L2 (MB)", "mem", "num"),
    ("l2_per_sm", "L2 KB / SM", "mem", "num"),
    ("mem", "Memory", "mem", "text"),
    ("bw", "Bandwidth (GB/s)", "mem", "num"),
    ("fp32", "FP32 (TFLOP/s)", "rate", "num"),
    ("fp64", "FP64 (TFLOP/s)", "rate", "num"),
    ("fp64tc", "FP64 tensor", "rate", "num"),
    ("tf32", "TF32 dense", "rate", "num"),
    ("bf16", "FP16/BF16 dense", "rate", "num"),
    ("fp8", "FP8 dense", "rate", "num"),
    ("fp4", "FP4/FP6 dense", "rate", "num"),
    ("clock", "Boost clock (MHz)", "board", "num"),
    ("tdp", "TDP (W)", "board", "num"),
    ("nvlink", "NVLink (GB/s)", "board", "num"),
    ("pcie", "PCIe", "board", "text"),
    ("cp_async", "cp.async", "feat", "flag"),
    ("mbarrier", "mbarrier", "feat", "flag"),
    ("fp8tc", "FP8 tensor cores", "feat", "flag"),
    ("cluster", "Clusters / DSMEM", "feat", "flag"),
    ("tma", "TMA", "feat", "flag"),
    ("wgmma", "wgmma", "feat", "flag"),
    ("tcgen05", "tcgen05 / TMEM", "feat", "flag"),
    ("pattern", "Peak-GEMM pipeline", "text", "text"),
    ("ridge", "BF16 ridge point (FLOP/byte)", "derived", "num"),
    ("tc_per_sm", "BF16 TFLOP/s per SM", "derived", "num"),
    ("roofline", "Roofline note", "text", "text"),
]
GROUPS = [
    ("id", "Identity"), ("sm", "SM resources"), ("mem", "Memory"), ("rate", "Tensor rates"),
    ("board", "Board"), ("feat", "Features"), ("derived", "Derived"), ("text", "Notes"),
]
# Columns shown by default in the wide table (others toggle on by group).
DEFAULT_VISIBLE = ["arch", "cc", "sms", "smem_sm", "l2", "bw", "bf16", "fp8",
                   "cp_async", "cluster", "tma", "wgmma", "tcgen05", "ridge"]


def slugify(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def balanced(text, start):
    """Return the substring of text starting at the '(' at start up to its matching ')'."""
    depth = 0
    for i in range(start, len(text)):
        if text[i] == "(":
            depth += 1
        elif text[i] == ")":
            depth -= 1
            if depth == 0:
                return text[start + 1:i]
    return text[start + 1:]


def parse_sources(path):
    """Return (sources dict id->{title,url,role}, cells dict gpu->header->{ids,derived,note})."""
    text = open(path, encoding="utf-8").read()
    sources = {}
    for m in re.finditer(r"^\| (S\d+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \| (\d+) \|$", text, re.M):
        sid, role, title, url, _ = m.groups()
        url = url.strip()
        final = re.search(r"\(final URL: (\S+)\)", url)
        url = url.split(" ")[0]
        sources[sid] = {"id": sid, "role": role.strip(), "title": title.strip(), "url": url,
                        "final_url": final.group(1).rstrip(")") if final else None}
    cells = {}
    gpu = None
    for line in text.splitlines():
        if line.startswith("### "):
            gpu = line[4:].strip()
            cells[gpu] = {}
            continue
        if gpu and line.startswith("- ") and ": " in line:
            header, rest = line[2:].split(": ", 1)
            info = {"ids": [], "derived": None, "note": None}
            for tag in ("derived", "note"):
                pos = rest.find("(" + tag + ": ")
                if pos >= 0:
                    info[tag] = balanced(rest, pos)[len(tag) + 2:].strip()
            m = re.search(r"\[(S[\d,S]+)\]", rest)
            if m:
                info["ids"] = m.group(1).split(",")
            cells[gpu][header.strip()] = info
    return sources, cells


def build_data():
    sources, cells = parse_sources(os.path.join(DATA, "SOURCES.md"))
    rows = list(csv.reader(open(os.path.join(DATA, "gpus.csv"), encoding="utf-8", newline="")))
    header, rows = rows[0], rows[1:]
    assert header[0] == "GPU", header[0]
    gpus = []
    for r in rows:
        name = r[0]
        derived_keys = set(filter(None, r[-2].split(";")))
        src_map = {}
        for kv in r[-1].split(";"):
            if "=" in kv:
                k, v = kv.split("=", 1)
                src_map[k] = [] if v == "derived" else v.split(",")
        g = {"name": name, "slug": slugify(name), "notes": r[-3], "cells": {}}
        prov = cells.get(name, {})
        for i, (key, label, group, kind) in enumerate(COLUMNS):
            col_header = header[i + 1]
            value = r[i + 1]
            p = prov.get(col_header, {})
            cell = {"v": value}
            ids = p.get("ids") or src_map.get(key, [])
            if ids:
                cell["s"] = ids
            if key in derived_keys or col_header.startswith("DERIVED"):
                cell["d"] = p.get("derived") or "computed from other cells"
            if p.get("note"):
                cell["n"] = p["note"]
            if value == "n/p":
                cell["np"] = True
            elif value == "n/a":
                cell["na"] = True
            g["cells"][key] = cell
        gpus.append(g)
    return {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "columns": [{"key": k, "label": l, "group": g, "kind": kind} for k, l, g, kind in COLUMNS],
        "column_headers": {k: header[i + 1] for i, (k, _, _, _) in enumerate(COLUMNS)},
        "groups": [{"key": k, "label": l} for k, l in GROUPS],
        "default_visible": DEFAULT_VISIBLE,
        "sources": sources,
        "gpus": gpus,
    }


def main():
    data = build_data()
    os.makedirs(DIST, exist_ok=True)
    json_text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(DIST, "gpus.json"), "w", encoding="utf-8") as f:
        f.write(json_text)
    tpl = open(os.path.join(SRC, "template.html"), encoding="utf-8").read()
    css = open(os.path.join(SRC, "app.css"), encoding="utf-8").read()
    js = open(os.path.join(SRC, "app.js"), encoding="utf-8").read()
    html = (tpl.replace("/*CSS*/", css)
               .replace("/*JS*/", js)
               .replace("/*DATA*/", json_text.replace("</", "<\\/"))
               .replace("{{GENERATED}}", data["generated"])
               .replace("{{COUNT}}", str(len(data["gpus"]))))
    with open(os.path.join(DIST, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)
    for fn in ("gpus.csv", "SOURCES.md"):
        shutil.copy(os.path.join(DATA, fn), os.path.join(DIST, fn))
    n_cells = sum(len(g["cells"]) for g in data["gpus"])
    n_sourced = sum(1 for g in data["gpus"] for c in g["cells"].values() if c.get("s"))
    n_derived = sum(1 for g in data["gpus"] for c in g["cells"].values() if c.get("d"))
    print(f"built {len(data['gpus'])} GPUs, {n_cells} cells ({n_sourced} sourced, {n_derived} derived), "
          f"{len(data['sources'])} sources -> {DIST}/index.html ({os.path.getsize(os.path.join(DIST, 'index.html'))//1024} KB)")
    if "\u2014" in html:
        sys.exit("em dash found in output")


if __name__ == "__main__":
    main()
