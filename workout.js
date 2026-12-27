// ===================== Live workout, routines, rest timer, PRs, suggestions =====================

// ---------- starter plans (copy into "my routines" or start directly) ----------
const PLANS = [
  { id: "p-fb-a", n: "Full body A", tag: "Beginner · 3 days/week, alternate A and B", ex: ["leg-press", "chest-press-m", "lat-pulldown", "shoulder-press-m", "leg-curl-seated", "plank"] },
  { id: "p-fb-b", n: "Full body B", tag: "Beginner · 3 days/week, alternate A and B", ex: ["goblet-squat", "seated-row", "db-incline", "hip-thrust-m", "cable-lateral", "crunch"] },
  { id: "p-push", n: "Push", tag: "Chest, shoulders, triceps", ex: ["bench", "db-incline", "db-shoulder-press", "lateral-raise", "tricep-pushdown", "cable-oh-ext"] },
  { id: "p-pull", n: "Pull", tag: "Back, rear shoulders, biceps", ex: ["lat-pulldown", "bb-row", "seated-row", "face-pull", "db-curl", "hammer-curl"] },
  { id: "p-legs", n: "Legs", tag: "Quads, hamstrings, glutes, calves", ex: ["back-squat", "rdl", "leg-press", "leg-curl-seated", "leg-extension", "calf-standing"] },
  { id: "p-fat", n: "Fat-loss circuit", tag: "Full body · short rests · finish with cardio", ex: ["goblet-squat", "pushup", "db-row", "kb-swing", "mountain-climber", "treadmill"] }
];
const PICK_MODES = {};
const isStrength = ex => ex && ex.t === "s";
const heavyZone = ex => ex && (ex.z === "barbell" || ex.z === "plate");
const unitLbl = u => u === "lb" ? "lbs" : "kg";
const fmtW = w => r1(num(w));
const hmOf = ts => { const d = new Date(ts); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const fmtDur = sec => { sec = Math.max(0, Math.round(sec)); const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s2 = sec % 60; return (h ? h + ":" + pad(m) : m) + ":" + pad(s2); };
const e1rm = (kg, r) => r > 0 && kg > 0 ? kg * (1 + Math.min(r, 12) / 30) : 0;   // Epley, capped at 12 reps

// ---------- personal records ----------
// best values before a given date (or before the live session) for one exercise
function bestsBefore(exId, beforeDate) {
  const b = { e1: 0, w: 0, reps: 0, n: 0 };
  Object.keys(S.days).forEach(d => {
    if (beforeDate && d > beforeDate) return;
    S.days[d].entries.forEach(e => {
      if (e.ex !== exId || !e.sets) return;
      b.n++;
      e.sets.forEach(x => { const kg = toKg(x.w, e.wu), r = num(x.r); b.e1 = Math.max(b.e1, e1rm(kg, r)); b.w = Math.max(b.w, kg); b.reps = Math.max(b.reps, r); });
    });
  });
  return b;
}
// all PRs in history, oldest first: [{d, ex, w, r, wu, kind}]
function allPRs() {
  const best = {}, out = [];
  Object.keys(S.days).sort().forEach(d => S.days[d].entries.forEach(e => {
    const ex = exById(e.ex); if (!isStrength(ex) || !e.sets) return;
    const b = best[e.ex] || (best[e.ex] = { e1: 0, w: 0, reps: 0, n: 0 });
    let top = null;
    e.sets.forEach(x => {
      const kg = toKg(x.w, e.wu), r = num(x.r);
      const kind = ex.u ? (r > b.reps && b.n ? (ex.u === "sec" ? "Longest hold" : "Most " + ex.u) : null)
        : kg ? (kg > b.w && b.n ? "Heaviest weight" : e1rm(kg, r) > b.e1 + 0.01 && b.n ? "Best estimated 1-rep max" : null)
        : (r > b.reps && b.n ? "Most reps" : null);
      if (kind && !top) top = { d, ex: e.ex, w: x.w, r, wu: e.wu, kind };
    });
    e.sets.forEach(x => { const kg = toKg(x.w, e.wu), r = num(x.r); b.e1 = Math.max(b.e1, e1rm(kg, r)); b.w = Math.max(b.w, kg); b.reps = Math.max(b.reps, r); });
    b.n++;
    if (top) out.push(top);
  }));
  return out;
}

// ---------- next-target suggestion (double progression) ----------
function lastStrengthEntry(exId, beforeDate) {
  const ds = Object.keys(S.days).sort().reverse();
  for (const d of ds) { if (beforeDate && d > beforeDate) continue; const e = S.days[d].entries.find(x => x.ex === exId && x.sets && x.sets.length); if (e) return { d, e }; }
  return null;
}
function suggestNext(exId, wu) {
  const ex = exById(exId); if (!isStrength(ex)) return null;
  const last = lastStrengthEntry(exId); if (!last) return null;
  const sets = last.e.sets.map(x => ({ w: conv(x.w, last.e.wu || "kg", wu), r: num(x.r) })).filter(x => x.r > 0);
  if (!sets.length) return null;
  if (ex.u === "sec") { const top = Math.max(...sets.map(x => x.r)); return { w: sets[0].w || "", r: top + 5, text: "Hold " + (top + 5) + " s", why: "5 s longer than your best last time" }; }
  if (ex.u === "m") return null;
  const W = Math.max(...sets.map(x => num(x.w)));
  if (!W) { const top = Math.max(...sets.map(x => x.r)); return { w: "", r: top + 1, text: (top + 1) + " reps", why: "1 more rep than your best last time" }; }
  const maxR = Math.max(...sets.map(x => x.r));
  const [lo, hi] = maxR <= 5 ? [3, 5] : heavyZone(ex) ? [6, 10] : [8, 12];
  const atW = sets.filter(x => num(x.w) === W).map(x => x.r);
  const inc = wu === "lb" ? 5 : 2.5;
  if (atW.every(r => r >= hi)) return { w: W + inc, r: lo, text: fmtW(W + inc) + " " + unitLbl(wu) + " × " + lo, why: `You hit ${hi}+ reps on every set at ${fmtW(W)} ${unitLbl(wu)} — add ${inc} ${unitLbl(wu)}` };
  if (atW.some(r => r < lo)) return { w: W, r: lo, text: fmtW(W) + " " + unitLbl(wu) + " × " + lo, why: `Stay at ${fmtW(W)} ${unitLbl(wu)} until you reach ${lo} reps on every set` };
  const target = Math.min(hi, Math.min(...atW) + 1);
  return { w: W, r: target, text: fmtW(W) + " " + unitLbl(wu) + " × " + target, why: `Same weight, 1 more rep — at ${hi} reps on every set you'll move up` };
}

// ---------- live session ----------
function liveName() {
  const L = S.live; if (L.n) return L.n;
  const g = []; L.items.forEach(it => { const ex = exById(it.ex); const n = ex ? (isStrength(ex) ? groupOf(ex) : "Cardio") : null; if (n && !g.includes(n)) g.push(n); });
  return g.length ? (g.length > 3 ? g.slice(0, 3).join(", ") + " +" : g.join(" & ")) : "Workout";
}
function newItem(exId) {
  const ex = exById(exId); if (!ex) return null;
  const wu = (S.unitPref || {})[exId] || "kg";
  const it = { ex: exId, wu };
  if (isStrength(ex)) {
    const last = lastStrengthEntry(exId), sug = suggestNext(exId, wu);
    const n = last ? Math.min(Math.max(last.e.sets.length, 1), 8) : 3;
    it.sets = Array.from({ length: n }, (_, i) => {
      const p = last && last.e.sets[i];
      const w = sug ? sug.w : p ? conv(p.w, last.e.wu || "kg", wu) : "";
      const r = sug ? sug.r : p ? p.r : "";
      return { w: w === 0 ? "" : w, r, done: false };
    });
  } else {
    const prev = exHistory(exId)[0];
    Object.assign(it, { min: prev ? prev.e.min || "" : "", dist: "", speed: prev ? prev.e.speed || "" : "", incline: prev ? prev.e.incline || "" : "", effort: prev ? prev.e.effort ?? 1 : 1, done: false });
  }
  return it;
}
function startWorkout(name, exIds, rid) {
  S.live = { id: uid4().slice(0, 6), n: name || "", start: Date.now(), date: today(), items: exIds.map(newItem).filter(Boolean) };
  if (rid) S.live.rid = rid;
  local.save(); UI.view = "today"; UI.date = today(); UI.sheet = null; render(); scrollTo(0, 0);
}
function lastWorkout() {
  const ds = Object.keys(S.days).filter(d => S.days[d].entries.length).sort().reverse();
  if (!ds.length) return null;
  const d = ds[0], es = S.days[d].entries, wk = es.find(e => e.wk) ? es[es.length - 1].wk : null;
  const list = (wk ? es.filter(e => e.wk === wk) : es).map(e => e.ex).filter((x, i, a) => exById(x) && a.indexOf(x) === i);
  return list.length ? { d, ex: list } : null;
}
const liveSave = () => local.soon();

// ---------- rest timer ----------
const REST = { end: 0, total: 0, rang: true, ctx: null };
function restFor(ex) { const base = num(S.profile.rest) || 90; return ex && heavyZone(ex) ? base + 30 : ex && ex.u === "sec" ? Math.min(base, 60) : base; }
function startRest(sec) { REST.total = sec; REST.end = Date.now() + sec * 1000; REST.rang = false; if (S.live) { S.live.rest = { end: REST.end, total: sec }; liveSave(); } drawRest(); }
function unlockAudio() { try { if (!REST.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) REST.ctx = new C(); } if (REST.ctx && REST.ctx.state === "suspended") REST.ctx.resume(); } catch (e) {} }
function beep() {
  if (S.profile.sound === false) return;
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) {}
  try {
    const c = REST.ctx; if (!c) return;
    [0, 0.25, 0.5].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.0001, c.currentTime + t); g.gain.exponentialRampToValueAtTime(0.3, c.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t + 0.18); o.connect(g).connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + 0.2); });
  } catch (e) {}
}
function drawRest() {
  const el = $("#restbar"); if (!el) return;
  if (!REST.end) { el.innerHTML = ""; return; }
  const left = (REST.end - Date.now()) / 1000;
  if (left <= 0) {
    if (!REST.rang) { REST.rang = true; beep(); }
    if (left < -4) { REST.end = 0; if (S.live) { delete S.live.rest; liveSave(); } el.innerHTML = ""; return; }
    el.innerHTML = `<div class="rest done"><b>Rest over — next set</b><button class="chip" data-act="rest-skip">OK</button></div>`; return;
  }
  const pct = Math.max(0, Math.min(100, left / REST.total * 100));
  el.innerHTML = `<div class="rest"><span class="rest-fill" style="width:${pct}%"></span><span class="lbl">Rest</span><b class="disp" aria-live="off">${fmtDur(left)}</b>
    <span class="actions"><button class="chip" data-act="rest-add" data-n="-15" aria-label="15 seconds less">−15</button><button class="chip" data-act="rest-add" data-n="15" aria-label="15 seconds more">+15</button><button class="chip" data-act="rest-skip">Skip</button></span></div>`;
}
setInterval(() => { if (REST.end) drawRest(); const el = $("#elapsed"); if (el && S.live) el.textContent = fmtDur((Date.now() - S.live.start) / 1000); }, 500);

