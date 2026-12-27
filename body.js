// ===================== Body: maintenance calories, weight trend, backup, install, settings =====================

// Activity levels as on calculator.net's calorie calculator (multipliers range 1.2–1.95)
const ACT = [
  ["sed", "Sedentary", "Little or no exercise, desk job", 1.2],
  ["light", "Light", "Exercise 1–3 times a week", 1.375],
  ["mod", "Moderate", "Exercise 4–5 times a week", 1.465],
  ["active", "Active", "Daily exercise, or intense 3–4 times a week", 1.55],
  ["very", "Very active", "Intense exercise 6–7 times a week", 1.725],
  ["extra", "Extra active", "Very intense daily exercise, or a physical job", 1.9]
];
// ~7,700 kcal per kg of body fat → kcal per day for each weekly rate
const GOALS = [
  ["lose3", "Lose 0.75 kg a week", -825], ["lose2", "Lose 0.5 kg a week", -550], ["lose1", "Lose 0.25 kg a week", -275],
  ["keep", "Maintain weight", 0], ["gain1", "Gain 0.25 kg a week", 275], ["gain2", "Gain 0.5 kg a week", 550]
];
const actOf = k => ACT.find(a => a[0] === k) || null;
function bmrInfo(date) {
  const p = S.profile, w = bodyKg(date), h = num(p.height), a = num(p.age), bf = num(p.bf);
  if (bf > 3 && bf < 70) return { v: 370 + 21.6 * (1 - bf / 100) * w, how: "Katch-McArdle (uses your body fat %)" };
  if (!h || !a || !p.sex) return { v: 0 };
  return { v: 10 * w + 6.25 * h - 5 * a + (p.sex === "m" ? 5 : -161), how: "Mifflin-St Jeor" };
}
// Logged training days per week over the last 4 full weeks → suggested activity level
function loggedActivity() {
  const ws = weekStart(today()); let n = 0;
  for (let k = 1; k <= 4; k++) n += weekDays(addDays(ws, -7 * k)).filter(workoutDay).length;
  const perWk = n / 4, key = perWk < 1 ? "sed" : perWk < 3.5 ? "light" : perWk < 5.5 ? "mod" : "very";
  return { perWk, key, enough: Object.keys(S.days).filter(workoutDay).length >= 4 };
}
// Today's total: resting (BMR) + everyday movement (BMR × 0.2) + workouts (net of the resting part already counted)
function dayTotal(date) {
  const b = bmrInfo(date).v; if (!b) return null;
  const kg = bodyKg(date); let net = 0;
  (S.days[date] ? S.days[date].entries : []).forEach(e => { const ex = exById(e.ex); net += Math.max(0, metOf(e, ex) - 1) * kg * minutesOf(e, ex) / 60; });
  return { bmr: b, life: b * 0.2, work: net, total: b * 1.2 + net };
}

