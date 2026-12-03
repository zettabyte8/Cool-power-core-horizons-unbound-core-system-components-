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