// ---------- live workout view ----------
function vLive() {
  const L = S.live;
  const pre = bestsCache();
  const items = L.items.map((it, i) => {
    const ex = exById(it.ex); if (!ex) return "";
    const tools = `<span class="itools">
      <button class="chip" data-act="guide" data-ex="${esc(ex.id)}">How to</button>
      ${heavyZone(ex) && !ex.bw ? `<button class="chip" data-act="plates" data-i="${i}">Plates</button>` : ""}
      <button class="chip" data-act="lv-move" data-i="${i}" data-n="-1" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
      <button class="chip" data-act="lv-move" data-i="${i}" data-n="1" aria-label="Move down" ${i === L.items.length - 1 ? "disabled" : ""}>↓</button>
      <button class="chip" data-act="lv-rm" data-i="${i}" aria-label="Remove exercise">✕</button></span>`;
    if (!isStrength(ex)) {
      return `<section class="card li ${it.done ? "isdone" : ""}" id="li${i}">
        <div class="lih"><h3>${esc(ex.n)}</h3>${tools}</div>
        <div class="row3">
          <label class="field"><span>Minutes</span><input type="number" inputmode="numeric" min="0" id="lm${i}" data-li="${i}" data-k="min" value="${esc(it.min)}" placeholder="20"></label>
          <label class="field"><span>Distance km</span><input type="number" inputmode="decimal" step="0.01" min="0" id="ld${i}" data-li="${i}" data-k="dist" value="${esc(it.dist)}" placeholder="—"></label>
          ${ex.t === "tm" ? `<label class="field"><span>Speed km/h</span><input type="number" inputmode="decimal" step="0.1" min="0" id="lv${i}" data-li="${i}" data-k="speed" value="${esc(it.speed)}" placeholder="6.0"></label>` : `<div class="field"><span>Effort</span><select id="le${i}" data-li="${i}" data-k="effort">${EFFORT.map((l, k) => `<option value="${k}" ${(it.effort ?? 1) == k ? "selected" : ""}>${l}</option>`).join("")}</select></div>`}
        </div>
        ${ex.t === "tm" ? `<label class="field" style="max-width:33%"><span>Incline %</span><input type="number" inputmode="decimal" step="0.5" min="0" max="30" id="li-inc${i}" data-li="${i}" data-k="incline" value="${esc(it.incline)}" placeholder="0"></label>` : ""}
        <button class="btn ${it.done ? "ghost" : ""} wide sm" data-act="lv-cdone" data-i="${i}">${it.done ? "✓ Done — tap to undo" : "Mark done"}</button>
      </section>`;
    }
    const last = lastStrengthEntry(it.ex, L.date < today() ? L.date : null);
    const sug = suggestNext(it.ex, it.wu);
    const unit = ex.u || "reps";
    const rows = it.sets.map((x, j) => {
      const p = last && last.e.sets[j];
      const prevTxt = p ? (num(p.w) ? fmtW(conv(p.w, last.e.wu || "kg", it.wu)) + "×" : "") + p.r : "—";
      return `<div class="lset ${x.done ? "isdone" : ""}">
        <span class="n">${j + 1}</span>
        <span class="prev" title="Last time">${esc(prevTxt)}</span>
        <input type="number" inputmode="decimal" step="0.5" min="0" id="w${i}_${j}" data-li="${i}" data-si="${j}" data-k="w" value="${esc(x.w)}" placeholder="${ex.bw ? "+0" : unitLbl(it.wu)}" aria-label="Set ${j + 1} weight">
        <input type="number" inputmode="numeric" min="0" id="r${i}_${j}" data-li="${i}" data-si="${j}" data-k="r" value="${esc(x.r)}" placeholder="${unit === "reps" ? "reps" : unit}" aria-label="Set ${j + 1} ${unit}">
        <button class="tick ${x.done ? "on" : ""}" data-act="lv-tick" data-i="${i}" data-j="${j}" aria-label="${x.done ? "Undo set " + (j + 1) : "Complete set " + (j + 1)}">${x.pr ? "🏆" : "✓"}</button>
      </div>`;
    }).join("");
    const doneN = it.sets.filter(x => x.done).length;
    return `<section class="card li" id="li${i}">
      <div class="lih"><h3>${esc(ex.n)} <span class="lbl">${doneN}/${it.sets.length}</span></h3>${tools}</div>
      ${sug && !it.sets.some(x => x.done) ? `<button class="sugg" data-act="lv-sugg" data-i="${i}"><span><b>Next target: ${esc(sug.text)}</b><small>${esc(sug.why)}</small></span><span class="chip">Apply</span></button>` : ""}
      <div class="lset head"><span>Set</span><span>Last</span><span>${ex.bw ? "+ " : ""}<button class="unitbtn" data-act="lv-unit" data-i="${i}" aria-label="Switch weight unit">${unitLbl(it.wu)} ⇄</button></span><span>${unit === "reps" ? "Reps" : unit === "sec" ? "Sec" : "Metres"}</span><span></span></div>
      ${rows}
      <div class="actions" style="margin-top:6px"><button class="btn ghost sm" data-act="lv-addset" data-i="${i}">+ Add set</button>${it.sets.length > 1 ? `<button class="btn ghost sm" data-act="lv-rmset" data-i="${i}">− Remove last</button>` : ""}</div>
    </section>`;
  }).join("");
  const doneSets = L.items.reduce((a, it) => a + (it.sets ? it.sets.filter(x => x.done).length : it.done ? 1 : 0), 0);
  return `
  <div class="livehead">
    <div><div class="lbl">Workout in progress</div><h1 class="disp" style="font-size:26px">${esc(liveName())}</h1></div>
    <div style="text-align:right"><b class="disp big2" id="elapsed">${fmtDur((Date.now() - L.start) / 1000)}</b><div class="lbl">${doneSets} set${doneSets === 1 ? "" : "s"} done</div></div>
  </div>
  <div class="list">${items || '<div class="empty"><b>No exercises yet</b>Add your first exercise below.</div>'}</div>
  <div class="actions" style="margin-top:14px"><button class="btn wide" style="height:50px" data-act="lv-add">+ Add exercise</button></div>
  <button class="btn ghost wide" style="margin-top:12px;height:50px" data-act="lv-finish">Finish workout</button>
  <div style="text-align:center;margin-top:12px"><button class="chip" data-act="lv-discard">Discard workout</button></div>
  <p class="note">Tap ✓ after each set — the rest timer starts and new personal records are marked with 🏆. Your workout is saved as you go, even if you close the app.</p>`;
}
let _bc = null;
function bestsCache() { return _bc; }

