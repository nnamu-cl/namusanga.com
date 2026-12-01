# Ghost admin changes for the ML/DL repositioning (2026-12-01)

Copy source: JobHunt worktree `run/2026-12-01-reposition`,
`research/repositioning-ml-2026-12-01/CHANGELOG.md`, section SITE COPY. Theme changes are on
branch `reposition-ml-2026-12-01` (not deployed). Everything below lives in the Ghost database,
not the theme, so it is changed in Ghost admin by hand after Nich approves. Nothing here has been
applied. "Before" texts were read from production on 2026-12-01 (Admin API GET only).

Order: deploy the theme first (`GHOST_API=https://namusanga.com python3 -I deploy/theme_deploy.py`),
then do steps 1 to 7. Steps marked HOLD wait for his answer on CONFIRM items 1 (Horne Scientific)
and 2 (abmm public).

## 0. No admin edit needed (handled by the theme)

The theme renames two design settings so the new defaults apply on activation (tested on a
throwaway Ghost: old theme activated, then this one; the stored values switched):
- `hero_line` becomes `hero_statement`: "I build and optimize CUDA kernels and GPU pipelines for
  machine learning and deep learning workloads." (now the page h1)
- `location` becomes `location_line`: "Kampala, Uganda · open to relocating · remote, UK hours"
  (hero, footer, contact page "Based in")
- New: `hero_tagline` "GPU Kernel Engineer", `hero_sub` "P95 frame latency from 25.1 ms to
  18.3 ms. Every kernel measured against the vendor library and the hardware ceiling."
- New HOLD switches, both OFF: `show_abmm` (prefixes "Tensor-core GEMM at 83% of cuBLAS." to the
  sub line) and `show_horne_scientific` (shows the Horne Scientific entry on the home page).
  Settings > Design > Homepage. Switch on only after the matching CONFIRM item is answered.

## 1. Settings > General > Title & description, and Settings > General > Meta data

Site description, before:
"GPU kernel engineer. CUDA kernels and GPU pipelines for AI and HPC workloads, tuned at the PTX/SASS level with Nsight evidence."

Meta description, before:
"CUDA kernel engineer. Project write-ups with the numbers and the Nsight evidence, plus a GPU series on memory traffic, occupancy and SASS. Open to remote contract or full-time GPU work."

Both, after:
"GPU kernel engineer for machine learning and deep learning workloads: CUDA kernels on tensor cores, PTX/SASS tuning and Nsight profiling, with the numbers."

(deploy/ghost-config/settings.json carries the same two strings, updated, so a later
ghost_config.py run does not revert them.)

## 2. Pages > About (/about/)

Keep the first paragraph "Hi, I’m Nicholas.", the envelope image and the "Want to get in touch?"
block. Replace the four paragraphs between the greeting and the image with this one paragraph:

"I build and optimize CUDA kernels and GPU pipelines for machine learning and deep learning workloads. I work below the framework line: kernels written by hand on tensor cores, SASS read in Nsight Compute, memory traffic priced in bytes per element before the first line is written, and every result measured against the vendor library and the hardware ceiling. 10+ years in low-level C++ on compute and memory bound GPU workloads. I am working through MITx 6.7960 Deep Learning and Generative Models (in progress, 2026), and each write-up here comes with its numbers and the profiler evidence behind them. Open to GPU kernel and ML performance work, contract or full-time, remote or relocating. Email hey@namusanga.com."

(link hey@namusanga.com as mailto, as now)

Page settings > Meta data > Meta description, before:
"GPU kernel engineer: CUDA, PTX/SASS tuning and Nsight profiling on ten years of low-level C++. Experience at Jugo, NitroSpark AI and Union One."
After:
"GPU kernel engineer for machine learning and deep learning workloads. CUDA kernels on tensor cores, PTX/SASS tuning and Nsight profiling on ten years of low-level C++."

## 3. Pages > Experience (/experience/)

Keep each heading and its italic date line. Replace each body with the summary below.

3a. HOLD (CONFIRM 1). New first entry:
- Heading: "GPU Engineer, Horne Scientific"
- Italic line: "Nov 2026 to present · Contract · Remote · United States"
- Body: "Performance review and kernel work on an incremental sparse-execution engine for scientific solvers. Profiler-led findings on host overhead against kernel time, and code review on the team's GPU repository."

