import fs from 'fs';
import * as topo from 'topojson-client';
import * as simp from 'topojson-simplify';
import * as d3 from 'd3-geo';
let t = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
t = simp.presimplify(t); t = simp.simplify(t, 0.02);
const fc = topo.feature(t, t.objects.countries);
const focus = {784:'UAE',682:'SAU',634:'QAT',398:'KAZ',860:'UZB',792:'TUR',356:'IND',368:'IRQ'};
const ids = new Set(Object.keys(focus).map(Number));
const sel = fc.features.filter(f=>ids.has(+f.id));
const proj = d3.geoMercator().fitExtent([[20,20],[980,680]], {type:'FeatureCollection',features:sel});
proj.clipExtent([[-20,-20],[1020,720]]);
const path = d3.geoPath(proj);
const out = {focus:{}, context:[], w:1000, h:700};
for (const f of fc.features) {
  const d = path(f); if (!d) continue;
  const p = d.replace(/(-?\d+\.\d+)/g, m=>String(Math.round(+m)));
  if (ids.has(+f.id)) { const c = path.centroid(f); out.focus[focus[+f.id]] = {d:p, cx:Math.round(c[0]), cy:Math.round(c[1])}; }
  else out.context.push(p);
}
fs.writeFileSync('geo.json', JSON.stringify(out));
console.log(out.context.length, fs.statSync('geo.json').size, JSON.stringify(Object.fromEntries(Object.entries(out.focus).map(([k,v])=>[k,[v.cx,v.cy,v.d.length]]))));
