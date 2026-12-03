# 3D Z-Axis Dot Grid (Pure HTML + JS, Zero CSS)

This Markdown document contains the complete, self-contained HTML source code for the interactive 3D Z-axis dot grid with zero CSS, perspective slider, forward/backward movement, horizontal/vertical rotation arrows, keyboard navigation (WASD and Arrow keys), switchable 2×2×2 (8 dots) and 3×3×3 (27 dots) grid layers, and per-dot color, opacity, and external image customization.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>3D Z-Axis Dot Grid (Pure HTML + JS, Zero CSS)</title>
</head>
<body>

  <h1>3D Z-Axis Dot Grid</h1>
  <p>Click any dot on the canvas to select and customize it. Use the controls or keyboard (W/S to move forward/backward, Arrow keys to rotate/tilt) to navigate in 3D space.</p>

  <!-- Main 3D Viewport Canvas (No CSS) -->
  <canvas id="viewport" width="600" height="450" border="1"></canvas>

  <hr>

  <!-- Perspective & Camera Navigation Controls -->
  <fieldset>
    <legend>Camera &amp; Perspective Controls</legend>

    <label for="perspectiveSlider"><strong>Perspective Controller (Focal Depth):</strong></label>
    <input type="range" id="perspectiveSlider" min="150" max="1500" value="500">
    <span id="perspectiveValue">500</span>
    <br><br>

    <label for="gridSizeSelect"><strong>Grid Size (Layers):</strong></label>
    <select id="gridSizeSelect">
      <option value="2" selected>2 &times; 2 &times; 2 (8 Dots - 2 Layers)</option>
      <option value="3">3 &times; 3 &times; 3 (27 Dots - 3 Layers)</option>
    </select>
    <br><br>

    <strong>Move Forward / Backward (Z-Axis / W &amp; S Keys):</strong>
    <button type="button" id="moveForwardBtn">+ Forward (W)</button>
    <button type="button" id="moveBackwardBtn">- Backward (S)</button>
    <span id="zPosValue">Z Offset: 0</span>
    <br><br>

    <strong>Turn / Rotate View (Left &amp; Right Arrow Keys):</strong>
    <button type="button" id="turnLeftBtn">&larr; Turn Left</button>
    <button type="button" id="turnRightBtn">Turn Right &rarr;</button>
    <span id="angleYValue">Yaw: 26&deg;</span>
    <br><br>

    <strong>Tilt View (Up &amp; Down Arrow Keys):</strong>
    <button type="button" id="tiltUpBtn">&uarr; Tilt Up</button>
    <button type="button" id="tiltDownBtn">&darr; Tilt Down</button>
    <span id="angleXValue">Pitch: 14&deg;</span>
    <br><br>

    <button type="button" id="resetViewBtn">Reset View</button>
  </fieldset>

  <br>

  <!-- Selected Dot Customization Panel -->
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

  <script>
    const canvas = document.getElementById('viewport');
    const ctx = canvas.getContext('2d');

    // Camera & Perspective State
    let perspective = 500;
    let cameraZ = 0;
    let angleY = 0.45;
    let angleX = 0.25;
    let gridDimension = 2;
    let selectedDotIndex = 0;

    const palette = [
      "#e63946", "#f4a261", "#e9c46a", "#2a9d8f",
      "#264653", "#3a86ff", "#8338ec", "#ff006e",
      "#06d6a0", "#118ab2", "#ef476f", "#ffd166"
    ];

    let dots = [];
    let edges = [];
    let projectedDots = [];

    // Build N x N x N evenly spaced 3D dot grid ordered from front perspective layer to back
    function buildGrid(n) {
      dots = [];
      edges = [];
      const totalSpan = 200;
      const step = totalSpan / (n - 1);
      const offset = totalSpan / 2;

      let idCounter = 1;
      for (let zi = 0; zi < n; zi++) {
        const z = -offset + zi * step;
        for (let yi = 0; yi < n; yi++) {
          const y = -offset + yi * step;
          for (let xi = 0; xi < n; xi++) {
            const x = -offset + xi * step;
            const color = palette[(idCounter - 1) % palette.length];
            dots.push({
              id: idCounter,
              name: `Dot ${idCounter} (Layer ${zi + 1} - Row ${yi + 1}, Col ${xi + 1})`,
              x: x,
              y: y,
              z: z,
              xi: xi,
              yi: yi,
              zi: zi,
              color: color,
              opacity: 1.0,
              img: null,
              imgSrc: ""
            });
            idCounter++;
          }
        }
      }

      // Connect adjacent neighbors along X, Y, and Z axes
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const d1 = dots[i];
          const d2 = dots[j];
          const diff = Math.abs(d1.xi - d2.xi) + Math.abs(d1.yi - d2.yi) + Math.abs(d1.zi - d2.zi);
          if (diff === 1) {
            edges.push([i, j]);
          }
        }
      }

      selectedDotIndex = 0;
      syncUIWithSelectedDot();
    }

    // UI Elements
    const perspectiveSlider = document.getElementById('perspectiveSlider');
    const perspectiveValue = document.getElementById('perspectiveValue');
    const gridSizeSelect = document.getElementById('gridSizeSelect');
    const moveForwardBtn = document.getElementById('moveForwardBtn');
    const moveBackwardBtn = document.getElementById('moveBackwardBtn');
    const zPosValue = document.getElementById('zPosValue');
    const turnLeftBtn = document.getElementById('turnLeftBtn');
    const turnRightBtn = document.getElementById('turnRightBtn');
    const angleYValue = document.getElementById('angleYValue');
    const tiltUpBtn = document.getElementById('tiltUpBtn');
    const tiltDownBtn = document.getElementById('tiltDownBtn');
    const angleXValue = document.getElementById('angleXValue');
    const resetViewBtn = document.getElementById('resetViewBtn');

    const selectedLabel = document.getElementById('selectedLabel');
    const colorPicker = document.getElementById('colorPicker');
    const opacitySlider = document.getElementById('opacitySlider');
    const opacityValue = document.getElementById('opacityValue');
    const imageUrlInput = document.getElementById('imageUrlInput');
    const applyImageBtn = document.getElementById('applyImageBtn');
    const clearImageBtn = document.getElementById('clearImageBtn');
    const imageFileInput = document.getElementById('imageFileInput');

    // 3D Projection Math
    function project(dot, index) {
      // Rotate around Y axis (Turn Left / Right)
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      const x1 = dot.x * cosY - dot.z * sinY;
      const z1 = dot.z * cosY + dot.x * sinY;

      // Rotate around X axis (Tilt Up / Down)
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const y2 = dot.y * cosX - z1 * sinX;
      const z2 = z1 * cosX + dot.y * sinX;

      // Apply forward/backward camera Z movement
      const finalZ = z2 + cameraZ + 380;

      if (finalZ <= 15) return null;

      const scale = perspective / finalZ;
      const screenX = canvas.width / 2 + x1 * scale;
      const screenY = canvas.height / 2 + y2 * scale;
      const baseRadius = gridDimension === 2 ? 22 : 15;
      const radius = Math.max(5, baseRadius * scale);

      return {
        index,
        dot,
        screenX,
        screenY,
        radius,
        depth: finalZ
      };
    }

    // Render Scene
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeRect(0, 0, canvas.width, canvas.height);

      projectedDots = dots
        .map((dot, idx) => project(dot, idx))
        .filter(item => item !== null);

      // Painter's algorithm: draw furthest dots first
      const sortedForRender = [...projectedDots].sort((a, b) => b.depth - a.depth);

      // Draw wireframe grid edges
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = "#000000";
      edges.forEach(([i, j]) => {
        const p1 = projectedDots.find(p => p.index === i);
        const p2 = projectedDots.find(p => p.index === j);
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo(p1.screenX, p1.screenY);
          ctx.lineTo(p2.screenX, p2.screenY);
          ctx.stroke();
        }
      });
      ctx.restore();

      // Draw each dot
      sortedForRender.forEach(p => {
        ctx.save();
        ctx.globalAlpha = p.dot.opacity;

        if (p.dot.img && p.dot.img.complete && p.dot.img.naturalWidth > 0) {
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, p.radius, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(
            p.dot.img,
            p.screenX - p.radius,
            p.screenY - p.radius,
            p.radius * 2,
            p.radius * 2
          );
        } else {
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.dot.color;
          ctx.fill();
        }

        ctx.restore();

        // Highlight selected dot
        if (p.index === selectedDotIndex) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, p.radius + 4, 0, Math.PI * 2);
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        // Draw dot ID label
        ctx.save();
        ctx.fillStyle = "#000000";
        ctx.font = "12px sans-serif";
        ctx.fillText(p.dot.id, p.screenX + p.radius + 5, p.screenY + 4);
        ctx.restore();
      });
    }

    function syncUIWithSelectedDot() {
      const dot = dots[selectedDotIndex];
      if (!dot) return;
      selectedLabel.innerHTML = "<strong>Selected Dot:</strong> " + dot.name;
      colorPicker.value = dot.color;
      opacitySlider.value = dot.opacity;
      opacityValue.textContent = Math.round(dot.opacity * 100) + "%";
      imageUrlInput.value = dot.imgSrc;
    }

    function updateReadouts() {
      zPosValue.textContent = "Z Offset: " + (-cameraZ);
      angleYValue.textContent = "Yaw: " + Math.round((angleY * 180) / Math.PI) + "°";
      angleXValue.textContent = "Pitch: " + Math.round((angleX * 180) / Math.PI) + "°";
    }

    function moveForward() {
      cameraZ -= 35;
      updateReadouts();
      draw();
    }

    function moveBackward() {
      cameraZ += 35;
      updateReadouts();
      draw();
    }

    function turnLeft() {
      angleY -= 0.15;
      updateReadouts();
      draw();
    }

    function turnRight() {
      angleY += 0.15;
      updateReadouts();
      draw();
    }

    function tiltUp() {
      angleX -= 0.15;
      updateReadouts();
      draw();
    }

    function tiltDown() {
      angleX += 0.15;
      updateReadouts();
      draw();
    }

    // Canvas Click Detection
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      const frontToBack = [...projectedDots].sort((a, b) => a.depth - b.depth);

      for (const p of frontToBack) {
        const dx = clickX - p.screenX;
        const dy = clickY - p.screenY;
        if (Math.sqrt(dx * dx + dy * dy) <= p.radius + 4) {
          selectedDotIndex = p.index;
          syncUIWithSelectedDot();
          draw();
          break;
        }
      }
    });

    // Control Listeners
    perspectiveSlider.addEventListener('input', (e) => {
      perspective = Number(e.target.value);
      perspectiveValue.textContent = perspective;
      draw();
    });

    gridSizeSelect.addEventListener('change', (e) => {
      gridDimension = Number(e.target.value);
      buildGrid(gridDimension);
      draw();
    });

    moveForwardBtn.addEventListener('click', moveForward);
    moveBackwardBtn.addEventListener('click', moveBackward);
    turnLeftBtn.addEventListener('click', turnLeft);
    turnRightBtn.addEventListener('click', turnRight);
    tiltUpBtn.addEventListener('click', tiltUp);
    tiltDownBtn.addEventListener('click', tiltDown);

    resetViewBtn.addEventListener('click', () => {
      perspective = 500;
      cameraZ = 0;
      angleY = 0.45;
      angleX = 0.25;
      perspectiveSlider.value = 500;
      perspectiveValue.textContent = "500";
      updateReadouts();
      draw();
    });

    // Keyboard Navigation (WASD + Arrow Keys)
    document.addEventListener('keydown', (e) => {
      if (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type === 'text') {
        return;
      }
      switch (e.key) {
        case 'w':
        case 'W':
          moveForward();
          break;
        case 's':
        case 'S':
          moveBackward();
          break;
        case 'a':
        case 'A':
        case 'ArrowLeft':
          e.preventDefault();
          turnLeft();
          break;
        case 'd':
        case 'D':
        case 'ArrowRight':
          e.preventDefault();
          turnRight();
          break;
        case 'ArrowUp':
          e.preventDefault();
          tiltUp();
          break;
        case 'ArrowDown':
          e.preventDefault();
          tiltDown();
          break;
      }
    });

    // Dot Property Listeners
    colorPicker.addEventListener('input', (e) => {
      dots[selectedDotIndex].color = e.target.value;
      draw();
    });

    opacitySlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      dots[selectedDotIndex].opacity = val;
      opacityValue.textContent = Math.round(val * 100) + "%";
      draw();
    });

    applyImageBtn.addEventListener('click', () => {
      const url = imageUrlInput.value.trim();
      if (!url) return;
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.onload = () => {
        dots[selectedDotIndex].img = img;
        dots[selectedDotIndex].imgSrc = url;
        draw();
      };
      img.onerror = () => {
        alert("Could not load image from that URL. Check the link or try a local file.");
      };
      img.src = url;
    });

    imageFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          dots[selectedDotIndex].img = img;
          dots[selectedDotIndex].imgSrc = file.name;
          imageUrlInput.value = file.name;
          draw();
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    });

    clearImageBtn.addEventListener('click', () => {
      dots[selectedDotIndex].img = null;
      dots[selectedDotIndex].imgSrc = "";
      imageUrlInput.value = "";
      imageFileInput.value = "";
      draw();
    });

    // Initialize Scene
    buildGrid(gridDimension);
    updateReadouts();
    draw();
  </script>

</body>
</html>
```
