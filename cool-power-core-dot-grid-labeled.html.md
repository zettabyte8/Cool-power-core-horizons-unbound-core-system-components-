

  <h1>3D Z-Axis Dot Grid</h1>
  <p>Click a dot to label it. Only the dot you clicked shows a label; press <strong>L</strong> to toggle labels on/off. Lower the render depth to cull the far layers and recover speed.</p>

  <canvas id="viewport" width="600" height="450" border="1"></canvas>

  <hr>

  <fieldset>
    <legend>Camera &amp; Perspective Controls</legend>

    <label for="perspectiveSlider"><strong>Perspective Controller (Focal Depth):</strong></label>
    <input type="range" id="perspectiveSlider" min="150" max="1500" value="500">
    <span id="perspectiveValue">500</span>
    <br><br>

    <label for="renderDepthSlider"><strong>Render Depth (max dots deep — lower is faster):</strong></label>
    <input type="range" id="renderDepthSlider" min="60" max="1500" step="10" value="1500">
    <span id="renderDepthValue">1500</span>
    <span id="renderCount">(rendered: 0)</span>
    <br><br>

    <label for="gridSizeSelect"><strong>Grid Size (Layers):</strong></label>
    <select id="gridSizeSelect">
      <option value="2" selected="">2 × 2 × 2 (8 Dots - 2 Layers)</option>
      <option value="3">3 × 3 × 3 (27 Dots - 3 Layers)</option>
      <option value="4">4 × 4 × 4 (64 Dots - 4 Layers)</option>
      <option value="6">6 × 6 × 6 (216 Dots - 6 Layers)</option>
      <option value="10">10 × 10 × 10 (1,000 Dots - 10 Layers)</option>
    </select>
    <br><br>

    <strong>Move Forward / Backward (Z-Axis / W &amp; S Keys):</strong>
    <button type="button" id="moveForwardBtn">+ Forward (W)</button>
    <button type="button" id="moveBackwardBtn">- Backward (S)</button>
    <span id="zPosValue">Z Offset: 0</span>
    <br><br>

    <strong>Turn / Rotate View (Left &amp; Right Arrow Keys):</strong>
    <button type="button" id="turnLeftBtn">← Turn Left</button>
    <button type="button" id="turnRightBtn">Turn Right →</button>
    <span id="angleYValue">Yaw: 26°</span>
    <br><br>

    <strong>Tilt View (Up &amp; Down Arrow Keys):</strong>
    <button type="button" id="tiltUpBtn">↑ Tilt Up</button>
    <button type="button" id="tiltDownBtn">↓ Tilt Down</button>
    <span id="angleXValue">Pitch: 14°</span>
    <br><br>

    <button type="button" id="labelToggleBtn">Labels: ON (L)</button>
    <button type="button" id="resetViewBtn">Reset View</button>
  </fieldset>

  <br>

  <fieldset>
    <legend>Selected Dot Properties</legend>
    <p id="selectedLabel"><strong>Selected Dot:</strong> Dot 1 (Layer 1)</p>

    <label for="colorPicker"><strong>Color Palette:</strong></label>
    <input type="color" id="colorPicker" value="#e63946">
    <br><br>

    <label for="opacitySlider"><strong>Opacity Choice:</strong></label>
    <input type="range" id="opacitySlider" min="0.1" max="1" step="0.05" value="1">
    <span id="opacityValue">100%</span>
    <br><br>

    <label for="imageUrlInput"><strong>External Image File URL:</strong></label>
    <input type="text" id="imageUrlInput" size="40" placeholder="Enter image URL">
    <button type="button" id="applyImageBtn">Apply URL</button>
    <button type="button" id="clearImageBtn">Use Solid Color</button>
    <br><br>

    <label for="imageFileInput"><strong>Or Choose Local Image File:</strong></label>
    <input type="file" id="imageFileInput" accept="image/*">
  </fieldset>

  


