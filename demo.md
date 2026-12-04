<script>
/* demo.field — placeholder for the real dot-field renderer component.
   Owns its own draw. Replace wholesale with the WebGL subsystem. */
Core.register({
  id: "demo.field",
  version: "1.0.0",
  phase: "render",
  order: 10,
  init(ctx){
    this.palette = ["#7fd7ff", "#8fe0a8", "#ffd166", "#ef476f", "#8338ec"];
    this.cam = { yaw: 0.6, pitch: -0.3, dist: 320 };
    ctx.events.on("boot", () => {
      for (let i = 0; i < 240; i++){
        const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14;
        const r = 40 + ctx.rng.next() * 110;
        ctx.ents.spawn({
          x: Math.cos(a) * Math.sin(b) * r,
          y: Math.cos(b) * r,
          z: Math.sin(a) * Math.sin(b) * r,
          tag: ctx.rng.int(5)
        });
      }
    });
  },
  update(dt, ctx){
    const sp = 26 * dt;
    ctx.ents.each((id) => {
      if (ctx.input.down("left")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") - sp);
      if (ctx.input.down("right")) ctx.ents.set(id, "x", ctx.ents.get(id, "x") + sp);
      if (ctx.input.down("up")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") + sp);
      if (ctx.input.down("down")) ctx.ents.set(id, "y", ctx.ents.get(id, "y") - sp);
    });
    this.cam.yaw += dt * 0.12;
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d, w = ctx.stage.width, h = ctx.stage.height;
    c.fillStyle = "#07090d";
    c.fillRect(0, 0, w, h);

    const cp = Math.cos(this.cam.pitch), sp = Math.sin(this.cam.pitch);
    const cy = Math.cos(this.cam.yaw), sy = Math.sin(this.cam.yaw);
    const d = this.cam.dist;

    const pts = [];
    ctx.ents.each((id) => {
      const x = ctx.ents.get(id, "x"), y = ctx.ents.get(id, "y"), z = ctx.ents.get(id, "z");
      const rx = x * cy - z * sy, rz = x * sy + z * cy;
      const ry = y * cp - rz * sp, rz2 = y * sp + rz * cp;
      const ww = d - rz2;
      if (ww < 20) return;
      pts.push({ x: w / 2 + rx * (w / d), y: h / 2 - ry * (h / d),
                 r: Math.max(1.2, 300 / ww), tag: ctx.ents.get(id, "tag") });
    });

    for (const p of pts){
      c.beginPath();
      c.arc(p.x, p.y, p.r, 0, 6.2832);
      c.fillStyle = this.palette[p.tag % this.palette.length];
      c.globalAlpha = Math.min(1, 180 / (p.r * 40) + 0.25);
      c.fill();
    }
    c.globalAlpha = 1;
  }
});

/* demo.spawner — burst on fire, proves the input map and the entity store. */
Core.register({
  id: "demo.spawner",
  version: "1.0.0",
  phase: "sim",
  order: 20,
  update(dt, ctx){
    if (ctx.input.pressed("fire")){
      for (let i = 0; i < 24; i++){
        ctx.ents.spawn({
          x: (ctx.rng.next() - 0.5) * 120,
          y: (ctx.rng.next() - 0.5) * 120,
          z: (ctx.rng.next() - 0.5) * 120,
          tag: ctx.rng.int(5)
        });
      }
      ctx.events.emit("spawner:burst", { n: 24 });
    }
  }
});

/* demo.hud — proves the overlay phase and the save hook. */
Core.register({
  id: "demo.hud",
  version: "1.0.0",
  phase: "overlay",
  order: 10,
  init(ctx){
    this.bursts = 0;
    ctx.events.on("spawner:burst", () => this.bursts++);
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d;
    c.fillStyle = "rgba(207,230,245,0.55)";
    c.font = "11px ui-monospace, monospace";
    c.fillText("bursts " + this.bursts + "  ·  pointer " +
      (ctx.input.pointer.down ? "down" : "up"), 12, ctx.stage.height - 116);
  },
  save(){ return { bursts: this.bursts }; },
  load(d){ this.bursts = d.bursts || 0; }
});