// ---------- sheets ----------
// Quick-pick chips for the logbook (muscle groups use the same mapping as the Progress tab)
const POPULAR = ["bench", "chest-press-m", "lat-pulldown", "seated-row", "shoulder-press-m", "lateral-raise", "db-curl", "tricep-pushdown", "leg-press", "back-squat", "leg-curl-seated", "plank", "treadmill", "elliptical"];
const CHIPS = [["recent", "Recent"], ["popular", "Popular"], ["Chest", "Chest"], ["Back", "Back"], ["Shoulders", "Shoulders"], ["Arms", "Arms"], ["Legs", "Legs"], ["Core", "Core"], ["cardio", "Cardio & classes"], ["all", "All"]];
function recentIds() { const out = []; Object.keys(S.days).sort().reverse().forEach(d => S.days[d].entries.forEach(e => { if (!out.includes(e.ex) && exById(e.ex)) out.push(e.ex); })); return out; }
function pickList(chip, q) {
  q = (q || "").trim().toLowerCase();
  if (q) return allEx().filter(e => (e.n + " " + (e.m || "")).toLowerCase().includes(q));
  if (chip === "recent") return recentIds().slice(0, 12).map(exById);
  if (chip === "popular") return POPULAR.map(exById).filter(Boolean);
  if (chip === "cardio") return allEx().filter(e => !isStrength(e));
  if (chip === "all") return allEx();
  return allEx().filter(e => isStrength(e) && groupOf(e) === chip);
}
function lastLine(id) {
  const ex = exById(id), h = exHistory(id)[0]; if (!h) return esc(ex.m || "");
  return "Last " + esc(fmtShort(h.d)) + ": " + esc(summary(h.e));
}
function logbook(adding) {
  const s = UI.sheet, rec = recentIds().length;
  if (!s.chip) s.chip = rec ? "recent" : "popular";
  const chips = CHIPS.filter(([k]) => k !== "recent" || rec);
  const inLive = id => S.live && S.live.items.some(it => it.ex === id);
  const list = pickList(s.chip, s.q);
  return `
    <input id="sq" type="search" placeholder="Search exercise or muscle…" value="${esc(s.q || "")}" aria-label="Search exercises" style="margin-bottom:10px">
    <div class="chips" role="group" aria-label="Filter exercises">${chips.map(([k, l]) => `<button class="chip ${!s.q && s.chip === k ? "on" : ""}" data-act="qchip" data-c="${k}">${l}</button>`).join("")}</div>
    <div class="qlist">${list.length ? list.map(e => `<button class="qrow" data-act="qpick" data-ex="${esc(e.id)}"><span class="qi">${ICONS[e.z]}</span><span><b>${esc(e.n)}</b><small>${lastLine(e.id)}</small></span><span class="qadd">${inLive(e.id) ? "✓" : "+"}</span></button>`).join("") : '<p class="lbl">No matches. Try another word, or add your own exercise on the Profile tab.</p>'}</div>`;
}
SHEETS.start = () => {
  const s = UI.sheet;
  if (s.adding) return head("Add exercise") + logbook(true);
  const rt = r => `<div class="card rrow"><span><b>${esc(r.n)}</b><small>${esc(r.ex.map(id => (exById(id) || {}).n).filter(Boolean).slice(0, 4).join(", "))}${r.ex.length > 4 ? " +" + (r.ex.length - 4) : ""}</small></span>
     <span class="actions"><button class="btn sm" data-act="rt-start" data-id="${esc(r.id)}">Start</button><button class="btn ghost sm" data-act="rt-edit" data-id="${esc(r.id)}" aria-label="Edit ${esc(r.n)}">Edit</button></span></div>`;
  return head("Start workout") + `<p class="lbl" style="margin:-4px 0 10px">Tap an exercise to start logging. Add more any time.</p>` + logbook(false) + `
    <h3 class="zone-h">My routines</h3>
    <div class="list" style="margin-top:0">${S.routines.length ? S.routines.map(rt).join("") : '<p class="lbl" style="margin:0">Save the exercises you usually do together — start them in one tap.</p>'}</div>
    <button class="btn ghost wide sm" style="margin-top:10px" data-act="rt-new">+ Build my own routine</button>
    <details class="plans"><summary><h3 class="zone-h" style="display:inline">Starter plans</h3> <span class="lbl">· ${PLANS.length} ready-made workouts</span></summary>
    <div class="list" style="margin-top:8px">${PLANS.map(p => `<div class="card rrow"><span><b>${esc(p.n)}</b><small>${esc(p.tag)} · ${p.ex.length} exercises</small></span>
      <span class="actions"><button class="btn sm" data-act="pl-start" data-id="${p.id}">Start</button><button class="btn ghost sm" data-act="pl-save" data-id="${p.id}" aria-label="Save ${esc(p.n)} to my routines">Save</button></span></div>`).join("")}</div>
    <p class="note">Starter plans are general templates. Start with weights you can lift with good form for 8–12 reps.</p></details>`;
};
SHEETS.routine = () => {
  const s = UI.sheet, r = s.r;
  return head(s.isNew ? "New routine" : "Edit routine") + `
    <form id="rtform">
      <label class="field"><span>Name</span><input id="rtname" maxlength="40" required value="${esc(r.n)}" placeholder="e.g. Push day"></label>
      <div class="list" style="margin-top:4px">${r.ex.map((id, i) => { const ex = exById(id); return ex ? `<div class="card rrow"><span><b>${i + 1}. ${esc(ex.n)}</b><small>${esc(ex.m || "")}</small></span><span class="actions">
        <button type="button" class="chip" data-act="rt-mv" data-i="${i}" data-n="-1" aria-label="Move up" ${i ? "" : "disabled"}>↑</button><button type="button" class="chip" data-act="rt-mv" data-i="${i}" data-n="1" aria-label="Move down" ${i < r.ex.length - 1 ? "" : "disabled"}>↓</button><button type="button" class="chip" data-act="rt-rmex" data-i="${i}" aria-label="Remove">✕</button></span></div>` : ""; }).join("") || '<p class="lbl">No exercises yet.</p>'}</div>
      <button type="button" class="btn ghost wide sm" style="margin-top:10px" data-act="rt-addex">+ Add exercise</button>
      <div class="actions" style="margin-top:16px">${s.isNew ? "" : '<button type="button" class="btn danger" data-act="rt-del">Delete</button>'}<button class="btn" type="submit">Save routine</button></div>
    </form>`;
};
SHEETS.finish = () => {
  const L = S.live, sm = liveSummary();
  return head("Finish workout?") + `
    <div class="stats" style="grid-template-columns:repeat(3,1fr);margin-bottom:12px">
      <div class="stat"><b>${fmtDur((Date.now() - L.start) / 1000)}</b><span class="lbl">duration</span></div>
      <div class="stat"><b>${sm.sets}</b><span class="lbl">sets</span></div>
      <div class="stat"><b>${r0(sm.vol)}</b><span class="lbl">kg volume</span></div>
    </div>
    ${sm.prs.length ? `<div class="card" style="margin-bottom:12px"><b style="color:var(--neon)">🏆 ${sm.prs.length} new personal record${sm.prs.length > 1 ? "s" : ""}</b>${sm.prs.map(p => `<div class="hist-row"><span>${esc(p)}</span></div>`).join("")}</div>` : ""}
    ${sm.undone ? `<p class="lbl">${sm.undone} set${sm.undone > 1 ? "s" : ""} not ticked will be left out.</p>` : ""}
    ${sm.sets || sm.cardio ? "" : '<p class="lbl">Nothing is ticked yet — tick the sets you did, or discard the workout.</p>'}
    <label class="agree" style="margin:6px 0 14px"><input type="checkbox" id="saveAsRt" ${UI.sheet.asRt ? "checked" : ""}><span>${L.rid && S.routines.some(r => r.id === L.rid) ? "Update the “" + esc(liveName()) + "” routine with today’s exercises and order" : "Also save these exercises as a routine"}</span></label>
    <div class="actions"><button class="btn ghost" data-act="close">Keep going</button><button class="btn" data-act="lv-save" ${sm.sets || sm.cardio ? "" : "disabled style='opacity:.45'"}>Save workout</button></div>`;
};
SHEETS.plates = () => {
  const s = UI.sheet, u = s.wu, bar = num(s.bar), tgt = num(s.w);
  const plates = u === "lb" ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25];
  let side = (tgt - bar) / 2; const use = [];
  if (side > 0) plates.forEach(p => { while (side >= p - 1e-9) { use.push(p); side -= p; } });
  const step = u === "lb" ? 5 : 2.5, rnd = v => Math.round(v / step) * step;
  const warm = tgt > bar * 1.6 ? [[bar, 10], [rnd(tgt * 0.4), 8], [rnd(tgt * 0.6), 5], [rnd(tgt * 0.8), 3]].filter(([w], i, a) => w >= bar && (i === 0 || w > a[i - 1][0]) && w < tgt) : [];
  return head("Plates & warm-up") + `
    <div class="row2">
      <label class="field"><span>Target weight (${unitLbl(u)})</span><input id="plW" type="number" inputmode="decimal" step="0.5" value="${esc(s.w)}"></label>
      <label class="field"><span>Bar (${unitLbl(u)})</span><select id="plBar">${(u === "lb" ? [45, 35, 25] : [20, 15, 10]).map(b => `<option ${b === bar ? "selected" : ""}>${b}</option>`).join("")}</select></label>
    </div>
    <div class="card" style="margin-bottom:12px"><div class="lbl">Load on EACH side</div>
      ${tgt <= bar ? `<p style="margin:6px 0 0">Just the bar (${bar} ${unitLbl(u)}).</p>` : `<div class="plates">${use.map(p => `<span class="pl" style="--h:${30 + p / plates[0] * 60}px">${p}</span>`).join("")}</div>
      <p style="margin:6px 0 0">${use.length ? esc(use.join(" + ")) + " " + unitLbl(u) : "—"}${side > 1e-6 ? ` <span class="lbl">(${r1(side * 2)} ${unitLbl(u)} can't be made with standard plates)</span>` : ""}</p>`}
    </div>
    ${warm.length ? `<div class="card"><div class="lbl" style="margin-bottom:4px">Suggested warm-up sets</div>${warm.map(([w, r]) => `<div class="hist-row"><span>${w} ${unitLbl(u)}</span><span>× ${r}</span></div>`).join("")}<p class="note">Rest about 1 minute between warm-up sets. Don't tick warm-ups as working sets.</p></div>` : ""}`;
};

