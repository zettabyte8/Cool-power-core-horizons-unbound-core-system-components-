
<canvas id="gl"></canvas>
<div id="hud"></div>
<div id="label"></div>

<div id="panel">
  <label for="density">Grid density (n³)</label>
  <select id="density">
    <option value="2">2 → 8 dots</option>
    <option value="3">3 → 27 dots</option>
    <option value="4">4 → 64 dots</option>
    <option value="6">6 → 216 dots</option>
    <option value="8">8 → 512 dots</option>
    <option value="10" selected="">10 → 1,000 dots</option>
    <option value="12">12 → 1,728 dots</option>
    <option value="16">16 → 4,096 dots</option>
    <option value="20">20 → 8,000 dots</option>
  </select>

  <label for="maxDepth">Render depth <span id="depthOut">2000</span></label>
  <input type="range" id="maxDepth" min="120" max="2000" step="10" value="2000">

  <label for="speed">Move speed <span id="speedOut">120</span></label>
  <input type="range" id="speed" min="20" max="600" step="10" value="120">

  <button id="labelBtn" class="on">Labels: ON (L)</button>
  <button id="wireBtn" class="on">Wireframe: ON (G)</button>
  <button id="resetBtn">Reset (R)</button>
</div>



