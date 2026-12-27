// ===================== Progress: weekly goal, streak, report card, muscles, strength charts, PRs =====================

const weekStart = d => addDays(d, -((parse(d).getDay() + 6) % 7));          // Monday
const weekDays = ws => Array.from({ length: 7 }, (_, i) => addDays(ws, i));
const workoutDay = d => !!(S.days[d] && S.days[d].entries.length);
const goalPerWeek = () => Math.min(7, Math.max(1, num(S.profile.goalWk) || 3));
const fmtRange = ws => fmtShort(ws) + " – " + fmtShort(addDays(ws, 6));

function streakWeeks() {
  // consecutive weeks meeting the goal; the current week counts once met, and doesn't break the streak while in progress
  let ws = weekStart(today()), n = 0;
  const met = w => weekDays(w).filter(workoutDay).length >= goalPerWeek();
  if (met(ws)) n++;
  ws = addDays(ws, -7);
  while (met(ws)) { n++; ws = addDays(ws, -7); }
  return n;
}
function avgWeight(from, to) { const v = Object.keys(S.weights).filter(d => d >= from && d <= to).map(d => S.weights[d]); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; }
function weekReport(ws) {
  const days = weekDays(ws), we = days[6];
  let sets = 0, vol = 0, kcal = 0, min = 0, n = 0;
  days.forEach(d => { if (!workoutDay(d)) return; n++; const s = daySum(d); sets += s.sets; vol += s.vol; kcal += s.kcal; min += s.min; });
  const prs = allPRs().filter(p => p.d >= ws && p.d <= we);
  const wNow = avgWeight(ws, we), wPrev = avgWeight(addDays(ws, -7), addDays(ws, -1));
  const mk = Object.keys(S.meas || {}).sort();
  const mIn = mk.filter(d => d >= ws && d <= we).pop(), mBefore = mk.filter(d => d < ws).pop();
  const waist = mIn && mBefore && S.meas[mIn].waist && S.meas[mBefore].waist ? S.meas[mIn].waist - S.meas[mBefore].waist : null;
  return { ws, we, n, sets, vol, kcal, min, prs, wNow, wCh: wNow != null && wPrev != null ? wNow - wPrev : null, waist };
}

// muscle groups from each exercise's "muscles" text
const GROUPS = [["Chest", /chest|pec/i], ["Back", /lat|back|trap|rhomb/i], ["Shoulders", /shoulder|delt/i], ["Arms", /bicep|tricep|forearm|brachialis|grip/i], ["Legs", /quad|hamstring|glute|calf|calves|adductor|thigh|hip|legs/i], ["Core", /abs|core|oblique/i]];
function groupOf(ex) { const m = (ex && ex.m) || ""; const first = m.split(",")[0]; for (const [g, re] of GROUPS) if (re.test(first)) return g; for (const [g, re] of GROUPS) if (re.test(m)) return g; return null; }
function muscleSets(ws) {
  const out = Object.fromEntries(GROUPS.map(([g]) => [g, 0]));
  weekDays(ws).forEach(d => (S.days[d] ? S.days[d].entries : []).forEach(e => { const ex = exById(e.ex); if (!isStrength(ex)) return; const g = groupOf(ex); if (g) out[g] += (e.sets || []).length; }));
  return out;
}
function strengthSeries(exId) {
  const pts = [];
  Object.keys(S.days).sort().forEach(d => S.days[d].entries.forEach(e => {
    if (e.ex !== exId || !e.sets) return;
    const best = Math.max(...e.sets.map(x => e1rm(toKg(x.w, e.wu), num(x.r))));
    const top = Math.max(...e.sets.map(x => toKg(x.w, e.wu)));
    const reps = Math.max(...e.sets.map(x => num(x.r)));
    pts.push({ d, e1: best, top, reps });
  }));
  return pts;
}
function loggedStrength() {
  const c = {};
  Object.keys(S.days).forEach(d => S.days[d].entries.forEach(e => { const ex = exById(e.ex); if (isStrength(ex) && !ex.u) c[e.ex] = (c[e.ex] || 0) + 1; }));
  return Object.keys(c).sort((a, b) => c[b] - c[a]);
}