// ---------- actions ----------
const liveItem = t => S.live && S.live.items[+t.dataset.i];
Object.assign(ACTIONS, {
  "start": () => { if (S.live) { UI.view = "today"; render(); return; } openSheet({ kind: "start" }); },
  "rt-repeat": () => { const lw = lastWorkout(); if (lw) startWorkout("Repeat of " + fmtShort(lw.d), lw.ex); },
  "rt-empty": () => startWorkout("Workout", []),
  "rt-start": t => { const r = S.routines.find(x => x.id === t.dataset.id); if (r) startWorkout(r.n, r.ex, r.id); },
  "pl-start": t => { const p = PLANS.find(x => x.id === t.dataset.id); if (p) startWorkout(p.n, p.ex); },
  "pl-save": t => { const p = PLANS.find(x => x.id === t.dataset.id); if (!p) return; S.routines.push({ id: "r" + uid4().slice(0, 5), n: p.n, ex: p.ex.slice() }); local.save(); renderSheet(); toast("Saved to your routines"); },
  "rt-new": () => openSheet({ kind: "routine", isNew: true, r: { id: "r" + uid4().slice(0, 5), n: "", ex: [] } }),
  "rt-edit": t => { const r = S.routines.find(x => x.id === t.dataset.id); if (r) openSheet({ kind: "routine", r: JSON.parse(JSON.stringify(r)) }); },
  "rt-mv": (t, s) => { const i = +t.dataset.i, j = i + +t.dataset.n, a = s.r.ex; if (j < 0 || j >= a.length) return; s.r.n = ($("#rtname") || {}).value ?? s.r.n; [a[i], a[j]] = [a[j], a[i]]; renderSheet(); },
  "rt-rmex": (t, s) => { s.r.n = ($("#rtname") || {}).value ?? s.r.n; s.r.ex.splice(+t.dataset.i, 1); renderSheet(); },
  "rt-addex": (t, s) => { s.r.n = ($("#rtname") || {}).value ?? s.r.n; openSheet({ kind: "pick", q: "", focus: false, mode: "routine", back: s }); },
  "rt-del": (t, s) => { const id = s.r.id; confirm("Delete routine?", "“" + (s.r.n || "Routine") + "” will be removed. Your logged workouts stay.", () => { S.routines = S.routines.filter(x => x.id !== id); local.save(); openSheet({ kind: "start" }); }); },
  "lv-add": () => openSheet({ kind: "start", adding: true }),
  "qchip": (t, s) => { s.chip = t.dataset.c; s.q = ""; renderSheet(); const l = document.querySelector(".sheet"); if (l) l.scrollTop = 0; },
  "qpick": t => {
    const id = t.dataset.ex;
    if (S.live) {
      const k = S.live.items.findIndex(it => it.ex === id);
      if (k < 0) { const it = newItem(id); if (it) S.live.items.push(it); local.save(); }
      UI.sheet = null; render(); jumpTo(k < 0 ? S.live.items.length - 1 : k); return;
    }
    startWorkout("", [id]); jumpTo(0);
  },
  "lv-move": t => { const L = S.live, i = +t.dataset.i, j = i + +t.dataset.n; if (j < 0 || j >= L.items.length) return; [L.items[i], L.items[j]] = [L.items[j], L.items[i]]; local.save(); render(); },
  "lv-rm": t => { const i = +t.dataset.i, it = S.live.items[i], ex = exById(it.ex); confirm("Remove exercise?", "Remove " + (ex ? ex.n : "this exercise") + " from this workout?", () => { S.live.items.splice(i, 1); local.save(); UI.sheet = null; render(); }, "Remove"); },
  "lv-addset": t => { const it = liveItem(t), l = it.sets[it.sets.length - 1] || { w: "", r: "" }; it.sets.push({ w: l.w, r: l.r, done: false }); local.save(); render(); },
  "lv-rmset": t => { const it = liveItem(t); if (it.sets.length > 1) it.sets.pop(); local.save(); render(); },
  "lv-unit": t => { const it = liveItem(t), to = it.wu === "lb" ? "kg" : "lb"; it.sets.forEach(x => x.w = conv(x.w, it.wu, to)); it.wu = to; S.unitPref[it.ex] = to; local.save(); render(); },
  "lv-sugg": t => { const it = liveItem(t), sg = suggestNext(it.ex, it.wu); if (!sg) return; it.sets.forEach(x => { if (!x.done) { x.w = sg.w; x.r = sg.r; } }); local.save(); render(); toast("Target applied to all sets"); },
  "lv-tick": t => {
    unlockAudio();
    const it = liveItem(t), j = +t.dataset.j, x = it.sets[j], ex = exById(it.ex);
    if (x.done) { x.done = false; delete x.pr; delete x.at; local.save(); render(); return; }
    if (!(num(x.r) > 0)) { toast("Enter the " + (ex.u || "reps") + " first"); const f = $("#r" + t.dataset.i + "_" + j); if (f) f.focus(); return; }
    x.done = true; x.at = Date.now();
    // PR check against history before this session + earlier sets this session
    const b = bestsBefore(it.ex, null);
    S.live.items.forEach(o => { if (o.ex !== it.ex) return; o.sets.forEach(y => { if (y !== x && y.done) { const kg = toKg(y.w, o.wu), r = num(y.r); b.e1 = Math.max(b.e1, e1rm(kg, r)); b.w = Math.max(b.w, kg); b.reps = Math.max(b.reps, r); } }); });
    const kg = toKg(x.w, it.wu), r = num(x.r);
    let msg = null;
    if (b.n) {
      if (ex.u) { if (r > b.reps) msg = (ex.u === "sec" ? "Longest hold: " + r + " s" : "Most " + ex.u + ": " + r); }
      else if (kg) { if (kg > b.w + 1e-9) msg = "Heaviest ever: " + fmtW(x.w) + " " + unitLbl(it.wu) + " × " + r; else if (e1rm(kg, r) > b.e1 + 0.01) msg = "Best set ever: " + fmtW(x.w) + " " + unitLbl(it.wu) + " × " + r; }
      else if (r > b.reps) msg = "Most reps: " + r;
    }
    if (msg) { x.pr = msg; toast("🏆 New PR! " + ex.n + " — " + msg); try { if (navigator.vibrate) navigator.vibrate(80); } catch (e) {} }
    local.save(); render();
    startRest(restFor(ex));
  },
  "lv-cdone": t => { const it = liveItem(t); if (!it.done && !(num(it.min) > 0)) { toast("Enter the minutes first"); return; } it.done = !it.done; if (it.done) it.at = Date.now(); local.save(); render(); },
  "lv-finish": () => openSheet({ kind: "finish" }),
  "lv-discard": () => confirm("Discard workout?", "Nothing from this workout will be saved.", () => { S.live = null; REST.end = 0; drawRest(); local.save(); UI.sheet = null; render(); toast("Workout discarded"); }, "Discard"),
  "lv-save": () => saveLive(),
  "rest-add": t => { if (!REST.end) return; REST.end += +t.dataset.n * 1000; REST.total = Math.max(REST.total, (REST.end - Date.now()) / 1000); if (REST.end < Date.now() + 1000) REST.end = Date.now() + 1000; drawRest(); },
  "rest-skip": () => { REST.end = 0; if (S.live) { delete S.live.rest; liveSave(); } drawRest(); },
  "plates": t => { const it = liveItem(t), top = it.sets.reduce((m, x) => Math.max(m, num(x.w)), 0); openSheet({ kind: "plates", wu: it.wu, w: top || (it.wu === "lb" ? 135 : 60), bar: it.wu === "lb" ? 45 : 20 }); }
});
function jumpTo(i) {
  setTimeout(() => { const el = $("#li" + i); if (!el) return; el.scrollIntoView({ block: "start" }); scrollBy(0, -70); const f = el.querySelector("input"); if (f && !f.value) f.focus({ preventScroll: true }); }, 60);
}
PICK_MODES.live = id => { const it = newItem(id); if (it) S.live.items.push(it); local.save(); UI.sheet = null; render(); setTimeout(() => { const el = $("#li" + (S.live.items.length - 1)); if (el) el.scrollIntoView({ block: "center" }); }, 50); };
PICK_MODES.routine = (id, s) => { const back = s.back; if (!back.r.ex.includes(id)) back.r.ex.push(id); openSheet(back); };

