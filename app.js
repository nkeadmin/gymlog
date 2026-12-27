// ---------- helpers ----------
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const fmtDate = s => parse(s).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const fmtShort = s => parse(s).toLocaleDateString(undefined, { day: "numeric", month: "short" });
const num = v => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
const r0 = n => Math.round(n).toLocaleString();
const r1 = n => (Math.round(n * 10) / 10).toLocaleString();
const uid4 = () => Math.random().toString(36).slice(2, 10);
const toast = msg => { const t = $("#toast"); t.innerHTML = '<div class="toast">' + esc(msg) + "</div>"; clearTimeout(toast.t); toast.t = setTimeout(() => t.innerHTML = "", 1800); };

const EFFORT = ["Light", "Moderate", "Vigorous"];
const STR_MET = [3.5, 5.0, 6.0];   // Compendium 02054 / 02052 / 02050
const BW_MET = [2.8, 3.8, 6.5];    // Compendium 02024 / 02022 / 02057
const GUIDE = [["setup", "Setup"], ["seat", "Seat / height"], ["hands", "Hands & grip"], ["elbows", "Elbows & arms"], ["shoulders", "Shoulders & torso"], ["legs", "Legs & feet"], ["breath", "Breathing"], ["cues", "Key cues"], ["avoid", "Avoid"]];

const ICONS = {
  cardio: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 26h9l4-10 6 20 5-14 3 4h13"/></svg>',
  machine: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><rect x="14" y="8" width="20" height="6" rx="2"/><rect x="14" y="17" width="20" height="6" rx="2"/><rect x="14" y="26" width="20" height="6" rx="2"/><path d="M24 4v4M24 32v12M16 44h16"/></svg>',
  plate: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3"><circle cx="24" cy="24" r="18"/><circle cx="24" cy="24" r="10"/><circle cx="24" cy="24" r="3"/></svg>',
  cable: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="24" cy="9" r="5"/><path d="M24 14v20M16 40l8-6 8 6"/><path d="M8 4v40M40 4v40"/></svg>',
  barbell: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M2 24h44"/><rect x="7" y="13" width="5" height="22" rx="1.5"/><rect x="36" y="13" width="5" height="22" rx="1.5"/><rect x="13" y="17" width="4" height="14" rx="1"/><rect x="31" y="17" width="4" height="14" rx="1"/></svg>',
  dumbbell: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M16 24h16"/><rect x="6" y="14" width="10" height="20" rx="3"/><rect x="32" y="14" width="10" height="20" rx="3"/></svg>',
  body: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="8" r="4"/><path d="M10 18l14 2 14-2M24 20v12l-8 12M24 32l8 12"/></svg>',
  func: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M17 16a7 7 0 0 1 14 0"/><path d="M15 18h18l4 10a13 13 0 0 1-26 0z"/></svg>',
  mobility: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="8" r="4"/><path d="M6 22c6-4 12-4 18 0s12 4 18 0M24 22v10l-10 10M24 32l10 10"/></svg>'
};
const TAB_ICONS = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M12 13v5M9.5 15.5h5"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12h20"/><rect x="4" y="7" width="3" height="10" rx="1"/><rect x="17" y="7" width="3" height="10" rx="1"/></svg>',
  body: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 0 1 8 0M12 10.5l1.5-2"/></svg>',
  progress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 16l5-5 4 3 6-7"/><path d="M15 7h5v5"/></svg>',
  profile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>'
};
const TABS = [["today", "Today"], ["library", "Exercises"], ["progress", "Progress"], ["body", "Body"], ["profile", "Profile"]];
// registries that the feature files (workout.js, progress.js, body.js) plug into
const VIEWS = {}, SHEETS = {}, ACTIONS = {}, SUBMITS = {}, INPUTS = [], AFTER = [];

// ---------- body measurements (weekly) ----------
const MEAS = [
  ["waist", "Waist", "Narrowest part of your middle, usually just above the belly button. Breathe out normally, don't suck in."],
  ["belly", "Belly (at navel)", "Straight around your body at the level of your belly button. Relax your stomach."],
  ["hips", "Hips", "Feet together. Around the widest part of your buttocks."],
  ["chest", "Chest", "Arms by your sides. Across the fullest part of the chest (nipple line), after a normal breath out."],
  ["thigh", "Thigh (right)", "Standing, weight on both legs. Around the thickest part, just below the buttock crease."],
  ["arm", "Upper arm (right)", "Arm hanging relaxed. Halfway between the tip of the shoulder and the elbow."],
  ["neck", "Neck", "Just below the Adam's apple, tape level, looking straight ahead."]
];
const MEAS_TIPS = ["Measure on the same day each week, at your weigh-in time — after the toilet, before eating.",
  "Stand straight and relaxed, in front of a mirror, with bare skin or thin clothing.",
  "Keep the tape level with the floor and snug on the skin — not digging in.",
  "Always measure the same side (right) and the same spots. Take each reading twice."];
const CM_IN = 2.54;
const mUnit = () => S.profile.mu === "in" ? "in" : "cm";
const mShow = cm => mUnit() === "in" ? r1(cm / CM_IN) : r1(cm);
const lastMeas = () => { const k = Object.keys(S.meas || {}).sort(); return k.length ? k[k.length - 1] : null; };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
function measDue() { const l = lastMeas(); if (!l) return { due: true, date: today(), last: null }; const n = daysBetween(l, today()); return n >= 7 ? { due: true, date: today(), last: l } : { due: false, date: l, last: l, next: addDays(l, 7) }; }
const fmtTime = hm => { if (!hm) return ""; const [h, m] = hm.split(":").map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
function icsFile(title, desc, startDate, hm, freq) {
  const [h, m] = (hm || "07:00").split(":");
  const dt = startDate.replace(/-/g, "") + "T" + pad(h) + pad(m) + "00";
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GymLog//EN", "BEGIN:VEVENT", "UID:" + uid4() + "@gymlog", "DTSTAMP:" + stamp,
    "DTSTART:" + dt, "DURATION:PT10M", "RRULE:FREQ=" + freq, "SUMMARY:" + title, "DESCRIPTION:" + desc,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + title, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"];
  return lines.join("\r\n");
}
function downloadFile(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// ---------- state ----------
const S = { profile: {}, weights: {}, custom: [], days: {}, unitPref: {}, meas: {}, routines: [], live: null };
const LB = 0.45359237;
const toKg = (w, u) => u === "lb" ? num(w) * LB : num(w);
const conv = (w, from, to) => { if (w === "" || w == null || from === to) return w; const kg = toKg(w, from); const v = to === "lb" ? kg / LB : kg; return Math.round(v * 2) / 2; };
const UI = { view: "today", date: today(), zone: "all", q: "", sheet: null };
let store = null, assets = null;

const allEx = () => window.EXERCISES.concat(S.custom || []);
const exById = id => allEx().find(e => e.id === id);

// ---------- storage ----------
// Compact on-device format (v2). Short keys, defaults left out, sets as [weight, reps] pairs.
// A year of 4 workouts a week is roughly 150–250 KB.
const LS = "gymlog.v2", LS_OLD = "gymlog.v1";
const E_KEYS = [["ex", "e"], ["time", "t"], ["wu", "u"], ["effort", "f"], ["notes", "n"], ["min", "m"], ["dist", "d"], ["speed", "v"], ["incline", "i"], ["wk", "k"]];
function encEntry(e) {
  const o = {};
  E_KEYS.forEach(([k, c]) => { const v = e[k]; if (v === undefined || v === null || v === "" || v === 0) return; if (k === "effort" && v === 1) return; if (k === "wu" && v !== "lb") return; o[c] = v; });
  if (e.sets && e.sets.length) o.s = e.sets.map(x => [num(x.w), num(x.r)]);
  return o;
}
function decEntry(o) {
  const e = { effort: 1 };
  E_KEYS.forEach(([k, c]) => { if (o[c] !== undefined) e[k] = o[c]; });
  if (o.s) e.sets = o.s.map(([w, r]) => ({ w, r }));
  if (e.wu !== "lb" && e.sets) e.wu = "kg";
  return e;
}
function encode() {
  const d = {};
  Object.keys(S.days).forEach(k => { const es = S.days[k].entries; if (es.length) d[k] = es.map(encEntry); });
  const o = { v: 2, p: S.profile, w: S.weights, m: S.meas, d };
  if (S.custom.length) o.c = S.custom;
  if (Object.keys(S.unitPref).length) o.u = S.unitPref;
  if (S.routines.length) o.r = S.routines;
  if (S.live) o.l = S.live;
  return o;
}
function decode(o) {
  S.profile = o.p || {}; S.weights = o.w || {}; S.meas = o.m || {}; S.custom = o.c || []; S.unitPref = o.u || {}; S.routines = o.r || []; S.live = o.l || null;
  S.days = {}; Object.keys(o.d || {}).forEach(k => S.days[k] = { entries: o.d[k].map(decEntry) });
}
function fromV1(d) {   // old full-object format
  S.profile = d.profile || {}; S.weights = d.weights || {}; S.meas = d.meas || {}; S.custom = d.custom || []; S.unitPref = d.unitPref || {};
  S.days = {}; Object.keys(d.days || {}).forEach(k => { const es = (d.days[k].entries || []).map(e => { const x = Object.assign({}, e); delete x.id; delete x.at; return x; }); if (es.length) S.days[k] = { entries: es }; });
}
let saveTimer = null;
const local = {
  name: "local",
  async load() {
    try {
      const v2 = localStorage.getItem(LS);
      if (v2) decode(JSON.parse(v2));
      else { const v1 = localStorage.getItem(LS_OLD); if (v1) { fromV1(JSON.parse(v1)); this.save(); localStorage.removeItem(LS_OLD); } }
    } catch (e) { console.error(e); }
    try { if (window.indexedDB) indexedDB.deleteDatabase("gymlog-photos"); } catch (e) {}   // the removed photo feature's old store
  },
  save() { clearTimeout(saveTimer); try { localStorage.setItem(LS, JSON.stringify(encode())); } catch (e) { toast("Couldn't save — your phone's browser storage may be full"); } },
  soon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => this.save(), 400); },
  async putDay() { this.save(); }, async putDoc() { this.save(); }
};
const storageKB = () => { try { return ((localStorage.getItem(LS) || "").length * 2 + (localStorage.getItem("gymlog.terms") || "").length * 2) / 1024; } catch (e) { return 0; } };
async function connect() {
  store = local; await local.load();
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
  setSync(true, "On this phone only");
}
function setSync(ok, txt) { $("#sync").className = ok ? "ok" : ""; $("#syncText").textContent = txt; }
function saveDay(d) { store.putDay(d); }
function saveDoc(n) { store.putDoc(n); }

