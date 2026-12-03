"use strict";
Core.register({
  id: "core.audio",
  version: "1.0.0",
  phase: "post",
  order: 50,
  init(ctx){
    this.ctx = ctx;
    this.ac = null;
    this.master = null;
    this.pad = null;
    this.muted = false;
    this.subs = [];

    const wake = () => this.wake();
    ctx.stage.canvas.addEventListener("pointerdown", wake);
    this.subs.push(() => ctx.stage.canvas.removeEventListener("pointerdown", wake));

    this.subs.push(ctx.events.on("field:select", () => this.blip(520, 0.05, 0.12)));
    this.subs.push(ctx.events.on("ai:spawn", () => this.blip(300 + ctx.rng.next() * 240, 0.03, 0.06)));
    this.subs.push(ctx.events.on("ai:despawn", () => this.blip(180, 0.04, 0.05)));
    this.subs.push(ctx.events.on("ai:pulse", () => this.blip(120, 0.12, 0.2)));
  },
  wake(){
    if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ac = new AC();
    this.master = this.ac.createGain();
    this.master.gain.value = 0.18;
    this.master.connect(this.ac.destination);
    this.startPad();
  },
  startPad(){
    if (!this.ac || this.pad) return;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = "sine"; o.frequency.value = 55;
    g.gain.value = 0.05;
    o.connect(g); g.connect(this.master); o.start();
    this.pad = { o, g };
  },
  blip(freq, dur, gain){
    if (!this.ac || this.muted) return;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, this.ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, this.ac.currentTime + dur);
    o.connect(g); g.connect(this.master);
    o.start(); o.stop(this.ac.currentTime + dur + 0.02);
  },
  setMuted(m){
    this.muted = !!m;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.18;
  },
  update(dt, ctx){
    if (!this.pad || !this.ac) return;
    const n = ctx.ents.count;
    this.pad.o.frequency.value = 48 + Math.min(40, n * 0.06);
  },
  save(){ return { muted: this.muted }; },
  load(d){ if (d) this.setMuted(d.muted); },
  teardown(){
    for (const u of this.subs) u();
    if (this.pad){ try { this.pad.o.stop(); } catch (e) {} }
    if (this.ac) this.ac.close();
  }
});