3b. "Senior HPC Engineer, Jugo" (title kept, CONFIRM 4). Replace the three paragraphs with:
"Custom CUDA kernels for a live AI video inference pipeline on cloud GPUs. Built the GPU compositing stage that injects rendered frames into NVIDIA DeepStream, and cut P95 per-frame latency from 25.1 ms to 18.3 ms on RTX PRO 6000 Blackwell through Nsight-driven profiling."
Stack line, before: "HIP/ROCm · System Performance · C++ · CUDA · High Performance Computing · GPGPU · Performance Tuning"
Stack line, after: "HIP/ROCm · System Performance · C++ · CUDA · GPGPU · Performance Tuning"

3c. "Co-founder & Technical Lead, NitroSpark AI". Replace "Co-founded NitroSpark AI and served as Technical Lead." with:
"Built PSI Engine, a CUDA compute engine written from scratch in C++. A QMC sampling pipeline at 14.6 billion samples/s and 89% of DRAM bandwidth, 6.6x an idiomatic Thrust pipeline; an argon/neon solver at 1.3 billion electron moves/s and 52% of the measured FP32 FMA ceiling, 10x batched cuBLAS; hot kernels ported to H100 with TMA async copies and DSMEM."

3d. "GPU Systems Engineer, Union One". Replace the body paragraph with:
"Delivered the GPU-resident render pipeline in C++ and Vulkan: effects computed on the GPU, eliminating per-frame CPU-to-GPU transfers and lifting P99 frame rate from 39 to 60 fps on 4K textures."
Stack line unchanged.

## 4. Pages > Certifications (/certifications/)

Add as the first entry (heading, italic line, body), same shape as the others:
- "Calculus 1A: Differentiation"
- "MITx · Nov 2026"
- "Single-variable differential calculus from MITx on edX. Credential b7f76292-4256-49ef-ab09-ee3946b85bbd."
GPU Programming and Anthropic Certified API Developer stay as they are.
Add one plain paragraph at the end (not a heading):
"MITx 6.7960 Deep Learning and Generative Models, in progress, 2026."

## 5. Pages > Contact (/contact/)

Replace the two opening paragraphs ("Have a GPU workload..." and "I take on remote CUDA kernel...")
with:
"Open to GPU kernel and ML performance work, contract or full-time, remote or relocating. Email hey@namusanga.com. LinkedIn linkedin.com/in/nichwithn. GitHub github.com/nnamu-cl."
(link each: mailto:hey@namusanga.com, https://www.linkedin.com/in/nichwithn/, https://github.com/nnamu-cl)
The "Get in touch:" heading and email button may stay.

## 6. Posts > Optimizing Quantum Monte Carlo Sampling in CUDA (project card)

Post settings > Excerpt, before:
"Monte Carlo hydrogen orbital sampler, 0.56 to 14.6 Gsamples/s (CUDA · cuRAND · Nsight Compute)"
After:
"A roofline and nine kernels, 0.56 to 14.6 Gsamples/s at 89% of DRAM bandwidth. CUDA, cuRAND, Nsight Compute."
Title and URL /blog/quantum-monte-carlo-cuda/ unchanged. psiEngine post unchanged (the theme now
places it last).

## 7. HOLD (CONFIRM 2, and the write-up does not exist yet): abmm project post

When abmm may be public and the write-up exists, publish it as a post tagged Projects:
- Title: "abmm: BF16 GEMM on tensor cores, measured against cuBLAS"
- Excerpt: "Tensor-core GEMM written on mma.sync, at 83% of cuBLAS on an L4 at 4096 BF16 (45.6 vs 54.7 TFLOP/s). A wmma path, a Strassen variant measured 1.39x slower with adds, locked-clock methodology and a normwise error checker proven with planted corruption."
It becomes the first card automatically (newest project post). Then switch `show_abmm` on.

## Not in the SITE COPY, left as they are (decide separately)

- Home services partial (theme/partials/services.hbs): "Graphics and compute" (Vulkan, Slang/GLSL)
  and "Real-time video" cards still read as the old mix.
- Home stats: "26x QMC sampling speed-up", "-27% P95 frame latency, Blackwell", "10+ Years".
- "Engineering for teams at" logos: Jugo, Union One, NitroSpark AI (no Horne Scientific).
- Resume link: /resume/nicholas_namusanga_cuda_kernel_engineer.pdf (the new ml-performance PDF
  waits for CONFIRM 3).
- /contact/ meta description: "Remote CUDA kernel and GPU performance work, contract or full-time."
