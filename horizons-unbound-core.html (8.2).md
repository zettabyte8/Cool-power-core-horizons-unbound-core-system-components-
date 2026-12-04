# horizons-unbound-core.html.md

Game shell for Cool Power Core — Horizons Unbound.
Version: 1.1.0
Format: single self-contained HTML document. No build step, no imports, no network.

The core engine and five components are held as text blocks. The loader evaluates them in
dependency order at boot. The download drawer emits each block as its own file, so the
shell doubles as the distribution point and every component can be edited, replaced or
dropped without touching the shell.

Components shipped:

| File | Phase | Deps | Role |
|---|---|---|---|
| coolcore-core.html.js | — | — | loop, clock, entities, grid, input, events, save, replay |
| coolcore-field.html.js | render | core | dot field renderer, camera, palette |
| coolcore-input-touch.html.js | pre | core | pinch, two-finger pan, tap select |
| coolcore-audio.html.js | post | core | synth blips, ambient pad, event subscribers |
| coolcore-ai.html.js | sim | core, field | wander, cohesion, spawn budget |
| coolcore-ui.html.js | overlay | core | DOM panel, stats, save, record |

Integration contract is unchanged from the core spec: a component is a manifest with
`id`, `version`, optional `deps` and `phase`, and optional `init`, `update`, `render`,
`save`, `load`, `teardown`. Components reach nothing but `ctx`.

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cool Power Core — Horizons Unbound — Core Shell v1.1.0</title>
<style>
  html,body{margin:0;height:100%;background:#07090d;color:#cfe6f5;
    font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden}
  #stage{position:fixed;inset:0}
  canvas{display:block;width:100%;height:100%}
  #hud{position:fixed;left:10px;top:10px;white-space:pre;pointer-events:none;
    color:#7fd7ff;font-size:11px;line-height:1.45;text-shadow:0 0 6px #0af8}
  #ui{position:fixed;right:10px;top:10px;width:246px;max-height:calc(100% - 20px);
    overflow:auto;background:#040a10e6;border:1px solid #14313f;border-radius:6px;
    padding:8px;backdrop-filter:blur(6px)}
  #ui h2{margin:0 0 6px;font-size:11px;letter-spacing:.14em;color:#5fb6d8;
    text-transform:uppercase;font-weight:600}
  .row{display:flex;gap:4px;margin:0 0 6px}
  .row > *{flex:1;min-width:0}
  button{background:#0b1a24;border:1px solid #1d4256;color:#bfe9ff;border-radius:4px;
    padding:4px 6px;font:inherit;cursor:pointer}
  button:hover{background:#12303f}
  button.on{background:#1d5f7f;border-color:#3aa0cc;color:#eaf9ff}
  .sub{color:#5c8ba3;font-size:10px;letter-spacing:.1em;text-transform:uppercase;
    margin:8px 0 4px;border-top:1px solid #102531;padding-top:6px}
  #comps{font-size:11px;color:#8fd0ea;white-space:pre-wrap;word-break:break-all}
  #log{position:fixed;left:10px;bottom:10px;right:266px;height:88px;overflow:auto;
    font-size:11px;color:#5c8ba3;background:#040a10cc;border:1px solid #102531;
    border-radius:4px;padding:6px}
  .err{color:#ff9a76}
  #drawer{position:fixed;left:0;top:0;bottom:0;width:300px;background:#040a10f2;
    border-right:1px solid #14313f;padding:12px;overflow:auto;transform:translateX(-100%);
    transition:transform .18s ease;z-index:20}
  #drawer.open{transform:none}
  #drawer h1{font-size:12px;letter-spacing:.14em;text-transform:uppercase;margin:0 0 10px;
    color:#eaf9ff}
  .file{border:1px solid #14313f;border-radius:5px;padding:8px;margin:0 0 8px}
  .file b{display:block;color:#bfe9ff;font-size:11px;word-break:break-all}
  .file span{display:block;color:#5c8ba3;font-size:10px;margin:2px 0 6px}
  .file .row button{font-size:11px;padding:3px 6px}
  #drawerTab{position:fixed;left:0;top:50%;z-index:21;background:#0b1a24;
    border:1px solid #1d4256;border-left:0;border-radius:0 4px 4px 0;padding:8px 5px;
    writing-mode:vertical-rl;letter-spacing:.1em;cursor:pointer;font-size:10px}
</style>
</head>
<body>
<div id="stage"></div>
<div id="hud"></div>
<div id="log"></div>
<div id="ui"></div>
<button id="drawerTab">FILES</button>
<div id="drawer"><h1>Build files</h1><div id="files"></div></div>

<script type="text/plain" id="src-core">
"use strict";
const Core = (function () {

const CORE_VERSION = "1.1.0";
const FORMAT = "coolcore.core", FORMAT_VERSION = 1;
const CHUNK = 512, MAX_ENTITIES = 4096, STEP = 1 / 60, MAX_CATCHUP = 5;
const GRID_CELL = 32, MAX_ERRORS = 3;
const PHASES = ["pre", "sim", "post", "render", "overlay"];

let canvas, ctx2d, stage, dpr = 1, vw = 1, vh = 1;
let running = false, paused = false, booted = false, raf = 0;
let tick = 0, acc = 0, last = 0, alpha = 0;
let seed = 0, rngState = 0;
let recording = false, replayLog = [];
let errors = 0, frameMs = 0, fps = 0, lastHud = 0, frames = 0;

const comps = new Map();
const phases = { pre: [], sim: [], post: [], render: [], overlay: [] };
const listeners = new Map();
const assets = new Map();

function logLine(kind, msg){
  const el = document.getElementById("log");
  if (!el) return;
  const d = document.createElement("div");
  if (kind === "error") d.className = "err";
  d.textContent = "[" + tick + "] " + msg;
  el.appendChild(d);
  el.scrollTop = el.scrollHeight;
  while (el.childElementCount > 200) el.removeChild(el.firstChild);
}

function seedRng(n){ seed = n >>> 0 || 1; rngState = seed || 0x9e3779b9; }
function nextRng(){
  rngState ^= rngState << 13; rngState >>>= 0;
  rngState ^= rngState >>> 17;
  rngState ^= rngState << 5;  rngState >>>= 0;
  return rngState / 4294967296;
}

const E = {
  cap: MAX_ENTITIES, count: 0,
  gen: new Uint16Array(MAX_ENTITIES), live: new Uint8Array(MAX_ENTITIES),
  free: new Uint16Array(MAX_ENTITIES), freeTop: 0,
  x: new Float32Array(MAX_ENTITIES), y: new Float32Array(MAX_ENTITIES),
  z: new Float32Array(MAX_ENTITIES), vx: new Float32Array(MAX_ENTITIES),
  vy: new Float32Array(MAX_ENTITIES), vz: new Float32Array(MAX_ENTITIES),
  tag: new Uint16Array(MAX_ENTITIES), team: new Uint8Array(MAX_ENTITIES),
  hp: new Float32Array(MAX_ENTITIES), mask: new Uint32Array(MAX_ENTITIES)
};

const packId = i => i | (E.gen[i] << 16);
const indexOf = id => id & 0xffff;
const alive = id => { const i = indexOf(id); return i < E.cap && E.live[i] === 1 && E.gen[i] === (id >>> 16); };

function spawn(o){
  o = o || {};
  let i;
  if (E.freeTop > 0) i = E.free[--E.freeTop];
  else if (E.count < E.cap) i = E.count++;
  else return -1;
  E.live[i] = 1; E.gen[i] = (E.gen[i] + 1) & 0xffff;
  E.x[i] = o.x || 0; E.y[i] = o.y || 0; E.z[i] = o.z || 0;
  E.vx[i] = o.vx || 0; E.vy[i] = o.vy || 0; E.vz[i] = o.vz || 0;
  E.tag[i] = o.tag || 0; E.team[i] = o.team || 0;
  E.hp[i] = o.hp === undefined ? 1 : o.hp; E.mask[i] = 0;
  gridDirty = true;
  return packId(i);
}
function despawn(id){
  if (!alive(id)) return false;
  const i = indexOf(id);
  E.live[i] = 0; E.free[E.freeTop++] = i; gridDirty = true;
  return true;
}
const getE = (id, k) => E[k][indexOf(id)];
function setE(id, k, v){
  E[k][indexOf(id)] = v;
  if (k === "x" || k === "y" || k === "z") gridDirty = true;
}
function eachE(fn){ for (let i = 0; i < E.count; i++) if (E.live[i]) fn(packId(i), i); }
function liveCount(){ let n = 0; for (let i = 0; i < E.count; i++) if (E.live[i]) n++; return n; }

let grid = new Map(), gridDirty = true;
const gkey = (x, y, z) => ((Math.floor(x / GRID_CELL) + 4096) * 8192 +
  (Math.floor(y / GRID_CELL) + 4096)) * 8192 + (Math.floor(z / GRID_CELL) + 4096);
function rebuildGrid(){
  grid = new Map();
  for (let i = 0; i < E.count; i++){
    if (!E.live[i]) continue;
    const k = gkey(E.x[i], E.y[i], E.z[i]);
    let a = grid.get(k);
    if (!a){ a = []; grid.set(k, a); }
    a.push(i);
  }
  gridDirty = false;
}
function near(x, y, z, r){
  if (gridDirty) rebuildGrid();
  const out = [], r2 = r * r;
  const lo = [Math.floor((x - r) / GRID_CELL), Math.floor((y - r) / GRID_CELL), Math.floor((z - r) / GRID_CELL)];
  const hi = [Math.floor((x + r) / GRID_CELL), Math.floor((y + r) / GRID_CELL), Math.floor((z + r) / GRID_CELL)];
  for (let gx = lo[0]; gx <= hi[0]; gx++)
    for (let gy = lo[1]; gy <= hi[1]; gy++)
      for (let gz = lo[2]; gz <= hi[2]; gz++){
        const a = grid.get(((gx + 4096) * 8192 + (gy + 4096)) * 8192 + (gz + 4096));
        if (!a) continue;
        for (const i of a){
          const dx = E.x[i] - x, dy = E.y[i] - y, dz = E.z[i] - z;
          if (dx*dx + dy*dy + dz*dz <= r2) out.push(packId(i));
        }
      }
  return out;
}

function checksum(){
  let h = 2166136261 >>> 0;
  const mix = v => { h ^= (v | 0); h = Math.imul(h, 16777619) >>> 0; };
  for (let i = 0; i < E.count; i++){
    if (!E.live[i]) continue;
    mix(i); mix(E.x[i] * 16); mix(E.y[i] * 16); mix(E.z[i] * 16);
    mix(E.tag[i]); mix(E.hp[i] * 16);
  }
  mix(tick);
  return h.toString(16);
}

const bindings = new Map(), held = new Set(), pressedThis = new Set(), releasedThis = new Set();
const pointer = { x: 0, y: 0, down: false, inside: false };

function on(name, fn){
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(fn);
  return () => off(name, fn);
}
function off(name, fn){
  const s = listeners.get(name);
  if (s){ if (fn) s.delete(fn); else s.clear(); }
}
function emit(name, detail){
  const s = listeners.get(name);
  if (s) for (const fn of [...s]){ try { fn(detail); } catch (e){ logLine("error", name + ": " + e.message); } }
  if (window.parent !== window){
    try { window.parent.postMessage({ type: "coolcore:event", name, detail }, "*"); } catch (e) {}
  }
}

let ctx = null;
function makeCtx(){
  return {
    core: API,
    rng: { next: nextRng, int: n => (nextRng() * n) | 0, pick: a => a[(nextRng() * a.length) | 0], seed: seedRng },
    clock: { get tick(){ return tick; }, get time(){ return tick * STEP; },
             get alpha(){ return alpha; }, get fixed(){ return STEP; } },
    input: { bind, down: a => held.has(a), pressed: a => pressedThis.has(a),
             released: a => releasedThis.has(a), pointer },
    ents: { spawn, despawn, alive, get: getE, set: setE, each: eachE,
            get count(){ return E.count; }, get capacity(){ return E.cap; } },
    grid: { near, rebuild: rebuildGrid },
    events: { emit, on, once: (n, f) => { const u = on(n, d => { u(); f(d); }); return u; }, off },
    assets: { add(n, u){ assets.set(n, { url: u }); }, get(n){ return assets.get(n) || null; }, ready: () => true },
    stage: { get canvas(){ return canvas; }, get ctx2d(){ return ctx2d; },
             get width(){ return vw; }, get height(){ return vh; },
             get dpr(){ return dpr; }, get element(){ return stage; } },
    log: { info: m => logLine("info", m), warn: m => logLine("warn", m), error: m => logLine("error", m) }
  };
}

function register(m){
  if (!m || typeof m.id !== "string") throw new Error("manifest needs id");
  if (comps.has(m.id)) throw new Error("duplicate id " + m.id);
  if (!m.version) throw new Error("manifest needs version");
  for (const d of m.deps || []) if (!comps.has(d)) throw new Error("missing dep " + d + " for " + m.id);
  const phase = PHASES.indexOf(m.phase) >= 0 ? m.phase : "sim";
  const entry = { id: m.id, version: m.version, phase,
    order: m.order === undefined ? 100 : m.order, hooks: m, errors: 0, disabled: false };
  comps.set(entry.id, entry);
  phases[phase].push(entry);
  phases[phase].sort((a, b) => a.order - b.order);
  if (entry.hooks.init){ try { entry.hooks.init(ctx); } catch (e){ fail(entry, "init", e); } }
  emit("component:add", { id: entry.id, phase });
  return entry;
}
function unregister(id){
  const entry = comps.get(id);
  if (!entry) return false;
  if (entry.hooks.teardown){ try { entry.hooks.teardown(); } catch (e){ logLine("error", "teardown " + id); } }
  comps.delete(id);
  const arr = phases[entry.phase], i = arr.indexOf(entry);
  if (i >= 0) arr.splice(i, 1);
  emit("component:remove", { id });
  return true;
}
function fail(entry, hook, err){
  entry.errors++; errors++;
  logLine("error", entry.id + "." + hook + ": " + err.message);
  if (entry.errors >= MAX_ERRORS){ entry.disabled = true; logLine("error", entry.id + " disabled"); }
}
function runPhase(phase, fn, arg){
  const arr = phases[phase];
  for (let i = 0; i < arr.length; i++){
    const e = arr[i];
    if (e.disabled || !e.hooks[fn]) continue;
    try { e.hooks[fn](arg, ctx); } catch (err){ fail(e, fn, err); }
  }
}

function tickOnce(){
  for (const a of pressedThis) held.add(a);
  if (recording) replayLog.push({ t: tick, p: [...pressedThis], d: pointer.down });
  runPhase("pre", "update", STEP);
  runPhase("sim", "update", STEP);
  runPhase("post", "update", STEP);
  pressedThis.clear(); releasedThis.clear();
  tick++; acc -= STEP;
}

function frame(now){
  if (!running) return;
  raf = requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 0.25);
  last = now;
  if (!paused){
    acc += dt;
    let n = 0;
    while (acc >= STEP && n++ < MAX_CATCHUP) tickOnce();
    if (n >= MAX_CATCHUP) acc = 0;
    alpha = acc / STEP;
  }
  const t0 = performance.now();
  runPhase("render", "render", alpha);
  runPhase("overlay", "render", alpha);
  frameMs = performance.now() - t0;
  frames++;
  if (frames >= 20){
    const t = performance.now();
    fps = 1000 / Math.max(0.01, (t - lastHud) / frames);
    lastHud = t; frames = 0; hud();
  }
}
function hud(){
  const el = document.getElementById("hud");
  if (!el) return;
  el.textContent =
    "core     " + CORE_VERSION + "\n" +
    "state    " + (paused ? "paused" : running ? "running" : "stopped") + "\n" +
    "fps      " + fps.toFixed(0) + "\n" +
    "render   " + frameMs.toFixed(2) + " ms\n" +
    "tick     " + tick + "\n" +
    "ents     " + liveCount() + " / " + E.cap + "\n" +
    "comps    " + comps.size + "\n" +
    "errors   " + errors + "\n" +
    "seed     " + seed + "\n" +
    "rec      " + (recording ? replayLog.length + "f" : "off");
}

function saveData(){
  const cb = {};
  for (const [id, e] of comps){
    if (e.disabled || !e.hooks.save) continue;
    try { cb[id] = e.hooks.save(); } catch (err){ fail(e, "save", err); }
  }
  const ents = { live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [], tag: [], team: [], hp: [], gen: [] };
  for (let i = 0; i < E.count; i++){
    if (!E.live[i]) continue;
    ents.live.push(i); ents.x.push(E.x[i]); ents.y.push(E.y[i]); ents.z.push(E.z[i]);
    ents.vx.push(E.vx[i]); ents.vy.push(E.vy[i]); ents.vz.push(E.vz[i]);
    ents.tag.push(E.tag[i]); ents.team.push(E.team[i]); ents.hp.push(E.hp[i]); ents.gen.push(E.gen[i]);
  }
  return { format: FORMAT, version: FORMAT_VERSION, savedAt: new Date().toISOString(),
           tick, seed, ents, comps: cb };
}
function clearEntities(){ E.count = 0; E.freeTop = 0; E.live.fill(0); E.gen.fill(0); gridDirty = true; }
function loadData(d){
  if (d.format !== FORMAT) throw new Error("not a core save");
  if ((d.version | 0) > FORMAT_VERSION) throw new Error("save is newer than this build");
  clearEntities();
  seedRng(d.seed || 1);
  tick = d.tick || 0;
  const ents = d.ents || {};
  for (let k = 0; k < (ents.live || []).length; k++){
    const i = ents.live[k];
    E.live[i] = 1; E.gen[i] = ents.gen[k] || 1;
    E.x[i] = ents.x[k]; E.y[i] = ents.y[k]; E.z[i] = ents.z[k];
    E.vx[i] = ents.vx[k]; E.vy[i] = ents.vy[k]; E.vz[i] = ents.vz[k];
    E.tag[i] = ents.tag[k]; E.team[i] = ents.team[k]; E.hp[i] = ents.hp[k];
    if (i >= E.count) E.count = i + 1;
  }
  for (let i = 0; i < E.count; i++) if (!E.live[i]) E.free[E.freeTop++] = i;
  gridDirty = true;
  for (const [id, e] of comps){
    if (!e.hooks.load || d.comps[id] === undefined) continue;
    try { e.hooks.load(d.comps[id], ctx); } catch (err){ fail(e, "load", err); }
  }
  emit("loaded", { tick });
}

function writeLocal(name, data){
  const json = JSON.stringify(data);
  if (json.length < 100000){ localStorage.setItem("coolcore.core." + name, json); return; }
  const ents = data.ents;
  const n = Math.ceil((ents.live || []).length / CHUNK);
  localStorage.setItem("coolcore.core." + name + ".meta",
    JSON.stringify({ ...data, ents: null, chunks: n }));
  for (let c = 0; c < n; c++){
    const s = { live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [], tag: [], team: [], hp: [], gen: [] };
    for (let k = c * CHUNK; k < Math.min((c + 1) * CHUNK, ents.live.length); k++){
      s.live.push(ents.live[k]); s.x.push(ents.x[k]); s.y.push(ents.y[k]); s.z.push(ents.z[k]);
      s.vx.push(ents.vx[k]); s.vy.push(ents.vy[k]); s.vz.push(ents.vz[k]);
      s.tag.push(ents.tag[k]); s.team.push(ents.team[k]); s.hp.push(ents.hp[k]); s.gen.push(ents.gen[k]);
    }
    localStorage.setItem("coolcore.core." + name + ".c" + c, JSON.stringify(s));
  }
}
function readLocal(name){
  const plain = localStorage.getItem("coolcore.core." + name);
  if (plain) return JSON.parse(plain);
  const metaRaw = localStorage.getItem("coolcore.core." + name + ".meta");
  if (!metaRaw) return null;
  const meta = JSON.parse(metaRaw);
  const ents = { live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [], tag: [], team: [], hp: [], gen: [] };
  for (let c = 0; c < meta.chunks; c++){
    const part = localStorage.getItem("coolcore.core." + name + ".c" + c);
    if (!part) continue;
    const s = JSON.parse(part);
    for (const k in ents) ents[k].push(...s[k]);
  }
  meta.ents = ents;
  return meta;
}

const API = {
  version: CORE_VERSION,
  register, unregister,
  get: id => comps.get(id) || null,
  list: () => [...comps.keys()],

  boot(o){
    if (booted) return API;
    booted = true;
    o = o || {};
    stage = document.getElementById(o.stage || "stage") || document.body;
    canvas = document.createElement("canvas");
    stage.appendChild(canvas);
    ctx2d = canvas.getContext("2d");
    seedRng(o.seed || (Date.now() & 0xffffffff));
    ctx = makeCtx();
    resize();
    addEventListener("resize", resize);
    bindDefaults();
    attachInput();
    emit("boot", {});
    return API;
  },

  start(){ if (!running){ running = true; paused = false; last = performance.now(); raf = requestAnimationFrame(frame); emit("start", {}); } return API; },
  pause(){ paused = true; emit("pause", {}); return API; },
  resume(){ paused = false; last = performance.now(); emit("resume", {}); return API; },
  stop(){ running = false; paused = false; cancelAnimationFrame(raf); emit("stop", {}); return API; },
  step(n){ for (let i = 0; i < (n || 1); i++) tickOnce(); return API; },

  save: saveData,
  saveJSON(){ return JSON.stringify(saveData(), null, 1); },
  load(d){ loadData(typeof d === "string" ? JSON.parse(d) : d); return API; },
  saveLocal(n){ writeLocal(n, saveData()); return API; },
  loadLocal(n){ const d = readLocal(n); if (!d) throw new Error("no save"); loadData(d); return API; },

  checksum,
  get tick(){ return tick; },
  get seed(){ return seed; },
  stats(){ return { tick, fps, frameMs, ents: liveCount(), comps: comps.size, errors }; },

  record(){ recording = true; replayLog = []; return API; },
  stopRecord(){ recording = false; return API; },
  replay(log){
    const frames = log || replayLog.slice();
    if (!frames.length) return API;
    recording = false; paused = true;
    let k = 0;
    const go = () => {
      if (k >= frames.length) return;
      const f = frames[k++];
      pressedThis.clear();
      for (const a of f.p) pressedThis.add(a);
      pointer.down = f.d;
      tickOnce();
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
    emit("replay", { frames: frames.length });
    return API;
  },
  get replayLog(){ return replayLog; },

  on, off, emit
};

function resize(){
  dpr = Math.min(devicePixelRatio || 1, 2);
  vw = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  vh = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  canvas.width = vw; canvas.height = vh;
}
function bindDefaults(){
  bind("up", ["w", "arrowup"]); bind("down", ["s", "arrowdown"]);
  bind("left", ["a", "arrowleft"]); bind("right", ["d", "arrowright"]);
  bind("fire", [" "]); bind("zoomIn", ["+", "="]); bind("zoomOut", ["-", "_"]);
}
function bind(action, keys){ for (const k of [].concat(keys)) bindings.set(k, action); }
function attachInput(){
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    const a = bindings.get(k);
    if (a){ e.preventDefault(); if (!held.has(a)) pressedThis.add(a); }
    if (k === "p") paused ? API.resume() : API.pause();
    if (k === ".") API.step(1);
  });
  addEventListener("keyup", e => {
    const a = bindings.get(e.key.toLowerCase());
    if (a){ held.delete(a); releasedThis.add(a); }
  });
  canvas.addEventListener("pointermove", e => {
    pointer.x = e.offsetX * dpr; pointer.y = e.offsetY * dpr; pointer.inside = true;
  });
  canvas.addEventListener("pointerdown", e => {
    pointer.down = true; pressedThis.add("pointer");
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
  });
  canvas.addEventListener("pointerup", e => {
    pointer.down = false; releasedThis.add("pointer");
    try { canvas.releasePointerCapture(e.pointerId); } catch (x) {}
  });
  canvas.addEventListener("pointerleave", () => { pointer.inside = false; pointer.down = false; });
}

return API;
})();
window.Core = Core;

"use strict";
Core.register({
  id: "core.field",
  version: "1.0.0",
  phase: "render",
  order: 10,

  init(ctx){
    this.palette = ["#7fd7ff", "#8fe0a8", "#ffd166", "#ef476f", "#8338ec", "#06d6a0"];
    this.cam = { yaw: 0.6, pitch: -0.3, dist: 340, zoom: 1 };
    this.off = ctx.events.on("view:pan", d => {
      this.cam.yaw += d.dx * 0.004;
      this.cam.pitch = Math.max(-1.4, Math.min(1.4, this.cam.pitch - d.dy * 0.004));
    });
    this.offZoom = ctx.events.on("view:zoom", d => {
      this.cam.dist = Math.max(90, Math.min(900, this.cam.dist / d.scale));
    });
    this.offTap = ctx.events.on("view:tap", d => {
      const hit = this.pick(ctx, d.x * ctx.stage.dpr, d.y * ctx.stage.dpr);
      ctx.events.emit("field:select", { id: hit });
    });
    ctx.events.on("boot", () => this.seed(ctx, 320));
  },

  seed(ctx, n){
    for (let i = 0; i < n; i++){
      const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14;
      const r = 40 + ctx.rng.next() * 130;
      ctx.ents.spawn({
        x: Math.cos(a) * Math.sin(b) * r,
        y: Math.cos(b) * r,
        z: Math.sin(a) * Math.sin(b) * r,
        tag: ctx.rng.int(this.palette.length),
        team: ctx.rng.int(2)
      });
    }
  },

  project(ctx, x, y, z){
    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const rx = x * cy - z * sy, rz = x * sy + z * cy;
    const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
    const w = this.cam.dist - rz2;
    if (w < 24) return null;
    const s = 1 / this.cam.zoom;
    return { x: ctx.stage.width / 2 + rx * (ctx.stage.width / this.cam.dist) * s,
             y: ctx.stage.height / 2 - ry * (ctx.stage.height / this.cam.dist) * s, w };
  },

  pick(ctx, mx, my){
    let best = null, bd = 18 * ctx.stage.dpr;
    ctx.ents.each(id => {
      const p = this.project(ctx, ctx.ents.get(id, "x"), ctx.ents.get(id, "y"), ctx.ents.get(id, "z"));
      if (!p) return;
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < bd){ bd = d; best = id; }
    });
    return best;
  },

  update(dt, ctx){
    this.cam.yaw += dt * 0.1;
    const sp = 34 * dt;
    ctx.ents.each(id => {
      if (ctx.input.down("left")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") - sp);
      if (ctx.input.down("right")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") + sp);
      if (ctx.input.down("up")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") + sp);
      if (ctx.input.down("down")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") - sp);
    });
    if (ctx.input.down("zoomIn")) this.cam.dist = Math.max(90, this.cam.dist - 160 * dt);
    if (ctx.input.down("zoomOut")) this.cam.dist = Math.min(900, this.cam.dist + 160 * dt);
  },

  render(alpha, ctx){
    const c = ctx.stage.ctx2d, w = ctx.stage.width, h = ctx.stage.height;
    c.fillStyle = "#07090d";
    c.fillRect(0, 0, w, h);

    const pts = [];
    ctx.ents.each(id => {
      const p = this.project(ctx, ctx.ents.get(id, "x"), ctx.ents.get(id, "y"), ctx.ents.get(id, "z"));
      if (!p) return;
      pts.push({ p, tag: ctx.ents.get(id, "tag"), team: ctx.ents.get(id, "team"), id });
    });
    pts.sort((a, b) => b.p.w - a.p.w);

    for (const o of pts){
      const r = Math.max(1.1, 340 / o.p.w);
      c.beginPath();
      c.arc(o.p.x, o.p.y, r, 0, 6.2832);
      c.fillStyle = this.palette[o.tag % this.palette.length];
      c.globalAlpha = Math.min(1, 0.25 + 220 / o.p.w);
      c.fill();
      if (r > 3){
        c.globalAlpha = 0.14;
        c.beginPath();
        c.arc(o.p.x, o.p.y, r * 2.4, 0, 6.2832);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  },

  save(){ return { cam: { ...this.cam } }; },
  load(d){ if (d && d.cam) Object.assign(this.cam, d.cam); },

  teardown(){
    this.off(); this.offZoom(); this.offTap();
  }
});

"use strict";
Core.register({
  id: "core.input.touch",
  version: "1.0.0",
  phase: "pre",
  order: 10,
  init(ctx){
    this.pts = new Map();
    this.lastDist = 0;
    this.lastMid = null;
    this.downAt = 0;
    this.downPos = null;
    const cv = ctx.stage.canvas;

    this.onDown = e => {
      this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.downAt = performance.now();
      this.downPos = { x: e.clientX, y: e.clientY };
      if (this.pts.size === 2) this.lastDist = this.spread();
    };
    this.onMove = e => {
      if (!this.pts.has(e.pointerId)) return;
      const prev = this.pts.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pts.size >= 2){
        const d = this.spread();
        if (this.lastDist > 0) ctx.events.emit("view:zoom", { scale: d / this.lastDist });
        this.lastDist = d;
        const mid = this.mid();
        if (this.lastMid) ctx.events.emit("view:pan", { dx: mid.x - this.lastMid.x, dy: mid.y - this.lastMid.y });
        this.lastMid = mid;
      } else if (e.pointerType !== "mouse"){
        ctx.events.emit("view:pan", { dx, dy });
      }
    };
    this.onUp = e => {
      this.pts.delete(e.pointerId);
      if (this.pts.size < 2){ this.lastDist = 0; this.lastMid = null; }
      if (this.pts.size === 0 && this.downPos &&
          performance.now() - this.downAt < 320 &&
          Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) < 12){
        const r = cv.getBoundingClientRect();
        ctx.events.emit("view:tap", { x: e.clientX - r.left, y: e.clientY - r.top });
      }
    };

    cv.addEventListener("pointerdown", this.onDown);
    cv.addEventListener("pointermove", this.onMove);
    cv.addEventListener("pointerup", this.onUp);
    cv.addEventListener("pointercancel", this.onUp);
    cv.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  },
  spread(){
    const a = [...this.pts.values()];
    return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1;
  },
  mid(){
    const a = [...this.pts.values()];
    return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 };
  },
  teardown(){
    const cv = this.cv;
    if (!cv) return;
    cv.removeEventListener("pointerdown", this.onDown);
    cv.removeEventListener("pointermove", this.onMove);
    cv.removeEventListener("pointerup", this.onUp);
    cv.removeEventListener("pointercancel", this.onUp);
  }
});

"use strict";
Core.register({
  id: "core.audio",
  version: "1.0.0",
  phase: "post",
  order: 50,
  init(ctx){
    this.ctx = ctx;
    this.ac = null;
    this.master = null;
    this.pad = null;
    this.muted = false;
    this.subs = [];

    const wake = () => this.wake();
    ctx.stage.canvas.addEventListener("pointerdown", wake);
    this.subs.push(() => ctx.stage.canvas.removeEventListener("pointerdown", wake));

    this.subs.push(ctx.events.on("field:select", () => this.blip(520, 0.05, 0.12)));
    this.subs.push(ctx.events.on("ai:spawn", () => this.blip(300 + ctx.rng.next() * 240, 0.03, 0.06)));
    this.subs.push(ctx.events.on("ai:despawn", () => this.blip(180, 0.04, 0.05)));
    this.subs.push(ctx.events.on("ai:pulse", () => this.blip(120, 0.12, 0.2)));
  },
  wake(){
    if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ac = new AC();
    this.master = this.ac.createGain();
    this.master.gain.value = 0.18;
    this.master.connect(this.ac.destination);
    this.startPad();
  },
  startPad(){
    if (!this.ac || this.pad) return;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = "sine"; o.frequency.value = 55;
    g.gain.value = 0.05;
    o.connect(g); g.connect(this.master); o.start();
    this.pad = { o, g };
  },
  blip(freq, dur, gain){
    if (!this.ac || this.muted) return;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, this.ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, this.ac.currentTime + dur);
    o.connect(g); g.connect(this.master);
    o.start(); o.stop(this.ac.currentTime + dur + 0.02);
  },
  setMuted(m){
    this.muted = !!m;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.18;
  },
  update(dt, ctx){
    if (!this.pad || !this.ac) return;
    const n = ctx.ents.count;
    this.pad.o.frequency.value = 48 + Math.min(40, n * 0.06);
  },
  save(){ return { muted: this.muted }; },
  load(d){ if (d) this.setMuted(d.muted); },
  teardown(){
    for (const u of this.subs) u();
    if (this.pad){ try { this.pad.o.stop(); } catch (e) {} }
    if (this.ac) this.ac.close();
  }
});

"use strict";
Core.register({
  id: "core.ai",
  version: "1.0.0",
  phase: "sim",
  order: 40,
  deps: ["core.field"],
  init(ctx){
    this.budget = 700;
    this.pulse = 0;
    this.off = ctx.events.on("field:select", d => {
      if (d.id === null || d.id === undefined) return;
      const n = ctx.grid.near(ctx.ents.get(d.id, "x"), ctx.ents.get(d.id, "y"), ctx.ents.get(d.id, "z"), 60);
      for (const id of n) ctx.ents.set(id, "hp", Math.min(4, ctx.ents.get(id, "hp") + 1));
      ctx.events.emit("ai:pulse", { n: n.length });
    });
  },
  update(dt, ctx){
    if (ctx.ents.count < this.budget && ctx.rng.next() < dt * 14){
      const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14, r = 30 + ctx.rng.next() * 150;
      const id = ctx.ents.spawn({
        x: Math.cos(a) * Math.sin(b) * r,
        y: Math.cos(b) * r,
        z: Math.sin(a) * Math.sin(b) * r,
        tag: ctx.rng.int(6)
      });
      if (id >= 0) ctx.events.emit("ai:spawn", { id });
    }

    this.pulse += dt;
    if (this.pulse > 2.4){
      this.pulse = 0;
      ctx.events.emit("ai:pulse", { n: 0 });
    }

    const pull = 12 * dt;
    ctx.ents.each(id => {
      const x = ctx.ents.get(id, "x"), y = ctx.ents.get(id, "y"), z = ctx.ents.get(id, "z");
      const d = Math.hypot(x, y, z) || 1;
      if (d > 150){
        ctx.ents.set(id, "x", x - x / d * pull * 6);
        ctx.ents.set(id, "y", y - y / d * pull * 6);
        ctx.ents.set(id, "z", z - z / d * pull * 6);
      }
      const w = 9 * dt;
      ctx.ents.set(id, "x", x + (ctx.rng.next() - 0.5) * w);
      ctx.ents.set(id, "y", y + (ctx.rng.next() - 0.5) * w);
      ctx.ents.set(id, "z", z + (ctx.rng.next() - 0.5) * w);
    });

    if (ctx.ents.count > this.budget * 1.4){
      let kill = Math.floor((ctx.ents.count - this.budget) * dt * 3) + 1;
      ctx.ents.each(id => {
        if (kill-- <= 0) return;
        ctx.ents.despawn(id);
        ctx.events.emit("ai:despawn", {});
      });
    }
  },
  save(){ return { budget: this.budget }; },
  load(d){ if (d && d.budget) this.budget = d.budget; },
  teardown(){ this.off(); }
});

"use strict";
Core.register({
  id: "core.ui",
  version: "1.0.0",
  phase: "overlay",
  order: 90,
  init(ctx){
    this.ctx = ctx;
    this.el = document.getElementById("ui");
    this.build();
    this.subs = [
      ctx.events.on("component:add", () => this.comps()),
      ctx.events.on("component:remove", () => this.comps()),
      ctx.events.on("field:select", d => this.sel(d.id))
    ];
    this.comps();
  },
  row(){ const d = document.createElement("div"); d.className = "row"; return d; },
  btn(label, fn){
    const b = document.createElement("button");
    b.textContent = label; b.onclick = fn; return b;
  },
  sub(label){
    const d = document.createElement("div");
    d.className = "sub"; d.textContent = label; return d;
  },
  build(){
    const e = this.el, ctx = this.ctx, self = this;
    const h = document.createElement("h2"); h.textContent = "Session"; e.appendChild(h);

    let r = this.row();
    r.appendChild(this.btn("Pause", () => ctx.core.pause()));
    r.appendChild(this.btn("Step", () => ctx.core.step(1)));
    r.appendChild(this.btn("Resume", () => ctx.core.resume()));
    e.appendChild(r);

    e.appendChild(this.sub("Field"));
    r = this.row();
    r.appendChild(this.btn("Spawn 60", () => {
      for (let i = 0; i < 60; i++){
        ctx.ents.spawn({ x: (ctx.rng.next() - 0.5) * 160, y: (ctx.rng.next() - 0.5) * 160,
                         z: (ctx.rng.next() - 0.5) * 160, tag: ctx.rng.int(6) });
      }
      ctx.events.emit("ai:pulse", { n: 60 });
    }));
    r.appendChild(this.btn("Clear", () => ctx.ents.each(id => ctx.ents.despawn(id))));
    e.appendChild(r);

    r = this.row();
    r.appendChild(this.btn("Selected", () => self.sel(self.picked)));
    e.appendChild(r);
    this.selOut = document.createElement("div");
    this.selOut.className = "sub"; this.selOut.textContent = "none";
    e.appendChild(this.selOut);

    e.appendChild(this.sub("State"));
    r = this.row();
    r.appendChild(this.btn("Save", () => {
      try { ctx.core.saveLocal("manual"); ctx.log.info("saved"); }
      catch (err) { ctx.log.error("save: " + err.message); }
    }));
    r.appendChild(this.btn("Load", () => {
      try { ctx.core.loadLocal("manual"); ctx.log.info("loaded"); }
      catch (err) { ctx.log.error("load: " + err.message); }
    }));
    e.appendChild(r);

    r = this.row();
    const rec = this.btn("Record", () => {
      const on = !rec.classList.contains("on");
      rec.classList.toggle("on", on);
      on ? ctx.core.record() : ctx.core.stopRecord();
    });
    r.appendChild(rec);
    r.appendChild(this.btn("Replay", () => ctx.core.replay()));
    e.appendChild(r);

    r = this.row();
    r.appendChild(this.btn("Checksum", () => {
      this.selOut.textContent = "sum " + ctx.core.checksum();
    }));
    e.appendChild(r);

    e.appendChild(this.sub("Components"));
    this.compEl = document.createElement("div");
    this.compEl.id = "comps";
    e.appendChild(this.compEl);

    e.appendChild(this.sub("Audio"));
    const mute = this.btn("Mute", () => {
      const a = ctx.core.get("core.audio");
      if (!a) return;
      const m = !mute.classList.contains("on");
      mute.classList.toggle("on", m);
      a.setMuted(m);
    });
    e.appendChild(mute);
  },
  sel(id){
    this.picked = id;
    if (id === null || id === undefined){ this.selOut.textContent = "none"; return; }
    this.selOut.textContent = "id " + id + " · tag " + this.ctx.ents.get(id, "tag") +
      " · hp " + this.ctx.ents.get(id, "hp");
  },
  comps(){
    this.compEl.textContent = this.ctx.core.list().join("\n") || "none";
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d;
    if (this.picked !== undefined && this.picked !== null && ctx.ents.alive(this.picked)){
      c.strokeStyle = "rgba(255,255,120,0.8)";
      c.lineWidth = 1.5;
      const p = ctx.core.get("core.field");
      if (p){
        const s = p.project(ctx, ctx.ents.get(this.picked, "x"),
          ctx.ents.get(this.picked, "y"), ctx.ents.get(this.picked, "z"));
        if (s){
          c.beginPath();
          c.arc(s.x, s.y, Math.max(8, 340 / s.w) * 2, 0, 6.2832);
          c.stroke();
        }
      }
    }
  },
  teardown(){
    for (const u of this.subs) u();
    this.el.innerHTML = "";
  }
});

<script>
(function(){
  const ORDER = ["src-core", "src-field", "src-touch", "src-audio", "src-ai", "src-ui"];
  const NAMES = {
    "src-core": ["coolcore-core.html.js", "Loop, clock, entities, grid, input, events, save, replay."],
    "src-field": ["coolcore-field.html.js", "Dot field renderer, camera, palette, picking."],
    "src-touch": ["coolcore-input-touch.html.js", "Pinch zoom, two-finger pan, tap select."],
    "src-audio": ["coolcore-audio.html.js", "Synth blips, ambient pad, event subscribers."],
    "src-ai": ["coolcore-ai.html.js", "Wander, cohesion, spawn budget, pulse."],
    "src-ui": ["coolcore-ui.html.js", "DOM panel, stats, save, record, component list."]
  };

  function text(id){ return document.getElementById(id).textContent; }

  function run(id){
    try { new Function(text(id))(); }
    catch (e){ console.error(id, e); }
  }

  for (const id of ORDER) run(id);

  Core.boot({ seed: 20261203 });
  Core.start();

  /* drawer */
  const drawer = document.getElementById("drawer");
  const files = document.getElementById("files");
  document.getElementById("drawerTab").onclick = () => drawer.classList.toggle("open");

  for (const id of ORDER){
    const [name, desc] = NAMES[id];
    const card = document.createElement("div");
    card.className = "file";
    const b = document.createElement("b"); b.textContent = name;
    const s = document.createElement("span"); s.textContent = desc;
    const row = document.createElement("div"); row.className = "row";

    const dl = document.createElement("button"); dl.textContent = "Download";
    dl.onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text(id)], { type: "text/plain" }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };

    const cp = document.createElement("button"); cp.textContent = "Copy";
    cp.onclick = () => navigator.clipboard.writeText(text(id)).then(() => {
      cp.textContent = "Copied";
      setTimeout(() => cp.textContent = "Copy", 1100);
    });

    row.appendChild(dl); row.appendChild(cp);
    card.appendChild(b); card.appendChild(s); card.appendChild(row);
    files.appendChild(card);
  }

  const all = document.createElement("button");
  all.textContent = "Download all";
  all.style.width = "100%";
  all.onclick = () => {
    for (const id of ORDER){
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text(id)], { type: "text/plain" }));
      a.download = NAMES[id][0]; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }
  };
  files.appendChild(all);

  window.Core = Core;
})();
</script>
</body>
</html>

