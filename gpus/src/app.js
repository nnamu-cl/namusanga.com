(function () {
  'use strict';
  var D = JSON.parse(document.getElementById('data').textContent);
  var COLS = D.columns, GPUS = D.gpus, SRC = D.sources;
  var colByKey = {}; COLS.forEach(function (c) { colByKey[c.key] = c; });
  var bySlug = {}; GPUS.forEach(function (g) { bySlug[g.slug] = g; });
  var FEATS = ['cp_async', 'mbarrier', 'fp8tc', 'cluster', 'tma', 'wgmma', 'tcgen05'];
  // "which GPUs have X" threshold chips: key (used in #has/ URLs), label, column, minimum value.
  var PROPS = [
    { key: 'smem200', label: '>= 200 KB smem/SM', col: 'smem_sm', min: 200 },
    { key: 'l2_50', label: '>= 50 MB L2', col: 'l2', min: 50 },
    { key: 'bw2000', label: '>= 2 TB/s', col: 'bw', min: 2000 },
    { key: 'hbm', label: 'HBM', col: 'mem', re: /HBM/i },
    { key: 'nvlink', label: 'NVLink', col: 'nvlink', min: 1 }
  ];
  var propByKey = {}; PROPS.forEach(function (p) { propByKey[p.key] = p; });
  var CARD_KEYS = ['sms', 'smem_sm', 'l2', 'bw', 'bf16', 'fp8', 'ridge'];
  var LS = window.localStorage;

  var state = {
    q: '', arch: {}, feats: {}, props: {}, sort: 'bf16', dir: -1,
    groups: loadJSON('gp.groups', null),
    cmp: loadJSON('gp.cmp', [])
  };
  if (!state.groups) {
    state.groups = {};
    D.groups.forEach(function (g) { state.groups[g.key] = false; });
    D.default_visible.forEach(function (k) { state.groups[colByKey[k].group] = true; });
  }

  function loadJSON(k, d) { try { var v = LS.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save() { LS.setItem('gp.cmp', JSON.stringify(state.cmp)); LS.setItem('gp.groups', JSON.stringify(state.groups)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v) { var m = /-?\d+(\.\d+)?/.exec(String(v).replace(/,/g, '')); return m ? parseFloat(m[0]) : null; }
  function archFamily(g) { return g.cells.arch.v.split(' ')[0]; }
  function isYes(v) { return /^yes/i.test(v); }
  function hasProp(g, p) {
    var v = g.cells[p.col].v;
    if (p.re) return p.re.test(v);
    var n = num(v); return n !== null && n >= p.min;
  }
  function hasQuery() {
    return Object.keys(state.feats).filter(function (k) { return state.feats[k]; })
      .concat(Object.keys(state.props).filter(function (k) { return state.props[k]; }));
  }
  function syncHasHash() {
    if (currentView() !== 'table') return;
    var q = hasQuery(), want = q.length ? '#has/' + q.join(',') : '';
    if (location.hash !== want && !(want === '' && location.hash === '')) history.replaceState(null, '', location.pathname + location.search + want);
  }

  // ---- cell rendering -------------------------------------------------
  function srcLinks(cell) {
    if (!cell.s || !cell.s.length) return '';
    return '<sup class="src">' + cell.s.map(function (id) {
      var s = SRC[id]; if (!s) return esc(id);
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" title="' + esc(s.title) + (s.role !== 'primary' ? ' [' + esc(s.role) + ']' : '') + '">' + esc(id) + '</a>';
    }).join(' ') + '</sup>';
  }
  function cellHTML(cell, col, withSrc) {
    var v = cell.v, cls = '', title = '';
    if (cell.np) { cls = 'np'; title = cell.n || 'not published in any fetched NVIDIA/AMD document'; }
    else if (cell.na) { cls = 'na'; title = cell.n || 'not applicable'; }
    else if (col.kind === 'flag') { cls = isYes(v) ? 'yes' : 'no'; }
    if (cell.d) { cls += ' derived'; title = 'derived: ' + cell.d + (cell.n ? ' | ' + cell.n : ''); }
    else if (cell.n && !title) title = cell.n;
    var html = '<span class="' + cls.trim() + '"' + (title ? ' title="' + esc(title) + '"' : '') + '>' + esc(v) + '</span>';
    return withSrc === false ? html : html + srcLinks(cell);
  }

  // ---- table view --------------------------------------------------------
  function visibleCols() {
    return COLS.filter(function (c) { return state.groups[c.group] && c.group !== 'text'; });
  }
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var terms = q ? q.split(/\s+/) : [];
    var archOn = Object.keys(state.arch).filter(function (k) { return state.arch[k]; });
    var featOn = Object.keys(state.feats).filter(function (k) { return state.feats[k]; });
    var propOn = Object.keys(state.props).filter(function (k) { return state.props[k]; });
    var list = GPUS.filter(function (g) {
      if (archOn.length && archOn.indexOf(archFamily(g)) < 0) return false;
      for (var i = 0; i < featOn.length; i++) if (!isYes(g.cells[featOn[i]].v)) return false;
      for (var j = 0; j < propOn.length; j++) if (!hasProp(g, propByKey[propOn[j]])) return false;
      if (!terms.length) return true;
      var hay = (g.name + ' ' + g.notes + ' ' + COLS.map(function (c) { return g.cells[c.key].v; }).join(' ')).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    var col = colByKey[state.sort];
    list.sort(function (a, b) {
      if (!col) return 0;
      var av = a.cells[col.key].v, bv = b.cells[col.key].v;
      if (col.kind === 'num') {
        var an = num(av), bn = num(bv);
        if (an === null && bn === null) return 0;
        if (an === null) return 1; if (bn === null) return -1;
        return (an - bn) * state.dir;
      }
      return av.localeCompare(bv) * state.dir;
    });
    return list;
  }
  function renderTable() {
    var list = filtered(), cols = visibleCols();
    var q = hasQuery();
    document.title = q.length ? 'Which GPUs have ' + q.map(function (k) { return colByKey[k] ? colByKey[k].label : propByKey[k].label; }).join(' and ') + '? | gpuprops' : 'gpuprops: any property of any GPU, in seconds';
    document.getElementById('count').textContent = list.length + ' of ' + GPUS.length + ' GPUs' + (q.length ? ' have ' + q.map(function (k) { return colByKey[k] ? colByKey[k].label : propByKey[k].label; }).join(' + ') : '');
    var link = document.getElementById('has-link');
    link.hidden = !q.length; link.href = '#has/' + q.join(',');
    link.dataset.copy = location.origin + location.pathname + '#has/' + q.join(',');
    var th = '<tr><th scope="col">GPU</th>' + cols.map(function (c) {
      return '<th scope="col" class="' + (c.kind === 'num' ? 'num' : '') + (state.sort === c.key ? ' on' : '') + '" data-sort="' + c.key + '" title="' + esc(D.column_headers[c.key]) + '"' + (state.sort === c.key ? ' aria-sort="' + (state.dir < 0 ? 'descending' : 'ascending') + '"' : '') + '>' + esc(c.label) + (state.sort === c.key ? (state.dir < 0 ? ' \u25BE' : ' \u25B4') : '') + '</th>';
    }).join('') + '<th scope="col"><span class="sr-only">Compare</span></th></tr>';
    document.querySelector('#table thead').innerHTML = th;
    document.querySelector('#table tbody').innerHTML = list.map(function (g) {
      return '<tr><td><a href="#gpu/' + g.slug + '">' + esc(g.name) + '</a></td>' + cols.map(function (c) {
        return '<td class="' + (c.kind === 'num' ? 'num' : '') + '">' + cellHTML(g.cells[c.key], c) + '</td>';
      }).join('') + '<td>' + cmpBtn(g) + '</td></tr>';
    }).join('');
    document.getElementById('cards').innerHTML = list.map(function (g) {
      var c = g.cells;
      return '<div class="card"><div class="hd"><a href="#gpu/' + g.slug + '">' + esc(g.name) + '</a>' + cmpBtn(g) + '</div>' +
        '<div class="sub">' + esc(c.arch.v) + ' \u00B7 <span class="mono">' + esc(c.cc.v) + '</span>' + (c.a_target.v !== 'none' && c.a_target.v !== 'n/a' ? ' \u00B7 <span class="mono">' + esc(c.a_target.v.split(' ')[0]) + '</span>' : '') + '</div>' +
        '<dl>' + CARD_KEYS.map(function (k) { return '<div><dt>' + esc(colByKey[k].label) + '</dt><dd>' + cellHTML(c[k], colByKey[k]) + '</dd></div>'; }).join('') + '</dl>' +
        '<div class="flags">' + FEATS.map(function (k) {
          var v = c[k].v, cls = isYes(v) ? 'y' : (v === 'n/a' ? 'x' : 'n');
          return '<span class="flag ' + cls + '" title="' + esc(colByKey[k].label + ': ' + v) + '">' + esc(colByKey[k].label.split(' ')[0]) + '</span>';
        }).join('') + '</div></div>';
    }).join('');
  }
  function cmpBtn(g) {
    var on = state.cmp.indexOf(g.slug) >= 0;
    return '<button class="btn small cmp-toggle' + (on ? ' primary' : '') + '" data-slug="' + g.slug + '" title="Add to compare">' + (on ? '\u2713 compare' : '+ compare') + '</button>';
  }

  // ---- controls ---------------------------------------------------------
  function renderControls() {
    var fams = []; GPUS.forEach(function (g) { var f = archFamily(g); if (fams.indexOf(f) < 0) fams.push(f); });
    document.getElementById('arch-chips').innerHTML = fams.map(function (f) {
      return '<button class="chip' + (state.arch[f] ? ' on' : '') + '" data-arch="' + esc(f) + '">' + esc(f) + '</button>';
    }).join('');
    document.getElementById('feat-chips').innerHTML = FEATS.map(function (k) {
      return '<button class="chip' + (state.feats[k] ? ' on' : '') + '" data-feat="' + k + '" title="Only GPUs with ' + esc(colByKey[k].label) + '">' + esc(colByKey[k].label) + '</button>';
    }).join('');
    document.getElementById('prop-chips').innerHTML = PROPS.map(function (p) {
      return '<button class="chip' + (state.props[p.key] ? ' on' : '') + '" data-prop="' + p.key + '" title="Only GPUs with ' + esc(colByKey[p.col].label) + (p.min ? ' at least ' + p.min : ' matching ' + p.label) + '">' + esc(p.label) + '</button>';
    }).join('');
    var sel = document.getElementById('sort');
    sel.innerHTML = COLS.filter(function (c) { return c.group !== 'text'; }).map(function (c) {
      return '<option value="' + c.key + '"' + (c.key === state.sort ? ' selected' : '') + '>' + esc(c.label) + '</option>';
    }).join('');
    document.getElementById('sort-dir').textContent = state.dir < 0 ? 'high to low' : 'low to high';
    document.getElementById('group-toggles').innerHTML = D.groups.filter(function (g) { return g.key !== 'text'; }).map(function (g) {
      return '<label><input type="checkbox" data-group="' + g.key + '"' + (state.groups[g.key] ? ' checked' : '') + '> ' + esc(g.label) + '</label>';
    }).join('');
  }

  // ---- detail view --------------------------------------------------------
  function kvRows(g, keys) {
    return keys.map(function (k) {
      var c = colByKey[k];
      return '<tr><th scope="row" title="' + esc(D.column_headers[k]) + '">' + esc(c.label) + '</th><td>' + cellHTML(g.cells[k], c) + (g.cells[k].d ? '<div class="hint">derived: ' + esc(g.cells[k].d) + '</div>' : '') + (g.cells[k].n ? '<div class="hint">' + esc(g.cells[k].n) + '</div>' : '') + '</td></tr>';
    }).join('');
  }
  function usedSources(gs) {
    var ids = {};
    gs.forEach(function (g) { COLS.forEach(function (c) { (g.cells[c.key].s || []).forEach(function (id) { ids[id] = 1; }); }); });
    return Object.keys(ids).sort(function (a, b) { return parseInt(a.slice(1)) - parseInt(b.slice(1)); });
  }
  function sourceList(ids) {
    return '<ol class="srcbox">' + ids.map(function (id) {
      var s = SRC[id]; if (!s) return '';
      return '<li id="src-' + id + '"><b>' + id + '</b> ' + esc(s.title) + (s.role !== 'primary' ? ' <em>(' + esc(s.role) + ')</em>' : '') + ' <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.url.replace(/^https?:\/\//, '').slice(0, 60)) + '</a></li>';
    }).join('') + '</ol>';
  }
  function renderGPU(slug) {
    var g = bySlug[slug], el = document.getElementById('view-gpu');
    if (!g) { el.innerHTML = '<h1>Unknown GPU</h1><p><a href="#">Back to the table</a></p>'; return; }
    document.title = g.name + ': every property, with sources | gpuprops';
    var html = '<p class="hint"><a href="#">All GPUs</a></p><h1>' + esc(g.name) + '</h1>' +
      '<p class="lede">' + esc(g.cells.arch.v) + ', <span class="mono">' + esc(g.cells.cc.v) + '</span>, ' + esc(g.cells.mem.v) + ', ' + esc(g.cells.bw.v) + ' GB/s</p>' +
      '<div class="actions">' + cmpBtn(g) + '<button class="btn small" data-copy="' + location.origin + location.pathname + '#gpu/' + g.slug + '">copy link</button></div>' +
      (g.notes ? '<div class="note">' + esc(g.notes) + '</div>' : '') +
      '<table class="kv">';
    D.groups.forEach(function (grp) {
      var keys = COLS.filter(function (c) { return c.group === grp.key; }).map(function (c) { return c.key; });
      if (!keys.length) return;
      html += '<tr class="grp"><th scope="colgroup" colspan="2">' + esc(grp.label) + '</th></tr>' + kvRows(g, keys);
    });
    html += '</table><h2>Sources used on this page</h2>' + sourceList(usedSources([g]));
    el.innerHTML = html;
  }

  // ---- compare view -------------------------------------------------------
  var HIGHER_BETTER = { sms: 1, cores_sm: 1, thr_sm: 1, smem_sm: 1, smem_blk: 1, l1: 1, l2: 1, l2_per_sm: 1, bw: 1, fp32: 1, fp64: 1, fp64tc: 1, tf32: 1, bf16: 1, fp8: 1, fp4: 1, clock: 1, nvlink: 1, tc_per_sm: 1, tdp: -1, ridge: -1 };
  function renderCompare() {
    var el = document.getElementById('view-compare');
    var gs = state.cmp.map(function (s) { return bySlug[s]; }).filter(Boolean);
    document.title = (gs.length ? gs.map(function (g) { return g.name; }).join(' vs ') : 'Compare GPUs') + ' | gpuprops';
    if (gs.length < 2) {
      el.innerHTML = '<h1>Compare GPUs</h1><p class="lede">Pick 2 to 4 GPUs with the "+ compare" buttons in the <a href="#">table</a>, or tap below.</p><div class="chips">' +
        GPUS.map(function (g) { return '<button class="chip cmp-toggle' + (state.cmp.indexOf(g.slug) >= 0 ? ' on' : '') + '" data-slug="' + g.slug + '">' + esc(g.name) + '</button>'; }).join('') + '</div>';
      return;
    }
    var html = '<p class="hint"><a href="#">All GPUs</a></p><h1>' + gs.map(function (g) { return esc(g.name); }).join(' <span class="muted">vs</span> ') + '</h1>' +
      '<div class="actions"><button class="btn small" data-copy="' + location.origin + location.pathname + '#compare/' + gs.map(function (g) { return g.slug; }).join(',') + '">copy link</button><button class="btn small" id="cmp-clear2">clear</button></div>' +
      '<p class="hint">Green = best of the selected GPUs for that row (higher is better except TDP and ridge point).</p>' +
      '<div class="cmp-wrap"><table class="kv cmp"><thead><tr><th scope="col"><span class="sr-only">Property</span></th>' + gs.map(function (g) { return '<th scope="col"><a href="#gpu/' + g.slug + '">' + esc(g.name) + '</a></th>'; }).join('') + '</tr></thead><tbody>';
    D.groups.forEach(function (grp) {
      var cols = COLS.filter(function (c) { return c.group === grp.key; });
      if (!cols.length) return;
      html += '<tr class="grp"><th scope="colgroup" colspan="' + (gs.length + 1) + '">' + esc(grp.label) + '</th></tr>';
      cols.forEach(function (c) {
        var best = null, dir = HIGHER_BETTER[c.key];
        if (dir) {
          gs.forEach(function (g) { var n = num(g.cells[c.key].v); if (n !== null && (best === null || n * dir > best * dir)) best = n; });
        }
        html += '<tr><th scope="row" title="' + esc(D.column_headers[c.key]) + '">' + esc(c.label) + '</th>' + gs.map(function (g) {
          var n = num(g.cells[c.key].v), isBest = dir && best !== null && n === best && gs.length > 1;
          return '<td class="' + (isBest ? 'best' : '') + '">' + cellHTML(g.cells[c.key], c) + '</td>';
        }).join('') + '</tr>';
      });
    });
    html += '</tbody></table></div><h2>Sources used on this page</h2>' + sourceList(usedSources(gs));
    el.innerHTML = html;
  }

  function renderCmpBar() {
    var bar = document.getElementById('cmp-bar'), pill = document.getElementById('cmp-count');
    pill.hidden = !state.cmp.length; pill.textContent = state.cmp.length;
    bar.hidden = !state.cmp.length || currentView() === 'compare';
    document.getElementById('cmp-items').innerHTML = state.cmp.map(function (s) {
      return '<span>' + esc(bySlug[s] ? bySlug[s].name : s) + '<button type="button" data-rm="' + s + '" aria-label="Remove ' + esc(bySlug[s] ? bySlug[s].name : s) + ' from compare">\u00D7</button></span>';
    }).join('');
    document.getElementById('cmp-go').textContent = state.cmp.length < 2 ? 'Pick ' + (2 - state.cmp.length) + ' more' : 'Compare ' + state.cmp.length;
  }
  function toggleCmp(slug) {
    var i = state.cmp.indexOf(slug);
    if (i >= 0) state.cmp.splice(i, 1); else if (state.cmp.length < 4) state.cmp.push(slug); else { alert('Compare holds at most 4 GPUs. Remove one first.'); return; }
    save(); route();
  }

  // ---- routing ------------------------------------------------------------
  function currentView() {
    var h = location.hash.replace(/^#\/?/, '');
    if (h.indexOf('gpu/') === 0) return 'gpu';
    if (h.indexOf('has/') === 0) return 'table';
    if (h.indexOf('compare') === 0) return 'compare';
    if (h === 'about') return 'about';
    return 'table';
  }
  function route() {
    var h = location.hash.replace(/^#\/?/, ''), view = currentView();
    if (h.indexOf('has/') === 0) {
      state.feats = {}; state.props = {};
      h.slice(4).split(',').forEach(function (k) {
        if (FEATS.indexOf(k) >= 0) state.feats[k] = true; else if (propByKey[k]) state.props[k] = true;
      });
    }
    if (view === 'compare' && h.indexOf('compare/') === 0) {
      var sel = h.slice(8).split(',').filter(function (s) { return bySlug[s]; }).slice(0, 4);
      if (sel.length) { state.cmp = sel; save(); }
    }
    ['table', 'gpu', 'compare', 'about'].forEach(function (v) { document.getElementById('view-' + v).hidden = v !== view; });
    document.querySelectorAll('.views a').forEach(function (a) { a.classList.toggle('on', a.dataset.view === view); });
    if (view === 'table') { renderControls(); renderTable(); }
    else if (view === 'gpu') renderGPU(h.slice(4));
    else if (view === 'compare') { renderCompare(); if (state.cmp.length >= 2 && h !== 'compare/' + state.cmp.join(',')) history.replaceState(null, '', '#compare/' + state.cmp.join(',')); }
    else if (view === 'about') { document.title = 'About gpuprops'; document.getElementById('source-list').innerHTML = sourceList(Object.keys(SRC).sort(function (a, b) { return parseInt(a.slice(1)) - parseInt(b.slice(1)); })).replace(/<\/?ol[^>]*>/g, ''); }
    renderCmpBar();
    if (view !== 'table') window.scrollTo(0, 0);
  }

  // ---- events -------------------------------------------------------------
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-slug],[data-arch],[data-feat],[data-prop],[data-sort],[data-rm],[data-copy],#cmp-clear,#cmp-clear2,#sort-dir');
    if (!t) return;
    if (t.dataset.slug) toggleCmp(t.dataset.slug);
    else if (t.dataset.arch) { state.arch[t.dataset.arch] = !state.arch[t.dataset.arch]; renderControls(); renderTable(); }
    else if (t.dataset.feat) { state.feats[t.dataset.feat] = !state.feats[t.dataset.feat]; syncHasHash(); renderControls(); renderTable(); }
    else if (t.dataset.prop) { state.props[t.dataset.prop] = !state.props[t.dataset.prop]; syncHasHash(); renderControls(); renderTable(); }
    else if (t.dataset.sort) { if (state.sort === t.dataset.sort) state.dir = -state.dir; else { state.sort = t.dataset.sort; state.dir = -1; } renderControls(); renderTable(); }
    else if (t.dataset.rm) { toggleCmp(t.dataset.rm); }
    else if (t.dataset.copy) { e.preventDefault(); navigator.clipboard && navigator.clipboard.writeText(t.dataset.copy); t.textContent = 'copied'; }
    else if (t.id === 'cmp-clear' || t.id === 'cmp-clear2') { state.cmp = []; save(); if (currentView() === 'compare') location.hash = '#compare'; route(); }
    else if (t.id === 'sort-dir') { state.dir = -state.dir; renderControls(); renderTable(); }
  });
  document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; renderTable(); });
  document.getElementById('sort').addEventListener('change', function (e) { state.sort = e.target.value; renderTable(); renderControls(); });
  document.getElementById('group-toggles').addEventListener('change', function (e) {
    if (e.target.dataset.group) { state.groups[e.target.dataset.group] = e.target.checked; save(); renderTable(); }
  });
  document.getElementById('skip').addEventListener('click', function (e) {
    e.preventDefault(); document.getElementById('app').focus();
  });
  // The static copy of the sheet is for readers and crawlers without JS; the live table replaces it.
  document.getElementById('static').hidden = true;
  window.addEventListener('hashchange', route);
  route();
})();
