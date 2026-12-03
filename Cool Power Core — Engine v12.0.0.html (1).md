
<header>
  <h1>Cool Power Core <span>Downloads</span><span class="ver">v12.0.0</span></h1>
  <p class="lede">Fixed merge ordering and headroom, dirty-span uploads, allocation-free
  picking, wire culling, non-writing depth on the dot pass, chunked storage, and the
  head/body split with GL init deferred past first paint. Includes the agent brief.</p>
</header>

<main id="list"></main>

<p class="sub" style="max-width:920px;margin-left:auto;margin-right:auto">Lifecycle</p>
<div class="card" style="max-width:920px;margin:0 auto">
<table>
  <tbody><tr><td>start() / stop()</td><td>Global gate. <code>stop()</code> clears running but keeps
    dots started, so they hold position at full brightness.</td></tr>
  <tr><td>pause() / resume()</td><td>Freezes and resumes the clock without touching per-dot flags.</td></tr>
  <tr><td>startDot(i) / stopDot(i)</td><td>Per-dot gate. Physics skips stopped dots and zeroes velocity.</td></tr>
  <tr><td>scheduleStart({delay, order})</td><td>Staggered start, radial/index/reverse/random.
    <code>cancelSchedule()</code> stops it.</td></tr>
  <tr><td>setDeterministic(true)</td><td>Pins the tick to fixed step. Pair with <code>setSeed(n)</code>.</td></tr>
</tbody></table>
</div>

<p class="sub" style="max-width:920px;margin-left:auto;margin-right:auto">Attributes and combine</p>
<div class="card" style="max-width:920px;margin:0 auto">
<table>
  <tbody><tr><td>setAttr(i, {...}) / getAttr(i)</td><td>Any attribute in one call: size, opacity,
    beh, react, weight, density and the rest.</td></tr>
  <tr><td>setSize / setSizeRatio / paintSize</td><td>Size is a first-class channel with a
    global <code>setSizeScale</code>.</td></tr>
  <tr><td>mergeDots([i, j, ...])</td><td>Weighted centroid, summed mass, group id, one-level undo.</td></tr>
  <tr><td>mergeNear(i, r) / mergeCell(cell, r)</td><td>Grid-accelerated radius merges.</td></tr>
  <tr><td>unmergeLast()</td><td>Restores the last merge sources.</td></tr>
  <tr><td>near(x, y, z, r)</td><td>Uniform-grid radius query over anchors.</td></tr>
</tbody></table>
</div>

<p class="sub" style="max-width:920px;margin-left:auto;margin-right:auto">Storage</p>
<div class="card" style="max-width:920px;margin:0 auto">
<table>
  <tbody><tr><td>saveState / loadState</td><td>Full scene, <code>coolcore.matrix</code> v16.</td></tr>
  <tr><td>saveKey(n) / loadKey(n)</td><td>Named lifecycle, chunked at 500 dots.</td></tr>
  <tr><td>saveSlot(n) / loadSlot(n)</td><td>Chunked slot storage.</td></tr>
  <tr><td>downloadState() / loadStateFile(f)</td><td>File in and out, single object.</td></tr>
</tbody></table>
</div>

<footer>Sources are embedded verbatim. <code>@@S@@</code> stands in for a closing script tag
and is restored on download and on open. The brief is markdown and carries no sentinel.</footer>