// ---------- calculations ----------
function bodyKg(date) {
  const ds = Object.keys(S.weights).filter(d => d <= date).sort();
  if (ds.length) return S.weights[ds[ds.length - 1]];
  const all = Object.keys(S.weights).sort();
  if (all.length) return S.weights[all[0]];
  return num(S.profile.weight) || 70;
}
function metOf(e, ex) {
  if (!ex) return 4;
  if (ex.t === "tm" && num(e.speed) > 0) {
    const s = num(e.speed) * 1000 / 60, g = num(e.incline) / 100;    // ACSM metabolic equations
    const vo2 = num(e.speed) < 7.2 ? 3.5 + 0.1 * s + 1.8 * s * g : 3.5 + 0.2 * s + 0.9 * s * g;
    return vo2 / 3.5;
  }
  const tbl = ex.met || (ex.bw ? BW_MET : STR_MET);
  return tbl[e.effort ?? 1];
}
function minutesOf(e, ex) {
  if (!ex) return 0;
  if (ex.t !== "s") return num(e.min);
  if (num(e.min) > 0) return num(e.min);
  const sets = e.sets || [];
  if (ex.u === "sec") return sets.reduce((a, s) => a + num(s.r), 0) / 60 + sets.length * 1;
  return sets.length * 2;     // ~2 min per set incl. rest
}
const kcalOf = (e, date) => { const ex = exById(e.ex); return metOf(e, ex) * bodyKg(date) * minutesOf(e, ex) / 60; };
const volOf = e => { const ex = exById(e.ex); if (!ex || ex.t !== "s" || ex.u) return 0; return (e.sets || []).reduce((a, s) => a + toKg(s.w, e.wu) * num(s.r), 0); };
function daySum(date) {
  const es = (S.days[date] || { entries: [] }).entries;
  let kcal = 0, vol = 0, sets = 0, min = 0;
  es.forEach(e => { const ex = exById(e.ex); kcal += kcalOf(e, date); vol += volOf(e); min += minutesOf(e, ex); if (ex && ex.t === "s") sets += (e.sets || []).length; });
  return { kcal, vol, sets, min, n: es.length };
}
function bmr(date) { return bmrInfo(date).v; }
function summary(e) {
  const ex = exById(e.ex); if (!ex) return "";
  if (ex.t === "s") {
    const sets = e.sets || []; if (!sets.length) return "No sets";
    const unit = ex.u || "reps";
    const same = sets.every(s => num(s.w) === num(sets[0].w) && num(s.r) === num(sets[0].r));
    const one = s => (num(s.r) + (unit === "reps" ? "" : " " + unit)) + (num(s.w) ? " @ " + r1(num(s.w)) + " " + (e.wu === "lb" ? "lbs" : "kg") : "");
    return same ? sets.length + " × " + one(sets[0]) : sets.length + " sets: " + sets.map(one).join(", ");
  }
  const bits = [num(e.min) + " min"];
  if (num(e.dist)) bits.push(r1(num(e.dist)) + " km");
  if (num(e.speed)) bits.push(r1(num(e.speed)) + " km/h");
  if (num(e.incline)) bits.push(r1(num(e.incline)) + "% incline");
  if (ex.t !== "tm" || !num(e.speed)) bits.push(EFFORT[e.effort ?? 1].toLowerCase());
  return bits.join(" · ");
}
function exHistory(id) {
  const out = [];
  Object.keys(S.days).sort().reverse().forEach(d => S.days[d].entries.forEach(e => { if (e.ex === id) out.push({ d, e }); }));
  return out;
}

