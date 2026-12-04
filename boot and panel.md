<script>
(function(){
  const $ = id => document.getElementById(id);

  Core.boot({ seed: 20261203 });
  Core.start();

  Core.on("start", () => { $("life").textContent = "running"; $("life").className = "ok"; });
  Core.on("pause", () => { $("life").textContent = "paused"; $("life").className = ""; });
  Core.on("stop", () => { $("life").textContent = "stopped"; $("life").className = "err"; });
  Core.on("component:add", () => {});
  Core.on("component:remove", () => {});

  $("bStart").onclick = () => Core.start();
  $("bPause").onclick = () => Core.pause();
  $("bStop").onclick = () => Core.stop();
  $("bStep").onclick = () => Core.step(1);
  $("bStep60").onclick = () => Core.step(60);

  $("bSave").onclick = () => {
    try { Core.saveLocal("manual"); $("life").textContent = "saved"; }
    catch (e) { alert("save failed: " + e.message); }
  };
  $("bLoad").onclick = () => {
    try { Core.loadLocal("manual"); } catch (e) { alert("load failed: " + e.message); }
  };

  $("bRec").onclick = e => {
    const on = !e.target.classList.contains("on");
    e.target.classList.toggle("on", on);
    on ? Core.record() : Core.stopRecord();
  };
  $("bPlay").onclick = () => Core.replay();

  $("bChecksum").onclick = () => {
    $("life").textContent = "sum " + Core.checksum();
  };

  $("bSpawn").onclick = () => {
    const c = Core.get("demo.field");
    if (!c) return;
    for (let i = 0; i < 40; i++) Core.emit("spawner:burst", { n: 0 });
  };
  $("bBurst").onclick = () => {
    for (let i = 0; i < 60; i++) Core.step(0);
  };

  $("bToggleDemo").onclick = e => {
    const on = !e.target.classList.contains("on");
    e.target.classList.toggle("on", on);
    if (on){
      Core.register({ id: "demo.tick", version: "1.0.0", phase: "sim",
        update(dt, ctx){ /* noop probe */ } });
    } else {
      Core.unregister("demo.tick");
    }
  };

  window.Core = Core;
})();
</script>