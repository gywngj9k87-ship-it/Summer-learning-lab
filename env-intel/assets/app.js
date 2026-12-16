/* Environmental Intelligence dashboard. Vanilla JS, no dependencies. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  const E = window.EI, O = window.EI_OWID, G = window.EI_GEO, IND = window.EI_IND;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byId = Object.fromEntries(E.countries.map(c => [c.id, c]));
  const AREA = E.areas;
  const ST = {
    A: { label: 'No target', gap: 'Ambition gap', cls: 'none' },
    D: { label: 'Off track', gap: 'Delivery gap', cls: 'off' },
    O: { label: 'On track', gap: 'On track', cls: 'on' }
  };
  const ICON = {
    A: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    D: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.5v5.5M8 12v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    O: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3L12.5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const srcIndex = {}; let srcN = 0;
  Object.keys(E.sources).forEach(k => { srcIndex[k] = ++srcN; });
  function srcRef(key, extra) {
    const s = E.sources[key]; if (!s) return '';
    if (!srcIndex[key]) srcIndex[key] = ++srcN;
    const tip = esc(s.label) + (extra ? ' · ' + esc(extra) : '') + (s.url ? '' : '');
    return '<a class="src" href="#src-' + key + '" data-tip="' + tip + '" aria-label="Source: ' + esc(s.label) + '">' + srcIndex[key] + '</a>';
  }
  function srcTip(key) { const s = E.sources[key]; if (!s) return ''; return '<span class="src" data-tip="' + esc(s.label) + '">' + srcIndex[key] + '</span>'; }
  function gapPill(k) { return '<span class="pill-gap pill-gap--' + k + '">' + ICON[k] + '<span>' + ST[k].gap + '</span></span>'; }
  function statusPill(k, thin) { return '<span class="ei-status ei-status--' + ST[k].cls + '">' + ICON[k] + '<span>' + ST[k].label + (thin ? ' · thin data' : '') + '</span></span>'; }
  const parse = c => c.grid.split(',').map(x => ({ k: x[0], thin: x.includes('t') }));
  E.countries.forEach(c => { c.cells = parse(c); c.cells.forEach((x, i) => { const d = c.areas[i]; x.j = d[4] === 'J' || d[3] === 'judgement'; }); });
  const nJ = E.countries.reduce((a, c) => a + c.cells.filter(x => x.j).length, 0);
  const counts = { A: 0, D: 0, O: 0 };
  E.countries.forEach(c => c.cells.forEach(x => counts[x.k]++));
  const caseKey = {}; E.opportunities.forEach(o => { caseKey[o.c + '-' + o.area] = o; });
  E.countries.forEach(c => c.cases.forEach(k => { const key = c.id + '-' + k.area; if (!caseKey[key]) caseKey[key] = { c: c.id, title: k.title }; }));

  const state = { country: 'UAE', cell: { r: 0, c: 0 }, mapMode: 'gaps', driver: 'oil', dCountry: 'UAE' };

  /* ---------- Count-up ---------- */
  function countUp(el, to, dur) {
    if (RM.matches) { el.textContent = to; return; }
    const t0 = performance.now();
    const step = t => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ---------- Hero ---------- */
  function hero() {
    const total = E.countries.length * AREA.length;
    $('#hero-eyebrow').textContent = 'Weekly pulse · ' + E.week + ' · data as of ' + E.asOf + ' · provisional ratings';
    $('#hero-title').textContent = 'Only ' + counts.O + ' of ' + total + ' focus areas are on track. The other ' + (total - counts.O) + ' are where the pitches are.';
    $('#hero-lede').innerHTML = 'Across 8 markets, <b>' + counts.A + '</b> focus areas lack a quantified, dated target (ambition gaps) and <b>' + counts.D + '</b> have one that is off track (delivery gaps). Iraq and Central Asia need targets; the UAE, Saudi Arabia, Qatar and India need delivery. <b>' + (total - nJ) + '</b> ratings rest on a cited target document; <b>' + nJ + '</b> are desk calls, mostly "no target found" after an NDC review, marked J.';
    const k = [
      ['none', counts.A, 'Ambition gaps · no or weak target'],
      ['off', counts.D, 'Delivery gaps · target off track'],
      ['on', counts.O, 'On track'],
      ['pitch', E.opportunities.length, 'Live pitches this week']
    ];
    $('#hero-kpis').innerHTML = k.map(([c, v, l]) => '<div class="hk"><div class="hk__v"><span class="hk__sw hk__sw--' + c + '"></span><span class="ei-num" data-count="' + v + '">0</span></div><div class="hk__l">' + l + '</div></div>').join('') +
      '<div class="hk__bar" aria-hidden="true"><i style="width:' + (counts.A / total * 100) + '%;background:repeating-linear-gradient(135deg,var(--status-none) 0 3px,transparent 3px 6px)"></i><i style="width:' + (counts.D / total * 100) + '%;background:var(--status-off);animation-delay:.2s"></i><i style="width:' + (counts.O / total * 100) + '%;background:var(--status-on);animation-delay:.4s"></i></div>';
    document.querySelectorAll('[data-count]').forEach(el => countUp(el, +el.dataset.count, 1100));
    $('#foot-asof').textContent = 'Data as of ' + E.asOf + ' · ratings provisional OW judgement from public sources';
  }

  /* ---------- Radar and pulse ---------- */
  function radar() {
    $('#radar').innerHTML = E.opportunities.map(o => {
      const c = byId[o.c], a = AREA.find(x => x.id === o.area);
      return '<li><button class="pitch" data-go="' + o.c + '" data-area="' + o.area + '" aria-label="Open ' + esc(c.name) + ' national view: ' + esc(o.title) + '">' +
        '<span class="pitch__rank">' + o.rank + '</span>' +
        '<span><span class="pitch__title">' + esc(o.title) + '</span>' +
        '<span class="pitch__meta"><span class="ctag">' + esc(c.name) + ' · ' + c.kind + '</span>' + gapPill(o.gap) + (o.gapNote ? '<span>' + esc(o.gapNote) + '</span>' : '') + '<span>' + esc(a.short) + '</span></span>' +
        '<span class="pitch__meta"><span><b>Buyer</b> ' + esc(o.buyer) + '</span><span><b>Next</b> ' + esc(o.next) + '</span></span></span>' +
        '<span class="pitch__side"><span class="pitch__size">' + esc(o.size) + srcTip(o.src) + '</span><span class="pitch__prize">' + esc(o.when) + ' · ' + esc(o.trigger) + '</span><span class="pitch__prize">Prize: <b>' + o.prize + '</b> (judgement)</span></span>' +
        '</button></li>';
    }).join('');
    $('#timeline').innerHTML = E.pulse.map(p => '<li class="' + (p.fresh ? 'is-fresh' : '') + '"><div class="tl__date">' + p.date + ' 2026 <span class="ctag">' + esc(p.tag) + '</span>' + srcRef(p.src) + '</div><div class="tl__title">' + esc(p.title) + '</div><div class="tl__text">' + esc(p.text) + '</div><div class="tl__so">' + esc(p.so) + '</div></li>').join('');
  }

  /* ---------- Map ---------- */
  const SEQ = ['--seq-200', '--seq-300', '--seq-400', '--seq-500', '--seq-600', '--seq-700'];
  function gapCount(c) { return c.cells.filter(x => x.k !== 'O').length; }
  function mapModes() {
    const sel = $('#map-mode');
    sel.innerHTML = '<option value="gaps">Number of gaps</option>' + AREA.map((a, i) => '<option value="' + i + '">' + a.id + ' · ' + esc(a.name) + '</option>').join('');
    sel.addEventListener('change', () => { state.mapMode = sel.value; drawMap(); });
  }
  function drawMap() {
    const svg = $('#map');
    const mode = state.mapMode;
    let defs = '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="var(--surface-card)"/><rect width="4" height="8" fill="var(--status-none)"/></pattern></defs>';
    let h = defs + G.context.map(d => '<path class="ctx" d="' + d + '"/>').join('');
    const labels = [];
    E.countries.forEach((c, i) => {
      const f = G.focus[c.id]; if (!f) return;
      let fill, step = 0, tip;
      if (mode === 'gaps') {
        const n = gapCount(c); step = Math.max(0, Math.min(5, n - 2));
        fill = 'var(' + SEQ[step] + ')';
        tip = '<b>' + esc(c.name) + '</b> · ' + c.kind + '<br>' + n + ' of 7 focus areas with a gap<br>' + c.cells.filter(x => x.k === 'A').length + ' ambition · ' + c.cells.filter(x => x.k === 'D').length + ' delivery';
      } else {
        const x = c.cells[+mode];
        fill = x.k === 'A' ? 'url(#hatch)' : x.k === 'D' ? 'var(--status-off)' : 'var(--status-on)';
        tip = '<b>' + esc(c.name) + '</b> · ' + esc(AREA[+mode].name) + '<br>' + ST[x.k].label + ' (' + ST[x.k].gap.toLowerCase() + ')' + (x.thin ? ', thin data' : '');
      }
      const sel = state.country === c.id ? ' is-selected' : '';
      h += '<path class="tile pop' + sel + '" style="animation-delay:' + (i * 50) + 'ms;fill:' + fill + ';stroke:var(--surface-card)" d="' + f.d + '" data-c="' + c.id + '" tabindex="0" role="button" aria-label="' + esc(c.name) + '" data-tip="' + esc(tip) + '"/>';
      labels.push({ c, f, step });
    });
    labels.forEach(({ c, f, step }) => {
      let x = f.cx, y = f.cy, lead = '';
      if (c.id === 'QAT') { lead = '<line class="leader" x1="' + x + '" y1="' + y + '" x2="' + (x - 34) + '" y2="' + (y - 44) + '"/>'; x -= 40; y -= 50; }
      if (c.id === 'UAE') { lead = '<line class="leader" x1="' + x + '" y1="' + y + '" x2="' + (x + 30) + '" y2="' + (y + 34) + '"/>'; x += 38; y += 48; }
      if (c.id === 'IND') { y += 10; }
      if (c.id === 'SAU') { y += 6; }
      h += lead + '<text class="code" text-anchor="middle" x="' + x + '" y="' + (y + 7) + '">' + esc(c.name === 'Saudi Arabia' ? 'Saudi' : c.name) + '</text>';
    });
    svg.innerHTML = h;
    const lg = $('#map-legend');
    if (mode === 'gaps') {
      $('#map-title').textContent = 'Number of focus areas with a gap';
      lg.innerHTML = '<span>Gaps out of 7</span><span class="ramp">' + SEQ.map(s => '<i style="background:var(' + s + ')"></i>').join('') + '</span><span>2 or fewer → 7</span><span>· Click a market for its national view</span>';
    } else {
      $('#map-title').textContent = AREA[+mode].name + ': status by market';
      lg.innerHTML = statusPill('A') + statusPill('D') + statusPill('O');
    }
  }
  function bindMap() {
    $('#map').addEventListener('click', e => { const t = e.target.closest('[data-c]'); if (t) goCountry(t.dataset.c, true); });
    $('#map').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.c) { e.preventDefault(); goCountry(e.target.dataset.c, true); } });
    $('#map').addEventListener('mouseover', e => { const t = e.target.closest('[data-c]'); hlRow(t ? t.dataset.c : null); });
    $('#map').addEventListener('mouseleave', () => hlRow(null));
  }
  function hlRow(id) { document.querySelectorAll('#gridtable tr[data-c]').forEach(tr => tr.classList.toggle('is-hl', tr.dataset.c === id)); }

  /* ---------- Grid ---------- */
  function drawGrid() {
    const t = $('#gridtable');
    let h = '<thead><tr><th></th>' + AREA.map(a => '<th scope="col" data-tip="' + esc(a.name) + '">' + esc(a.short) + '</th>').join('') + '<th class="tot">Gaps</th></tr></thead><tbody>';
    E.countries.forEach((c, ri) => {
      h += '<tr data-c="' + c.id + '"><th scope="row" class="rowh"><button data-go="' + c.id + '">' + esc(c.name) + '<small>' + c.kind + '</small></button></th>';
      c.cells.forEach((x, ci) => {
        const sel = state.cell.r === ri && state.cell.c === ci ? ' is-sel' : '';
        const pitch = caseKey[c.id + '-' + AREA[ci].id];
        h += '<td><button class="ei-cell ei-cell--' + ST[x.k].cls + (x.thin ? ' is-thin' : '') + sel + ' ei-pop" style="--i:' + (ri * 7 + ci) + '" data-r="' + ri + '" data-ci="' + ci + '" aria-label="' + esc(c.name + ', ' + AREA[ci].name + ': ' + ST[x.k].label + (x.thin ? ', thin data' : '') + (x.j ? ', desk judgement' : '') + (pitch ? ', pitch open' : '')) + '" data-tip="' + esc('<b>' + c.name + ' · ' + AREA[ci].name + '</b><br>' + ST[x.k].label + ' · ' + ST[x.k].gap.toLowerCase() + (x.thin ? '<br>Thin data, provisional' : '') + (x.j ? '<br>J: desk judgement' : '<br>Rests on a cited document') + (pitch ? '<br>Pitch: ' + pitch.title : '')) + '">' + ICON[x.k] + (pitch ? '<span class="dot"></span>' : '') + (x.j ? '<span class="jm" aria-hidden="true">J</span>' : '') + '</button></td>';
      });
      h += '<td class="tot ei-num">' + gapCount(c) + '/7</td></tr>';
    });
    const colGaps = AREA.map((a, ci) => E.countries.filter(c => c.cells[ci].k !== 'O').length);
    h += '</tbody><tfoot><tr><th class="tot" style="text-align:left">Gaps</th>' + colGaps.map(n => '<td class="tot ei-num" style="text-align:center">' + n + '/8</td>').join('') + '<td></td></tr></tfoot>';
    t.innerHTML = h;
    cellDetail();
  }
  function bindGrid() {
    $('#gridtable').addEventListener('click', e => {
      const b = e.target.closest('.ei-cell');
      if (b) {
        state.cell = { r: +b.dataset.r, c: +b.dataset.ci };
        document.querySelectorAll('#gridtable .ei-cell.is-sel').forEach(x => x.classList.remove('is-sel'));
        b.classList.add('is-sel');
        cellDetail();
        state.mapMode = String(state.cell.c); $('#map-mode').value = state.mapMode;
        state.country = E.countries[state.cell.r].id; drawMap();
      }
    });
  }
  function cellDetail() {
    const c = E.countries[state.cell.r], ci = state.cell.c, x = c.cells[ci], a = AREA[ci], d = c.areas[ci];
    const pitch = caseKey[c.id + '-' + a.id];
    $('#cell-detail').innerHTML = '<div class="detail__head"><span class="detail__title">' + esc(c.name) + ' · ' + esc(a.name) + '</span>' + statusPill(x.k, x.thin) + (x.j ? '<span class="jtag">J · desk judgement</span>' : '<span class="dtag">Cited document</span>') + '</div>' +
      '<dl class="kv"><dt>Target</dt><dd>' + esc(d[0]) + srcRef(d[3]) + '</dd><dt>Progress</dt><dd>' + esc(d[1]) + '</dd><dt>Versus peers</dt><dd>' + esc(d[2]) + '</dd>' +
      '<dt>Pitch</dt><dd>' + (pitch ? '<b>' + esc(pitch.title) + '</b>' : 'None open yet. One opens when a trigger appears.') + '</dd></dl>' +
      '<button class="linkbtn" data-go="' + c.id + '" data-area="' + a.id + '">Open ' + esc(c.name) + ' national view →</button>';
  }

  /* ---------- Power chart ---------- */
  function powerChart() {
    const rows = E.countries.map(c => ({ c, v: O[c.id].lc[1], y: O[c.id].lc[0], g: c.powerGoal })).sort((a, b) => b.v - a.v);
    const W = 1180, rowH = 40, top = 30, left = 130, right = 470, H = top + rows.length * rowH + 30;
    const x = v => left + (W - left - right) * v / 100;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Low-carbon share of electricity by market">';
    [0, 25, 50, 75, 100].forEach(v => { s += '<line class="grid" x1="' + x(v) + '" x2="' + x(v) + '" y1="' + (top - 8) + '" y2="' + (H - 24) + '"/><text x="' + x(v) + '" y="' + (H - 6) + '" text-anchor="middle">' + v + '%</text>'; });
    const w = O.WLD.lc[1];
    s += '<line class="tgt" x1="' + x(w) + '" x2="' + x(w) + '" y1="' + (top - 14) + '" y2="' + (H - 24) + '" style="stroke:var(--ink-muted)"/><text x="' + (x(w) + 6) + '" y="' + (top - 16) + '">World ' + w + '% (' + O.WLD.lc[0] + ')</text><text x="' + (x(100) + 24) + '" y="' + (top - 16) + '" style="font-weight:600;fill:var(--ink)">National goal and its basis</text>';
    rows.forEach((r, i) => {
      const y = top + i * rowH;
      const tip = '<b>' + r.c.name + '</b>: ' + r.v + '% low-carbon share of ' + r.y + ' generation' + (r.g ? '<br>Goal: ' + r.g.text + '<br>Goal basis: ' + r.g.basis : '<br>No power-share goal found') + '<span class=tsrc>Bar: Our World in Data energy data (Ember, Energy Institute), ' + r.y + '</span>';
      s += '<text class="lbl" x="' + (left - 12) + '" y="' + (y + 17) + '" text-anchor="end">' + esc(r.c.name) + '</text>';
      s += '<rect x="' + left + '" y="' + (y + 4) + '" width="' + (x(100) - left) + '" height="18" rx="9" fill="var(--surface-sunken)"/>';
      s += '<rect class="bar" style="animation-delay:' + (i * 60) + 'ms" x="' + left + '" y="' + (y + 4) + '" width="' + Math.max(4, x(r.v) - left) + '" height="18" rx="9" fill="' + (r.c.id === state.country ? 'var(--series-1)' : 'var(--seq-400)') + '"/>';
      s += '<text x="' + (x(r.v) + 8) + '" y="' + (y + 18) + '" class="lbl ei-num">' + r.v + '%</text>';
      const gx = x(100) + 24;
      s += r.g ? '<text x="' + gx + '" y="' + (y + 12) + '" style="fill:var(--ink);font-weight:600">' + esc(r.g.text.length > 64 ? r.g.text.slice(0, 62) + '…' : r.g.text) + '</text><text x="' + gx + '" y="' + (y + 28) + '" style="font-size:11px">Goal basis: ' + esc(r.g.basis) + '</text>' : '<text x="' + gx + '" y="' + (y + 18) + '">No power-share goal found</text>';
      s += '<rect class="hit" x="0" y="' + y + '" width="' + W + '" height="' + rowH + '" data-tip="' + esc(tip) + '" data-go-soft="' + r.c.id + '"/>';
    });
    s += '</svg>';
    $('#power-chart').innerHTML = s;
    const sau = O.SAU.lc[1];
    $('#power-title').innerHTML = 'Saudi Arabia was ' + sau + '% low-carbon in 2024 generation, but 18.8 GW installed by August 2026 means the share is rising fast; Turkey leads at ' + O.TUR.lc[1] + '%' + srcRef('owid_power', 'latest year') + srcRef('sau_188');
    $('#power-table').innerHTML = '<table class="simple"><thead><tr><th>Market</th><th>Low-carbon share</th><th>Year</th><th>Goal</th></tr></thead><tbody>' + rows.map(r => '<tr><td>' + esc(r.c.name) + '</td><td>' + r.v + '%</td><td>' + r.y + '</td><td>' + (r.g ? esc(r.g.text + ' (basis: ' + r.g.basis + ')') : '–') + '</td></tr>').join('') + '</tbody></table>';
  }

  /* ---------- National view ---------- */
  function chips() {
    $('#country-chips').innerHTML = E.countries.map(c => '<button class="ei-chip" role="tab" data-go="' + c.id + '" aria-pressed="' + (c.id === state.country) + '" aria-selected="' + (c.id === state.country) + '">' + esc(c.name) + ' <span class="k">' + c.kind + '</span></button>').join('');
  }
  function trajectory(c) {
    const s = O[c.id].ghg, p = O[c.peer].ghg;
    const BASE = 2015, b = s[BASE], pb = p[BASE];
    const years = Object.keys(s).map(Number).filter(y => y >= 2005).sort((a, z) => a - z);
    const last = years[years.length - 1];
    const idx = (v, base) => v / base * 100;
    const tgt = c.target;
    let path = null, endYear = 2030;
    if (tgt.type === 'abs') {
      endYear = tgt.year;
      if (tgt.inv && tgt.inv.latestVal) {
        const need = tgt.inv.baseVal * (1 - tgt.cut) / tgt.inv.latestVal;
        path = [[last, idx(s[last], b)], [tgt.year, idx(s[last], b) * need]];
      } else {
        const p0 = [tgt.base, idx(s[tgt.base], b)], p1 = [tgt.year, idx(s[tgt.base] * (1 - tgt.cut), b)];
        path = p0[0] >= 2005 ? [p0, p1] : [[2005, p0[1] + (p1[1] - p0[1]) * (2005 - p0[0]) / (p1[0] - p0[0])], p1];
      }
    }
    if (tgt.type === 'cap') { endYear = tgt.year; path = [[last, idx(s[last], b)], [tgt.year, idx(tgt.value, b)]]; }
    endYear = Math.max(endYear, 2030);
    // trend if unchanged: linear fit 2015..last
    const fy = years.filter(y => y >= BASE), n = fy.length;
    const mx = fy.reduce((a, y) => a + y, 0) / n, my = fy.reduce((a, y) => a + idx(s[y], b), 0) / n;
    const slope = fy.reduce((a, y) => a + (y - mx) * (idx(s[y], b) - my), 0) / fy.reduce((a, y) => a + (y - mx) ** 2, 0);
    const trendEnd = my + slope * (endYear - mx);
    const lastIdx = idx(s[last], b);
    const allV = years.map(y => idx(s[y], b)).concat(years.map(y => idx(p[y], pb))).concat(path ? path.map(q => q[1]) : []).concat([trendEnd]);
    const lo = Math.floor(Math.min(...allV) / 10) * 10 - 5, hi = Math.ceil(Math.max(...allV) / 10) * 10 + 5;
    const W = 1160, H = 380, L = 48, R = 170, T = 20, B = 34;
    const X = y => L + (W - L - R) * (y - 2005) / (endYear - 2005);
    const Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const line = (arr) => arr.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join(' ');
    const plen = (arr) => { let l = 0; for (let i = 1; i < arr.length; i++) l += Math.hypot(X(arr[i][0]) - X(arr[i - 1][0]), Y(arr[i][1]) - Y(arr[i - 1][1])); return Math.ceil(l) + 2; };
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(c.name) + ' emissions index against its target path and ' + esc(byId[c.peer].name) + '">';
    const step = (hi - lo) > 120 ? 40 : 20;
    for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) svg += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    for (let y = 2005; y <= endYear; y += 5) svg += '<text x="' + X(y) + '" y="' + (H - 10) + '" text-anchor="middle">' + y + '</text>';
    svg += '<line class="axis" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(100) + '" y2="' + Y(100) + '" stroke-dasharray="2 3"/><text x="' + (W - R + 6) + '" y="' + (Y(100) + 4) + '">' + BASE + ' = 100</text>';
    const ps = years.map(y => [y, idx(p[y], pb)]), cs = years.map(y => [y, idx(s[y], b)]);
    if (path) {
      const tEnd = path[1][1];
      const tr = [[last, lastIdx], [endYear, trendEnd]];
      const tAt = yr => yr <= path[0][0] ? path[0][1] : path[0][1] + (path[1][1] - path[0][1]) * (yr - path[0][0]) / (path[1][0] - path[0][0]);
      svg += '<path class="gapband' + (trendEnd <= tEnd ? ' ok' : '') + '" d="M' + X(last) + ' ' + Y(lastIdx) + ' L' + X(endYear) + ' ' + Y(trendEnd) + ' L' + X(endYear) + ' ' + Y(tEnd) + ' L' + X(last) + ' ' + Y(tAt(last)) + ' Z"/>';
      svg += '<path class="tgt" d="' + line(path) + '"/>';
      svg += '<path class="trend" d="' + line(tr) + '"/>';
      let yT = Y(tEnd), yR = Y(trendEnd);
      if (Math.abs(yT - yR) < 38) { const mid = (yT + yR) / 2, up = yT < yR; yT = mid + (up ? -19 : 19); yR = mid + (up ? 19 : -19); }
      svg += '<text x="' + (X(endYear) + 8) + '" y="' + (yT + 4) + '" style="fill:var(--ink);font-weight:600">' + (tgt.inv && tgt.inv.latestVal ? 'Cut still needed' : 'NDC path, indicative') + '</text><text x="' + (X(endYear) + 8) + '" y="' + (yT + 19) + '">' + Math.round(tEnd) + ' in ' + endYear + '</text>';
      svg += '<text x="' + (X(endYear) + 8) + '" y="' + (yR + 4) + '" style="fill:var(--series-1);font-weight:600">Trend if unchanged</text><text x="' + (X(endYear) + 8) + '" y="' + (yR + 19) + '">' + Math.round(trendEnd) + ' (judgement)</text>';
    }
    svg += '<path class="line drawn" style="stroke:var(--series-2);--len:' + plen(ps) + '" d="' + line(ps) + '"/>';
    svg += '<path class="line drawn" style="stroke:var(--series-1);stroke-width:3.5;--len:' + plen(cs) + '" d="' + line(cs) + '"/>';
    const pl = ps[ps.length - 1];
    svg += '<text x="' + (X(pl[0]) + 8) + '" y="' + (Y(pl[1]) + (Math.abs(Y(pl[1]) - Y(lastIdx)) < 18 ? (Y(pl[1]) > Y(lastIdx) ? 14 : -6) : 4)) + '" style="fill:var(--series-2);font-weight:600">' + esc(byId[c.peer].name) + '</text>';
    svg += '<circle cx="' + X(last) + '" cy="' + Y(lastIdx) + '" r="5" fill="var(--series-1)" stroke="var(--surface-card)" stroke-width="2"/>';
    svg += '<text x="' + (X(last) + 10) + '" y="' + (Y(lastIdx) + 26) + '" style="fill:var(--series-1);font-weight:700">' + esc(c.name) + ' ' + last + '</text>';
    cs.concat(ps).forEach((q, i) => { const isC = i < cs.length; const raw = isC ? s[q[0]] : p[q[0]]; svg += '<circle class="hit" r="7" cx="' + X(q[0]) + '" cy="' + Y(q[1]) + '" data-tip="' + esc('<b>' + (isC ? c.name : byId[c.peer].name) + ' ' + q[0] + '</b><br>' + raw + ' MtCO2e (index ' + Math.round(q[1]) + ')<span class=tsrc>Our World in Data, total GHG excl. land use, ' + q[0] + '</span>') + '"/>'; });
    svg += '</svg>';
    let note;
    if (path) {
      const baseV = s[tgt.type === 'abs' ? tgt.base : last];
      const ch = Math.round((s[last] / (tgt.type === 'abs' ? s[tgt.base] : s[last]) - 1) * 100);
      if (tgt.type === 'abs' && tgt.inv && tgt.inv.latestVal) { const iv = tgt.inv; note = 'On its national inventory, ' + c.name + ' emitted ' + iv.latestVal + ' Mt in ' + iv.latestYear + ', ' + Math.round((1 - iv.latestVal / iv.baseVal) * 100) + '% below ' + tgt.base + '. The NDC (' + tgt.label + ') needs about ' + Math.round(iv.baseVal * (1 - tgt.cut)) + ' Mt, a further ' + Math.round((1 - iv.baseVal * (1 - tgt.cut) / iv.latestVal) * 1000) / 10 + '% cut. The chart applies that cut to the OWID series.' + (trendEnd <= path[1][1] ? ' Behind a straight-line path today, though the 2015-24 trend would get there.' : ''); }
      else if (tgt.type === 'abs' && tgt.inv) note = 'The NDC cuts from ' + tgt.inv.baseVal + ' Mt in ' + tgt.base + ' to ' + tgt.inv.targetVal + ' Mt by ' + tgt.year + '. The independent OWID series shows ' + c.name + ' ' + (ch >= 0 ? ch + '% above' : Math.abs(ch) + '% below') + ' ' + tgt.base + ' in ' + last + ' (indicative; the two differ in scope).';
      else if (tgt.type === 'abs') note = c.name + ' emitted ' + Math.round(s[last]) + ' Mt in ' + last + ' (OWID). The target is ' + tgt.label + ' (indicative path).';
      else note = 'The ' + tgt.year + ' cap of ' + tgt.value + ' Mt sits ' + Math.round((tgt.value / s[last] - 1) * 100) + '% above ' + last + ' emissions of ' + Math.round(s[last]) + ' Mt, so the target allows growth.';
    } else note = 'No absolute path to draw: ' + tgt.label + '. Emissions ' + Math.round(s[last]) + ' Mt in ' + last + '.';
    return { svg, note, last };
  }
  function national() {
    const c = byId[state.country];
    const o = O[c.id];
    const nA = c.cells.filter(x => x.k === 'A').length, nD = c.cells.filter(x => x.k === 'D').length, nO = c.cells.filter(x => x.k === 'O').length;
    const tr = trajectory(c);
    const g = o.ghg, last = tr.last, g19 = g[2019];
    const ch19 = Math.round((g[last] / g19 - 1) * 100);
    const kpi = (label, v, unit, meta, src, extra) => '<div class="ei-card ei-kpi"><div class="ei-kpi__label">' + label + srcRef(src, extra) + '</div><div class="ei-kpi__value ei-num">' + v + '<span class="ei-kpi__unit">' + unit + '</span></div><div class="ei-kpi__meta">' + meta + '</div></div>';
    const meter = r => { const n = r === 'Strong' ? 3 : r === 'Partial' ? 2 : 1; return '<div class="en__meter">' + [1, 2, 3].map(i => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '</div>'; };
    $('#national-body').innerHTML =
      '<div class="nat-head ei-rise is-in"><div><div class="ei-eyebrow">' + esc(c.name) + ' · ' + c.kind + ' · peer: ' + esc(byId[c.peer].name) + '</div><h3 class="nat-head__title">' + esc(c.headline) + '</h3></div>' +
      '<div class="nat-counts">' + (nA ? '<span class="ei-status ei-status--none">' + ICON.A + '<span>' + nA + ' ambition</span></span>' : '') + (nD ? '<span class="ei-status ei-status--off">' + ICON.D + nD + ' delivery</span>' : '') + (nO ? '<span class="ei-status ei-status--on">' + ICON.O + nO + ' on track</span>' : '') + '</div></div>' +
      '<div class="kpis">' +
      kpi('GHG emissions', Math.round(g[last]), 'Mt', '<span>' + last + ', excl. land use</span>', 'owid_ghg', String(last)) +
      kpi('Change since 2019', (ch19 > 0 ? '+' : '') + ch19, '%', '<span class="' + (ch19 > 0 ? 'delta-up' : 'delta-down') + '">' + (ch19 > 0 ? 'Rising' : 'Falling') + '</span><span>World ' + (Math.round((O.WLD.ghg[last] / O.WLD.ghg[2019] - 1) * 100)) + '%</span>', 'owid_ghg', '2019 to ' + last) +
      kpi('Per person', o.ghgpc[1], 't', '<span>' + o.ghgpc[0] + '</span><span>World ' + O.WLD.ghgpc[1] + ' t</span>', 'owid_ghg', String(o.ghgpc[0])) +
      kpi('Low-carbon power', o.lc[1], '%', '<span>' + o.lc[0] + ', share of generation</span><span>Grid ' + Math.round(o.ci[1]) + ' g/kWh</span>', 'owid_power', String(o.lc[0])) +
      '</div>' +
      '<div class="nat-grid"><div class="ei-card" style="grid-column:span 12"><div class="card-head card-head--row"><div><div class="ei-eyebrow">Emissions against the NDC and a peer · index ' + 2015 + ' = 100</div><h3 class="h3">' + esc(tr.note) + srcRef(c.target.src) + srcRef('owid_ghg') + '</h3></div>' +
      '<div class="ei-legend"><span><i style="background:var(--series-1);height:4px"></i>' + esc(c.name) + '</span><span><i style="background:var(--series-2)"></i>' + esc(byId[c.peer].name) + ' (peer)</span><span><i style="background:repeating-linear-gradient(90deg,var(--target-line) 0 5px,transparent 5px 9px)"></i>NDC path</span></div></div>' +
      '<div class="chart">' + tr.svg + '</div>' +
      '<details class="tableview"><summary>Table view</summary><table class="simple"><thead><tr><th>Year</th><th>' + esc(c.name) + ' (Mt)</th><th>' + esc(byId[c.peer].name) + ' (Mt)</th></tr></thead><tbody>' + Object.keys(g).filter(y => +y >= 2015).map(y => '<tr><td>' + y + '</td><td>' + g[y] + '</td><td>' + (O[c.peer].ghg[y] || '–') + '</td></tr>').join('') + '</tbody></table></details></div></div>' +
      '<div class="subhead"><div><div class="ei-eyebrow">Focus areas</div><h3 class="h3">Target, progress and peers</h3></div></div>' +
      '<div class="areas">' + AREA.map((a, i) => { const x = c.cells[i], d = c.areas[i]; return '<div class="ei-card area is-interactive' + (x.thin ? ' is-thin' : '') + ' ei-rise is-in" style="--i:' + i + '" id="area-' + a.id + '"><div class="area__head"><span class="ei-tag ei-tag--' + a.tag + '">' + a.id + (x.j ? ' · J' : '') + '</span>' + statusPill(x.k, x.thin) + '</div><div class="area__name">' + esc(a.name) + '</div><dl><dt>Target</dt><dd>' + esc(d[0]) + srcRef(d[3]) + '</dd><dt>Progress</dt><dd>' + esc(d[1]) + '</dd><dt>Peers</dt><dd>' + esc(d[2]) + '</dd></dl></div>'; }).join('') + '</div>' +
      '<div class="subhead"><div><div class="ei-eyebrow">Enablers</div><h3 class="h3">How well the system supports delivery</h3></div><span class="footnote">Judgement, provisional</span></div>' +
      '<div class="enablers">' + E.enablers.map((n, i) => '<div class="en ei-rise is-in" style="--i:' + i + '"><div class="en__name">' + esc(n) + '</div>' + meter(c.enablers[i][0]) + '<div class="en__rating">' + c.enablers[i][0] + '</div><div class="en__note">' + esc(c.enablers[i][1]) + '</div></div>').join('') + '</div>' +
      '<div class="subhead"><div><div class="ei-eyebrow">Action mini cases</div><h3 class="h3">What to take to ' + esc(c.name) + '</h3></div><span class="footnote">Each ends with a named buyer, a trigger and a next step. Credentials for partners to add.</span></div>' +
      '<div class="cases">' + c.cases.map((k, i) => { const a = AREA.find(z => z.id === k.area); return '<article class="ei-card ei-case is-interactive ei-rise is-in" style="--i:' + i + '"><span class="ei-case__pitch">Pitch</span><div style="display:flex;gap:8px;flex-wrap:wrap">' + gapPill(k.gap) + '<span class="ei-tag ei-tag--' + a.tag + '">' + a.id + ' ' + esc(a.short) + '</span></div><h3>' + esc(k.title) + '</h3><p>' + esc(k.problem) + '</p><dl><dt>Buyer</dt><dd>' + esc(k.buyer) + '</dd><dt>Trigger</dt><dd>' + esc(k.trigger) + '</dd><dt>Next step</dt><dd><b>' + esc(k.next) + '</b></dd><dt>OW angle</dt><dd>[Credential to add]</dd></dl></article>'; }).join('') + '</div>';
    chips();
  }
  function goCountry(id, scroll, areaId) {
    state.country = id;
    const ri = E.countries.findIndex(c => c.id === id);
    if (areaId) state.cell = { r: ri, c: AREA.findIndex(a => a.id === areaId) };
    national(); drawMap(); powerChart(); if (areaId) drawGrid();
    state.dCountry = id; flow();
    if (scroll) {
      const target = areaId ? document.getElementById('area-' + areaId) : $('#national');
      (target || $('#national')).scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: areaId ? 'center' : 'start' });
      if (areaId && target) { target.classList.remove('is-flash'); void target.offsetWidth; target.classList.add('is-flash'); }
    }
  }

  /* ---------- Driver flow ---------- */
  const FX = { a: 'Accelerates', s: 'Slows', m: 'Mixed', n: 'Little effect' };
  function flow() {
    const d = E.drivers.find(x => x.id === state.driver), c = byId[state.dCountry], imp = E.impacts[c.id];
    $('#driver-chips').innerHTML = E.drivers.map(x => '<button class="ei-chip" data-driver="' + x.id + '" aria-pressed="' + (x.id === state.driver) + '">' + esc(x.name) + '</button>').join('');
    $('#driver-country-chips').innerHTML = E.countries.map(x => '<button class="ei-chip" data-dc="' + x.id + '" aria-pressed="' + (x.id === state.dCountry) + '">' + esc(x.name) + '</button>').join('');
    $('#driver-now').innerHTML = '<b>Now:</b> ' + esc(d.now) + srcRef(d.src);
    $('#drivers-h').textContent = 'How the ' + (d.id === 'oil' ? 'oil and Hormuz shock' : d.name.toLowerCase()) + ' moves ' + c.name;
    let ch, im;
    if (d.id === 'oil') { ch = imp.oil.ch; im = imp.oil.im.split(',').map(s => s.split('|')); }
    else { const lg = E.driverLogic[d.id]; ch = lg.ch; im = imp[d.id].split(',').map((k, i) => [k, k === 'n' ? '' : lg.why[i]]); }
    const W = 1180, H = 470, x0 = 30, x1 = 330, x2 = 790, nodeW = 250;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Flow from ' + esc(d.name) + ' through channels to the seven focus areas in ' + esc(c.name) + '">';
    const dY = H / 2;
    s += '<rect class="node--driver" x="' + x0 + '" y="' + (dY - 50) + '" width="240" height="100" rx="14" fill="var(--forest-900)"/>';
    s += '<text class="t-driver" x="' + (x0 + 18) + '" y="' + (dY - 14) + '" style="fill:var(--on-forest);font-weight:600;font-size:16px">' + esc(d.name) + '</text><text x="' + (x0 + 18) + '" y="' + (dY + 10) + '" style="fill:var(--on-forest-muted);font-size:12px">Driver · ' + esc(c.name) + '</text><text x="' + (x0 + 18) + '" y="' + (dY + 30) + '" style="fill:var(--amber-400);font-size:12px;font-weight:600">Directional judgement</text>';
    const chans = ch || [['Net effect', 1, 'Summary channel; detail in v2']];
    const cH = 74, cGap = 18, cTot = chans.length * cH + (chans.length - 1) * cGap, cy0 = (H - cTot) / 2;
    const aH = 50, aGap = 12, aTot = 7 * aH + 6 * aGap, ay0 = (H - aTot) / 2;
    let links = '', k = 0;
    chans.forEach((q, i) => {
      const y = cy0 + i * (cH + cGap) + cH / 2;
      links += '<path class="link drawn ' + (q[1] ? 'fx-a' : 'fx-s') + '" style="--len:600;--d:' + (i * 120) + 'ms;stroke-width:6" d="M' + (x0 + 240) + ' ' + dY + ' C ' + (x0 + 290) + ' ' + dY + ', ' + (x1 - 50) + ' ' + y + ', ' + x1 + ' ' + y + '"/>';
      im.forEach((e, ai) => {
        if (e[0] === 'n') return;
        const ya = ay0 + ai * (aH + aGap) + aH / 2;
        links += '<path class="link drawn fx-' + e[0] + '" style="--len:700;--d:' + (300 + (k++) * 25) + 'ms;stroke-width:' + (ch ? 2.5 : 4) + ';opacity:.35" d="M' + (x1 + nodeW) + ' ' + y + ' C ' + (x1 + nodeW + 110) + ' ' + y + ', ' + (x2 - 110) + ' ' + ya + ', ' + x2 + ' ' + ya + '"/>';
      });
    });
    s += links;
    chans.forEach((q, i) => {
      const y = cy0 + i * (cH + cGap);
      s += '<rect class="node" x="' + x1 + '" y="' + y + '" width="' + nodeW + '" height="' + cH + '" rx="12"/>';
      s += '<text x="' + (x1 + 14) + '" y="' + (y + 26) + '" style="font-weight:600">' + esc(q[0]) + ' <tspan class="' + (q[1] ? 'fxf-a' : 'fxf-s') + '" style="font-weight:700">' + (q[1] ? '↑ rises' : '↓ falls') + '</tspan></text>';
      s += '<foreignObject x="' + (x1 + 14) + '" y="' + (y + 34) + '" width="' + (nodeW - 24) + '" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:12px/16px var(--font-sans);color:var(--ink-muted)">' + esc(q[2]) + '</div></foreignObject>';
    });
    im.forEach((e, ai) => {
      const y = ay0 + ai * (aH + aGap), a = AREA[ai];
      s += '<g class="area-node" data-tip="' + esc('<b>' + a.name + ': ' + FX[e[0]] + '</b>' + (e[1] ? '<br>' + e[1] : '') + '<span class=tsrc>Directional judgement, v1</span>') + '"><rect class="node" x="' + x2 + '" y="' + y + '" width="' + (W - x2 - 10) + '" height="' + aH + '" rx="10"/><rect class="fxf-' + e[0] + '" x="' + x2 + '" y="' + y + '" width="8" height="' + aH + '" rx="4"/>';
      s += '<text x="' + (x2 + 20) + '" y="' + (y + 21) + '" style="font-weight:600">' + esc(a.name) + '</text><text x="' + (x2 + 20) + '" y="' + (y + 39) + '" class="sub"><tspan class="fxf-' + e[0] + '" style="font-weight:700">' + FX[e[0]] + '</tspan>' + (e[1] ? ' · ' + esc(e[1].length > 46 ? e[1].slice(0, 44) + '…' : e[1]) : '') + '</text></g>';
    });
    s += '</svg>';
    $('#flow').innerHTML = s;
    $('#flow-legend').innerHTML = ['a', 's', 'm', 'n'].map(k => '<span class="fxchip"><i class="fxf-' + k + '"></i>' + FX[k] + '</span>').join('') + '<span>· Hover an area for the reasoning</span>';
    // Matrix: all markets × areas for the selected driver
    $('#matrix-title').textContent = esc(d.name) + ': net effect on each focus area, all 8 markets';
    let m = '<thead><tr><th></th>' + AREA.map(a => '<th>' + esc(a.short) + '</th>').join('') + '</tr></thead><tbody>';
    E.countries.forEach(cc => {
      const codes = d.id === 'oil' ? E.impacts[cc.id].oil.im.split(',').map(s => s.split('|')) : E.impacts[cc.id][d.id].split(',').map((k, i) => [k, k === 'n' ? '' : E.driverLogic[d.id].why[i]]);
      m += '<tr><th class="rowh">' + esc(cc.name) + '</th>' + codes.map((e, i) => '<td class="' + e[0] + '" data-tip="' + esc('<b>' + cc.name + ' · ' + AREA[i].name + '</b><br>' + FX[e[0]] + (e[1] ? ': ' + e[1] : '')) + '">' + ({ a: '▲', s: '▼', m: '◆', n: '·' })[e[0]] + '<span class="sr-only"> ' + FX[e[0]] + '</span></td>').join('') + '</tr>';
    });
    $('#matrix').innerHTML = m + '</tbody>';
  }

  /* ---------- Scenarios ---------- */
  function scenarios() {
    const R = E.reading, W = 700, H = 580, L = 70, T = 20, Rr = 20, B = 60;
    const qw = (W - L - Rr) / 2, qh = (H - T - B) / 2;
    let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Scenario quadrant with the current signal reading in Security first">';
    E.scenarios.forEach(sc => {
      const x = L + sc.x * qw, y = T + (1 - sc.y) * qh, cur = sc.id === R.current;
      s += '<rect class="qbox' + (cur ? ' is-cur' : '') + '" x="' + (x + 4) + '" y="' + (y + 4) + '" width="' + (qw - 8) + '" height="' + (qh - 8) + '" rx="14"/>';
      s += '<text x="' + (x + 20) + '" y="' + (y + 32) + '" style="font-weight:700;fill:var(--ink-muted);font-size:12px;letter-spacing:.08em">' + sc.id + (cur ? ' · CURRENT READING' : '') + '</text>';
      s += '<text class="qname" x="' + (x + 20) + '" y="' + (y + 58) + '">' + esc(sc.name) + '</text>';
      s += '<foreignObject x="' + (x + 20) + '" y="' + (y + 68) + '" width="' + (qw - 44) + '" height="' + (qh - 120) + '"><div xmlns="http://www.w3.org/1999/xhtml" style="font:12.5px/17px var(--font-sans);color:var(--ink-muted)">' + esc(sc.desc) + '<div style="margin-top:8px;color:var(--green-700);font-weight:600">OW sells: ' + esc(sc.sells) + '</div></div></foreignObject>';
    });
    s += '<line class="axis" x1="' + L + '" x2="' + (W - Rr) + '" y1="' + (T + 2 * qh + 10) + '" y2="' + (T + 2 * qh + 10) + '"/>';
    s += '<text x="' + L + '" y="' + (T + 2 * qh + 32) + '">Oil below USD 65</text><text x="' + (W - Rr) + '" y="' + (T + 2 * qh + 32) + '" text-anchor="end">Oil above USD 90</text><text x="' + (L + qw) + '" y="' + (T + 2 * qh + 50) + '" text-anchor="middle" style="font-weight:600;fill:var(--ink)">Oil price →</text>';
    s += '<text transform="translate(' + (L - 30) + ' ' + (T + qh) + ') rotate(-90)" text-anchor="middle" style="font-weight:600;fill:var(--ink)">Policy momentum →</text>';
    const px = L + R.oilPos * 2 * qw, py = T + (1 - R.policyPos) * 2 * qh;
    const dx = L + 0.4 * 2 * qw, dy = py;
    s += '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--amber-400)"/></marker></defs>';
    s += '<path d="M' + (px - 14) + ' ' + py + ' L ' + dx + ' ' + dy + '" stroke="var(--amber-400)" stroke-width="3" fill="none" stroke-dasharray="6 5" marker-end="url(#arr)"/>';
    s += '<circle class="cur-ring" cx="' + px + '" cy="' + py + '" r="12"/><circle cx="' + px + '" cy="' + py + '" r="10" fill="var(--amber-400)" stroke="var(--forest-900)" stroke-width="3"/>';
    s += '<text x="' + (px + 18) + '" y="' + (py + 5) + '" style="fill:var(--ink);font-weight:700">Today</text>';
    s += '<text x="' + (dx - 10) + '" y="' + (dy + 4) + '" text-anchor="end" style="fill:var(--ink);font-size:12px;font-weight:600">Drift risk if Brent keeps falling</text>';
    s += '</svg>';
    $('#quad').innerHTML = s;
    $('#signposts').innerHTML = R.signposts.map(p => '<li><span class="sp__name">' + esc(p.name) + srcRef(p.src) + '</span><span class="sp__dir">' + esc(p.dir) + '</span><span class="sp__state">' + esc(p.state) + '</span></li>').join('');
    const yes = '<span class="yes"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3L12.5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="sr-only">Holds</span></span>';
    const no = '<span class="no"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="sr-only">Weaker</span></span>';
    $('#robust').innerHTML = '<thead><tr><th>Pitch</th>' + E.scenarios.map(sc => '<th class="' + (sc.id === R.current ? 'is-cur' : '') + '">' + sc.id + ' ' + esc(sc.name) + '</th>').join('') + '<th>Verdict</th></tr></thead><tbody>' +
      E.opportunities.map(o => { const n = o.robust.reduce((a, b) => a + b, 0); return '<tr><td><b>' + o.rank + '. ' + esc(o.title) + '</b><br><span class="muted" style="font-size:12px">' + esc(byId[o.c].name) + '</span></td>' + o.robust.map((v, i) => '<td class="' + (E.scenarios[i].id === R.current ? 'is-cur' : '') + '">' + (v ? yes : no) + '</td>').join('') + '<td>' + (n === 4 ? '<b>No-regret</b>' : n === 2 ? 'Scenario-dependent' : 'Holds in ' + n + ' of 4') + '</td></tr>'; }).join('') + '</tbody>';
  }

  /* ---------- Method ---------- */
  function method() {
    const g = v => /^Hold/.test(v) ? 'hold' : /^Fixed/.test(v) ? 'fixed' : 'pass';
    $('#indtable').innerHTML = '<thead><tr><th>ID</th><th>Area</th><th>Indicator</th><th>Source</th><th>Frequency</th><th>Gate</th></tr></thead><tbody>' +
      IND.map(r => '<tr><td><b>' + esc(r.id) + '</b></td><td>' + esc(r.focus_area) + '</td><td>' + esc(r.indicator) + '<br><span class="muted" style="font-size:11px">' + esc(r.unit) + '</span></td><td>' + (r.source_url ? '<a href="' + esc(r.source_url) + '" target="_blank" rel="noopener">' + esc(r.source) + '</a>' : esc(r.source)) + '</td><td>' + esc(r.frequency) + '</td><td><span class="gate gate--' + g(r.gate) + '" title="' + esc(r.gate) + '">' + esc(r.gate.split(':')[0]) + '</span></td></tr>').join('') + '</tbody>';
  }
  function sourcesList() {
    const keys = Object.keys(srcIndex).filter(k => E.sources[k].url || k === 'judgement').sort((a, b) => srcIndex[a] - srcIndex[b]);
    $('#sources').innerHTML = keys.map(k => { const s = E.sources[k]; return '<li id="src-' + k + '" value="' + srcIndex[k] + '">' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + '</a>' : esc(s.label)) + (s.lic ? ' · ' + esc(s.lic) : '') + '</li>'; }).join('');
  }

  /* ---------- Tooltip ---------- */
  function tooltips() {
    const tip = $('#tip');
    let cur = null;
    const show = (el, x, y) => {
      cur = el; tip.innerHTML = el.dataset.tip; tip.classList.add('is-on');
      const r = tip.getBoundingClientRect();
      let left = x + 14, top = y + 14;
      if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
      if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
      tip.style.left = Math.max(8, left) + 'px'; tip.style.top = Math.max(8, top) + 'px';
    };
    document.addEventListener('mousemove', e => { const el = e.target.closest('[data-tip]'); if (el) show(el, e.clientX, e.clientY); else if (cur) { tip.classList.remove('is-on'); cur = null; } });
    document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); if (el) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.bottom); } });
    document.addEventListener('focusout', () => { tip.classList.remove('is-on'); cur = null; });
    document.addEventListener('scroll', () => { tip.classList.remove('is-on'); cur = null; }, { passive: true });
  }

  /* ---------- Global wiring ---------- */
  function bind() {
    document.addEventListener('click', e => {
      const go = e.target.closest('[data-go]');
      if (go) { e.preventDefault(); goCountry(go.dataset.go, true, go.dataset.area); return; }
      const soft = e.target.closest('[data-go-soft]');
      if (soft) { goCountry(soft.dataset.goSoft, true); return; }
      const dr = e.target.closest('[data-driver]');
      if (dr) { state.driver = dr.dataset.driver; flow(); return; }
      const dc = e.target.closest('[data-dc]');
      if (dc) { state.dCountry = dc.dataset.dc; flow(); }
    });
    // reveal on scroll
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -40px 0px' }) : null;
    document.querySelectorAll('.ei-rise').forEach(el => io ? io.observe(el) : el.classList.add('is-in'));
    // active nav
    const links = [...document.querySelectorAll('.nav a')];
    if ('IntersectionObserver' in window) {
      const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
      document.querySelectorAll('main section[id]').forEach(s => so.observe(s));
    }
  }

  const pb = $('#print-btn'); if (pb) pb.addEventListener('click', () => { document.querySelectorAll('.ei-rise').forEach(el => el.classList.add('is-in')); try { window.print(); } catch (e) { /* print blocked in some viewers */ } });
  hero(); radar(); mapModes(); drawMap(); bindMap(); drawGrid(); bindGrid(); powerChart();
  $('#global-h').textContent = counts.A + ' ambition gaps, ' + counts.D + ' delivery gaps, ' + counts.O + ' on track';
  national(); flow(); scenarios(); method(); sourcesList(); tooltips(); bind();
})();