// ---------- rendering ----------
function renderTabs() {
  $("#tabs").innerHTML = TABS.map(([k, l]) => `<button data-tab="${k}" class="${UI.view === k ? "on" : ""}" aria-label="${l}">${TAB_ICONS[k]}<span>${l}</span></button>`).join("");
}
function render() {
  renderTabs();
  Object.assign(VIEWS, { today: VIEWS.today || vToday, library: vLibrary, body: VIEWS.body || vWeight, profile: VIEWS.profile || vProfile });
  const v = VIEWS[UI.view] || VIEWS.today;
  $("#app").innerHTML = v();
  if (UI.view === "body") drawWeight();
  AFTER.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  if (UI.view === "library") { const i = $("#q"); if (i && UI.focusQ) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  renderSheet();
}

function vToday() {
  const d = UI.date, sum = daySum(d), es = (S.days[d] || { entries: [] }).entries.slice().sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  const dt = dayTotal(d);
  const hasW = Object.keys(S.weights).length || num(S.profile.weight);
  return `
  <div class="datebar">
    <button class="icon" data-act="day" data-n="-1" aria-label="Previous day">‹</button>
    <h2>${d === today() ? "Today" : esc(fmtDate(d))}<div class="lbl" style="font-family:Inter;margin-top:4px">${d === today() ? esc(fmtDate(d)) : '<button class="chip" data-act="today">Jump to today</button>'}</div></h2>
    <button class="icon" data-act="day" data-n="1" aria-label="Next day">›</button>
  </div>
  <section class="hero">
    <div>
      <div class="lbl">Calories burned in workouts</div>
      <div class="big">${r0(sum.kcal)}</div>
      <div class="lbl">kcal${dt ? ` · day total ≈ <b style="color:var(--ink)">${r0(dt.total)}</b> <button class="chip" data-act="daytotal" data-d="${d}" style="height:26px;font-size:12px" aria-label="How the day total is worked out">?</button>` : ""}</div>
    </div>
    <div class="stats">
      <div class="stat"><b>${sum.n}</b><span class="lbl">exercises</span></div>
      <div class="stat"><b>${sum.sets}</b><span class="lbl">sets</span></div>
      <div class="stat"><b>${r0(sum.vol)}</b><span class="lbl">kg volume</span></div>
      <div class="stat"><b>${r0(sum.min)}</b><span class="lbl">active min</span></div>
    </div>
  </section>
  ${hasW ? "" : `<p class="note">Calories use 70 kg until you log your body weight on the Body tab.</p>`}
  <div style="margin-top:14px"><button class="btn wide" style="height:54px;font-size:19px" data-act="start">${S.live ? "▶ Resume workout" : "▶ Start workout"}</button></div>
  ${d === today() ? todayBanners() : ""}
  ${d === today() && S.weights[today()] == null ? `<button class="card" data-act="tab-weight" style="width:100%;text-align:left;margin-top:14px;display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b>Log today's weight</b><br><span class="lbl">Your weigh-in time: ${esc(fmtTime(S.profile.weighTime) || "not set")}</span></span><span class="kc" style="color:var(--neon)">›</span></button>` : ""}
  ${d === today() && measDue().due ? `<button class="card" data-act="meas" style="width:100%;text-align:left;margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:10px"><span><b>Weekly measurements due</b><br><span class="lbl">7 spots with a measuring tape · 3 minutes</span></span><span class="kc" style="color:var(--neon)">›</span></button>` : ""}
  <div class="list">
    ${es.length ? es.map(e => { const ex = exById(e.ex); const i = S.days[d].entries.indexOf(e); return `
      <button class="card entry" data-act="edit" data-i="${i}">
        <span class="time">${esc(e.time || "--:--")}</span>
        <span><h3>${esc(ex ? ex.n : "Removed exercise")}</h3><p>${esc(summary(e))}</p></span>
        <span class="kc">${r0(kcalOf(e, d))}<small>kcal</small></span>
      </button>`; }).join("") : `<div class="empty"><b>Nothing logged ${d === today() ? "yet today" : "on this day"}</b>Tap “Start workout”, pick an exercise and log your sets.</div>`}
  </div>
  <p class="note">Calories are estimates from MET values (2024 Adult Compendium of Physical Activities) × your body weight × time. Strength sets count about 2 min each including rest unless you enter the minutes. Not medical advice — <button class="chip" data-act="terms" style="height:28px;font-size:13px">see terms</button></p>`;
}

function vLibrary() {
  const q = UI.q.trim().toLowerCase();
  const list = allEx().filter(e => (UI.zone === "all" || e.z === UI.zone) && (!q || (e.n + " " + (e.m || "")).toLowerCase().includes(q)));
  const zones = window.ZONES.filter(([z]) => list.some(e => e.z === z));
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Exercise library</h1>
  <div class="search"><input id="q" type="search" placeholder="Search ${allEx().length} exercises or muscles" value="${esc(UI.q)}" aria-label="Search exercises"></div>
  <div class="chips">${[["all", "All"]].concat(window.ZONES).map(([z, l]) => `<button class="chip ${UI.zone === z ? "on" : ""}" data-zone="${z}">${esc(l)}</button>`).join("")}</div>
  ${zones.length ? zones.map(([z, l]) => `<h3 class="zone-h">${esc(l)}</h3><div class="grid">${list.filter(e => e.z === z).map(tile).join("")}</div>`).join("") : '<div class="empty"><b>No matches</b>Try another word, or add your own exercise on the Profile tab.</div>'}
  <p class="note">Tap any exercise for its form guide.</p>`;
}
const tile = e => `<button class="tile" data-act="guide" data-ex="${esc(e.id)}"><div class="pic">${ICONS[e.z] || ICONS.func}</div><div class="t"><b>${esc(e.n)}</b><small>${esc(e.m || "")}</small></div></button>`;

function vWeight() {
  const ds = Object.keys(S.weights).sort();
  const cur = ds.length ? S.weights[ds[ds.length - 1]] : null;
  const ago = n => { const t = addDays(today(), -n); const p = ds.filter(d => d <= t); return p.length ? S.weights[p[p.length - 1]] : null; };
  const ch = n => { const a = ago(n); return cur != null && a != null ? cur - a : null; };
  const fmtCh = v => v == null ? "—" : (v > 0 ? "+" : "") + r1(v) + " kg";
  const goal = num(S.profile.goal);
  const tw = S.weights[today()];
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Body weight</h1>
  ${weighCard()}
  <section class="hero">
    <div><div class="lbl">Latest</div><div class="big">${cur != null ? r1(cur) : "—"}</div><div class="lbl">kg${ds.length ? " · " + esc(fmtShort(ds[ds.length - 1])) : ""}</div></div>
    <div class="stats">
      <div class="stat"><b>${fmtCh(ch(7))}</b><span class="lbl">7 days</span></div>
      <div class="stat"><b>${fmtCh(ch(30))}</b><span class="lbl">30 days</span></div>
      <div class="stat"><b>${goal ? r1(goal) : "—"}</b><span class="lbl">goal kg</span></div>
      <div class="stat"><b>${goal && cur != null ? r1(Math.abs(cur - goal)) : "—"}</b><span class="lbl">to goal</span></div>
    </div>
  </section>
  <form class="card" id="wform" style="margin-top:14px">
    <div class="row2">
      <label class="field"><span>Date</span><input id="wdate" type="date" value="${today()}" max="${today()}"></label>
      <label class="field"><span>Weight (kg)</span><input id="wkg" type="number" inputmode="decimal" step="0.1" min="20" max="400" placeholder="e.g. 72.4" value="${tw != null ? tw : ""}"></label>
    </div>
    <button class="btn wide" type="submit">Save weight</button>
  </form>
  <div class="card" style="margin-top:14px"><div class="lbl">Trend</div><svg id="wchart" class="chart" role="img" aria-label="Body weight over time"></svg></div>
  <div class="card" style="margin-top:14px">
    <div class="lbl" style="margin-bottom:4px">Daily weigh-ins</div>
    ${ds.length ? ds.slice().reverse().slice(0, 60).map(d => `<div class="hist-row"><span>${esc(fmtDate(d))}</span><span><b>${r1(S.weights[d])} kg</b> <button class="chip" data-act="wdel" data-d="${d}" aria-label="Delete">✕</button></span></div>`).join("") : '<div class="lbl">No weigh-ins yet. Weigh yourself at the same time each day (e.g. morning, before eating) for a cleaner trend.</div>'}
  </div>
  ${measCard()}`;
}
function weighCard() {
  const t = S.profile.weighTime, done = S.weights[today()] != null;
  return `<div class="card" style="margin-bottom:14px;display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">
    <span><span class="lbl">Daily weigh-in time</span><br><b class="disp" style="font-size:22px">${t ? esc(fmtTime(t)) : "Not set"}</b>
    <span class="lbl"> · ${done ? '<span style="color:var(--neon)">✓ logged today</span>' : "not logged today"}</span></span>
    <span class="actions"><button class="btn ghost sm" data-act="setup1">Change</button><button class="btn ghost sm" data-act="ics-w">Reminder</button></span>
  </div>`;
}
function measCard() {
  const md = measDue(), ks = Object.keys(S.meas || {}).sort(), first = ks.length ? S.meas[ks[0]] : null, last = ks.length ? S.meas[ks[ks.length - 1]] : null;
  const u = mUnit();
  const spot = k => { const has = ks.filter(d => S.meas[d][k]); return has.length ? { a: S.meas[has[0]][k], b: S.meas[has[has.length - 1]][k], n: has.length } : null; };
  const rows = MEAS.map(([k, l]) => {
    const sp = spot(k), a = sp && sp.a, b = sp && sp.b;
    const d = sp && sp.n > 1 ? b - a : null;
    return `<tr><td>${esc(l)}</td><td>${a ? mShow(a) : "—"}</td><td>${b ? mShow(b) : "—"}</td><td style="color:${d == null ? "var(--mute)" : d < 0 ? "var(--neon)" : "var(--ink)"}">${d == null ? "—" : (d > 0 ? "+" : "") + mShow(d)}</td></tr>`;
  }).join("");
  const totalCh = ks.length > 1 ? MEAS.reduce((s2, [k]) => { const sp = spot(k); return s2 + (sp && sp.n > 1 ? sp.b - sp.a : 0); }, 0) : null;
  return `<div class="card" style="margin-top:14px">
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap"><h3 style="font-size:20px">Body measurements</h3><span class="lbl">once a week · ${u}</span></div>
    <p class="lbl" style="margin:6px 0 12px">${!md.last ? "Not measured yet — take your starting measurements with a tape." : md.due ? `<b style="color:var(--neon)">Due today.</b> Last measured ${esc(fmtShort(md.last))}.` : `Measured ${esc(fmtShort(md.last))} ✓ · next on <b>${esc(fmtDate(md.next))}</b>`}</p>
    ${ks.length ? `<table class="mt"><thead><tr><th>Spot</th><th>Start</th><th>Latest</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table>
    ${totalCh != null ? `<p class="note">Total change across all spots: <b style="color:${totalCh < 0 ? "var(--neon)" : "var(--ink)"}">${(totalCh > 0 ? "+" : "") + mShow(totalCh)} ${u}</b> since ${esc(fmtShort(ks[0]))} (${ks.length} weeks logged)</p>` : ""}` : ""}
    <div class="actions" style="margin-top:12px"><button class="btn ${md.due ? "" : "ghost"} sm" data-act="meas">${md.due ? "Measure now" : "Edit this week's"}</button><button class="btn ghost sm" data-act="ics-m">Weekly reminder</button></div>
  </div>`;
}
function drawWeight() {
  const svg = $("#wchart"); if (!svg) return;
  const draw = () => {
    const W = svg.clientWidth || 600, H = 220, P = { l: 40, r: 12, t: 14, b: 26 };
    const ds = Object.keys(S.weights).sort().slice(-90);
    if (ds.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" fill="#8d9a8b" text-anchor="middle" font-size="14">Log two or more days to see your trend</text>`; return; }
    const vals = ds.map(d => S.weights[d]); const goal = num(S.profile.goal);
    let lo = Math.min(...vals, goal || Infinity), hi = Math.max(...vals, goal || -Infinity); if (hi - lo < 2) { lo -= 1; hi += 1; }
    const t0 = parse(ds[0]).getTime(), t1 = parse(ds[ds.length - 1]).getTime();
    const x = d => P.l + (W - P.l - P.r) * ((parse(d).getTime() - t0) / Math.max(1, t1 - t0));
    const y = v => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo));
    const pts = ds.map(d => x(d).toFixed(1) + "," + y(S.weights[d]).toFixed(1));
    const ticks = [lo, (lo + hi) / 2, hi];
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = ticks.map(t => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}" stroke="#1e2b1c"/><text x="${P.l - 6}" y="${y(t) + 4}" fill="#8d9a8b" font-size="11" text-anchor="end">${r1(t)}</text>`).join("")
      + (goal ? `<line x1="${P.l}" x2="${W - P.r}" y1="${y(goal)}" y2="${y(goal)}" stroke="#b7dcbb" stroke-dasharray="4 4"/><text x="${W - P.r}" y="${y(goal) - 5}" fill="#b7dcbb" font-size="11" text-anchor="end">goal</text>` : "")
      + ds.map(d => `<circle cx="${x(d)}" cy="${y(S.weights[d])}" r="3" fill="#4f7a56"/>`).join("")
      + `<polyline points="${ds.map(d => { const v = avgWeight(addDays(d, -6), d); return x(d).toFixed(1) + "," + y(v).toFixed(1); }).join(" ")}" fill="none" stroke="#86d993" stroke-width="2.5" stroke-linejoin="round"/>`
      + `<text x="${P.l}" y="${H - 6}" fill="#8d9a8b" font-size="11">${esc(fmtShort(ds[0]))}</text><text x="${W - P.r}" y="${H - 6}" fill="#8d9a8b" font-size="11" text-anchor="end">${esc(fmtShort(ds[ds.length - 1]))}</text>`;
  };
  draw();
  if (window.ResizeObserver) { const ro = new ResizeObserver(draw); ro.observe(svg); }
}

