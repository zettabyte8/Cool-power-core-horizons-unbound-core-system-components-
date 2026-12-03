"use strict";
Core.register({
  id: "core.ai",
  version: "1.0.0",
  phase: "sim",
  order: 40,
  deps: ["core.field"],
  init(ctx){
    this.budget = 700;
    this.pulse = 0;
    this.off = ctx.events.on("field:select", d => {
      if (d.id === null || d.id === undefined) return;
      const n = ctx.grid.near(ctx.ents.get(d.id, "x"), ctx.ents.get(d.id, "y"), ctx.ents.get(d.id, "z"), 60);
      for (const id of n) ctx.ents.set(id, "hp", Math.min(4, ctx.ents.get(id, "hp") + 1));
      ctx.events.emit("ai:pulse", { n: n.length });
    });
  },
  update(dt, ctx){
    if (ctx.ents.count < this.budget && ctx.rng.next() < dt * 14){
      const a = ctx.rng.next() * 6.283, b = ctx.rng.next() * 3.14, r = 30 + ctx.rng.next() * 150;
      const id = ctx.ents.spawn({
        x: Math.cos(a) * Math.sin(b) * r,
        y: Math.cos(b) * r,
        z: Math.sin(a) * Math.sin(b) * r,
        tag: ctx.rng.int(6)
      });
      if (id >= 0) ctx.events.emit("ai:spawn", { id });
    }

    this.pulse += dt;
    if (this.pulse > 2.4){
      this.pulse = 0;
      ctx.events.emit("ai:pulse", { n: 0 });
    }

    const pull = 12 * dt;
    ctx.ents.each(id => {
      const x = ctx.ents.get(id, "x"), y = ctx.ents.get(id, "y"), z = ctx.ents.get(id, "z");
      const d = Math.hypot(x, y, z) || 1;
      if (d > 150){
        ctx.ents.set(id, "x", x - x / d * pull * 6);
        ctx.ents.set(id, "y", y - y / d * pull * 6);
        ctx.ents.set(id, "z", z - z / d * pull * 6);
      }
      const w = 9 * dt;
      ctx.ents.set(id, "x", x + (ctx.rng.next() - 0.5) * w);
      ctx.ents.set(id, "y", y + (ctx.rng.next() - 0.5) * w);
      ctx.ents.set(id, "z", z + (ctx.rng.next() - 0.5) * w);
    });

    if (ctx.ents.count > this.budget * 1.4){
      let kill = Math.floor((ctx.ents.count - this.budget) * dt * 3) + 1;
      ctx.ents.each(id => {
        if (kill-- <= 0) return;
        ctx.ents.despawn(id);
        ctx.events.emit("ai:despawn", {});
      });
    }
  },
  save(){ return { budget: this.budget }; },
  load(d){ if (d && d.budget) this.budget = d.budget; },
  teardown(){ this.off(); }
});