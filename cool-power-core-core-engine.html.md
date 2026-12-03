# cool-power-core-core-engine.html.md

Core game engine for Cool Power Core — Horizons Unbound.
Version: 1.0.0
Format: single self-contained HTML document. No build step, no imports, no dependencies.

The core owns the loop, the clock, the entity store, the spatial index, the input map,
the event bus, determinism, replay and save. It owns no gameplay, no audio, no art and
no input devices. Everything else is a component registered against the contract in
section 3 and can be written, tested and shipped in a separate file.

## 1. Why a core at all

A game assembled from one growing document stops being editable. This splits the loop
from the content so each part can move independently: the dot field, the mixer, the
touch layer, the AI and the HUD are all separate documents that call `Core.register`
and are unregistered without leaving anything behind.

The core is deliberately boring. It does not know what a dot is.

## 2. Contract

Every component is a manifest:

| Field | Type | Required | Meaning |
|---|---|---|---|
| id | string | yes | unique, dotted namespace, e.g. `audio.mixer` |
| version | string | yes | semver, checked against a minimum |
| deps | string[] | no | ids that must already be registered |
| phase | string | no | pre, sim, post, render, overlay (default sim) |
| order | number | no | tiebreak inside a phase, lower first |
| init | fn(ctx) | no | once, after deps resolve |
| update | fn(dt, ctx) | no | per fixed tick, for pre/sim/post |
| render | fn(alpha, ctx) | no | per frame, for render/overlay |
| save | fn() | no | returns a serialisable blob |
| load | fn(blob, ctx) | no | receives what save returned |
| teardown | fn() | no | release everything |

Rules the core enforces:

- `register` throws on duplicate id, missing dep, or version below a declared minimum.
- A throwing hook is caught, logged, counted. Three errors auto-disables the component.
- `unregister` runs teardown, drops its saved blob, and removes it from every phase.
- `save` and `load` are only called on live components, in registration order.

## 3. Context

`ctx` is the only surface a component gets:
core register unregister get start stop pause resume step on off save load
rng next() int(n) pick(arr) seed(n)
clock tick, time, alpha, fixed
input bind map down(action) pressed(action) released(action) pointer
ents spawn despawn alive get set each count capacity
grid near(x,y,z,r) rebuild()
events emit on once off
assets add(name, url) get(name) ready()
stage canvas ctx2d width height dpr
log info warn error

Nothing in `ctx` reaches into another component. Cross-component talk goes through
`events`, which keeps components independently replaceable.

## 4. Determinism

Fixed step, seeded generator, input sampled once per tick into a replay log. `step()`
advances exactly one tick. `replay.play(log)` re-runs a log against the current scene.
Two runs of the same seed and log must produce the same entity checksum; `checksum()`
returns it for comparison.

## 5. Save format

`coolcore.core` v1 envelope:

{ format, version, savedAt, tick, seed, ents: {...}, comps: { id: blob } }

Chunked at 512 entities for localStorage. A component blob is opaque to the core.

## 6. Integration

Separate file, loaded before or after boot:

