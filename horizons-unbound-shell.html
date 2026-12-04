<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Horizons Unbound - shell</title>
<style>
html,body{margin:0;height:100%;background:#07090d;overflow:hidden}
canvas{display:block;width:100%;height:100%;touch-action:none}
#hud{position:fixed;left:10px;top:10px;color:#7fd7ff;font:11px/1.5 monospace;
white-space:pre;pointer-events:none;text-shadow:0 0 6px #0af8}
#bar{position:fixed;left:10px;bottom:10px;display:flex;gap:6px;font:12px monospace}
button{background:#0b1a24;border:1px solid #1d4256;color:#bfe9ff;border-radius:4px;
padding:5px 9px;cursor:pointer}
#status{position:fixed;right:10px;top:10px;font:11px monospace;color:#8fe0a8}
</style>
<script>
setTimeout(function(){
  if (!window.__main){
    document.body.insertAdjacentHTML("beforeend",
      "<pre style='position:fixed;inset:20px;background:#1a0b0b;color:#ff9a76;" +
      "padding:14px;font:12px monospace;z-index:99'>TRUNCATED - the scripts did not load." +
      "\\nRe-copy from the first line <!DOCTYPE html> to the last line </html>.</pre>");
  }
}, 1200);
</script>
</head>
<body>
<canvas id="c"></canvas>
<div id="hud"></div>
<div id="status">booting</div>
<div id="bar">
<button id="bPause">Pause</button>
<button id="bSpawn">Spawn 60</button>
<button id="bClear">Clear</button>
<button id="bSum">Checksum</button>
</div>
<script>
"use strict";
var cv=document.getElementById("c"),g=cv.getContext("2d"),hud=document.getElementById("hud");
var W=1,H=1,dpr=1;
function fit(){dpr=Math.min(devicePixelRatio||1,2);W=Math.floor(innerWidth*dpr);
H=Math.floor(innerHeight*dpr);cv.width=W;cv.height=H;}
addEventListener("resize",fit);fit();

var N=900;
var P={x:new Float32Array(N),y:new Float32Array(N),z:new Float32Array(N),
tag:new Uint8Array(N),live:new Uint8Array(N)};
var COL=["#7fd7ff","#8fe0a8","#ffd166","#ef476f","#8338ec","#06d6a0"];
var cam={yaw:0.6,pitch:-0.3,dist:340},paused=false,keys={},fps=0;

function spawn(i){var a=Math.random()*6.283,b=Math.random()*3.14,r=30+Math.random()*150;
P.x[i]=Math.cos(a)*Math.sin(b)*r;P.y[i]=Math.cos(b)*r;P.z[i]=Math.sin(a)*Math.sin(b)*r;
P.tag[i]=Math.random()*COL.length|0;P.live[i]=1;}
for(var i=0;i<N;i++)spawn(i);

function proj(x,y,z){
var cp=Math.cos(cam.pitch),sp=Math.sin(cam.pitch),cy=Math.cos(cam.yaw),sy=Math.sin(cam.yaw);
var rx=x*cy-z*sy,rz=x*sy+z*cy,ry=y*cp-rz*sp,rz2=y*sp+rz*cp,w=cam.dist-rz2;
if(w<24)return null;
return {x:W/2+rx*(W/cam.dist),y:H/2-ry*(H/cam.dist),w:w};}

function liveCount(){var n=0;for(var i=0;i<N;i++)if(P.live[i])n++;return n;}
function checksum(){var h=2166136261;for(var i=0;i<N;i++){if(!P.live[i])continue;
h^=i;h=Math.imul(h,16777619);h^=(P.x[i]*16)|0;h=Math.imul(h,16777619);
h^=(P.y[i]*16)|0;h=Math.imul(h,16777619);}
return (h>>>0).toString(16);}

function render(){
g.fillStyle="#07090d";g.fillRect(0,0,W,H);
var pts=[];
for(var i=0;i<N;i++){
if(!P.live[i])continue;
var p=proj(P.x[i],P.y[i],P.z[i]);
if(p)pts.push({p:p,tag:P.tag[i]});}
pts.sort(function(a,b){return b.p.w-a.p.w;});
for(var k=0;k<pts.length;k++){
var o=pts[k],r=Math.max(1.1,340/o.p.w);
g.beginPath();g.arc(o.p.x,o.p.y,r,0,6.2832);
g.fillStyle=COL[o.tag%COL.length];g.globalAlpha=Math.min(1,0.25+220/o.p.w);g.fill();
if(r>3){g.globalAlpha=0.14;g.beginPath();g.arc(o.p.x,o.p.y,r*2.4,0,6.2832);g.fill();}}
g.globalAlpha=1;
hud.textContent="fps      "+fps.toFixed(0)+"\nents     "+liveCount()+" / "+N+
"\nstate    "+(paused?"paused":"running")+"\ncam      "+cam.dist.toFixed(0);
}

var last=performance.now(),acc=0,frames=0;
function tick(now){
requestAnimationFrame(tick);
var dt=Math.min((now-last)/1000,0.25);last=now;
if(!paused){
cam.yaw+=dt*0.12;
var sp=40*dt;
if(keys.a)for(var i=0;i<N;i++)if(P.live[i])P.x[i]-=sp;
if(keys.d)for(var i=0;i<N;i++)if(P.live[i])P.x[i]+=sp;
if(keys.w)for(var i=0;i<N;i++)if(P.live[i])P.y[i]+=sp;
if(keys.s)for(var i=0;i<N;i++)if(P.live[i])P.y[i]-=sp;
if(keys["+"])cam.dist=Math.max(90,cam.dist-160*dt);
if(keys["-"])cam.dist=Math.min(900,cam.dist+160*dt);}
render();
frames++;acc+=dt;
if(acc>1){fps=frames/acc;frames=0;acc=0;}
}
requestAnimationFrame(tick);

addEventListener("keydown",function(e){var k=e.key.toLowerCase();keys[k]=1;
if(k===" "){e.preventDefault();burst(60);}
if(k==="p")paused=!paused;});
addEventListener("keyup",function(e){keys[e.key.toLowerCase()]=0;});

function burst(n){
var made=0;
for(var i=0;i<N&&made<n;i++){
if(P.live[i])continue;
P.x[i]=(Math.random()-0.5)*140;P.y[i]=(Math.random()-0.5)*140;P.z[i]=(Math.random()-0.5)*140;
P.tag[i]=Math.random()*COL.length|0;P.live[i]=1;made++;}
}

document.getElementById("bPause").onclick=function(){paused=!paused;};
document.getElementById("bSpawn").onclick=function(){burst(60);};
document.getElementById("bClear").onclick=function(){P.live.fill(0);};
document.getElementById("bSum").onclick=function(){
document.getElementById("status").textContent="sum "+checksum();};

document.getElementById("status").textContent="running";
window.__main=1;
</script>
</body>
</html>