function vHistory() {
  const ds = Object.keys(S.days).filter(d => S.days[d].entries.length).sort().reverse();
  const cells = []; let d = addDays(today(), -83 - ((parse(today()).getDay() + 6) % 7)); // start on a Monday, 12+ weeks
  while (d <= today()) { const s = daySum(d); cells.push(`<i class="${s.n ? (s.kcal > 400 ? "l3" : s.kcal > 150 ? "l2" : "l1") : ""}" title="${esc(fmtShort(d))}"></i>`); d = addDays(d, 1); }
  const last30 = ds.filter(x => x > addDays(today(), -30)).length;
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">History</h1>
  <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><span class="lbl">Last 12 weeks</span><span class="disp" style="color:var(--neon);font-size:20px">${last30} <span class="lbl">workout days in 30</span></span></div><div class="heat">${cells.join("")}</div></div>
  <div class="list">${ds.length ? ds.map(x => { const s = daySum(x); const names = S.days[x].entries.map(e => (exById(e.ex) || {}).n).filter(Boolean); return `<button class="card dayrow" data-act="open" data-d="${x}"><span><h3>${esc(fmtDate(x))}</h3><p>${esc(names.slice(0, 4).join(", "))}${names.length > 4 ? " +" + (names.length - 4) : ""}</p></span><span class="kc">${r0(s.kcal)}<small>kcal · ${r0(s.vol)} kg</small></span></button>`; }).join("") : '<div class="empty"><b>No workouts yet</b>Your logged days will appear here.</div>'}</div>`;
}

function vProfile() {
  const p = S.profile;
  return `
  <h1 style="font-size:32px;margin:4px 0 12px">Profile</h1>
  <form class="card" id="pform">
    <div class="lbl" style="margin-bottom:10px">Used to estimate resting calories (Mifflin–St Jeor) on top of workout calories.</div>
    <div class="row2">
      <label class="field"><span>Sex</span><select id="psex"><option value="">—</option><option value="m" ${p.sex === "m" ? "selected" : ""}>Male</option><option value="f" ${p.sex === "f" ? "selected" : ""}>Female</option></select></label>
      <label class="field"><span>Age</span><input id="page" type="number" inputmode="numeric" min="10" max="100" value="${esc(p.age || "")}"></label>
      <label class="field"><span>Height (cm)</span><input id="pheight" type="number" inputmode="decimal" min="100" max="250" value="${esc(p.height || "")}"></label>
      <label class="field"><span>Goal weight (kg)</span><input id="pgoal" type="number" inputmode="decimal" step="0.1" value="${esc(p.goal || "")}"></label>
    </div>
    <button class="btn wide" type="submit">Save profile</button>
  </form>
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
  <div class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:6px">Disclaimer & terms</h3>
    <p class="lbl" style="margin:0 0 10px">GymLog is general information, not medical advice. You exercise at your own risk. Free to use; copying or rebranding the app is not allowed.</p>
    <button class="btn ghost sm wide" data-act="terms">Read disclaimer & terms</button>
  </div>
  <div class="card" style="margin-top:14px">
    <h3 style="font-size:20px;margin-bottom:6px">Backup</h3>
    <p class="lbl" style="margin:0 0 10px">Everything is stored only on this phone, in this browser. Nothing is sent anywhere. Download a backup file now and then — if you clear your browser data or change phones, restore from it.</p>
    <div class="actions"><button class="btn ghost sm" data-act="download">Download backup</button><label class="btn ghost sm" style="display:grid;place-items:center;flex:1">Restore from file<input type="file" accept="application/json,.json" id="restoreIn" hidden></label></div>
    <div class="actions" style="margin-top:10px"><button class="btn ghost sm" data-act="export">Copy as text</button><button class="btn ghost sm" data-act="import">Paste text</button></div>
  </div>
  <p class="note" style="text-align:center;margin-top:18px">GymLog · free to use · © 2026 ${esc(window.OWNER || "the developer")}. All rights reserved.</p>`;
}

// ---------- sheets ----------
function openSheet(s) { UI.sheet = s; renderSheet(); }
function closeSheet() { UI.sheet = null; renderSheet(); }
function renderSheet() {
  const s = UI.sheet, el = $("#sheet");
  if (!s) { el.innerHTML = ""; document.body.style.overflow = ""; return; }
  document.body.style.overflow = "hidden";
  const fn = SHEETS[s.kind] || { pick: shPick, log: shLog, guide: shGuide, confirm: shConfirm, text: shText, terms: shTerms, gate: shGate, setup1: shSetup1, meas: shMeas }[s.kind];
  if (!fn) { UI.sheet = null; el.innerHTML = ""; document.body.style.overflow = ""; return; }
  const inner = fn();
  el.innerHTML = `<div class="sheet-bg"${s.kind === "gate" || s.onboard || s.lock ? "" : ' data-act="bg"'}><div class="sheet" role="dialog" aria-modal="true">${inner}</div></div>`;
  if (s.kind === "pick") { const i = $("#pq"); if (i && s.focus !== false) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  if (s.kind === "log") updatePreview();
}
const head = t => `<div class="sheet-head"><h2>${t}</h2><button class="icon" data-act="close" aria-label="Close">✕</button></div>`;

function shPick() {
  const s = UI.sheet, q = (s.q || "").toLowerCase();
  const recent = []; Object.keys(S.days).sort().reverse().forEach(d => S.days[d].entries.forEach(e => { if (!recent.includes(e.ex) && exById(e.ex)) recent.push(e.ex); }));
  const list = allEx().filter(e => !q || (e.n + " " + (e.m || "")).toLowerCase().includes(q));
  const row = e => `<button class="card entry" style="grid-template-columns:40px minmax(0,1fr)" data-act="choose" data-ex="${esc(e.id)}"><span style="color:var(--neon);width:36px;height:36px">${ICONS[e.z]}</span><span><h3 style="font-size:16px">${esc(e.n)}</h3><p>${esc(e.m || "")}</p></span></button>`;
  return head(s.mode === "live" ? "Add exercise" : s.mode === "routine" ? "Add to routine" : "Log exercise") + `
    <input id="pq" type="search" placeholder="Search…" value="${esc(s.q || "")}" aria-label="Search exercises" style="margin-bottom:12px">
    ${!q && recent.length ? `<div class="lbl">Recent</div><div class="list" style="margin:8px 0 16px">${recent.slice(0, 5).map(id => row(exById(id))).join("")}</div>` : ""}
    ${window.ZONES.map(([z, l]) => { const xs = list.filter(e => e.z === z); return xs.length ? `<div class="lbl" style="margin-top:12px">${esc(l)}</div><div class="list" style="margin-top:8px">${xs.map(row).join("")}</div>` : ""; }).join("")}`;
}

function newDraft(exId) {
  const ex = exById(exId), prev = exHistory(exId)[0];
  const d = { ex: exId, time: nowHM(), effort: 1, notes: "", wu: (S.unitPref || {})[exId] || (prev && prev.e.wu) || "kg" };
  if (ex.t === "s") d.sets = prev && prev.e.sets && prev.e.sets.length ? prev.e.sets.map(s => ({ w: conv(s.w, prev.e.wu || "kg", d.wu), r: s.r })) : [{ w: "", r: "" }];
  else { d.min = prev ? prev.e.min : ""; d.dist = ""; d.speed = prev ? prev.e.speed || "" : ""; d.incline = prev ? prev.e.incline || "" : ""; d.effort = prev ? prev.e.effort ?? 1 : 1; }
  if (prev) d.effort = prev.e.effort ?? 1;
  return d;
}
function shLog() {
  const s = UI.sheet, d = s.draft, ex = exById(d.ex);
  if (!ex) return head("Exercise not found");
  const prev = exHistory(d.ex).filter(h => !(s.date === h.d && s.i != null))[0];
  const unit = ex.u || "reps";
  const body = ex.t === "s" ? `
    <div class="lbl" style="margin-bottom:6px">Weight unit</div>
    <div class="seg" style="grid-template-columns:1fr 1fr;max-width:220px" role="group" aria-label="Weight unit">${["kg", "lb"].map(u => `<button data-act="wunit" data-u="${u}" class="${(d.wu || "kg") === u ? "on" : ""}" aria-pressed="${(d.wu || "kg") === u}">${u === "kg" ? "kg" : "lbs"}</button>`).join("")}</div>
    <div class="sethead"><span>Set</span><span>${ex.bw ? "Added " : "Weight "}${d.wu === "lb" ? "lbs" : "kg"}</span><span>${unit === "reps" ? "Reps" : unit === "sec" ? "Seconds" : "Metres"}</span><span></span></div>
    ${d.sets.map((st, i) => `<div class="set"><span class="n">${i + 1}</span><input type="number" inputmode="decimal" step="0.5" min="0" id="w${i}" data-set="${i}" data-k="w" value="${esc(st.w)}" placeholder="${ex.bw ? "0" : (d.wu === "lb" ? "lbs" : "kg")}" aria-label="Set ${i + 1} weight"><input type="number" inputmode="numeric" min="0" id="r${i}" data-set="${i}" data-k="r" value="${esc(st.r)}" placeholder="${unit}" aria-label="Set ${i + 1} ${unit}"><button class="x" data-act="rmset" data-i="${i}" aria-label="Remove set ${i + 1}">✕</button></div>`).join("")}
    <button class="btn ghost wide sm" data-act="addset" style="margin-bottom:14px">+ Add set</button>
    <label class="field"><span>Minutes spent (optional — otherwise estimated)</span><input id="dmin" type="number" inputmode="numeric" min="0" data-f="min" value="${esc(d.min || "")}" placeholder="auto"></label>`
  : `
    <div class="row2">
      <label class="field"><span>Minutes</span><input id="dmin" type="number" inputmode="numeric" min="0" data-f="min" value="${esc(d.min)}" placeholder="e.g. 20"></label>
      <label class="field"><span>Distance km (optional)</span><input id="ddist" type="number" inputmode="decimal" step="0.01" min="0" data-f="dist" value="${esc(d.dist)}"></label>
    </div>
    ${ex.t === "tm" ? `<div class="row2">
      <label class="field"><span>Speed km/h</span><input id="dspeed" type="number" inputmode="decimal" step="0.1" min="0" data-f="speed" value="${esc(d.speed)}" placeholder="e.g. 6.0"></label>
      <label class="field"><span>Incline %</span><input id="dinc" type="number" inputmode="decimal" step="0.5" min="0" max="30" data-f="incline" value="${esc(d.incline)}" placeholder="0"></label></div>` : ""}`;
  return head(esc(ex.n)) + `
    ${prev ? `<div class="last">Last time (${esc(fmtShort(prev.d))}): ${esc(summary(prev.e))}</div>` : ""}
    <div class="row2"><label class="field"><span>Time</span><input id="dtime" type="time" data-f="time" value="${esc(d.time)}"></label>
    <div class="field"><span>Form guide</span><button class="btn ghost sm" data-act="guide" data-ex="${esc(ex.id)}" data-back="1">How to do it</button></div></div>
    ${body}
    <div id="effortWrap"><div class="lbl" style="margin-bottom:6px">Effort</div><div class="seg">${EFFORT.map((l, i) => `<button data-act="effort" data-i="${i}" class="${(d.effort ?? 1) === i ? "on" : ""}">${l}</button>`).join("")}</div></div>
    <label class="field"><span>Notes</span><textarea id="dnotes" data-f="notes" maxlength="400" placeholder="How it felt, seat setting, PR…">${esc(d.notes)}</textarea></label>
    <div class="preview"><span class="lbl">Estimated burn<br><span id="pmin"></span></span><b id="pkcal">0 kcal</b></div>
    <div class="actions">${s.i != null ? '<button class="btn danger" data-act="delentry">Delete</button>' : ""}<button class="btn" data-act="saveentry">${s.i != null ? "Save changes" : "Save to " + (s.date === today() ? "today" : esc(fmtShort(s.date)))}</button></div>`;
}
function updatePreview() {
  const s = UI.sheet; if (!s || s.kind !== "log") return;
  const d = s.draft, ex = exById(d.ex); if (!ex) return;
  const k = $("#pkcal"), m = $("#pmin"); if (!k) return;
  const mins = minutesOf(d, ex);
  const ew = $("#effortWrap"); if (ew) ew.hidden = ex.t === "tm" && num(d.speed) > 0;
  k.textContent = r0(metOf(d, ex) * bodyKg(s.date) * mins / 60) + " kcal";
  m.textContent = r0(mins) + " min" + (ex.t === "s" && !num(d.min) ? " (est.)" : "") + " · MET " + r1(metOf(d, ex));
}

const showW = (kg, exId) => (S.unitPref || {})[exId] === "lb" ? r1(kg / LB) + " lbs" : r1(kg) + " kg";
function shGuide() {
  const ex = exById(UI.sheet.ex); if (!ex) return head("Not found");
  const g = ex.g || {};
  const h = exHistory(ex.id);
  let best = null;
  if (ex.t === "s" && !ex.u) h.forEach(({ d, e }) => (e.sets || []).forEach(s => { const w = toKg(s.w, e.wu), r = num(s.r); if (w && r && r <= 12) { const orm = w * (1 + r / 30); if (!best || orm > best.orm) best = { orm, w, r, d }; } }));
  return head(esc(ex.n)) + `
    <div class="photo">${ICONS[ex.z]}</div>
    <div><span class="pill">${esc((window.ZONES.find(z => z[0] === ex.z) || [, ""])[1])}</span>${(ex.m || "").split(",").map(m => m.trim()).filter(Boolean).map(m => `<span class="pill">${esc(m)}</span>`).join("")}</div>
    <div class="guide">${GUIDE.filter(([k]) => g[k]).map(([k, l]) => `<div class="g ${k === "avoid" ? "warn" : ""}"><b>${l}</b><span>${esc(g[k])}</span></div>`).join("") || '<div class="lbl">No form notes yet.</div>'}</div>
    ${h.length ? `<div class="card"><div class="lbl" style="margin-bottom:4px">Your history${best ? ` · best est. 1-rep max <b style="color:var(--neon)">${showW(best.orm, ex.id)}</b> (${showW(best.w, ex.id)} × ${best.r})` : ""}</div>${h.slice(0, 6).map(({ d, e }) => `<div class="hist-row"><span>${esc(fmtShort(d))} ${esc(e.time || "")}</span><span>${esc(summary(e))}</span></div>`).join("")}</div>` : ""}
    <div style="margin-top:14px">${UI.sheet.back ? '<button class="btn wide" data-act="back">Back to logging</button>' : S.live ? '<button class="btn wide" data-act="close">Back to workout</button>' : `<button class="btn wide" data-act="choose" data-ex="${esc(ex.id)}">Log this exercise</button>`}</div>
    <p class="note">Start light and learn the movement first. Stop if you feel sharp pain, and check with a doctor or trainer if you have an injury.</p>`;
}
const TV = () => window.TERMS_VERSION || "1";
const termsBody = () => `<p class="lbl">Version ${esc(TV())} · effective ${esc(window.TERMS_DATE || "")}</p>` +
  (window.TERMS || []).map(([h, p]) => `<h3>${esc(h)}</h3><p>${esc(p.replace("{OWNER}", window.OWNER || "the developer"))}</p>`).join("");
function shTerms() {
  return head("Disclaimer & terms") + `<div class="terms">${termsBody()}</div>` +
    (UI.sheet.back ? `<div style="margin-top:16px"><button class="btn wide" data-act="back">Back</button></div>` : "");
}
function shGate() {
  const s = UI.sheet;
  return `<div class="sheet-head"><h2>Before you start</h2></div><div class="terms">
    <p>Please read this carefully. GymLog is free, but by using it you agree that:</p>
    <ul>${(window.TERMS_SUMMARY || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
    <button class="btn ghost wide sm" data-act="fullterms">Read the full disclaimer & terms</button>
    <label class="agree"><input type="checkbox" id="agreeBox" ${s.ok ? "checked" : ""}><span>I am 18 or older (or have a parent's or guardian's permission), I have read the disclaimer and terms, and I agree to them. I understand I exercise at my own risk.</span></label>
    <button class="btn wide" data-act="agree" ${s.ok ? "" : 'disabled style="opacity:.45"'}>I agree — continue</button>`;
}
function shSetup1() {
  const s = UI.sheet, tw = S.weights[today()];
  return (s.onboard ? `<div class="steps"><i class="on"></i><i></i><i></i></div><div class="sheet-head"><h2>Step 1 of 3 · Your weight</h2></div>` : head("Weight & weigh-in time")) + `
    <p class="lbl" style="margin-top:0">Your weight is used for the calorie estimates and to track progress.</p>
    <form id="s1form">
      <label class="field"><span>Today's weight (kg)</span><input id="s1kg" type="number" inputmode="decimal" step="0.1" min="20" max="400" placeholder="e.g. 72.4" value="${tw != null ? tw : ""}" ${s.onboard ? "required" : ""}></label>
      <label class="field"><span>Your fixed daily weigh-in time</span><input id="s1time" type="time" value="${esc(S.profile.weighTime || "07:00")}" required></label>
      <div class="card" style="margin-bottom:14px"><b style="color:var(--neon)">Weigh in the same way every day</b>
        <ul style="margin:8px 0 0;padding-left:20px;font-size:15px">
          <li>Same time every day — the time you choose above.</li>
          <li>Best: right after waking up and using the toilet, before eating or drinking.</li>
          <li>Same scale, on a hard flat floor, in similar light clothing (or none).</li>
          <li>Daily weight naturally moves up and down by 0.5–1 kg. Watch the weekly trend, not one day.</li>
        </ul></div>
      <button class="btn wide" type="submit">${s.onboard ? "Save & next" : "Save"}</button>
    </form>`;
}
function shMeas() {
  const s = UI.sheet, md = measDue(), date = md.date, cur = (S.meas || {})[date] || {}, u = mUnit();
  const prevM = {}; Object.keys(S.meas || {}).sort().filter(d => d < date).forEach(d => Object.assign(prevM, S.meas[d]));
  const tipBlock = `<div class="card" style="margin-bottom:6px"><b style="color:var(--neon)">How to measure</b><ul style="margin:8px 0 0;padding-left:20px;font-size:14px">${MEAS_TIPS.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>`;
  return (s.onboard ? `<div class="steps"><i class="on"></i><i class="on"></i><i></i></div><div class="sheet-head"><h2>Step 2 of 3 · Measurements</h2></div>` : head(md.due ? "Weekly measurements" : "This week's measurements")) + `
    <p class="lbl" style="margin-top:0">${s.onboard ? "Grab a soft measuring tape. These 7 spots show fat loss better than the scale alone — waist and belly most of all. You'll measure again once a week." : md.due ? "It's been a week — time to measure again." : "Measured on " + esc(fmtDate(date)) + ". You can correct it until " + esc(fmtDate(addDays(date, 6))) + "."}</p>
    ${tipBlock}
    <div class="seg" style="grid-template-columns:1fr 1fr;max-width:220px;margin-top:12px">${["cm", "in"].map(x => `<button data-act="munit" data-u="${x}" class="${u === x ? "on" : ""}" aria-pressed="${u === x}">${x === "cm" ? "cm" : "inches"}</button>`).join("")}</div>
    <form id="mform">
      ${MEAS.map(([k, l, how]) => `<label class="mi"><span><b>${esc(l)}</b><small>${esc(how)}</small></span><input id="m_${k}" type="number" inputmode="decimal" step="0.1" min="0" placeholder="${prevM[k] ? "last " + mShow(prevM[k]) : u}" value="${cur[k] ? mShow(cur[k]) : ""}" aria-label="${esc(l)} in ${u}"></label>`).join("")}
      <div class="actions" style="margin-top:14px">${s.onboard ? '<button class="btn ghost" type="button" data-act="mskip">Do it later</button>' : ""}<button class="btn" type="submit">Save measurements</button></div>
    </form>`;
}
SHEETS.text2 = () => head(esc(UI.sheet.title)) + UI.sheet.lines.map(([a, b], i, all) => `<div class="hist-row"${i === all.length - 1 ? ' style="font-weight:700"' : ""}><span>${esc(a)}</span><span>${esc(b)} kcal</span></div>`).join("") + '<p class="note">An estimate for this day. For how much to eat on an average day, see Maintenance calories on the Body tab.</p>';
function shConfirm() { const s = UI.sheet; return head(esc(s.title)) + `<p>${esc(s.msg)}</p><div class="actions"><button class="btn ghost" data-act="close">Cancel</button><button class="btn danger" data-act="yes">${esc(s.yes || "Delete")}</button></div>`; }
function shText() {
  const s = UI.sheet;
  return head(esc(s.title)) + `<p class="lbl">${esc(s.msg)}</p><textarea id="tx" style="height:220px;font-family:monospace;font-size:13px" ${s.ro ? "readonly" : ""}>${esc(s.text || "")}</textarea>
  <div class="actions" style="margin-top:12px">${s.ro ? '<button class="btn wide" data-act="copy">Copy</button>' : '<button class="btn wide" data-act="doimport">Restore</button>'}</div>`;
}

// ---------- actions ----------
const backupText = () => JSON.stringify(Object.assign({ app: "gymlog", saved: today() }, encode(), { l: undefined }));
function doImport(text) {
  try {
    const b = JSON.parse(text);
    if (!b || typeof b !== "object") throw 0;
    const cur = encode(); let inc;
    if (b.v === 2) inc = b;
    else if (b.days) { const keep = JSON.stringify(cur); fromV1(b); inc = encode(); decode(JSON.parse(keep)); }
    else throw 0;
    Object.assign(S.profile, inc.p || {}); Object.assign(S.weights, inc.w || {}); Object.assign(S.meas, inc.m || {}); Object.assign(S.unitPref, inc.u || {});
    (inc.c || []).forEach(c => { if (c && c.id && c.n && !S.custom.some(x => x.id === c.id)) S.custom.push(c); });
    (inc.r || []).forEach(r => { if (r && r.id && !S.routines.some(x => x.id === r.id)) S.routines.push(r); });
    Object.keys(inc.d || {}).forEach(d => { if (/^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(inc.d[d])) S.days[d] = { entries: inc.d[d].map(decEntry) }; });
    local.save(); UI.sheet = null; render(); toast("Backup restored");
  } catch (e) { console.error(e); toast("That doesn't look like a backup"); }
}
function saveEntry() {
  const s = UI.sheet, d = JSON.parse(JSON.stringify(s.draft)), ex = exById(d.ex);
  if (ex.t === "s") {
    d.sets = d.sets.filter(st => num(st.r) > 0).map(st => ({ w: num(st.w), r: num(st.r) }));
    if (!d.sets.length) { toast("Add at least one set with " + (ex.u || "reps")); return; }
    d.min = num(d.min) || 0;
    d.wu = d.wu === "lb" ? "lb" : "kg";
  } else {
    delete d.wu;
    if (!num(d.min)) { toast("Enter the minutes"); return; }
    ["min", "dist", "speed", "incline"].forEach(k => d[k] = num(d[k]));
  }
  if (!S.days[s.date]) S.days[s.date] = { entries: [] };
  const es = S.days[s.date].entries;
  if (s.i != null) es[s.i] = Object.assign({}, es[s.i], d); else es.push(d);
  saveDay(s.date);
  UI.date = s.date; UI.view = "today"; UI.sheet = null;
  toast("Saved · " + r0(kcalOf(d, s.date)) + " kcal");
  render();
}
function confirm(title, msg, fn, yes) { openSheet({ kind: "confirm", title, msg, fn, yes }); }

document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-act],[data-tab],[data-zone]"); if (!t) return;
  if (t.dataset.tab) { if (UI.sheet && (UI.sheet.kind === "gate" || UI.sheet.onboard || UI.sheet.lock)) return; UI.view = t.dataset.tab; UI.sheet = null; render(); scrollTo(0, 0); return; }
  if (t.dataset.zone) { UI.zone = t.dataset.zone; UI.focusQ = false; render(); return; }
  const a = t.dataset.act, s = UI.sheet;
  if (a === "bg") { if (ev.target === t) closeSheet(); return; }
  ev.preventDefault();
  switch (a) {
    case "close": closeSheet(); break;
    case "day": UI.date = addDays(UI.date, +t.dataset.n); render(); break;
    case "today": UI.date = today(); render(); break;
    case "pick": openSheet({ kind: "pick", q: "", focus: false }); break;
    case "choose": if (s && s.mode && PICK_MODES[s.mode]) { PICK_MODES[s.mode](t.dataset.ex, s); break; } openSheet({ kind: "log", date: UI.view === "today" ? UI.date : today(), draft: newDraft(t.dataset.ex) }); break;
    case "guide": openSheet({ kind: "guide", ex: t.dataset.ex, back: t.dataset.back ? s : null }); break;
    case "edit": { const e = S.days[UI.date].entries[+t.dataset.i]; const d = JSON.parse(JSON.stringify(e)); if (d.sets) { d.sets = d.sets.map(x => ({ w: x.w || "", r: x.r })); d.wu = d.wu || "kg"; } openSheet({ kind: "log", date: UI.date, i: +t.dataset.i, draft: d }); break; }
    case "addset": { const l = s.draft.sets[s.draft.sets.length - 1] || { w: "", r: "" }; s.draft.sets.push({ w: l.w, r: l.r }); renderSheet(); const i = $("#r" + (s.draft.sets.length - 1)); if (i) i.focus(); break; }
    case "rmset": s.draft.sets.splice(+t.dataset.i, 1); if (!s.draft.sets.length) s.draft.sets.push({ w: "", r: "" }); renderSheet(); break;
    case "wunit": { const u = t.dataset.u, from = s.draft.wu || "kg"; if (u !== from) { s.draft.sets.forEach(x => x.w = conv(x.w, from, u)); s.draft.wu = u; S.unitPref = S.unitPref || {}; S.unitPref[s.draft.ex] = u; saveDoc("unitPref"); renderSheet(); } break; }
    case "effort": s.draft.effort = +t.dataset.i; renderSheet(); break;
    case "back": openSheet(s.back); break;
    case "tab-weight": UI.view = "body"; render(); scrollTo(0, 0); break;
    case "setup1": openSheet({ kind: "setup1" }); break;
    case "meas": openSheet({ kind: "meas" }); break;
    case "munit": { const keep = {}; MEAS.forEach(([k]) => { const i = $("#m_" + k); if (i && i.value) keep[k] = (mUnit() === "in" ? num(i.value) * CM_IN : num(i.value)); }); S.profile.mu = t.dataset.u; saveDoc("profile"); renderSheet(); MEAS.forEach(([k]) => { const i = $("#m_" + k); if (i && keep[k]) i.value = mShow(keep[k]); }); break; }
    case "mskip": openSheet({ kind: "setup3", onboard: true }); break;
    case "ics-w": if (!S.profile.weighTime) { openSheet({ kind: "setup1" }); break; } downloadFile("gymlog-daily-weigh-in.ics", icsFile("Weigh in (GymLog)", "Log your weight in GymLog - same time, same scale, before eating.", addDays(today(), S.weights[today()] != null ? 1 : 0), S.profile.weighTime, "DAILY"), "text/calendar"); toast("Open the file to add it to your calendar"); break;
    case "ics-m": { const l = lastMeas(); downloadFile("gymlog-weekly-measurements.ics", icsFile("Body measurements (GymLog)", "Measure waist, belly, hips, chest, thigh, upper arm and neck.", l ? addDays(l, 7) : today(), S.profile.weighTime || "07:00", "WEEKLY"), "text/calendar"); toast("Open the file to add it to your calendar"); break; }
    case "fullterms": openSheet({ kind: "terms", back: s }); break;
    case "terms": openSheet({ kind: "terms" }); break;
    case "agree": if (s.ok) { try { localStorage.setItem("gymlog.terms", JSON.stringify({ v: TV(), at: new Date().toISOString() })); } catch (e) {} if (!S.profile.onboarded) openSheet({ kind: "setup1", onboard: true }); else closeSheet(); } break;
    case "saveentry": saveEntry(); break;
    case "delentry": { const date = s.date, i = s.i; confirm("Delete this entry?", "This removes it from " + fmtDate(date) + ".", () => { S.days[date].entries.splice(i, 1); saveDay(date); UI.sheet = null; render(); toast("Deleted"); }); break; }
    case "yes": { const fn = s.fn; fn(); break; }
    case "open": UI.date = t.dataset.d; UI.view = "today"; render(); scrollTo(0, 0); break;
    case "wdel": { const d = t.dataset.d; confirm("Delete weigh-in?", fmtDate(d) + ": " + S.weights[d] + " kg", () => { delete S.weights[d]; saveDoc("weights"); UI.sheet = null; render(); }); break; }
    case "cdel": { const id = t.dataset.ex; confirm("Remove exercise?", "Past log entries for it will show as “Removed exercise”.", () => { S.custom = S.custom.filter(c => c.id !== id); saveDoc("custom"); UI.sheet = null; render(); }, "Remove"); break; }
    case "export": openSheet({ kind: "text", title: "Backup", msg: "Copy this text and keep it somewhere safe (notes app, email to yourself).", text: backupText(), ro: true }); break;
    case "import": openSheet({ kind: "text", title: "Restore backup", msg: "Paste a backup. Days and weigh-ins in it are merged into your log (same-day entries are replaced).", text: "" }); break;
    case "download": saveBackup(); break;
    case "daytotal": { const x = dayTotal(t.dataset.d); if (x) openSheet({ kind: "text2", title: "Day total", lines: [["Resting burn (BMR)", r0(x.bmr)], ["Everyday movement (≈ 20% of BMR)", r0(x.life)], ["Workouts (above resting)", r0(x.work)], ["Estimated total", r0(x.total)]] }); break; }
    case "copy": { const tx = $("#tx"); (navigator.clipboard ? navigator.clipboard.writeText(tx.value) : Promise.reject()).then(() => toast("Copied"), () => { tx.select(); toast("Select all and copy"); }); break; }
    case "doimport": doImport($("#tx").value); break;
    default: if (ACTIONS[a]) ACTIONS[a](t, s, ev);
  }
});

document.addEventListener("input", ev => {
  const t = ev.target, s = UI.sheet;
  if (t.id === "agreeBox") { s.ok = t.checked; renderSheet(); return; }
  if (t.id === "q") { UI.q = t.value; UI.focusQ = true; render(); return; }
  if (t.id === "pq") { s.q = t.value; s.focus = true; renderSheet(); return; }
  for (const f of INPUTS) { if (f(t, s, ev)) return; }
  if (s && s.kind === "log") {
    if (t.dataset.set != null) s.draft.sets[+t.dataset.set][t.dataset.k] = t.value;
    else if (t.dataset.f) {
      s.draft[t.dataset.f] = t.value;
    }
    updatePreview();
  }
});
document.addEventListener("change", async ev => {
  const t = ev.target;
  if (t.id === "restoreIn" && t.files && t.files[0]) { t.files[0].text().then(doImport); t.value = ""; return; }
});
document.addEventListener("submit", ev => {
  ev.preventDefault();
  const f = ev.target;
  if (SUBMITS[f.id]) { SUBMITS[f.id](f, ev); return; }
  if (f.id === "s1form") {
    const kg = num($("#s1kg").value), tm = $("#s1time").value || "07:00";
    if ($("#s1kg").value !== "" && (kg < 20 || kg > 400)) { toast("Enter a weight in kg"); return; }
    if (kg) { S.weights[today()] = Math.round(kg * 10) / 10; saveDoc("weights"); }
    S.profile.weighTime = tm; saveDoc("profile");
    if (UI.sheet.onboard) { openSheet({ kind: "meas", onboard: true }); } else { UI.sheet = null; render(); toast("Saved"); }
    return;
  }
  if (f.id === "mform") {
    const md = measDue(), vals = {};
    MEAS.forEach(([k]) => { const v = num($("#m_" + k).value); if (v > 0) vals[k] = Math.round((mUnit() === "in" ? v * CM_IN : v) * 10) / 10; });
    if (!Object.keys(vals).length) { toast("Enter at least one measurement"); return; }
    S.meas = S.meas || {}; S.meas[md.date] = vals; saveDoc("meas");
    if (UI.sheet.onboard) openSheet({ kind: "setup3", onboard: true }); else { UI.sheet = null; render(); toast("Measurements saved"); }
    return;
  }
  if (f.id === "wform") {
    const d = $("#wdate").value || today(), kg = num($("#wkg").value);
    if (kg < 20 || kg > 400) { toast("Enter a weight in kg"); return; }
    S.weights[d] = Math.round(kg * 10) / 10; saveDoc("weights"); render(); toast("Weight saved");
  }
  if (f.id === "pform") {
    S.profile = Object.assign({}, S.profile, { sex: $("#psex").value, age: num($("#page").value) || "", height: num($("#pheight").value) || "", goal: num($("#pgoal").value) || "" });
    saveDoc("profile"); render(); toast("Profile saved");
  }
  if (f.id === "cform") {
    const n = $("#cname").value.trim(); if (!n) return;
    const ty = $("#ctype").value;
    const c = { id: "c-" + uid4(), n, z: $("#czone").value, m: $("#cmus").value.trim(), t: ty === "c" ? "c" : "s", g: {} };
    if (ty === "bw" || ty === "sec") c.bw = true;
    if (ty === "sec") c.u = "sec";
    if (ty === "c") c.met = [3.5, 5.0, 7.0];
    const notes = $("#cnotes").value.trim(); if (notes) c.g.cues = notes;
    S.custom.push(c); saveDoc("custom"); render(); toast("Added " + n);
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && UI.sheet && UI.sheet.kind !== "gate" && !UI.sheet.onboard && !UI.sheet.lock) closeSheet(); });
function finishOnboard() { S.profile.onboarded = true; saveDoc("profile"); UI.sheet = null; render(); toast("You're all set"); }
function needsTerms() { try { const a = JSON.parse(localStorage.getItem("gymlog.terms") || "null"); return !a || a.v !== TV(); } catch (e) { return true; } }

async function boot() {
  render();
  await connect();
  if (needsTerms()) UI.sheet = { kind: "gate", ok: false };
  else if (!S.profile.onboarded) UI.sheet = { kind: "setup1", onboard: true };
  if (S.live && !UI.sheet) UI.view = "today";
  render();
  let lastDay = today();   // roll over to the new day if the app stays open past midnight
  setInterval(() => { const t = today(); if (t !== lastDay) { if (UI.date === lastDay) UI.date = t; lastDay = t; if (!UI.sheet) render(); } }, 60000);
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
