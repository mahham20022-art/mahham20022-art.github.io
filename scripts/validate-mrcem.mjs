// Validates the MRCEM question bank before it goes live: unique IDs, valid answer keys,
// non-empty fields, known domains, and that every file in the service-worker list exists.
import fs from "fs"; import vm from "vm"; import path from "path";
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "mrcem");
const QB = []; const ctx = { window: {}, QB };
ctx.add = (d, arr) => arr.forEach(x => {
  if (Array.isArray(x)) QB.push(x[0] === "s" ? { id: x[1], d, t: "sba", q: x[2], o: x[3], a: x[4], e: x[5], s: x[6] } : { id: x[1], d, t: "say", q: x[2], m: x[3], e: x[4] });
  else QB.push({ ...x, id: String(x.id) });
});
vm.createContext(ctx);
const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
const srcs = [...html.matchAll(/<script src="((?:data\/)?[^"]+\.js)"><\/script>/g)].map(m => m[1]);
for (const s of srcs) vm.runInContext(fs.readFileSync(path.join(dir, s), "utf8"), ctx, { filename: s });
const DOMAINS = ["tox","law","resus","paeds","obs","trauma","cardio","med","env","neuro","psych","surg","comms"];
const errs = []; const seen = new Set();
for (const q of QB) {
  if (seen.has(q.id)) errs.push(`duplicate id ${q.id}`); seen.add(q.id);
  if (!DOMAINS.includes(q.d)) errs.push(`${q.id}: unknown domain ${q.d}`);
  if (!q.q || !q.e) errs.push(`${q.id}: missing stem or explanation`);
  if (q.t === "sba") {
    if (!Array.isArray(q.o) || q.o.length < 3) errs.push(`${q.id}: needs >=3 options`);
    else if (!(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length)) errs.push(`${q.id}: answer key out of range`);
    if (q.o && new Set(q.o).size !== q.o.length) errs.push(`${q.id}: duplicate options`);
    if (/\b(option|answer) [A-D]\b/i.test(q.e)) errs.push(`${q.id}: explanation refers to a lettered option (options are shuffled)`);
  } else if (!q.m) errs.push(`${q.id}: Say-it card missing model answer`);
}
// Item-writing gate: the correct option must not be a length giveaway.
{ const S = QB.filter(q => q.t === "sba"); let longest = 0;
  for (const q of S) { const L = q.o.map(o => o.length), c = L[q.a], mx = Math.max(...L);
    if (c === mx && L.filter(x => x === mx).length === 1) longest++; }
  const pct = Math.round(longest / S.length * 100);
  console.log(`length cue: correct option is uniquely longest in ${longest}/${S.length} SBAs (${pct}%)`);
  if (pct > 35) errs.push(`length cue too strong: correct answer is the longest option in ${pct}% of SBAs (max 35%)`);
  for (const q of S) if (q.o.some(o => o.length > 90)) errs.push(`${q.id}: option over 90 characters — move detail into the explanation`);
}
if (ctx.window.RCEM) { const D = Object.keys(ctx.window.RCEM.domains);
  for (const [id, tags] of Object.entries(ctx.window.RCEM.tags)) { if (!seen.has(id)) errs.push(`rcem.js tags unknown item ${id}`); for (const t of tags) if (!D.includes(t)) errs.push(`rcem.js: ${id} has unknown domain ${t}`); }
  const covered = new Set(QB.flatMap(q => ctx.window.RCEM.tags[q.id] || [q.t === "sba" ? "reason" : "comm"]));
  console.log("RCEM domains with items: " + D.map(d => d + (covered.has(d) ? "✓" : "✗")).join(" "));
} else errs.push("rcem.js missing");
// Full stations: structure, domains, and every RCEM domain a station claims must be scored by its checklist.
if (!Array.isArray(ctx.window.ST) || !ctx.window.ST.length) errs.push("stations.js missing");
else { const D = Object.keys(ctx.window.RCEM.domains), sid = new Set();
  for (const x of ctx.window.ST) {
    if (sid.has(x.id)) errs.push(`duplicate station ${x.id}`); sid.add(x.id);
    for (const f of ["k","t","role","brief","model","pearl","src"]) if (!x[f]) errs.push(`${x.id}: missing ${f}`);
    if (!["History","Examination","Answer questions","Resus","Procedure","Paediatrics","Challenging situation","Teaching","Organisation"].includes(x.k)) errs.push(`${x.id}: unknown kind ${x.k}`);
    if (!x.check || x.check.length < 8) errs.push(`${x.id}: checklist needs >= 8 items`);
    if (!x.fails || !x.fails.length) errs.push(`${x.id}: needs at least one critical error`);
    for (const c of x.check || []) { if (!D.includes(c[0])) errs.push(`${x.id}: unknown domain ${c[0]}`); if (!x.rd.includes(c[0])) errs.push(`${x.id}: checklist domain ${c[0]} not in rd`); }
    for (const d of x.rd) if (!(x.check || []).some(c => c[0] === d)) errs.push(`${x.id}: domain ${d} has no checklist item`);
    for (const a of x.ask || []) if (!a[0] || !a[1]) errs.push(`${x.id}: empty examiner response`);
  }
  const SS = ctx.window.RCEM.stSlo || {};
  for (const x of ctx.window.ST) if (!SS[x.id] || !SS[x.id].length) errs.push(`${x.id}: no SLO mapping`); else for (const n of SS[x.id]) if (!ctx.window.RCEM.slo[n]) errs.push(`${x.id}: unknown SLO ${n}`);
  for (const k in SS) if (!sid.has(k)) errs.push(`stSlo maps unknown station ${k}`);
  for (const [n, c] of ctx.window.RCEM.blueprint) { const have = ctx.window.ST.filter(x => (SS[x.id] || [])[0] === n).length; console.log(`  SLO${n} ${ctx.window.RCEM.slo[n]}: blueprint ${c}, stations ${have}`); if (have < c + 1) errs.push(`SLO${n}: needs at least ${c + 1} stations for a varied circuit (has ${have})`); }
  const cov = new Set(ctx.window.ST.flatMap(x => x.rd));
  console.log(`${ctx.window.ST.length} stations; RCEM domains with stations: ` + D.map(d => d + (cov.has(d) ? "✓" : "✗")).join(" "));
}
// ECG cases must render to finite coordinates.
if (ctx.window.ECG) { let n = 0; for (const q of QB) if (q.ecg) { n++; const svg = ctx.window.ECG.svg(q.ecg); if (/NaN|Infinity|undefined/.test(svg)) errs.push(`${q.id}: ECG renders invalid values`); } console.log(`${n} ECGs render cleanly`); }
const sw = fs.readFileSync(path.join(dir, "sw.js"), "utf8");
for (const f of JSON.parse(sw.match(/const FILES = (\[[\s\S]*?\]);/)[1])) if (f !== "./" && !fs.existsSync(path.join(dir, f))) errs.push(`sw.js lists missing file ${f}`);
if (!ctx.window.FW || !ctx.window.FW.length) errs.push("frameworks missing");
console.log(`${QB.length} items (${QB.filter(q => q.t === "say").length} Say-it), ${ctx.window.FW ? ctx.window.FW.length : 0} frameworks`);
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log("MRCEM bank valid ✓");
