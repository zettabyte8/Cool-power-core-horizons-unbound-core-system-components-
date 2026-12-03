"use strict";
Core.register({
  id: "core.field",
  version: "1.0.0",
  phase: "render",
  order: 10,

  init(ctx){
    this.palette = ["#7fd7ff", "#8fe0a8", "#ffd166", "#ef476f", "#8338ec", "#06d6a0"];
    this.cam = { yaw: 0.6, pitch: -0.3, dist: 340, zoom: 1 };
    this.off = ctx.events.on("view:pan", d => {
      this.cam.yaw += d.dx * 0.004;
      this.cam.pitch = Math.max(-1.4, Math.min(1.4, this.cam.pitch - d.dy * 0.004));
    });
    this.offZoom = ctx.events.on("view:zoom", d => {
      this.cam.dist = Math.max(90, Math.min(900, this.cam.dist / d.scale));
    });
    this.offTap = ctx.events.on("view:tap", d => {
      const hit = this.pick(ctx, d.x * ctx.stage.dpr, d.y * ctx.stage.dpr);
      ctx.events.emit("field:select", { id: hit });
    });
    ctx.events.on("boot", () => this.seed(ctx, 320));
  },

  seed(ctx, n){
    for (let i = 0; i < n; i++){
      const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14;
      const r = 40 + ctx.rng.next() * 130;
      ctx.ents.spawn({
        x: Math.cos(a) * Math.sin(b) * r,
        y: Math.cos(b) * r,
        z: Math.sin(a) * Math.sin(b) * r,
        tag: ctx.rng.int(this.palette.length),
        team: ctx.rng.int(2)
      });
    }
  },

  project(ctx, x, y, z){
    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const rx = x * cy - z * sy, rz = x * sy + z * cy;
    const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
    const w = this.cam.dist - rz2;
    if (w < 24) return null;
    const s = 1 / this.cam.zoom;
    return { x: ctx.stage.width / 2 + rx * (ctx.stage.width / this.cam.dist) * s,
             y: ctx.stage.height / 2 - ry * (ctx.stage.height / this.cam.dist) * s, w };
  },

  pick(ctx, mx, my){
    let best = null, bd = 18 * ctx.stage.dpr;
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
    const c = ctx.stage.ctx2d, w = ctx.stage.width, h = ctx.stage.height;
    c.fillStyle = "#07090d";
    c.fillRect(0, 0, w, h);

    const pts = [];
    ctx.ents.each(id => {
      const p = this.project(ctx, ctx.ents.get(id, "x"), ctx.ents.get(id, "y"), ctx.ents.get(id, "z"));
      if (!p) return;
      pts.push({ p, tag: ctx.ents.get(id, "tag"), team: ctx.ents.get(id, "team"), id });
    });
    pts.sort((a, b) => b.p.w - a.p.w);

    for (const o of pts){
      const r = Math.max(1.1, 340 / o.p.w);
      c.beginPath();
      c.arc(o.p.x, o.p.y, r, 0, 6.2832);
      c.fillStyle = this.palette[o.tag % this.palette.length];
      c.globalAlpha = Math.min(1, 0.25 + 220 / o.p.w);
      c.fill();
      if (r > 3){
        c.globalAlpha = 0.14;
        c.beginPath();
        c.arc(o.p.x, o.p.y, r * 2.4, 0, 6.2832);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  },

  save(){ return { cam: { ...this.cam } }; },
  load(d){ if (d && d.cam) Object.assign(this.cam, d.cam); },

  teardown(){
    this.off(); this.offZoom(); this.offTap();
  }
});