function calorieCard() {
  const p = S.profile, info = bmrInfo(today()), act = actOf(p.act), la = loggedActivity(), kg = bodyKg(today());
  const hasW = Object.keys(S.weights).length > 0;
  let out = "";
  if (info.v && act) {
    const maint = info.v * act[3], goal = GOALS.find(g => g[0] === (p.cgoal || "keep")) || GOALS[3];
    const floor = p.sex === "f" ? 1200 : 1500;
    const target = maint + goal[2], low = goal[2] < 0 && target < floor;
    out = `<div class="calout">
      <div><span class="lbl">Maintenance</span><b class="disp">${r0(maint)}</b><span class="lbl">kcal a day to stay at ${r1(kg)} kg</span></div>
      <div><span class="lbl">${esc(goal[1])}</span><b class="disp" style="color:var(--neon)">${r0(Math.max(target, goal[2] < 0 ? floor : 0))}</b><span class="lbl">kcal a day${goal[2] ? " (" + (goal[2] > 0 ? "+" : "") + goal[2] + ")" : ""}</span></div>
    </div>
    ${low ? `<p class="warnbox">${r0(target)} kcal would be below ${floor} kcal a day, the minimum generally advised for ${p.sex === "f" ? "women" : "men"} without a doctor's supervision. The target shown is held at ${floor}. Choose a slower rate, or speak to a doctor or registered dietitian.</p>` : ""}
    <p class="note">Resting burn (BMR) ${r0(info.v)} kcal · ${esc(info.how)} × ${act[3]} (${esc(act[1])}). Estimates only — real needs vary by up to a few hundred kcal. Check your weekly average weight after 2–3 weeks and adjust by about 100–200 kcal.</p>`;
  } else out = `<p class="lbl" style="margin:0">Fill in your details to see your maintenance calories.</p>`;
  return `<section class="card" style="margin-top:14px" id="calcard">
    <h3 style="font-size:20px">Maintenance calories</h3>
    <p class="lbl" style="margin:4px 0 12px">How much you can eat a day to keep your weight steady${hasW ? ` · uses your latest weigh-in (${r1(kg)} kg)` : " · log your weight first"}</p>
    <div class="row2">
      <label class="field"><span>Sex</span><select id="c_sex"><option value="">—</option><option value="m" ${p.sex === "m" ? "selected" : ""}>Male</option><option value="f" ${p.sex === "f" ? "selected" : ""}>Female</option></select></label>
      <label class="field"><span>Age</span><input id="c_age" type="number" inputmode="numeric" min="15" max="90" value="${esc(p.age || "")}" placeholder="years"></label>
      <label class="field"><span>Height (cm)</span><input id="c_height" type="number" inputmode="decimal" min="120" max="230" value="${esc(p.height || "")}" placeholder="cm"></label>
      <label class="field"><span>Body fat % (optional)</span><input id="c_bf" type="number" inputmode="decimal" min="3" max="70" step="0.5" value="${esc(p.bf || "")}" placeholder="if known"></label>
    </div>
    <label class="field"><span>Activity level</span><select id="c_act"><option value="">Choose…</option>${ACT.map(a => `<option value="${a[0]}" ${p.act === a[0] ? "selected" : ""}>${a[1]} — ${a[2]}</option>`).join("")}</select></label>
    ${la.enough ? `<p class="hint">Your log shows about <b>${r1(la.perWk)}</b> workouts a week over the last 4 weeks — that matches <b>${esc(actOf(la.key)[1])}</b>${p.act !== la.key ? ` <button class="chip" data-act="c-useact" data-k="${la.key}">Use it</button>` : " ✓"}</p>` : ""}
    <label class="field"><span>Goal</span><select id="c_goal">${GOALS.map(g => `<option value="${g[0]}" ${(p.cgoal || "keep") === g[0] ? "selected" : ""}>${g[1]}</option>`).join("")}</select></label>
    <div id="calout">${out}</div>
  </section>`;
}

VIEWS.body = () => {
  const ds = Object.keys(S.weights).sort();
  const cur = ds.length ? S.weights[ds[ds.length - 1]] : null;
  const avg7 = avgWeight(addDays(today(), -6), today()), avgPrev = avgWeight(addDays(today(), -13), addDays(today(), -7));
  const goal = num(S.profile.goal), tw = S.weights[today()];
  const trend = avg7 != null && avgPrev != null ? avg7 - avgPrev : null;
  let eta = "";
  if (goal && avg7 != null && trend && Math.abs(trend) >= 0.05 && Math.sign(goal - avg7) === Math.sign(trend)) { const wks = Math.abs(goal - avg7) / Math.abs(trend); if (wks < 104) eta = `At this pace you'd reach ${r1(goal)} kg around <b>${esc(fmtShort(addDays(today(), Math.round(wks * 7))))}</b>.`; }
  const showAll = UI.wAll;
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Body</h1>
  ${weighCard()}
  <section class="hero">
    <div><div class="lbl">7-day average</div><div class="big">${avg7 != null ? r1(avg7) : cur != null ? r1(cur) : "—"}</div><div class="lbl">kg${cur != null ? " · latest " + r1(cur) + " on " + esc(fmtShort(ds[ds.length - 1])) : ""}</div></div>
    <div class="stats">
      <div class="stat"><b>${trend == null ? "—" : (trend > 0 ? "+" : "") + r1(trend) + " kg"}</b><span class="lbl">vs last week's avg</span></div>
      <div class="stat"><b>${(() => { const a = avgWeight(addDays(today(), -36), addDays(today(), -30)); return a != null && avg7 != null ? (avg7 - a > 0 ? "+" : "") + r1(avg7 - a) + " kg" : "—"; })()}</b><span class="lbl">vs 30 days ago</span></div>
      <div class="stat"><b>${goal ? r1(goal) : "—"}</b><span class="lbl">goal kg <button class="chip" data-act="goalw" style="height:26px;font-size:12px">Set</button></span></div>
      <div class="stat"><b>${goal && avg7 != null ? r1(Math.abs(avg7 - goal)) : "—"}</b><span class="lbl">to goal</span></div>
    </div>
  </section>
  ${eta ? `<p class="note">${eta}</p>` : ""}
  <form class="card" id="wform" style="margin-top:14px">
    <div class="row2">
      <label class="field"><span>Date</span><input id="wdate" type="date" value="${today()}" max="${today()}"></label>
      <label class="field"><span>Weight (kg)</span><input id="wkg" type="number" inputmode="decimal" step="0.1" min="20" max="400" placeholder="e.g. 72.4" value="${tw != null ? tw : ""}"></label>
    </div>
    <button class="btn wide" type="submit">Save weight</button>
  </form>
  <div class="card" style="margin-top:14px"><div class="lbl">Trend · dots = daily weigh-ins, line = 7-day average</div><svg id="wchart" class="chart" role="img" aria-label="Body weight over time"></svg></div>
  ${calorieCard()}
  ${measCard()}
  <div class="card" style="margin-top:14px">
    <div class="lbl" style="margin-bottom:4px">Daily weigh-ins</div>
    ${ds.length ? ds.slice().reverse().slice(0, showAll ? 400 : 10).map(d => `<div class="hist-row"><span>${esc(fmtDate(d))}</span><span><b>${r1(S.weights[d])} kg</b> <button class="chip" data-act="wdel" data-d="${d}" aria-label="Delete">✕</button></span></div>`).join("") + (ds.length > 10 && !showAll ? `<button class="btn ghost sm wide" style="margin-top:8px" data-act="wall">Show all ${ds.length}</button>` : "") : '<div class="lbl">No weigh-ins yet.</div>'}
  </div>`;
};
const CAL_FIELDS = { c_sex: "sex", c_age: "age", c_height: "height", c_bf: "bf", c_act: "act", c_goal: "cgoal" };
function onCal(t) {
  const k = CAL_FIELDS[t.id]; if (!k) return false;
  const v = t.tagName === "SELECT" ? t.value : (t.value === "" ? "" : num(t.value));
  S.profile[k] = v; local.soon();
  const o = $("#calout"); if (o) { const tmp = document.createElement("div"); tmp.innerHTML = calorieCard(); const n = tmp.querySelector("#calout"); if (n) o.innerHTML = n.innerHTML; }
  return true;
}
INPUTS.push(t => onCal(t));
document.addEventListener("change", ev => { if (CAL_FIELDS[ev.target.id]) { onCal(ev.target); if (ev.target.id === "c_act") render(); } });

// ---------- onboarding step 3: about you (optional) ----------
SHEETS.setup3 = () => `<div class="steps"><i class="on"></i><i class="on"></i><i class="on"></i></div><div class="sheet-head"><h2>Step 3 of 3 · About you</h2></div>
  <p class="lbl" style="margin-top:0">Optional — used to work out your maintenance calories. You can change it any time on the Body tab.</p>
  <form id="s3form">
    <div class="row2">
      <label class="field"><span>Sex</span><select id="s3sex"><option value="">—</option><option value="m" ${S.profile.sex === "m" ? "selected" : ""}>Male</option><option value="f" ${S.profile.sex === "f" ? "selected" : ""}>Female</option></select></label>
      <label class="field"><span>Age</span><input id="s3age" type="number" inputmode="numeric" min="15" max="90" value="${esc(S.profile.age || "")}"></label>
      <label class="field"><span>Height (cm)</span><input id="s3h" type="number" inputmode="decimal" min="120" max="230" value="${esc(S.profile.height || "")}"></label>
      <label class="field"><span>Goal weight (kg)</span><input id="s3g" type="number" inputmode="decimal" step="0.1" value="${esc(S.profile.goal || "")}"></label>
    </div>
    <label class="field"><span>Activity level</span><select id="s3act"><option value="">Choose…</option>${ACT.map(a => `<option value="${a[0]}" ${S.profile.act === a[0] ? "selected" : ""}>${a[1]} — ${a[2]}</option>`).join("")}</select></label>
    <label class="field"><span>Workouts a week you're aiming for</span><select id="s3wk">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option ${n === goalPerWeek() ? "selected" : ""}>${n}</option>`).join("")}</select></label>
    <div class="actions" style="margin-top:6px"><button class="btn ghost" type="button" data-act="s3skip">Skip</button><button class="btn" type="submit">Finish</button></div>
  </form>`;
SUBMITS.s3form = () => {
  const v = id => $(id).value;
  Object.assign(S.profile, { sex: v("#s3sex"), age: num(v("#s3age")) || "", height: num(v("#s3h")) || "", goal: num(v("#s3g")) || "", act: v("#s3act"), goalWk: num(v("#s3wk")) || 3 });
  finishOnboard();
};

// ---------- backup: share sheet (WhatsApp, Drive, Files…) with download fallback ----------
async function saveBackup() {
  const name = "gymlog-backup-" + today() + ".json", text = backupText();
  const file = new File([text], name, { type: "application/json" });
  const done = () => { S.profile.lastBackup = today(); local.save(); render(); };
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: "GymLog backup" }); done(); toast("Backup saved"); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  downloadFile(name, text, "application/json"); done(); toast("Backup downloaded");
}
const isStandalone = () => (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; if (UI.view === "today" && !UI.sheet) render(); });
function todayBanners() {
  let h = "";
  if (!isStandalone() && !UI.noInstall) h += `<div class="card banner warn"><span><b>Install GymLog on your Home Screen</b><br><span class="lbl">Keeps your data safe — on iPhone, Safari can clear data of sites you don't open for a week. The installed app doesn't have that limit.</span></span>
    <span class="actions">${installEvt ? '<button class="btn sm" data-act="install">Install</button>' : '<button class="btn sm" data-act="install-help">How</button>'}<button class="chip" data-act="install-x" aria-label="Hide for now">✕</button></span></div>`;
  const logged = Object.keys(S.days).filter(workoutDay).length, lb = S.profile.lastBackup;
  if (logged >= 3 && (!lb || daysBetween(lb, today()) >= 7)) h += `<button class="card banner" data-act="backup"><span><b>Back up your log</b><br><span class="lbl">Last backup: ${lb ? esc(fmtShort(lb)) : "never"} · send it to WhatsApp, Drive or Files</span></span><span class="kc" style="color:var(--neon)">›</span></button>`;
  return h;
}
SHEETS.install = () => head("Add GymLog to your Home Screen") + (isIOS() ? `
  <ol class="steplist"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow ↑).</li><li>Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li><li>From now on, open GymLog from its Home Screen icon.</li></ol>`
  : `<ol class="steplist"><li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>⋮</b> menu (top right).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>From now on, open GymLog from its Home Screen icon.</li></ol>`)
  + `<p class="note">Your data stays in the browser you installed it from. If you already logged workouts here in the browser, download a backup first and restore it in the installed app.</p>`;
SHEETS.goalw = () => head("Goal weight") + `<form id="gwform"><label class="field"><span>Goal weight (kg)</span><input id="gw" type="number" inputmode="decimal" step="0.1" min="30" max="300" value="${esc(S.profile.goal || "")}"></label><button class="btn wide" type="submit">Save</button></form>`;
SUBMITS.gwform = () => { S.profile.goal = num($("#gw").value) || ""; local.save(); UI.sheet = null; render(); toast("Goal saved"); };
Object.assign(ACTIONS, {
  "backup": () => saveBackup(),
  "install": async () => { if (!installEvt) return; installEvt.prompt(); try { await installEvt.userChoice; } catch (e) {} installEvt = null; render(); },
  "install-help": () => openSheet({ kind: "install" }),
  "install-x": () => { UI.noInstall = true; render(); },
  "s3skip": () => finishOnboard(),
  "c-useact": t => { S.profile.act = t.dataset.k; local.save(); render(); },
  "goalw": () => openSheet({ kind: "goalw" }),
  "wall": () => { UI.wAll = true; render(); },
  "set-rest": t => { S.profile.rest = +t.dataset.n; local.save(); render(); },
  "set-sound": () => { S.profile.sound = S.profile.sound === false; local.save(); render(); }
});

// ---------- profile ----------
VIEWS.profile = () => {
  const p = S.profile, kb = storageKB(), rest = num(p.rest) || 90;
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Profile</h1>
  <section class="card">
    <h3 style="font-size:20px;margin-bottom:10px">Workout settings</h3>
    <div class="hist-row" style="align-items:center"><span>Weekly goal<br><span class="lbl">${goalPerWeek()} workouts a week</span></span><button class="btn ghost sm" data-act="goal-edit">Change</button></div>
    <div style="padding:10px 0;border-bottom:1px solid var(--line)"><span>Rest timer between sets</span><span class="lbl"> · heavy barbell lifts get +30 s</span>
      <div class="seg" style="grid-template-columns:repeat(4,1fr);margin:8px 0 0">${[60, 90, 120, 180].map(n => `<button data-act="set-rest" data-n="${n}" class="${rest === n ? "on" : ""}">${n < 120 ? n + " s" : n / 60 + " min"}</button>`).join("")}</div></div>
    <div class="hist-row" style="align-items:center"><span>Timer sound & vibration</span><button class="btn ghost sm" data-act="set-sound" aria-pressed="${p.sound !== false}">${p.sound === false ? "Off" : "On"}</button></div>
    <div class="hist-row" style="align-items:center"><span>Weigh-in time<br><span class="lbl">${esc(fmtTime(p.weighTime) || "not set")}</span></span><button class="btn ghost sm" data-act="setup1">Change</button></div>
  </section>
  <form class="card" id="cform" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:10px">Add your own exercise / equipment</h3>
    <label class="field"><span>Name</span><input id="cname" required maxlength="60" placeholder="e.g. Pendulum squat"></label>
    <div class="row2">
      <label class="field"><span>Area</span><select id="czone">${window.ZONES.map(([z, l]) => `<option value="${z}">${esc(l)}</option>`).join("")}</select></label>
      <label class="field"><span>How you log it</span><select id="ctype"><option value="s">Weight × reps</option><option value="bw">Bodyweight reps</option><option value="sec">Timed sets (sec)</option><option value="c">Minutes (cardio/class)</option></select></label>
    </div>
    <label class="field"><span>Muscles worked</span><input id="cmus" maxlength="80" placeholder="e.g. Quads, glutes"></label>
    <label class="field"><span>Form notes (optional)</span><textarea id="cnotes" maxlength="600" placeholder="Seat height, grip, breathing…"></textarea></label>
    <button class="btn wide" type="submit">Add to library</button>
  </form>
  ${S.custom.length ? `<div class="card" style="margin-top:14px"><div class="lbl" style="margin-bottom:6px">Your exercises</div>${S.custom.map(c => `<div class="hist-row"><span>${esc(c.n)}</span><button class="chip" data-act="cdel" data-ex="${esc(c.id)}">Remove</button></div>`).join("")}</div>` : ""}
  <section class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:6px">Backup & storage</h3>
    <p class="lbl" style="margin:0 0 10px">Everything is stored only on this phone. GymLog uses <b style="color:var(--ink)">${kb < 1 ? "under 1" : r1(kb)} KB</b> for your data${(() => { const n = Object.keys(S.days).filter(workoutDay).length; return n ? ` (${n} workout days)` : ""; })()} — about the size of one small photo every few years. Last backup: ${p.lastBackup ? esc(fmtShort(p.lastBackup)) : "never"}.</p>
    <div class="actions"><button class="btn sm" data-act="backup">Save backup</button><label class="btn ghost sm" style="display:grid;place-items:center;flex:1">Restore from file<input type="file" accept="application/json,.json" id="restoreIn" hidden></label></div>
    <div class="actions" style="margin-top:10px"><button class="btn ghost sm" data-act="export">Copy as text</button><button class="btn ghost sm" data-act="import">Paste text</button></div>
  </section>
  <section class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:6px">Disclaimer & terms</h3>
    <p class="lbl" style="margin:0 0 10px">GymLog is general information, not medical advice. You exercise at your own risk. Free to use; copying or rebranding the app is not allowed.</p>
    <button class="btn ghost sm wide" data-act="terms">Read disclaimer & terms</button>
  </section>
  <p class="note" style="text-align:center;margin-top:18px">GymLog · free to use · © 2026 ${esc(window.OWNER || "the developer")}. All rights reserved.</p>`;
};

// live workout replaces the Today screen while it runs
VIEWS.today = () => S.live ? vLive() : vToday();