VIEWS.progress = () => {
  const ws = weekStart(today()), days = weekDays(ws), done = days.filter(workoutDay).length, goal = goalPerWeek(), streak = streakWeeks();
  const which = UI.repWeek === "last" ? addDays(ws, -7) : ws, rep = weekReport(which);
  const ms = muscleSets(which), mmax = Math.max(20, ...Object.values(ms));
  const ids = loggedStrength(); if (!UI.prog || !ids.includes(UI.prog)) UI.prog = ids[0] || null;
  const prs = allPRs().slice(-8).reverse();
  const dayL = ["M", "T", "W", "T", "F", "S", "S"];
  const ch = (v, unit, good) => v == null ? "—" : `<span style="color:${(good === "down" ? v < 0 : v > 0) ? "var(--neon)" : "var(--ink)"}">${v > 0 ? "+" : ""}${r1(v)} ${unit}</span>`;
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Progress</h1>
  <section class="hero">
    <div><div class="lbl">This week</div><div class="big">${done}<span style="font-size:.45em;color:var(--mute)"> / ${goal}</span></div><div class="lbl">workouts · goal ${goal} a week <button class="chip" data-act="goal-edit" style="height:28px;font-size:13px">Change</button></div>
      <div class="wkdots">${days.map((d, i) => `<span class="${workoutDay(d) ? "on" : ""} ${d === today() ? "now" : ""}" title="${esc(fmtShort(d))}">${dayL[i]}</span>`).join("")}</div></div>
    <div class="stats"><div class="stat"><b>${streak ? "🔥 " + streak : "0"}</b><span class="lbl">week streak</span></div>
      <div class="stat"><b>${Math.max(0, goal - done)}</b><span class="lbl">to go this week</span></div>
      <div class="stat"><b>${Object.keys(S.days).filter(workoutDay).length}</b><span class="lbl">workouts all time</span></div>
      <div class="stat"><b>${allPRs().length}</b><span class="lbl">PRs all time</span></div></div>
  </section>

  <section class="card" style="margin-top:14px">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap"><h3 style="font-size:20px">Weekly report</h3>
      <div class="seg" style="grid-template-columns:1fr 1fr;margin:0;min-width:210px"><button data-act="rep-week" data-w="this" class="${UI.repWeek !== "last" ? "on" : ""}">This week</button><button data-act="rep-week" data-w="last" class="${UI.repWeek === "last" ? "on" : ""}">Last week</button></div></div>
    <p class="lbl" style="margin:6px 0 10px">${esc(fmtRange(which))}</p>
    <div class="repgrid">
      <div><b>${rep.n}</b><span>workouts</span></div><div><b>${rep.sets}</b><span>sets</span></div><div><b>${r0(rep.vol)}</b><span>kg lifted</span></div>
      <div><b>${r0(rep.kcal)}</b><span>kcal in workouts</span></div><div><b>${rep.prs.length}</b><span>new PRs</span></div><div><b>${r0(rep.min)}</b><span>active min</span></div>
      <div><b>${ch(rep.wCh, "kg", S.profile.goal && rep.wNow != null && num(S.profile.goal) > rep.wNow ? "up" : "down")}</b><span>avg weight vs week before</span></div>
      <div><b>${ch(rep.waist == null ? null : mUnit() === "in" ? rep.waist / CM_IN : rep.waist, mUnit(), "down")}</b><span>waist change</span></div>
    </div>
    <button class="btn ghost wide sm" style="margin-top:12px" data-act="rep-share">Share report card</button>
  </section>

  <section class="card" style="margin-top:14px">
    <h3 style="font-size:20px">Sets per muscle group</h3>
    <p class="lbl" style="margin:4px 0 10px">${esc(fmtRange(which))} · about 10–20 hard sets per muscle group a week works well for most people</p>
    ${GROUPS.map(([g]) => `<div class="mrow"><span>${g}</span><span class="mbar"><i style="width:${ms[g] / mmax * 100}%"></i><em style="left:${10 / mmax * 100}%"></em><em style="left:${20 / mmax * 100}%"></em></span><b>${ms[g]}</b></div>`).join("")}
  </section>

  <section class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:8px">Strength progress</h3>
    ${UI.prog ? `<select id="progSel" aria-label="Exercise">${ids.map(id => `<option value="${esc(id)}" ${id === UI.prog ? "selected" : ""}>${esc(exById(id).n)}</option>`).join("")}</select>
      ${progStats(UI.prog)}<svg id="pchart" class="chart" role="img" aria-label="Estimated 1-rep max over time"></svg>
      <p class="note">Line = best estimated 1-rep max each session (Epley formula). Dots = heaviest weight lifted.</p>` : '<p class="lbl">Log a few strength workouts and your progress charts appear here.</p>'}
  </section>

  <section class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:6px">Recent personal records</h3>
    ${prs.length ? prs.map(p => `<div class="hist-row"><span>🏆 <b>${esc((exById(p.ex) || {}).n || "")}</b><br><span class="lbl">${esc(p.kind)} · ${esc(fmtShort(p.d))}</span></span><span>${num(p.w) ? esc(fmtW(p.w) + " " + unitLbl(p.wu) + " × ") : ""}${esc(p.r)}</span></div>`).join("") : '<p class="lbl" style="margin:0">Beat a previous best and it shows up here.</p>'}
  </section>

  ${vHistory().replace('<h1 style="font-size:32px;margin:4px 0 12px">History</h1>', '<h3 class="zone-h" style="font-size:20px;color:var(--ink)">History</h3>')}`;
};
function progStats(id) {
  const pts = strengthSeries(id); if (!pts.length) return "";
  const u = (S.unitPref || {})[id] === "lb" ? "lb" : "kg", sh = kg => u === "lb" ? r1(kg / LB) : r1(kg);
  const best = Math.max(...pts.map(p => p.e1)), top = Math.max(...pts.map(p => p.top)), first = pts[0].e1, last = pts[pts.length - 1].e1;
  return `<div class="repgrid" style="margin-top:10px"><div><b>${sh(best)}</b><span>best est. 1RM (${unitLbl(u)})</span></div><div><b>${sh(top)}</b><span>heaviest (${unitLbl(u)})</span></div>
    <div><b>${pts.length}</b><span>sessions</span></div><div><b style="color:${last >= first ? "var(--neon)" : "var(--ink)"}">${first ? (last >= first ? "+" : "") + r0((last - first) / first * 100) + "%" : "—"}</b><span>since first session</span></div></div>`;
}
function drawProg() {
  const svg = $("#pchart"); if (!svg || !UI.prog) return;
  const draw = () => {
    const pts = strengthSeries(UI.prog), W = svg.clientWidth || 600, H = 220, P = { l: 44, r: 12, t: 14, b: 26 };
    const u = (S.unitPref || {})[UI.prog] === "lb" ? "lb" : "kg", cv = kg => u === "lb" ? kg / LB : kg;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" fill="#8d9a8b" text-anchor="middle" font-size="14">Two or more sessions draw a trend</text>`; return; }
    const vals = pts.flatMap(p => [cv(p.e1), cv(p.top)]).filter(Boolean); let lo = Math.min(...vals), hi = Math.max(...vals); if (hi - lo < 2) { lo -= 1; hi += 1; } lo = Math.max(0, lo - (hi - lo) * 0.1);
    const t0 = parse(pts[0].d).getTime(), t1 = parse(pts[pts.length - 1].d).getTime();
    const x = d => P.l + (W - P.l - P.r) * ((parse(d).getTime() - t0) / Math.max(1, t1 - t0)), y = v => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo));
    const ticks = [lo, (lo + hi) / 2, hi];
    svg.innerHTML = ticks.map(t => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}" stroke="#1e2b1c"/><text x="${P.l - 6}" y="${y(t) + 4}" fill="#8d9a8b" font-size="11" text-anchor="end">${r0(t)}</text>`).join("")
      + pts.map(p => p.top ? `<circle cx="${x(p.d)}" cy="${y(cv(p.top))}" r="3" fill="#4f7a56"/>` : "").join("")
      + `<polyline points="${pts.filter(p => p.e1).map(p => x(p.d).toFixed(1) + "," + y(cv(p.e1)).toFixed(1)).join(" ")}" fill="none" stroke="#86d993" stroke-width="2.5"/>`
      + `<text x="${P.l}" y="${H - 6}" fill="#8d9a8b" font-size="11">${esc(fmtShort(pts[0].d))}</text><text x="${W - P.r}" y="${H - 6}" fill="#8d9a8b" font-size="11" text-anchor="end">${esc(fmtShort(pts[pts.length - 1].d))}</text>`;
  };
  draw(); if (window.ResizeObserver) { const ro = new ResizeObserver(draw); ro.observe(svg); }
}
AFTER.push(() => { if (UI.view === "progress") drawProg(); });
document.addEventListener("change", ev => { if (ev.target.id === "progSel") { UI.prog = ev.target.value; render(); } });

