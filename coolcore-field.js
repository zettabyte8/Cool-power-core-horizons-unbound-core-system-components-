"use strict";
/* core.field - WebGL2 instanced dot field.
   Contract: id core.field, phase render, order 10.
   Subscribes view:pan, view:zoom, view:tap. Emits field:select.
   Exposes project(ctx,x,y,z) for overlay rings.
   Owns its camera. Core owns entity motion. */

Core.register({
  id: "core.field",
  version: "2.0.0",
  phase: "render",
  order: 10,

  init(ctx){
    this.ctx = ctx;
    this.cam = { yaw: 0.6, pitch: -0.3, dist: 340 };
    this.palette = [
      [0.50,0.84,1.00],[0.56,0.88,0.66],[1.00,0.82,0.40],
      [0.94,0.28,0.44],[0.51,0.22,0.92],[0.02,0.84,0.63]
    ];
    this.cap = 4096;
    this.n = 0;
    this.inst = new Float32Array(this.cap * 8);
    this.subs = [];

    const stage = ctx.stage.element;
    const coreCv = ctx.stage.canvas;
    coreCv.style.position = "absolute";
    coreCv.style.inset = "0";
    coreCv.style.zIndex = "1";

    this.cv = document.createElement("canvas");
    this.cv.style.position = "absolute";
    this.cv.style.inset = "0";
    this.cv.style.zIndex = "0";
    this.cv.style.width = "100%";
    this.cv.style.height = "100%";
    stage.insertBefore(this.cv, coreCv);

    const gl = this.cv.getContext("webgl2", {
      antialias: true, alpha: false, powerPreference: "high-performance"
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;

    this.build();

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.cv);
    this.resize();

    this.subs.push(ctx.events.on("view:pan", d => {
      this.cam.yaw += d.dx * 0.004;
      this.cam.pitch = Math.max(-1.4, Math.min(1.4, this.cam.pitch - d.dy * 0.004));
    }));
    this.subs.push(ctx.events.on("view:zoom", d => {
      this.cam.dist = Math.max(90, Math.min(900, this.cam.dist / d.scale));
    }));
    this.subs.push(ctx.events.on("view:tap", d => {
      ctx.events.emit("field:select", { id: this.pick(ctx, d.x * ctx.stage.dpr, d.y * ctx.stage.dpr) });
    }));
    this.subs.push(ctx.events.on("boot", () => this.seed(ctx, 320)));

    const keys = ctx.input;
    this.subs.push(ctx.events.on("field:tune", d => {
      if (d && d.dist) this.cam.dist = Math.max(90, Math.min(900, d.dist));
    }));
  },

  seed(ctx, n){
    for (let i = 0; i < n; i++){
      const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14;
      const r = 40 + ctx.rng.next() * 130;
      ctx.ents.spawn({
        x: Math.cos(a) * Math.sin(b) * r,
        y: Math.cos(b) * r,
        z: Math.sin(a) * Math.sin(b) * r,
        tag: ctx.rng.int(this.palette.length)
      });
    }
  },

  build(){
    const gl = this.gl;
    const vs = `#version 300 es
precision highp float;
layout(location=0) in vec2 aCorner;
layout(location=1) in vec3 aPos;
layout(location=2) in vec3 aCol;
layout(location=3) in vec2 aGeo;
uniform mat4 uView, uProj;
uniform float uTime, uPointScale;
uniform vec2 uViewport;
out vec2 vUV; out vec3 vColor; out float vA;
void main(){
  float wob = sin(uTime * 1.7 + aGeo.y * 6.283) * 0.5 + 0.5;
  vec4 vp = uView * vec4(aPos, 1.0);
  float w = max(24.0, -vp.z);
  float px = aGeo.x * uPointScale * (0.82 + wob * 0.36) / w;
  vec4 cp = uProj * vec4(vp.xyz / w, 1.0);
  cp.xy += aCorner * px * 2.0 / uViewport * cp.w;
  gl_Position = cp;
  vUV = aCorner * 0.5 + 0.5;
  vColor = aCol;
  vA = clamp(1.15 - w / 620.0, 0.18, 1.0);
}`;
    const fs = `#version 300 es
precision highp float;
in vec2 vUV; in vec3 vColor; in float vA;
out vec4 o;
void main(){
  vec2 p = vUV * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float core = smoothstep(1.0, 0.55, r2);
  float halo = smoothstep(1.0, 0.0, r2) * 0.35;
  o = vec4(vColor * (0.7 + core), (core * 0.9 + halo) * vA);
}`;
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(prog) || "link");
    this.prog = prog;

    this.uView = gl.getUniformLocation(prog, "uView");
    this.uProj = gl.getUniformLocation(prog, "uProj");
    this.uTime = gl.getUniformLocation(prog, "uTime");
    this.uScale = gl.getUniformLocation(prog, "uPointScale");
    this.uViewport = gl.getUniformLocation(prog, "uViewport");

    this.corner = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corner);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

    this.buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, this.inst, gl.DYNAMIC_DRAW);

    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.corner);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    const S = 32;
    const at = (i, n, off) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, gl.FLOAT, false, S, off * 4);
      gl.vertexAttribDivisor(i, 1);
    };
    at(1, 3, 0); at(2, 3, 3); at(3, 2, 6);
    gl.bindVertexArray(null);
  },

  resize(){
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.w = Math.max(1, Math.floor(this.cv.clientWidth * dpr));
    this.h = Math.max(1, Math.floor(this.cv.clientHeight * dpr));
    this.cv.width = this.w;
    this.cv.height = this.h;
    this.gl.viewport(0, 0, this.w, this.h);
  },

  mat(){
    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const d = this.cam.dist;
    const ex = d * cp * sy, ey = d * sp, ez = d * cp * cy;
    const fl = Math.hypot(ex, ey, ez) || 1;
    const fx = -ex / fl, fy = -ey / fl, fz = -ez / fl;
    let sx = fz * 0, sy2 = 0, sz = 0;
    sx = fy * 0 - fz * 1; sy2 = fz * 0 - fx * 0; sz = fx * 1 - fy * 0;
    const sl = Math.hypot(sx, sy2, sz) || 1;
    sx /= sl; sy2 /= sl; sz /= sl;
    const ux = sy2 * fz - sz * fy, uy = sz * fx - sx * fz, uz = sx * fy - sy2 * fx;
    const v = new Float32Array([
      sx, ux, -fx, 0,
      sy2, uy, -fy, 0,
      sz, uz, -fz, 0,
      -(sx*ex + sy2*ey + sz*ez), -(ux*ex + uy*ey + uz*ez), (fx*ex + fy*ey + fz*ez), 1
    ]);
    return v;
  },

  proj(){
    const f = 1 / Math.tan(0.4363323);
    const a = this.w / this.h;
    return new Float32Array([
      f / a, 0, 0, 0,
      0, f, 0, 0,
      0, 0, 1.001001, 1,
      0, 0, -1.001001, 0
    ]);
  },

  project(ctx, x, y, z){
    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const rx = x * cy - z * sy, rz = x * sy + z * cy;
    const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
    const w = this.cam.dist - rz2;
    if (w < 24) return null;
    const f = 1 / Math.tan(0.4363323);
    const nx = (rx * f) / (this.w / this.h) / w;
    const ny = (ry * f) / w;
    return { x: (nx * 0.5 + 0.5) * this.w, y: (0.5 - ny * 0.5) * this.h, w: w };
  },

  pick(ctx, mx, my){
    let best = null, bd = 18 * (this.dpr || 1);
    ctx.ents.each(id => {
      const p = this.project(ctx, ctx.ents.get(id, "x"), ctx.ents.get(id, "y"), ctx.ents.get(id, "z"));
      if (!p) return;
      const d = Math.hypot(p.x - mx, p.y - my);
      if (d < bd){ bd = d; best = id; }
    });
    return best;
  },

  update(dt, ctx){
    this.cam.yaw += dt * 0.1;
    const sp = 34 * dt;
    ctx.ents.each(id => {
      if (ctx.input.down("left")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") - sp);
      if (ctx.input.down("right")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") + sp);
      if (ctx.input.down("up")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") + sp);
      if (ctx.input.down("down")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") - sp);
    });
    if (ctx.input.down("zoomIn")) this.cam.dist = Math.max(90, this.cam.dist - 160 * dt);
    if (ctx.input.down("zoomOut")) this.cam.dist = Math.min(900, this.cam.dist + 160 * dt);
  },

  render(alpha, ctx){
    const gl = this.gl, c2 = ctx.stage.ctx2d;
    c2.clearRect(0, 0, this.w, this.h);

    gl.clearColor(0.027, 0.035, 0.05, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    const a = this.inst;
    let n = 0;
    ctx.ents.each(id => {
      if (n >= this.cap) return;
      const o = n * 8;
      a[o] = ctx.ents.get(id, "x");
      a[o+1] = ctx.ents.get(id, "y");
      a[o+2] = ctx.ents.get(id, "z");
      const col = this.palette[ctx.ents.get(id, "tag") % this.palette.length];
      a[o+3] = col[0]; a[o+4] = col[1]; a[o+5] = col[2];
      a[o+6] = 5.5 + ctx.ents.get(id, "hp") * 1.6;
      a[o+7] = (id & 0xffff) * 0.0137;
      n++;
    });
    this.n = n;
    if (!n) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, a.subarray(0, n * 8));

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.disable(gl.DEPTH_TEST);

    gl.useProgram(this.prog);
    gl.uniformMatrix4fv(this.uView, false, this.mat());
    gl.uniformMatrix4fv(this.uProj, false, this.proj());
    gl.uniform1f(this.uTime, ctx.clock.time);
    gl.uniform1f(this.uScale, (this.h / 2) / Math.tan(0.4363323) * 0.05);
    gl.uniform2f(this.uViewport, this.w, this.h);

    gl.bindVertexArray(this.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.bindVertexArray(null);
  },

  save(){ return { cam: { yaw: this.cam.yaw, pitch: this.cam.pitch, dist: this.cam.dist } }; },
  load(d){ if (d && d.cam) Object.assign(this.cam, d.cam); },

  teardown(){
    for (const u of this.subs) u();
    if (this.ro) this.ro.disconnect();
    const gl = this.gl;
    if (gl){
      gl.deleteBuffer(this.buf);
      gl.deleteBuffer(this.corner);
      gl.deleteVertexArray(this.vao);
      gl.deleteProgram(this.prog);
      const lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    }
    if (this.cv) this.cv.remove();
  }
});

