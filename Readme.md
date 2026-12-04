Cool Power Core game components— Agent Brief

Version: 12.0.0
Format: single self-contained HTML document, no build step, no dependencies
Repo context: github.com/zettabyte8/Cool-power-core-Claudia-web-interface
github.com/zettabyte8/Cool-Power-Core-Horizons-Unbound-

## 1. What this is

A WebGL2 instanced dot-field renderer. A cubic lattice of points, each with its own
behaviour, reaction, perspective, size, and material, animated almost entirely in the
vertex shader. It has a lifecycle state machine, per-dot and per-scene serialization,
merge composition, a radius index, and a postMessage bridge.

It is a **visual subsystem**, not a game engine. It draws dots and knows nothing about
entities, collision, audio, or input mapping beyond orbit and pick.

## 2. Architecture

| Region | Contents | DOM dependency |
|---|---|---|
| head style | shell CSS | none |
| head text blocks | six GLSL sources | none |
| head script | engine factory, window.CoolCore | none until createInstance |
| body markup | stage, label, hud, panel | — |
| body script | boot, panel wiring | all of it |

`createInstance(container, opts)` is the only entry point. One instance per container.
`CoolCore.bridge()` installs the postMessage command listener; call it before mounting.

Do not move the factory below the markup. The two-frame deferral before mount is
deliberate: shader link and the first atlas upload are the expensive part of startup and
must not land on the parse path.

## 3. Data model

Instance buffer stride is 28 floats. Nothing outside the shader and the API should
assume a different layout.

| Offset | Field | Notes |
|---|---|---|
| 0-2 | position | written by physics |
| 3-5 | colour rgb | 0-1 |
| 6 | size | absolute px basis, clamped 0.2-24 |
| 7 | opacity | 0-1 |
| 8 | atlas slot | -1 for none, 0-15 |
| 9-12 | behaviour, amp, speed, phase | behaviour 0-5 |
| 13-14 | reaction, ramp | reaction 0-4 |
| 15 | perspective strength | 0-4 |
| 16-17 | NDC vanishing shift | xy |
| 18-20 | weight, density, magnetism | |
| 21-23 | reflectivity, elasticity, vacuum multiplier | |
| 24-26 | started, running, visible | gate flags |
| 27 | unused | reserve |

Parallel arrays: rest, vel, anchor (3 each), vac (3, scratch), nb (6 ints, lattice
neighbours). All arrays carry 64 slots of headroom above the lattice count; `state.cap`
is the hard ceiling.

`anchor` is written once at build and never touched by physics. It is the only path home.

## 4. Lifecycle contract

States: idle, running, paused, stopped.

- `start()` sets every visible dot started and running.
- `stop()` clears running but keeps started, so dots stay lit and frozen.
- `pause()` freezes the global clock, leaving per-dot flags intact.
- Physics skips non-running dots and zeroes their velocity.
- Behaviour time reads `uRunClock`, which only advances while globally running, and every
  offset is multiplied by the dot's own running flag. A stopped dot holds its exact offset.

Events: life, start, stop, pause, resume, dotstart, dotstop, save, load, select, react,
reactleave, merge, unmerge, schedule, schedulestart, keysave, keyload, reset, error.

## 5. Serialization

`coolcore.matrix` v16 for scenes, `coolcore.history` v3 for trails.

Rules:
1. Never write a version lower than the current one.
2. Bump MATRIX_VERSION on any change to the dot record shape.
3. `restore` refuses a scene newer than the build. Keep that check.
4. localStorage writes are chunked at 500 dots with a `.meta` key and `.cN` parts.
   Keep that pairing or quota will fail at 20-cubed.
5. Files use a single JSON object; chunking is a storage concern only.

## 6. Merge

`mergeDots(list)` frees the sources before allocating, so the free list always has an
index to hand back. Output is a weighted centroid, weight-weighted colour, summed weight
capped at 16, and sqrt of summed squared size times 0.82. Behaviour and reaction come from
the heaviest source, ramp takes the maximum. Sources keep their group id.

`unmergeLast()` is one level of undo. There is no recursive graph yet.

## 7. What works

- Instanced rendering at 12 attributes, one draw call for the field
- All per-dot animation on the GPU, near-zero per-frame CPU for motion
- Dirty-span uploads instead of whole-buffer
- Allocation-free picking with depth reject
- Merge with weighted centroid, headroom, group ids, one-level undo
- Uniform-grid radius index (`near`) used by mergeNear and mergeCell
- Chunked save/load with slot and key namespaces
- Deterministic mode (`setDeterministic`, `setSeed`)
- Wire pass distance-culled, dot pass non-writing depth

## 8. What is still needed for Horizons Unbound

Ordered by blocker severity. None of this exists yet.

1. **Gameplay state slots.** A parallel array of tag, hp, team, cooldown, owner indexed
   like inst. Merge must combine them; save must carry them.
