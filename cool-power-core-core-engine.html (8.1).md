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