SHEETS.goal = () => head("Weekly workout goal") + `<p class="lbl" style="margin-top:0">How many days a week do you want to train? Hitting it keeps your streak going.</p>
  <div class="goalpick">${[1, 2, 3, 4, 5, 6, 7].map(n => `<button class="${n === goalPerWeek() ? "on" : ""}" data-act="goal-set" data-n="${n}">${n}</button>`).join("")}</div>
  <p class="note">3–4 days a week is a great, sustainable target for most people.</p>`;
Object.assign(ACTIONS, {
  "goal-edit": () => openSheet({ kind: "goal" }),
  "goal-set": t => { S.profile.goalWk = +t.dataset.n; local.save(); UI.sheet = null; render(); toast("Goal: " + t.dataset.n + " workouts a week"); },
  "rep-week": t => { UI.repWeek = t.dataset.w; render(); },
  "rep-share": () => shareReport()
});

// ---------- shareable report card image (drawn locally, nothing is uploaded) ----------
async function shareReport() {
  const ws = UI.repWeek === "last" ? addDays(weekStart(today()), -7) : weekStart(today()), r = weekReport(ws);
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const g = c.getContext("2d");
  try { await document.fonts.ready; } catch (e) {}
  const F = (w, s, f) => `${w} ${s}px ${f === "d" ? "Oxanium" : "Inter"}, system-ui, sans-serif`;
  g.fillStyle = "#030503"; g.fillRect(0, 0, 1080, 1350);
  const grd = g.createRadialGradient(0, 0, 10, 0, 0, 1100); grd.addColorStop(0, "#132116"); grd.addColorStop(1, "#030503"); g.fillStyle = grd; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#86d993"; g.font = F(800, 64, "d"); g.fillText("GYM", 80, 140); const gw = g.measureText("GYM").width; g.fillStyle = "#e3ebe2"; g.fillText("LOG", 80 + gw, 140);
  g.fillStyle = "#8d9a8b"; g.font = F(500, 36); g.fillText("Weekly report · " + fmtRange(ws), 80, 205);
  g.fillStyle = "#86d993"; g.font = F(800, 230, "d"); g.fillText(String(r.n), 80, 460); const nw = g.measureText(String(r.n)).width;
  g.fillStyle = "#e3ebe2"; g.font = F(600, 52, "d"); g.fillText(r.n === 1 ? "workout" : "workouts", 100 + nw, 400); g.fillStyle = "#8d9a8b"; g.font = F(500, 34); g.fillText("goal " + goalPerWeek() + " a week" + (streakWeeks() ? "  ·  🔥 " + streakWeeks() + "-week streak" : ""), 100 + nw, 455);
  const cells = [[r.sets, "sets"], [r0(r.vol), "kg lifted"], [r0(r.kcal), "kcal burned"], [r.prs.length, "new PRs"], [r0(r.min), "active minutes"],
    [r.wCh == null ? "—" : (r.wCh > 0 ? "+" : "") + r1(r.wCh) + " kg", "avg weight change"]];
  cells.forEach(([v, l], i) => { const x = 80 + (i % 2) * 470, y = 560 + Math.floor(i / 2) * 190; g.fillStyle = "#0b100b"; g.strokeStyle = "#1e2b1c"; g.lineWidth = 3; g.beginPath(); g.roundRect ? g.roundRect(x, y, 440, 160, 28) : g.rect(x, y, 440, 160); g.fill(); g.stroke(); g.fillStyle = "#e3ebe2"; g.font = F(700, 64, "d"); g.fillText(String(v), x + 34, y + 85); g.fillStyle = "#8d9a8b"; g.font = F(500, 30); g.fillText(l, x + 34, y + 132); });
  g.fillStyle = "#8d9a8b"; g.font = F(500, 30); g.fillText(r.prs.length ? (pr => "Latest PR: " + ((exById(pr.ex) || {}).n || "") + " " + (num(pr.w) ? fmtW(pr.w) + " " + unitLbl(pr.wu) + " × " : "") + pr.r)(r.prs[r.prs.length - 1]) : "Tracked with GymLog — free, private gym tracker", 80, 1250);
  const blob = await new Promise(res => c.toBlob(res, "image/png"));
  const file = new File([blob], "gymlog-week-" + ws + ".png", { type: "image/png" });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "My GymLog week" }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); toast("Report card saved");
}