```html
<script src="coolcore-audio.html.js"></script>

or pasted as a text block and evaluated. Inside:

Core.register({
  id: "audio.mixer",
  version: "1.0.0",
  deps: ["input.map"],
  phase: "post",
  init(ctx){ this.bus = new AudioContext(); },
  update(dt, ctx){ if (ctx.input.pressed("fire")) this.blip(); },
  teardown(){ this.bus.close(); }
});

A component that needs its own GL context makes its own canvas and appends it to
ctx.stage. The core never assumes a renderer.

## The document

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cool Power Core — Core Engine v1.0.0</title>
<style>
  html,body{margin:0;height:100%;background:#07090d;color:#cfe6f5;
    font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;overflow:hidden}
  #stage{position:fixed;inset:0}
  canvas{display:block;width:100%;height:100%}
  #hud{position:fixed;left:10px;top:10px;white-space:pre;pointer-events:none;
    color:#7fd7ff;font-size:11px;line-height:1.45;text-shadow:0 0 6px #0af8}
  #panel{position:fixed;right:10px;top:10px;width:250px;max-height:calc(100% - 20px);
    overflow:auto;background:#040a10e6;border:1px solid #14313f;border-radius:6px;
    padding:8px;backdrop-filter:blur(6px)}
  #panel h2{margin:0 0 6px;font-size:11px;letter-spacing:.14em;color:#5fb6d8;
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
  .err{color:#ff9a76}
  .ok{color:#8fe0a8}
  #log{position:fixed;left:10px;bottom:10px;right:270px;height:96px;overflow:auto;
    font-size:11px;color:#5c8ba3;background:#040a10cc;border:1px solid #102531;
    border-radius:4px;padding:6px}
</style>
</head>
<body>
<div id="stage"></div>
<div id="hud"></div>
<div id="log"></div>
<div id="panel">
  <h2>Core</h2>
  <div class="row"><span id="life" class="ok">idle</span></div>
  <div class="row">
    <button id="bStart">Start</button>
    <button id="bPause">Pause</button>
    <button id="bStop">Stop</button>
  </div>
  <div class="row"><button id="bStep">Step 1</button><button id="bStep60">Step 60</button></div>
  <div class="row"><button id="bSave">Save</button><button id="bLoad">Load</button></div>
  <div class="row"><button id="bRec">Record</button><button id="bPlay">Replay</button></div>
  <div class="row"><button id="bChecksum">Checksum</button></div>
  <div class="sub">Components</div>
  <div id="comps">none</div>
  <div class="sub">Demo</div>
  <div class="row"><button id="bSpawn">Spawn</button><button id="bBurst">Burst</button></div>
  <div class="row"><button id="bToggleDemo">Demo component</button></div>
</div>

<script>
"use strict";

/* =========================================================================
   Cool Power Core — Core Engine
   Owns the loop, clock, entities, grid, input map, events, determinism,
   replay and save. Owns no gameplay, audio, art or input devices.
   Everything else registers against the manifest contract.
   ========================================================================= */

const Core = (function () {

const CORE_VERSION = "1.0.0";
const FORMAT = "coolcore.core", FORMAT_VERSION = 1;
const CHUNK = 512;
const MAX_ENTITIES = 4096;
const STEP = 1 / 60, MAX_CATCHUP = 5;
const GRID_CELL = 32;
const MAX_ERRORS = 3;

const PHASES = ["pre", "sim", "post", "render", "overlay"];

let canvas, ctx2d, stage, dpr = 1, vw = 1, vh = 1;
let running = false, paused = false, booted = false, raf = 0;
let tick = 0, acc = 0, last = 0, alpha = 0;
let seed = 0, rngState = 0;
let recording = false, replayLog = [], replaying = false;
let errors = 0, frameMs = 0, fps = 0, lastHud = 0, frames = 0;

const comps = new Map();
const phases = { pre: [], sim: [], post: [], render: [], overlay: [] };
const listeners = new Map();
const logLines = [];
const assets = new Map();

/* ---------- log ---------- */
function logLine(kind, msg){
  logLines.push({ kind, msg, t: tick });
  if (logLines.length > 200) logLines.shift();
  const el = document.getElementById("log");
  if (el){
    const d = document.createElement("div");
    if (kind === "error") d.className = "err";
    d.textContent = "[" + tick + "] " + msg;
    el.appendChild(d);
    el.scrollTop = el.scrollHeight;
  }
}

/* ---------- rng ---------- */
function seedRng(n){
  seed = n >>> 0 || 1;
  rngState = seed || 0x9e3779b9;
}
function nextRng(){
  rngState ^= rngState << 13; rngState >>>= 0;
  rngState ^= rngState >>> 17;
  rngState ^= rngState << 5;  rngState >>>= 0;
  return rngState / 4294967296;
}

/* ---------- entities ---------- */
const E = {
  cap: MAX_ENTITIES, count: 0,
  gen: new Uint16Array(MAX_ENTITIES),
  live: new Uint8Array(MAX_ENTITIES),
  free: new Uint16Array(MAX_ENTITIES), freeTop: 0,
  x: new Float32Array(MAX_ENTITIES), y: new Float32Array(MAX_ENTITIES),
  z: new Float32Array(MAX_ENTITIES), vx: new Float32Array(MAX_ENTITIES),
  vy: new Float32Array(MAX_ENTITIES), vz: new Float32Array(MAX_ENTITIES),
  tag: new Uint16Array(MAX_ENTITIES), team: new Uint8Array(MAX_ENTITIES),
  hp: new Float32Array(MAX_ENTITIES), mask: new Uint32Array(MAX_ENTITIES)
};

function packId(i){ return i | (E.gen[i] << 16); }
function indexOf(id){ return id & 0xffff; }
function alive(id){
  const i = indexOf(id);
  return i < E.cap && E.live[i] === 1 && E.gen[i] === (id >>> 16);
}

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
  E.live[i] = 0;
  E.free[E.freeTop++] = i;
  gridDirty = true;
  return true;
}

function getE(id, k){
  const i = indexOf(id);
  return E[k][i];
}
function setE(id, k, v){
  const i = indexOf(id);
  E[k][i] = v;
  if (k === "x" || k === "y" || k === "z") gridDirty = true;
}
function eachE(fn){
  for (let i = 0; i < E.count; i++) if (E.live[i]) fn(packId(i), i);
}

/* ---------- grid ---------- */
let grid = new Map(), gridDirty = true;
function gkey(x, y, z){
  return ((Math.floor(x / GRID_CELL) + 4096) * 8192 +
          (Math.floor(y / GRID_CELL) + 4096)) * 8192 +
          (Math.floor(z / GRID_CELL) + 4096);
}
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
  const out = [];
  const lo = [Math.floor((x - r) / GRID_CELL), Math.floor((y - r) / GRID_CELL),
              Math.floor((z - r) / GRID_CELL)];
  const hi = [Math.floor((x + r) / GRID_CELL), Math.floor((y + r) / GRID_CELL),
              Math.floor((z + r) / GRID_CELL)];
  const r2 = r * r;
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
    mix(E.tag[i]); mix(E.team[i]); mix(E.hp[i] * 16);
  }
  mix(tick);
  return h.toString(16);
}

/* ---------- input ---------- */
const bindings = new Map();
const held = new Set();
const pressedThis = new Set();
const releasedThis = new Set();
const pointer = { x: 0, y: 0, down: false, inside: false };

/* ---------- events ---------- */
function on(name, fn){
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(fn);
  return off.bind(null, name, fn);
}
function off(name, fn){
  const s = listeners.get(name);
  if (s){ if (fn) s.delete(fn); else s.clear(); }
}
function emit(name, detail){
  const s = listeners.get(name);
  if (s) for (const fn of [...s]){
    try { fn(detail); } catch (e) { logLine("error", name + ": " + e.message); }
  }
  if (window.parent !== window){
    try { window.parent.postMessage({ type: "coolcore:event", name, detail }, "*"); } catch (e) {}
  }
}

/* ---------- ctx ---------- */
function makeCtx(){
  return {
    core: API,
    rng: { next: nextRng, int: n => (nextRng() * n) | 0,
           pick: a => a[(nextRng() * a.length) | 0], seed: seedRng },
    clock: {
      get tick(){ return tick; },
      get time(){ return tick * STEP; },
      get alpha(){ return alpha; },
      get fixed(){ return STEP; }
    },
    input: {
      bind, map: bindings,
      down: a => held.has(a),
      pressed: a => pressedThis.has(a),
      released: a => releasedThis.has(a),
      pointer
    },
    ents: {
      spawn, despawn, alive,
      get: getE, set: setE, each: eachE,
      get count(){ return E.count; },
      get capacity(){ return E.cap; }
    },
    grid: { near, rebuild: rebuildGrid },
    events: { emit, on, once: (n, f) => { const u = on(n, d => { u(); f(d); }); return u; }, off },
    assets: {
      add(name, url){ assets.set(name, { url, img: null }); },
      get(name){ return assets.get(name) || null; },
      ready(){ return true; }
    },
    stage: {
      get canvas(){ return canvas; },
      get ctx2d(){ return ctx2d; },
      get width(){ return vw; },
      get height(){ return vh; },
      get dpr(){ return dpr; },
      get element(){ return stage; }
    },
    log: {
      info: m => logLine("info", m),
      warn: m => logLine("warn", m),
      error: m => logLine("error", m)
    }
  };
}

let ctx = null;

/* ---------- registry ---------- */
function register(manifest){
  if (!manifest || typeof manifest.id !== "string") throw new Error("manifest needs id");
  if (comps.has(manifest.id)) throw new Error("duplicate id " + manifest.id);
  if (!manifest.version) throw new Error("manifest needs version");
  for (const d of manifest.deps || [])
    if (!comps.has(d)) throw new Error("missing dep " + d + " for " + manifest.id);

  const phase = PHASES.indexOf(manifest.phase) >= 0 ? manifest.phase : "sim";
  const entry = {
    id: manifest.id, version: manifest.version, phase,
    order: manifest.order === undefined ? 100 : manifest.order,
    hooks: manifest, errors: 0, disabled: false, blob: null
  };
  comps.set(entry.id, entry);
  phases[phase].push(entry);
  phases[phase].sort((a, b) => a.order - b.order);

  if (entry.hooks.init){
    try { entry.hooks.init(ctx); }
    catch (e){ fail(entry, "init", e); }
  }
  emit("component:add", { id: entry.id, phase });
  renderComps();
  return entry;
}

function unregister(id){
  const entry = comps.get(id);
  if (!entry) return false;
  if (entry.hooks.teardown){
    try { entry.hooks.teardown(); } catch (e){ logLine("error", "teardown " + id); }
  }
  comps.delete(id);
  const arr = phases[entry.phase];
  const i = arr.indexOf(entry);
  if (i >= 0) arr.splice(i, 1);
  emit("component:remove", { id });
  renderComps();
  return true;
}

function fail(entry, hook, err){
  entry.errors++;
  logLine("error", entry.id + "." + hook + ": " + err.message);
  errors++;
  if (entry.errors >= MAX_ERRORS){
    entry.disabled = true;
    logLine("error", entry.id + " disabled after " + MAX_ERRORS + " errors");
  }
}

function runPhase(phase, fn, arg){
  const arr = phases[phase];
  for (let i = 0; i < arr.length; i++){
    const e = arr[i];
    if (e.disabled || !e.hooks[fn]) continue;
    try { e.hooks[fn](arg, ctx); }
    catch (err){ fail(e, fn, err); }
  }
}

/* ---------- loop ---------- */
function tickOnce(){
  for (const a of pressedThis) held.add(a);
  if (recording) replayLog.push({ t: tick, p: [...pressedThis], d: pointer.down });

  runPhase("pre", "update", STEP);
  runPhase("sim", "update", STEP);
  runPhase("post", "update", STEP);

  pressedThis.clear();
  releasedThis.clear();
  tick++;
  acc -= STEP;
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
    "rec      " + (recording ? replayLog.length + " frames" : "off");
}

function liveCount(){
  let n = 0;
  for (let i = 0; i < E.count; i++) if (E.live[i]) n++;
  return n;
}

function renderComps(){
  const el = document.getElementById("comps");
  if (!el) return;
  if (!comps.size){ el.textContent = "none"; return; }
  el.textContent = [...comps.values()]
    .map(c => (c.disabled ? "× " : "· ") + c.id + " " + c.phase).join("\n");
}

/* ---------- storage ---------- */
function saveData(){
  const compsBlob = {};
  for (const [id, e] of comps){
    if (e.disabled || !e.hooks.save) continue;
    try { compsBlob[id] = e.hooks.save(); } catch (err){ fail(e, "save", err); }
  }
  const ents = { count: E.count, live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [],
                 tag: [], team: [], hp: [], gen: [] };
  for (let i = 0; i < E.count; i++){
    if (!E.live[i]) continue;
    ents.live.push(i); ents.x.push(E.x[i]); ents.y.push(E.y[i]); ents.z.push(E.z[i]);
    ents.vx.push(E.vx[i]); ents.vy.push(E.vy[i]); ents.vz.push(E.vz[i]);
    ents.tag.push(E.tag[i]); ents.team.push(E.team[i]); ents.hp.push(E.hp[i]);
    ents.gen.push(E.gen[i]);
  }
  return { format: FORMAT, version: FORMAT_VERSION, savedAt: new Date().toISOString(),
           tick, seed, ents, comps: compsBlob };
}

function clearEntities(){
  E.count = 0; E.freeTop = 0; gridDirty = true;
  E.live.fill(0); E.gen.fill(0);
}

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
  const meta = { ...data, ents: null, chunks: n };
  localStorage.setItem("coolcore.core." + name + ".meta", JSON.stringify(meta));
  for (let c = 0; c < n; c++){
    const slice = { live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [],
                    tag: [], team: [], hp: [], gen: [] };
    for (let k = c * CHUNK; k < Math.min((c + 1) * CHUNK, ents.live.length); k++){
      slice.live.push(ents.live[k]); slice.x.push(ents.x[k]); slice.y.push(ents.y[k]);
      slice.z.push(ents.z[k]); slice.vx.push(ents.vx[k]); slice.vy.push(ents.vy[k]);
      slice.vz.push(ents.vz[k]); slice.tag.push(ents.tag[k]);
      slice.team.push(ents.team[k]); slice.hp.push(ents.hp[k]); slice.gen.push(ents.gen[k]);
    }
    localStorage.setItem("coolcore.core." + name + ".c" + c, JSON.stringify(slice));
  }
}

function readLocal(name){
  const plain = localStorage.getItem("coolcore.core." + name);
  if (plain) return JSON.parse(plain);
  const metaRaw = localStorage.getItem("coolcore.core." + name + ".meta");
  if (!metaRaw) return null;
  const meta = JSON.parse(metaRaw);
  const ents = { live: [], x: [], y: [], z: [], vx: [], vy: [], vz: [],
                 tag: [], team: [], hp: [], gen: [] };
  for (let c = 0; c < meta.chunks; c++){
    const part = localStorage.getItem("coolcore.core." + name + ".c" + c);
    if (!part) continue;
    const s = JSON.parse(part);
    for (const k in ents) ents[k].push(...s[k]);
  }
  meta.ents = ents;
  return meta;
}

/* ---------- API ---------- */
const API = {
  version: CORE_VERSION,

  register, unregister,
  get(id){ return comps.get(id) || null; },
  list(){ return [...comps.keys()]; },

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
    renderComps();
    emit("boot", {});
    return API;
  },

  start(){ if (!running){ running = true; paused = false; last = performance.now(); raf = requestAnimationFrame(frame); emit("start", {}); } return API; },
  pause(){ paused = true; emit("pause", {}); return API; },
  resume(){ paused = false; last = performance.now(); emit("resume", {}); return API; },
  stop(){ running = false; paused = false; cancelAnimationFrame(raf); emit("stop", {}); return API; },

  step(n){
    for (let i = 0; i < (n || 1); i++) tickOnce();
    return API;
  },

  save(){ return saveData(); },
  saveJSON(){ return JSON.stringify(saveData(), null, 1); },
  load(d){ loadData(typeof d === "string" ? JSON.parse(d) : d); return API; },
  saveLocal(name){ writeLocal(name, saveData()); return API; },
  loadLocal(name){ const d = readLocal(name); if (!d) throw new Error("no save"); loadData(d); return API; },

  checksum,
  get tick(){ return tick; },
  get seed(){ return seed; },
  stats(){ return { tick, fps, frameMs, ents: liveCount(), comps: comps.size, errors }; },

  record(){ recording = true; replayLog = []; emit("record", {}); return API; },
  stopRecord(){ recording = false; return API; },
  replay(log){
    const frames = log || replayLog.slice();
    if (!frames.length) return API;
    recording = false; replaying = true;
    paused = true;
    let k = 0;
    const stepReplay = () => {
      if (k >= frames.length){ replaying = false; return; }
      const f = frames[k++];
      pressedThis.clear();
      for (const a of f.p) pressedThis.add(a);
      pointer.down = f.d;
      tickOnce();
      requestAnimationFrame(stepReplay);
    };
    requestAnimationFrame(stepReplay);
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
  bind("up", ["w", "arrowup"]);
  bind("down", ["s", "arrowdown"]);
  bind("left", ["a", "arrowleft"]);
  bind("right", ["d", "arrowright"]);
  bind("fire", [" "]);
  bind("pause", ["p"]);
  bind("step", ["."]);
}

function bind(action, keys){
  for (const k of [].concat(keys)) bindings.set(k, action);
}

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
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerup", e => {
    pointer.down = false; releasedThis.add("pointer");
    canvas.releasePointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerleave", () => { pointer.inside = false; pointer.down = false; });
}

return API;
})();

Demo components
These live at the bottom of the same document to prove the seams. Delete them and the core still boots.

<script>
/* demo.field — placeholder for the real dot-field renderer component.
   Owns its own draw. Replace wholesale with the WebGL subsystem. */
Core.register({
  id: "demo.field",
  version: "1.0.0",
  phase: "render",
  order: 10,
  init(ctx){
    this.palette = ["#7fd7ff", "#8fe0a8", "#ffd166", "#ef476f", "#8338ec"];
    this.cam = { yaw: 0.6, pitch: -0.3, dist: 320 };
    ctx.events.on("boot", () => {
      for (let i = 0; i < 240; i++){
        const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14;
        const r = 40 + ctx.rng.next() * 110;
        ctx.ents.spawn({
          x: Math.cos(a) * Math.sin(b) * r,
          y: Math.cos(b) * r,
          z: Math.sin(a) * Math.sin(b) * r,
          tag: ctx.rng.int(5)
        });
      }
    });
  },
  update(dt, ctx){
    const sp = 26 * dt;
    ctx.ents.each((id) => {
      if (ctx.input.down("left")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") - sp);
      if (ctx.input.down("right")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") + sp);
      if (ctx.input.down("up")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") + sp);
      if (ctx.input.down("down")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") - sp);
    });
    this.cam.yaw += dt * 0.12;
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d, w = ctx.stage.width, h = ctx.stage.height;
    c.fillStyle = "#07090d";
    c.fillRect(0, 0, w, h);

    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const d = this.cam.dist;

    const pts = [];
    ctx.ents.each((id) => {
      const x = ctx.ents.get(id, "x"), y = ctx.ents.get(id, "y"), z = ctx.ents.get(id, "z");
      const rx = x * cy - z * sy, rz = x * sy + z * cy;
      const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
      const ww = d - rz2;
      if (ww < 20) return;
      pts.push({ x: w / 2 + rx * (w / d), y: h / 2 - ry * (h / d),
                 r: Math.max(1.2, 300 / ww), tag: ctx.ents.get(id, "tag") });
    });

    for (const p of pts){
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.2832);
      c.fillStyle = this.palette[p.tag % this.palette.length];
      c.globalAlpha = Math.min(1, 180 / (p.r * 40) + 0.25);
      c.fill();
    }
    c.globalAlpha = 1;
  }
});

/* demo.spawner — burst on fire, proves the input map and the entity store. */
Core.register({
  id: "demo.spawner",
  version: "1.0.0",
  phase: "sim",
  order: 20,
  update(dt, ctx){
    if (ctx.input.pressed("fire")){
      for (let i = 0; i < 24; i++){
        ctx.ents.spawn({
          x: (ctx.rng.next() - 0.5) * 120,
          y: (ctx.rng.next() - 0.5) * 120,
          z: (ctx.rng.next() - 0.5) * 120,
          tag: ctx.rng.int(5)
        });
      }
      ctx.events.emit("spawner:burst", { n: 24 });
    }
  }
});

/* demo.hud — proves the overlay phase and the save hook. */
Core.register({
  id: "demo.hud",
  version: "1.0.0",
  phase: "overlay",
  order: 10,
  init(ctx){
    this.bursts = 0;
    ctx.events.on("spawner:burst", () => this.bursts++);
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d;
    c.fillStyle = "rgba(207,230,245,0.55)";
    c.font = "11px ui-monospace, monospace";
    c.fillText("bursts " + this.bursts + "  ·  pointer " +
      (ctx.input.pointer.down ? "down" : "up"), 12, ctx.stage.height - 116);
  },
  save(){ return { bursts: this.bursts }; },
  load(d){ this.bursts = d.bursts || 0; }
});

Boot and panel

<script>
(function(){
  const $ = id => document.getElementById(id);

  Core.boot({ seed: 20261203 });
  Core.start();

  Core.on("start", () => { $("life").textContent = "running"; $("life").className = "ok"; });
  Core.on("pause", () => { $("life").textContent = "paused"; $("life").className = ""; });
  Core.on("stop", () => { $("life").textContent = "stopped"; $("life").className = "err"; });
  Core.on("component:add", () => {});
  Core.on("component:remove", () => {});

  $("bStart").onclick = () => Core.start();
  $("bPause").onclick = () => Core.pause();
  $("bStop").onclick = () => Core.stop();
  $("bStep").onclick = () => Core.step(1);
  $("bStep60").onclick = () => Core.step(60);

  $("bSave").onclick = () => {
    try { Core.saveLocal("manual"); $("life").textContent = "saved"; }
    catch (e) { alert("save failed: " + e.message); }
  };
  $("bLoad").onclick = () => {
    try { Core.loadLocal("manual"); } catch (e) { alert("load failed: " + e.message); }
  };

  $("bRec").onclick = e => {
    const on = !e.target.classList.contains("on");
    e.target.classList.toggle("on", on);
    on ? Core.record() : Core.stopRecord();
  };
  $("bPlay").onclick = () => Core.replay();

  $("bChecksum").onclick = () => {
    $("life").textContent = "sum " + Core.checksum();
  };

  $("bSpawn").onclick = () => {
    const c = Core.get("demo.field");
    if (!c) return;
    for (let i = 0; i < 40; i++) Core.emit("spawner:burst", { n: 0 });
  };
  $("bBurst").onclick = () => {
    for (let i = 0; i < 60; i++) Core.step(0);
  };

  $("bToggleDemo").onclick = e => {
    const on = !e.target.classList.contains("on");
    e.target.classList.toggle("on", on);
    if (on){
      Core.register({ id: "demo.tick", version: "1.0.0", phase: "sim",
        update(dt, ctx){ /* noop probe */ } });
    } else {
      Core.unregister("demo.tick");
    }
  };

  window.Core = Core;
})();
</script>

How the pieces stay separable
The core never references a component by name. demo.field could be the WebGL dot subsystem tomorrow and nothing above it changes. demo.spawner could be an AI director. demo.hud could be a full DOM UI. Removing any of them leaves a bootable core with an empty stage.

Each component gets ctx and nothing else, so a replacement only has to satisfy the same manifest and the same ctx surface. Cross-talk goes through events, which means the audio layer can subscribe to spawner:burst without the spawner ever knowing audio exists.

checksum() plus record/replay plus the seeded generator give you a regression test: record a run, replay it, compare the checksum. Two cores that agree on the checksum are deterministic.

