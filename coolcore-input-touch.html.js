"use strict";
Core.register({
  id: "core.input.touch",
  version: "1.0.0",
  phase: "pre",
  order: 10,
  init(ctx){
    this.pts = new Map();
    this.lastDist = 0;
    this.lastMid = null;
    this.downAt = 0;
    this.downPos = null;
    const cv = ctx.stage.canvas;

    this.onDown = e => {
      this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.downAt = performance.now();
      this.downPos = { x: e.clientX, y: e.clientY };
      if (this.pts.size === 2) this.lastDist = this.spread();
    };
    this.onMove = e => {
      if (!this.pts.has(e.pointerId)) return;
      const prev = this.pts.get(e.pointerId);
      const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      this.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.pts.size >= 2){
        const d = this.spread();
        if (this.lastDist > 0) ctx.events.emit("view:zoom", { scale: d / this.lastDist });
        this.lastDist = d;
        const mid = this.mid();
        if (this.lastMid) ctx.events.emit("view:pan", { dx: mid.x - this.lastMid.x, dy: mid.y - this.lastMid.y });
        this.lastMid = mid;
      } else if (e.pointerType !== "mouse"){
        ctx.events.emit("view:pan", { dx, dy });
      }
    };
    this.onUp = e => {
      this.pts.delete(e.pointerId);
      if (this.pts.size < 2){ this.lastDist = 0; this.lastMid = null; }
      if (this.pts.size === 0 && this.downPos &&
          performance.now() - this.downAt < 320 &&
          Math.hypot(e.clientX - this.downPos.x, e.clientY - this.downPos.y) < 12){
        const r = cv.getBoundingClientRect();
        ctx.events.emit("view:tap", { x: e.clientX - r.left, y: e.clientY - r.top });
      }
    };

    cv.addEventListener("pointerdown", this.onDown);
    cv.addEventListener("pointermove", this.onMove);
    cv.addEventListener("pointerup", this.onUp);
    cv.addEventListener("pointercancel", this.onUp);
    cv.addEventListener("touchmove", e => e.preventDefault(), { passive: false });
  },
  spread(){
    const a = [...this.pts.values()];
    return Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1;
  },
  mid(){
    const a = [...this.pts.values()];
    return { x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 };
  },
  teardown(){
    const cv = this.cv;
    if (!cv) return;
    cv.removeEventListener("pointerdown", this.onDown);
    cv.removeEventListener("pointermove", this.onMove);
    cv.removeEventListener("pointerup", this.onUp);
    cv.removeEventListener("pointercancel", this.onUp);
  }
});