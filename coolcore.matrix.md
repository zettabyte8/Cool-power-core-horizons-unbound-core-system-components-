
<canvas id="gl"></canvas>
<div id="label"></div>
<div id="hud"></div>
<div id="panel">
  <h2>Lifecycle</h2>
  <div class="row">
    <button id="bStart">Start</button>
    <button id="bPause">Pause</button>
    <button id="bStop">Stop</button>
  </div>
  <div class="row"><button id="bSave">Save state</button><button id="bLoad">Load state</button></div>
  <div class="row">
    <select id="slotSel"><option value="">— slot —</option></select>
  </div>
  <div class="row">
    <button id="bSlotSave">Save slot</button>
    <button id="bSlotLoad">Load slot</button>
    <button id="bSlotDel">Del</button>
  </div>
  <div class="row"><button id="bFileSave">Download .json</button><button id="bFileLoad">Load file</button></div>
  <input id="fileIn" type="file" accept=".json,application/json" hidden="">

  <div class="sub">Selected dot</div>
  <div class="row"><span id="selOut" class="out">none</span></div>
  <div class="row">
    <button id="dStart">Start dot</button>
    <button id="dStop">Stop dot</button>
  </div>
  <div class="row"><button id="dSave">Save dot</button><button id="dLoad">Load dot</button></div>
  <div class="row"><button id="dCopy">Copy dot</button><button id="dPaste">Paste dot</button></div>

  <div class="sub">Scene</div>
  <div class="row"><select id="density">
    <option value="10">10³</option><option value="14" selected="">14³</option>
    <option value="18">18³</option><option value="20">20³</option>
  </select></div>
  <div class="row"><span class="out">depth</span><input id="maxDepth" type="range" min="0" max="2000" value="2000"><span id="depthOut" class="out">2000</span></div>
  <div class="row"><span class="out">speed</span><input id="moveSpeed" type="range" min="10" max="400" value="120"><span id="speedOut" class="out">120</span></div>
  <div class="row"><span class="out">anchor</span><input id="anchorPull" type="range" min="0" max="100" value="0"><span id="anchorOut" class="out">0%</span></div>
  <div class="row"><span class="out">vacuum</span><input id="vacuum" type="range" min="0" max="200" value="0"><span id="vacOut" class="out">0</span></div>
  <div class="row">
    <button id="bReset">Reset rest</button>
    <button id="bCam">Reset cam</button>
  </div>
  <div class="sub">Display</div>
  <div class="row">
    <button id="bLabels" class="on">Labels</button>
    <button id="bWire" class="on">Wire</button>
  </div>
  <div class="row"><button id="bHist">History</button><button id="bSaveHist">Save hist</button></div>
</div>