SUBMITS.rtform = () => {
  const s = UI.sheet, r = s.r; r.n = $("#rtname").value.trim() || "Routine";
  if (!r.ex.length) { toast("Add at least one exercise"); return; }
  const i = S.routines.findIndex(x => x.id === r.id);
  if (i >= 0) S.routines[i] = r; else S.routines.push(r);
  local.save(); openSheet({ kind: "start" }); toast("Routine saved");
};
INPUTS.push((t, s) => {
  if (t.id === "sq" && s && s.kind === "start") { s.q = t.value; const pos = t.selectionStart; renderSheet(); const f = $("#sq"); if (f) { f.focus(); try { f.setSelectionRange(pos, pos); } catch (e) {} } return true; }
  if (t.dataset.li != null && S.live) {
    const it = S.live.items[+t.dataset.li]; if (!it) return true;
    if (t.dataset.si != null) it.sets[+t.dataset.si][t.dataset.k] = t.value;
    else it[t.dataset.k] = t.dataset.k === "effort" ? +t.value : t.value;
    liveSave(); return true;
  }
  if (t.id === "saveAsRt" && s) { s.asRt = t.checked; return true; }
  if ((t.id === "plW" || t.id === "plBar") && s && s.kind === "plates") { s.w = $("#plW").value; s.bar = $("#plBar").value; const pos = t.id === "plW" ? t.selectionStart : null; renderSheet(); const f = $("#" + t.id); if (f) { f.focus(); if (pos != null) try { f.setSelectionRange(pos, pos); } catch (e) {} } return true; }
  return false;
});
document.addEventListener("change", ev => { const t = ev.target; if (t.dataset && t.dataset.li != null && t.tagName === "SELECT" && S.live) { S.live.items[+t.dataset.li][t.dataset.k] = +t.value; liveSave(); } if (t.id === "plBar" && UI.sheet && UI.sheet.kind === "plates") { UI.sheet.bar = t.value; renderSheet(); } });

