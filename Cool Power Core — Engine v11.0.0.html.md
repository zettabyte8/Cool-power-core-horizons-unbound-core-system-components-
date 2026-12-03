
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
  <div class="row"><select id="slotSel"><option value="">— slot —</option></select></div>
  <div class="row">
    <button id="bSlotSave">Save slot</button>
    <button id="bSlotLoad">Load slot</button>
    <button id="bSlotDel">Del</button>
  </div>
  <div class="row"><button id="bFileSave">Download .json</button><button id="bFileLoad">Load file</button></div>
  <input id="fileIn" type="file" accept=".json,application/json" hidden="">

  <div class="sub">Schedule</div>
  <div class="row"><span class="out">delay</span><input id="schedDelay" type="range" min="8" max="300" value="45"><span id="schedOut" class="out">45</span></div>
  <div class="row"><select id="schedOrder">
    <option value="radial">radial</option><option value="index">index</option>
    <option value="reverse">reverse</option><option value="random">random</option>
  </select></div>
  <div class="row"><button id="bSched">Stagger start</button><button id="bSchedCancel">Cancel</button></div>

  <div class="sub">Selected dot</div>
  <div class="row"><span id="selOut" class="out">none</span><span id="multiOut" class="out">0</span></div>
  <div class="row">
    <button id="dStart">Start</button>
    <button id="dStop">Stop</button>
    <button id="dSave">Save</button>
    <button id="dLoad">Load</button>
  </div>
  <div class="row"><span class="out">size</span><input id="sizeIn" type="range" min="10" max="400" value="100"><span id="sizeOut" class="out">1.0</span></div>

  <div class="sub">Combine</div>
  <div class="row"><button id="bMerge">Merge</button><button id="bUnmerge">Unmerge</button></div>
  <div class="row"><button id="bMergeNear">Merge near</button><button id="bMergeCell">Merge cell</button></div>

  <div class="sub">Scene</div>
  <div class="row"><select id="density">
    <option value="10">10³</option><option value="14" selected="">14³</option>
    <option value="18">18³</option><option value="20">20³</option>
  </select></div>
  <div class="row"><span class="out">depth</span><input id="maxDepth" type="range" min="0" max="2000" value="2000"><span id="depthOut" class="out">2000</span></div>
  <div class="row"><span class="out">speed</span><input id="moveSpeed" type="range" min="10" max="400" value="120"><span id="speedOut" class="out">120</span></div>
  <div class="row"><span class="out">anchor</span><input id="anchorPull" type="range" min="0" max="100" value="0"><span id="anchorOut" class="out">0%</span></div>
  <div class="row"><span class="out">vacuum</span><input id="vacuum" type="range" min="0" max="200" value="0"><span id="vacOut" class="out">0</span></div>
  <div class="row"><button id="bReset">Reset rest</button><button id="bCam">Reset cam</button></div>

  <div class="sub">Key</div>
  <div class="row"><input id="keyIn" type="text" placeholder="key name"><button id="bKeySave">Save</button><button id="bKeyLoad">Load</button></div>
</div>



