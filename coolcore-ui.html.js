"use strict";
Core.register({
  id: "core.ui",
  version: "1.0.0",
  phase: "overlay",
  order: 90,
  init(ctx){
    this.ctx = ctx;
    this.el = document.getElementById("ui");
    this.build();
    this.subs = [
      ctx.events.on("component:add", () => this.comps()),
      ctx.events.on("component:remove", () => this.comps()),
      ctx.events.on("field:select", d => this.sel(d.id))
    ];
    this.comps();
  },
  row(){ const d = document.createElement("div"); d.className = "row"; return d; },
  btn(label, fn){
    const b = document.createElement("button");
    b.textContent = label; b.onclick = fn; return b;
  },
  sub(label){
    const d = document.createElement("div");
    d.className = "sub"; d.textContent = label; return d;
  },
  build(){
    const e = this.el, ctx = this.ctx, self = this;
    const h = document.createElement("h2"); h.textContent = "Session"; e.appendChild(h);

    let r = this.row();
    r.appendChild(this.btn("Pause", () => ctx.core.pause()));
    r.appendChild(this.btn("Step", () => ctx.core.step(1)));
    r.appendChild(this.btn("Resume", () => ctx.core.resume()));
    e.appendChild(r);

    e.appendChild(this.sub("Field"));
    r = this.row();
    r.appendChild(this.btn("Spawn 60", () => {
      for (let i = 0; i < 60; i++){
        ctx.ents.spawn({ x: (ctx.rng.next() - 0.5) * 160, y: (ctx.rng.next() - 0.5) * 160,
                         z: (ctx.rng.next() - 0.5) * 160, tag: ctx.rng.int(6) });
      }
      ctx.events.emit("ai:pulse", { n: 60 });
    }));
    r.appendChild(this.btn("Clear", () => ctx.ents.each(id => ctx.ents.despawn(id))));
    e.appendChild(r);

    r = this.row();
    r.appendChild(this.btn("Selected", () => self.sel(self.picked)));
    e.appendChild(r);
    this.selOut = document.createElement("div");
    this.selOut.className = "sub"; this.selOut.textContent = "none";
    e.appendChild(this.selOut);

    e.appendChild(this.sub("State"));
    r = this.row();
    r.appendChild(this.btn("Save", () => {
      try { ctx.core.saveLocal("manual"); ctx.log.info("saved"); }
      catch (err) { ctx.log.error("save: " + err.message); }
    }));
    r.appendChild(this.btn("Load", () => {
      try { ctx.core.loadLocal("manual"); ctx.log.info("loaded"); }
      catch (err) { ctx.log.error("load: " + err.message); }
    }));
    e.appendChild(r);

    r = this.row();
    const rec = this.btn("Record", () => {
      const on = !rec.classList.contains("on");
      rec.classList.toggle("on", on);
      on ? ctx.core.record() : ctx.core.stopRecord();
    });
    r.appendChild(rec);
    r.appendChild(this.btn("Replay", () => ctx.core.replay()));
    e.appendChild(r);

    r = this.row();
    r.appendChild(this.btn("Checksum", () => {
      this.selOut.textContent = "sum " + ctx.core.checksum();
    }));
    e.appendChild(r);

    e.appendChild(this.sub("Components"));
    this.compEl = document.createElement("div");
    this.compEl.id = "comps";
    e.appendChild(this.compEl);

    e.appendChild(this.sub("Audio"));
    const mute = this.btn("Mute", () => {
      const a = ctx.core.get("core.audio");
      if (!a) return;
      const m = !mute.classList.contains("on");
      mute.classList.toggle("on", m);
      a.setMuted(m);
    });
    e.appendChild(mute);
  },
  sel(id){
    this.picked = id;
    if (id === null || id === undefined){ this.selOut.textContent = "none"; return; }
    this.selOut.textContent = "id " + id + " · tag " + this.ctx.ents.get(id, "tag") +
      " · hp " + this.ctx.ents.get(id, "hp");
  },
  comps(){
    this.compEl.textContent = this.ctx.core.list().join("\n") || "none";
  },
  render(alpha, ctx){
    const c = ctx.stage.ctx2d;
    if (this.picked !== undefined && this.picked !== null && ctx.ents.alive(this.picked)){
      c.strokeStyle = "rgba(255,255,120,0.8)";
      c.lineWidth = 1.5;
      const p = ctx.core.get("core.field");
      if (p){
        const s = p.project(ctx, ctx.ents.get(this.picked, "x"),
          ctx.ents.get(this.picked, "y"), ctx.ents.get(this.picked, "z"));
        if (s){
          c.beginPath();
          c.arc(s.x, s.y, Math.max(8, 340 / s.w) * 2, 0, 6.2832);
          c.stroke();
        }
      }
    }
  },
  teardown(){
    for (const u of this.subs) u();
    this.el.innerHTML = "";
  }
});

Boot and drawer

<script>
(function(){
  const ORDER = ["src-core", "src-field", "src-touch", "src-audio", "src-ai", "src-ui"];
  const NAMES = {
    "src-core": ["coolcore-core.html.js", "Loop, clock, entities, grid, input, events, save, replay."],
    "src-field": ["coolcore-field.html.js", "Dot field renderer, camera, palette, picking."],
    "src-touch": ["coolcore-input-touch.html.js", "Pinch zoom, two-finger pan, tap select."],
    "src-audio": ["coolcore-audio.html.js", "Synth blips, ambient pad, event subscribers."],
    "src-ai": ["coolcore-ai.html.js", "Wander, cohesion, spawn budget, pulse."],
    "src-ui": ["coolcore-ui.html.js", "DOM panel, stats, save, record, component list."]
  };

  function text(id){ return document.getElementById(id).textContent; }

  function run(id){
    try { new Function(text(id))(); }
    catch (e){ console.error(id, e); }
  }

  for (const id of ORDER) run(id);

  Core.boot({ seed: 20261203 });
  Core.start();

  /* drawer */
  const drawer = document.getElementById("drawer");
  const files = document.getElementById("files");
  document.getElementById("drawerTab").onclick = () => drawer.classList.toggle("open");

  for (const id of ORDER){
    const [name, desc] = NAMES[id];
    const card = document.createElement("div");
    card.className = "file";
    const b = document.createElement("b"); b.textContent = name;
    const s = document.createElement("span"); s.textContent = desc;
    const row = document.createElement("div"); row.className = "row";

    const dl = document.createElement("button"); dl.textContent = "Download";
    dl.onclick = () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text(id)], { type: "text/plain" }));
      a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };

    const cp = document.createElement("button"); cp.textContent = "Copy";
    cp.onclick = () => navigator.clipboard.writeText(text(id)).then(() => {
      cp.textContent = "Copied";
      setTimeout(() => cp.textContent = "Copy", 1100);
    });

    row.appendChild(dl); row.appendChild(cp);
    card.appendChild(b); card.appendChild(s); card.appendChild(row);
    files.appendChild(card);
  }

  const all = document.createElement("button");
  all.textContent = "Download all";
  all.style.width = "100%";
  all.onclick = () => {
    for (const id of ORDER){
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text(id)], { type: "text/plain" }));
      a.download = NAMES[id][0]; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }
  };
  files.appendChild(all);

  window.Core = Core;
})();
</script>
</body>
</html>