// ---------- saving a finished workout ----------
function liveSummary() {
  const L = S.live; let sets = 0, vol = 0, undone = 0, cardio = 0; const prs = [];
  L.items.forEach(it => {
    const ex = exById(it.ex); if (!ex) return;
    if (it.sets) it.sets.forEach(x => { if (x.done) { sets++; if (!ex.u) vol += toKg(x.w, it.wu) * num(x.r); if (x.pr) prs.push(ex.n + " — " + x.pr); } else if (num(x.r) > 0) undone++; });
    else if (it.done) cardio++;
  });
  return { sets, vol, undone, cardio, prs };
}
function saveLive() {
  const L = S.live, sm = liveSummary(), s = UI.sheet;
  if (!sm.sets && !sm.cardio) return;
  const dur = (Date.now() - L.start) / 60000;
  const cardioMin = L.items.reduce((a, it) => a + (it.done && !it.sets ? num(it.min) : 0), 0);
  const strMin = Math.max(0, dur - cardioMin);
  const day = S.days[L.date] || (S.days[L.date] = { entries: [] });
  L.items.forEach(it => {
    const ex = exById(it.ex); if (!ex) return;
    if (it.sets) {
      const done = it.sets.filter(x => x.done && num(x.r) > 0); if (!done.length) return;
      const e = { ex: it.ex, time: hmOf(done[0].at || L.start), sets: done.map(x => ({ w: num(x.w), r: num(x.r) })), wu: it.wu === "lb" ? "lb" : "kg", effort: 1, wk: L.id };
      if (strMin >= 5 && sm.sets) e.min = Math.round(strMin * done.length / sm.sets * 10) / 10;
      day.entries.push(e);
    } else if (it.done) {
      day.entries.push({ ex: it.ex, time: hmOf(it.at || L.start), min: num(it.min), dist: num(it.dist), speed: num(it.speed), incline: num(it.incline), effort: it.effort ?? 1, wk: L.id });
    }
  });
  if (s && s.asRt) {
    const ids = L.items.map(it => it.ex).filter((x, i, a) => a.indexOf(x) === i), own = L.rid && S.routines.find(r => r.id === L.rid);
    if (own) own.ex = ids; else S.routines.push({ id: "r" + uid4().slice(0, 5), n: liveName(), ex: ids });
  }
  const name = L.n; S.live = null; REST.end = 0; drawRest();
  local.save(); UI.sheet = null; UI.view = "today"; UI.date = L.date; render(); scrollTo(0, 0);
  toast("Workout saved · " + sm.sets + " set" + (sm.sets === 1 ? "" : "s") + (sm.prs.length ? " · 🏆 " + sm.prs.length + " PR" + (sm.prs.length > 1 ? "s" : "") : ""));
}

// ---------- hooks into the base app ----------
AFTER.push(() => {
  const bar = $("#livebar"); if (!bar) return;
  bar.innerHTML = S.live && !(UI.view === "today") ? `<button class="livebar" data-act="start"><span>● Workout in progress · <b id="elapsed2">${fmtDur((Date.now() - S.live.start) / 1000)}</b></span><span>Resume ›</span></button>` : "";
  if (S.live && S.live.rest && !REST.end && S.live.rest.end > Date.now() - 4000) { REST.end = S.live.rest.end; REST.total = S.live.rest.total; REST.rang = S.live.rest.end < Date.now(); }
  drawRest();
});
setInterval(() => { const el = $("#elapsed2"); if (el && S.live) el.textContent = fmtDur((Date.now() - S.live.start) / 1000); }, 1000);
