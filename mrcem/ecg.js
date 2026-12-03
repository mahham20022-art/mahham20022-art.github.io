// Parametric 12-lead ECG generator (original work, no external images).
// Standard paper: 25 mm/s, 10 mm/mV. 1 mm = 4 px. Layout 3×4 + lead II rhythm strip.
// A case is {rhythm, rate, pr, qrs, qt, axis, presets:[...], mods:[[leads,{...}],...], seed}.
(function () {
  const ANG = { I: 0, II: 60, III: 120, aVR: -150, aVL: -30, aVF: 90 };
  const PREC = {
    V1: { r: .15, s: .95, q: 0, t: -.08, p: .07, pneg: .05 },
    V2: { r: .35, s: 1.45, q: 0, t: .35, p: .08 },
    V3: { r: .7, s: .9, q: 0, t: .4, p: .08 },
    V4: { r: 1.25, s: .5, q: .04, t: .4, p: .09 },
    V5: { r: 1.3, s: .25, q: .07, t: .32, p: .09 },
    V6: { r: 1.05, s: .12, q: .07, t: .26, p: .09 }
  };
  const ALL = ["I", "II", "III", "aVR", "aVL", "aVF", "V1", "V2", "V3", "V4", "V5", "V6"];
  const GRID = [["I", "aVR", "V1", "V4"], ["II", "aVL", "V2", "V5"], ["III", "aVF", "V3", "V6"]];
  const D = Math.PI / 180;
  function rng(seed) { let s = (seed || 7) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  const g = (x, m, sd) => Math.exp(-((x - m) * (x - m)) / (2 * sd * sd));
  const sig = x => 1 / (1 + Math.exp(-x));
  const blank = () => ({ p: 0, pneg: 0, q: 0, r: 0, s: 0, t: 0, st: 0, rp: 0, j: 0, u: 0, delta: 0, prs: 0, tw: 0, cove: 0, sw: 0, rw: 0 });

  function leads(c) {
    const ax = c.axis ?? 60, pax = c.paxis ?? 55, tax = c.taxis ?? (ax > 100 || ax < -20 ? 45 : ax), L = {};
    for (const n in ANG) {
      const pr = Math.cos((ANG[n] - ax) * D), pp = Math.cos((ANG[n] - pax) * D), tp = Math.cos((ANG[n] - tax) * D);
      L[n] = Object.assign(blank(), { p: .13 * pp, r: Math.max(0, pr) * 1.15 + .08, s: Math.max(0, -pr) * 1.05 + .08, q: pr > .55 ? .07 : 0, t: .32 * tp });
    }
    for (const n in PREC) L[n] = Object.assign(blank(), PREC[n]);
    (c.presets || []).forEach(p => PRE[p] && PRE[p](L, c));
    (c.mods || []).forEach(([ls, o]) => (ls === "all" ? ALL : ls).forEach(n => Object.assign(L[n], o)));
    return L;
  }
  const set = (L, ls, o) => ls.forEach(n => Object.assign(L[n], o));
  const PRE = {
    rbbb(L) { set(L, ["V1"], { r: .25, s: .25, rp: .9 }); set(L, ["V2"], { r: .35, s: .6, rp: .7 }); set(L, ["V1", "V2"], { t: -.2, st: -.05 });
      set(L, ["I", "V5", "V6", "aVL"], { sw: 1.8 }); L.I.s = .35; L.V5.s = .45; L.V6.s = .4; },
    lbbb(L) { set(L, ["V1"], { r: .05, s: 1.7, st: .2, t: .45 }); set(L, ["V2"], { r: .1, s: 2.2, st: .25, t: .5 }); set(L, ["V3"], { r: .2, s: 1.6, st: .2, t: .4 });
      set(L, ["I", "aVL", "V5", "V6"], { q: 0, r: 1.3, rp: .9, s: 0, st: -.12, t: -.3, rw: 1.6 }); set(L, ["V4"], { r: .8, s: .6, q: 0 }); },
    lvh(L) { L.V1.s = 2.3; L.V2.s = 2.7; L.V3.s = 1.6; L.V5.r = 3.0; L.V6.r = 2.4; L.aVL.r = 1.4;
      set(L, ["V5", "V6", "I", "aVL"], { st: -.1, t: -.25 }); },
    hyperk(L) { ALL.forEach(n => { const pre = /^V[2-4]$/.test(n); L[n].t = L[n].t > 0 ? L[n].t * (pre ? 2.2 : 1.5) + (pre ? .2 : .08) : L[n].t * 1.4; L[n].tw = 30; L[n].p *= .25; L[n].pneg *= .25; }); },
    hypok(L) { ALL.forEach(n => { L[n].t *= .3; L[n].u = Math.max(.08, L[n].t > 0 ? .14 : .05); L[n].st = -.06; }); },
    pericarditis(L) { ALL.forEach(n => { if (n !== "aVR" && n !== "V1") { L[n].st = .18; L[n].prs = -.07; } }); L.aVR.st = -.12; L.aVR.prs = .08; L.V1.st = 0; },
    s1q3t3(L) { L.I.s = .45; L.III.q = .28; L.III.t = -.2; set(L, ["V1", "V2", "V3"], { t: -.22 }); L.V4.t = -.1; },
    wellens(L) { L.V2.t = -.55; L.V3.t = -.65; L.V4.t = -.35; set(L, ["V2", "V3"], { st: .04, tw: 32 }); },
    brugada(L) { set(L, ["V1", "V2"], { r: .2, s: .3, rp: .15, st: .45, cove: 1, t: -.3 }); },
    posterior(L) { set(L, ["V1", "V2", "V3"], { st: -.32 }); L.V1.r = .7; L.V1.s = .4; L.V2.r = 1.1; L.V2.s = .6; L.V2.t = .55; L.V1.t = .3; },
    hypothermia(L) { ALL.forEach(n => { L[n].j = n === "aVR" ? -.1 : n === "V1" ? .05 : .28; }); },
    digoxin(L) { ALL.forEach(n => { if (n !== "aVR") { L[n].st = -.22; L[n].t *= .2; L[n].cove = -1; } }); },
    tca(L) { L.aVR.rp = .55; L.aVR.rw = 1; set(L, ["I", "aVL"], { s: .55, sw: 1.8 }); },
    wpw(L) { ALL.forEach(n => { L[n].delta = L[n].r > .3 ? .38 : L[n].s > .6 ? -.15 : .12; }); },
    longqt(L) { ALL.forEach(n => { L[n].tw = 46; }); }
  };

  function rhythm(c, T) {
    const R = rng(c.seed || 11), rate = c.rate || 75, rr = 60000 / rate, P = [], Q = [];
    const pr = c.pr || 160, k = c.rhythm || "sinus";
    if (k === "sinus" || k === "first") { for (let t = -rr * Math.random(); t < T; t += rr * (1 + (R() - .5) * .04)) { P.push(t); Q.push({ t: t + pr }); } }
    else if (k === "af") { for (let t = -200; t < T; t += rr * (.55 + R() * .95)) Q.push({ t }); }
    else if (k === "flutter") { const cond = c.cond || 2; let i = 0; for (let t = -150; t < T; t += 200, i++) { if (i % cond === 0) Q.push({ t: t + 260 }); } }
    else if (k === "svt" || k === "vt") { for (let t = 80; t < T; t += rr) Q.push({ t }); if (k === "vt" && c.patrial) for (let t = 30; t < T; t += 60000 / c.patrial) P.push(t); }
    else if (k === "chb") { for (let t = 40; t < T; t += 60000 / (c.patrial || 80)) P.push(t); for (let t = 300; t < T; t += rr) Q.push({ t }); }
    else if (k === "mobitz1") { const seq = c.seq || [200, 290, 350]; let i = 0; const pp = 60000 / (c.patrial || 80);
      for (let t = 20; t < T; t += pp, i++) { P.push(t); const j = i % (seq.length + 1); if (j < seq.length) Q.push({ t: t + seq[j] }); } }
    else if (k === "mobitz2") { const n = c.ratio || 3; let i = 0; const pp = 60000 / (c.patrial || 80);
      for (let t = 20; t < T; t += pp, i++) { P.push(t); if (i % n !== n - 1) Q.push({ t: t + pr }); } }
    return { P, Q };
  }

  function make(c) {
    const L = leads(c), T = 10000, qrs = c.qrs || 90, qt = c.qt || 380, { P, Q } = rhythm(c, T + 600), R = rng((c.seed || 11) + 3);
    const pr = c.pr || 160, k = c.rhythm || "sinus", noise = [];
    for (let i = 0; i < 2600; i++) noise.push((R() - .5) * .012);
    const fph = [R() * 6, R() * 6, R() * 6];
    function v(n, t) {
      const l = L[n]; let y = 0;
      for (const p of P) { const d = t - p; if (d < -40 || d > pr + 20) continue;
        y += l.p * g(d, 45, 18) - (l.pneg || 0) * g(d, 78, 14);
        if (l.prs && k !== "chb") y += l.prs * sig((d - 95) / 6) * (1 - sig((d - pr + 4) / 4)); }
      for (const q of Q) { const d = t - q.t; if (d < -60 || d > qt + 160) continue;
        const w = qrs / 90, rw = (l.rw || 1) * w, sw = (l.sw || 1) * w;
        const sh = l.delta ? 34 : 0;
        y += -l.q * g(d, 9 * w, 5 * w) + l.r * g(d, 32 * w + sh, 11.5 * rw) - l.s * g(d, 58 * w + sh, 9 * sw) + l.rp * g(d, 80 * w, 11 * w);
        if (l.delta) y += l.delta * Math.max(0, Math.min(1, (d + 2) / 62)) * (d < 60 ? 1 : g(d, 60, 16));
        if (l.j) y += l.j * g(d, qrs + 14, 11);
        const tw = l.tw || 34, tp = qt - 95;
        if (l.cove > 0) y += l.st * sig((d - qrs) / 5) * Math.max(0, 1 - (d - qrs) / (tp - qrs + 30));
        else if (l.cove < 0) y += l.st * sig((d - qrs) / 5) * Math.sin(Math.min(Math.PI, Math.max(0, (d - qrs) / (tp - qrs + 50) * Math.PI)));
        else y += l.st * sig((d - qrs) / 5) * (1 - sig((d - tp - 25) / 22));
        y += l.t * (d < tp ? g(d, tp, tw * 1.45) : g(d, tp, tw));
        if (l.u) y += l.u * g(d, qt + 40, 32); }
      if (k === "af") { const a = { II: .05, III: .05, aVF: .05, V1: .08, V2: .05 }[n] || .025;
        y += a * (Math.sin(t * .0396 + fph[0]) + .6 * Math.sin(t * .0509 + fph[1]) + .4 * Math.sin(t * .0295 + fph[2])); }
      if (k === "flutter") { const ph = ((t + 150) % 200 + 200) % 200 / 200, saw = ph < .78 ? -ph / .78 : -1 + (ph - .78) / .22;
        const a = { II: .34, III: .38, aVF: .36, aVR: -.14, aVL: -.1, I: .05, V1: -.16 }[n] || .06; y += a * (saw + .5); }
      return y + noise[Math.floor(Math.abs(t) / 4) % 2600];
    }
    return { v, L };
  }

  const PX = 4, X0 = 26;
  function path(f, lead, t0, t1, x0, y0) {
    let d = ""; for (let t = t0; t <= t1; t += 4) { const x = x0 + (t - t0) * .1, y = y0 - f.v(lead, t) * 40; d += (d ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); } return d;
  }
  function svg(c) {
    const f = make(c), W = X0 + 1000, H = 640;
    const cal = y => `M2 ${y}H8V${y - 40}H18V${y}H24`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="ecg" role="img" aria-label="12-lead ECG"><defs><pattern id="gs" width="${PX}" height="${PX}" patternUnits="userSpaceOnUse"><path d="M${PX} 0H0V${PX}" fill="none" stroke="#F3B8B3" stroke-width=".5"/></pattern><pattern id="gb" width="${PX * 5}" height="${PX * 5}" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="url(#gs)"/><path d="M20 0H0V20" fill="none" stroke="#E07A72" stroke-width="1"/></pattern></defs><rect width="${W}" height="${H}" fill="#FFF8F3"/><rect width="${W}" height="${H}" fill="url(#gb)"/><g fill="none" stroke="#141414" stroke-width="1.35" stroke-linejoin="round">`;
    let lab = "";
    GRID.forEach((row, i) => { const y = 78 + i * 150; s += `<path d="${cal(y)}"/>`;
      row.forEach((n, j) => { const x = X0 + j * 250, t0 = j * 2500; s += `<path d="${path(f, n, t0, t0 + 2496, x, y)}"/>`; if (j) s += `<path d="M${x} ${y - 10}V${y + 10}" stroke-width="1"/>`; lab += `<text x="${x + 5}" y="${y - 44}">${n}</text>`; }); });
    const ys = 78 + 3 * 150; s += `<path d="${cal(ys)}"/><path d="${path(f, c.strip || "II", 0, 9996, X0, ys)}"/>`; lab += `<text x="${X0 + 5}" y="${ys - 44}">${c.strip || "II"}</text>`;
    s += `</g><g font-family="Inter,Arial,sans-serif" font-size="15" font-weight="600" fill="#141414">${lab}<text x="${W - 8}" y="${H - 8}" text-anchor="end" font-size="11" font-weight="400" fill="#7a4a44">25 mm/s &#183; 10 mm/mV &#183; simulated</text></g></svg>`;
    return s;
  }
  window.ECG = { svg, make };
})();