2. **Entity pool separate from the lattice.** The grid is a field. Real units need their
   own transform source writing into setAttr, or a second instance buffer.
3. **Recursive merge graph.** lastMerge is one level. A game needs a child list per dot so
   a merged unit decomposes recursively, plus a merge cost and limit rule.
4. **Audio.** No audio path at all. react and merge are the natural hook points.
5. **Touch and gamepad.** Single pointer only, no pinch, no pad, no rebinding.
6. **Frustum culling of dots.** Only the wire pass is distance-culled; every dot is
   submitted every frame.
7. **Replay verification.** setDeterministic pins the tick but there is no seed log or
   checksum to detect divergence.
8. **Scene streaming.** No partial load; restore rebuilds the whole lattice.
9. **Batched attribute paint.** setAttr is one dot at a time; paintSize is the only range
   call. Painting 8,000 dots through the API is 8,000 uploads.
10. **Area queries for gameplay.** `near` exists but is only wired to merge; there is no
    splash or area-effect helper and no overlap feedback.

## 9. Which code is a good generic base

Reusable as-is in any dot or particle project:

- The instanced draw path, VAO setup, and stride layout
- The vertex shader behaviour and reaction blocks
- The lifecycle state machine and its gate wiring
- chooseTick adaptive decoupling
- The dirty-span upload and flushDot
- pick and rayFromClick
- The uniform-grid near query
- The chunked storage layer
- The postMessage bridge and event emitter

Game-specific, expect to replace:

- The cubic lattice build and nb neighbour table
- The rest-migration and vacuum physics
- mergeDots weighting rules
- The whole panel

## 10. Performance envelope

Measured shape at 20-cubed (8,000 dots, 112 B stride):

| Cost | Value |
|---|---|
| Instance buffer | 875 KB |
| Parallel arrays | 96 KB each |
| Wire vertices | 22,800 |
| Draw calls | 2 |
| Full-span upload | 875 KB per tick, ~52 MB/s at 60 Hz |
| Dirty-span upload, idle field | under 50 KB per tick |
| Pick, 8,000 dots | ~0.9 ms, no allocation |

Estimated sustained frame rate, 1080p, vsync-capped:

| Configuration | Desktop discrete | Desktop iGPU | Mid mobile |
|---|---|---|---|
| 10-cubed, defaults | 60 | 60 | 60 |
| 14-cubed, defaults | 60 | 60 | 55-60 |
| 20-cubed, wire on | 60 | 50-60 | 30-40 |
| 20-cubed, wire off, vacuum and migrate on | 60 | 45-55 | 22-32 |
| 20-cubed, 4 concurrent instances | 45-60 | 30-40 | 15-22 |
| 20-cubed, 2x DPR, wire on | 35-50 | 20-30 | 10-16 |

The ceiling is not fill rate, it is the physics loop plus upload. Above 8,000 live dots the
grid stops being the right structure and you want a second buffer with gameplay units
only. 60 fps at 8,000 is comfortable on discrete; treat 3,000 as the mobile target.

## 11. Conventions

- One document, no build step, no imports.
- Bump the version string in the title, api.version, and the module return together.
- Bump MATRIX_VERSION on any dot-record change.
- Keep the head/body split; do not move GL init onto the parse path.
- Every new API method is mirrored on the bridge automatically; no registration needed.
- Never clamp rest migration. resetRest is the only path home.
- anchor is immutable. Do not write it outside buildScene and restore.
- Free before allocating in any new merge or spawn path.

## 12. Known sharp edges

- Transparent dots with depthMask(false) accumulate glow but do not sort, so very dense
  clusters read as a wash. That is the intended trade for correct overlaps.
- mergeCell with perCell of 1 needs an explicit radius or it merges nothing.
- Restoring a scene with more dots than the current density allows truncates silently.
- state.group grows across repeated merges and is only cleared on rebuild.
- localStorage chunking still fails past roughly 12,000 dots with images inline.
- The atlas holds 16 slots at 256 px; image-heavy scenes recycle slots and drop users.

## 13. file issues

- I didn't figure out till many weeks into this project that Venice had an issue with it's text field buttons
  . there are two buttons provided in Venice for text fields on is a download button (the issue) where you can name the file and pick were to save button and the other is a copy button (works)
  - I unfortunately had used the download button for a lot of the files and they got mangled
  -  I went back and manually copied and built files by hand as many as I thought would have all the information needed (didn't go back for all of it because most of it was the stepping stones I used to get to the final code and it would have taken a whole day at least)
  -  some files are named wrong or have the wrong file extension
  - a lot of the files are combined and need to be cut up into smaller files
  - I only went back for v12 on the visual subsystem (sometimes documents the game engine) and later hopefully that was far enough to get enough code to make these
  - there is supposed to be a 2D and 3D rendering I might have accidentally overwritten the 2D file(s)
  - Cool Power Core — Downloads v12.0.0 (8).html seems to be working
  - horizons unbound she'll partially working menu blocks view 
 
