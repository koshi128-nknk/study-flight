(()=>{
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0"),hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const SEATS=["暗記","問題演習","読解・ノート","レポート・作文"],KEYS=Object.keys(AP);
let S={at:"HND",to:"CTS",dur:25,seat:0,goal:"",log:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem("sf2")||"{}"))}catch(e){}
if(!AP[S.at])S.at="HND";
const save=()=>{try{localStorage.setItem("sf2",JSON.stringify(S))}catch(e){}};
const pos=k=>[AP[k][1],AP[k][2]],R=Math.PI/180;
function gc(a,b,f){const p1=a[0]*R,l1=a[1]*R,p2=b[0]*R,l2=b[1]*R,d=2*Math.asin(Math.sqrt(Math.sin((p2-p1)/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin((l2-l1)/2)**2));
  if(d<1e-9)return a;const A=Math.sin((1-f)*d)/Math.sin(d),B=Math.sin(f*d)/Math.sin(d);
  const x=A*Math.cos(p1)*Math.cos(l1)+B*Math.cos(p2)*Math.cos(l2),y=A*Math.cos(p1)*Math.sin(l1)+B*Math.cos(p2)*Math.sin(l2),z=A*Math.sin(p1)+B*Math.sin(p2);
  return[Math.atan2(z,Math.hypot(x,y))/R,Math.atan2(y,x)/R]}
function brg(a,b){const p1=a[0]*R,p2=b[0]*R,dl=(b[1]-a[1])*R;return Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/R}
const km=(a,b)=>L.latLng(a).distanceTo(L.latLng(b))/1000;

/* ---- map ---- */
const map=L.map("map",{zoomControl:false,zoomSnap:.25}).fitBounds([[24,123],[45.6,146]]);
(async()=>{
  if(typeof GOOGLE_MAPS_KEY==="string"&&GOOGLE_MAPS_KEY){try{
    const j=await(await fetch("https://tile.googleapis.com/v1/createSession?key="+GOOGLE_MAPS_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mapType:"satellite",language:"ja-JP",region:"JP"})})).json();
    if(!j.session)throw 0;
    L.tileLayer(`https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?session=${j.session}&key=${GOOGLE_MAPS_KEY}`,{maxZoom:19,attribution:"© Google"}).addTo(map);return}catch(e){console.warn("Google tiles failed, using Esri")}}
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:18,attribution:"Tiles © Esri"}).addTo(map);
})();
let F=null,line,done,plane,timer,wl,endArm=0;
const mk={};
KEYS.forEach(k=>{const m=L.circleMarker(pos(k),{radius:5,weight:2,color:"#fff",fillOpacity:.95}).addTo(map).bindTooltip(AP[k][0]+"空港",{direction:"top"});
  m.on("click",()=>{if(!F&&k!==S.at){S.to=k;save();ui();route()}});mk[k]=m});
const styleMk=()=>KEYS.forEach(k=>mk[k].setStyle(k===S.at?{radius:9,fillColor:"#4ade80"}:k===S.to?{radius:9,fillColor:"#ffb84d"}:{radius:5,fillColor:"#7aa7ff"}));
const PLANE='<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
function placePlane(p){
  const a=pos(F?F.from:S.at),b=pos(F?F.to:S.to),c=gc(a,b,p),ang=brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01)));
  if(!plane)plane=L.marker(c,{icon:L.divIcon({className:"plane",html:PLANE,iconSize:[48,48],iconAnchor:[24,24]}),interactive:false,zIndexOffset:1000}).addTo(map);
  plane.setLatLng(c);plane.getElement().firstChild.style.transform=`rotate(${ang}deg)`;
  done.setLatLngs(Array.from({length:41},(_,i)=>gc(a,b,p*i/40)));
}
function route(){
  [line,done].forEach(l=>l&&map.removeLayer(l));
  const a=pos(S.at),b=pos(S.to);
  line=L.polyline(Array.from({length:81},(_,i)=>gc(a,b,i/80)),{color:"#fff",weight:3,opacity:.8,dashArray:"2 10",lineCap:"round"}).addTo(map);
  done=L.polyline([a],{color:"#5b9bff",weight:5}).addTo(map);
  styleMk();placePlane(0);fit(false);
}
function fit(fl){const w=innerWidth<700;
  map.flyToBounds(L.latLngBounds([pos(S.at),pos(S.to)]).pad(.15),{paddingTopLeft:fl?[30,w?220:200]:w?[30,30]:[420,40],paddingBottomRight:fl?[30,100]:w?[30,Math.min($("panel").offsetHeight,innerHeight*.62)+20]:[40,40],duration:1.2,maxZoom:9})}

/* ---- home UI ---- */
function opts(){const o=KEYS.map(k=>`<option value="${k}">${AP[k][0]}（${k}）</option>`).join("");$("from").innerHTML=o;$("to").innerHTML=o;
  $("seats").innerHTML=SEATS.map((s,i)=>`<button data-s="${i}">${s}</button>`).join("");$("goal").value=S.goal}
function ui(){
  if(S.to===S.at)S.to=KEYS.find(k=>k!==S.at);
  $("from").value=S.at;$("to").value=S.to;
  $("info").textContent=`約${Math.round(km(pos(S.at),pos(S.to))).toLocaleString()} km ・ 到着予定 ${hm(new Date(Date.now()+S.dur*6e4))}　※地図上の空港をタップして目的地を変更できます`;
  $("dur").value=S.dur;$("dur").style.setProperty("--p",(S.dur-5)/175*100+"%");$("durTxt").textContent=S.dur+"分";
  document.querySelectorAll("#pre button").forEach(b=>b.classList.toggle("on",+b.dataset.d===S.dur));
  document.querySelectorAll("#seats button").forEach(b=>b.classList.toggle("on",+b.dataset.s===S.seat));
  const t=new Date().toDateString(),tot=S.log.reduce((a,l)=>a+l.min,0);
  $("sToday").textContent=S.log.filter(l=>l.d===t).reduce((a,l)=>a+l.min,0);$("sCount").textContent=S.log.length;$("sHours").textContent=(tot/60).toFixed(1);
}
$("from").onchange=e=>{S.at=e.target.value;save();ui();route()};
$("to").onchange=e=>{S.to=e.target.value;save();ui();route()};
$("dur").oninput=e=>{S.dur=+e.target.value;save();ui()};
$("pre").onclick=e=>{if(e.target.dataset.d){S.dur=+e.target.dataset.d;save();ui()}};
$("seats").onclick=e=>{if(e.target.dataset.s){S.seat=+e.target.dataset.s;save();ui()}};
$("goal").oninput=e=>{S.goal=e.target.value;save()};

/* ---- sound ---- */
let AC,gain,on=false;
function sound(v){try{
  if(v){AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
    if(!gain){const n=AC.sampleRate*4,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
      const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=b;s.loop=true;f.type="lowpass";f.frequency.value=700;gain=AC.createGain();s.connect(f);f.connect(gain);gain.connect(AC.destination);s.start()}
    gain.gain.value=$("vol").value/125}else if(gain)gain.gain.value=0;on=v}catch(e){on=false}
  $("bSound").textContent="環境音 "+(on?"ON":"OFF")}
$("bSound").onclick=()=>sound(!on);$("vol").oninput=e=>{if(on)gain.gain.value=e.target.value/125};
function chime(){try{AC=AC||new AudioContext();[660,880,1100].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.25;o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.start(t);o.stop(t+.7)})}catch(e){}}

/* ---- flight ---- */
const el=()=>F.acc+(F.run?Date.now()-F.t0:0);
function start(){
  F={from:S.at,to:S.to,total:S.dur*6e4,acc:0,t0:Date.now(),run:true,seat:S.seat,goal:S.goal,min:S.dur};
  document.body.className="flying";$("landed").classList.add("hide");
  $("route").textContent=`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${SEATS[F.seat]}`;$("goalTxt").textContent=F.goal?"目標：「"+F.goal+"」":"";
  $("bPause").textContent="一時停止";$("bEnd").textContent="終了";fit(true);
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(e){}
  clearInterval(timer);timer=setInterval(tick,250);tick();
}
function tick(){
  const e=el(),p=Math.min(1,e/F.total),left=Math.max(0,F.total-e),s=Math.ceil(left/1000);
  $("time").textContent=pad(Math.floor(s/60))+":"+pad(s%60);$("prog").style.width=p*100+"%";$("pct").textContent=Math.floor(p*100)+"%";
  $("eta").textContent=hm(new Date(Date.now()+left));
  $("phase").textContent=!F.run?"一時停止中":p<.06?"離陸":p<.2?"上昇中":p<.88?"巡航中":p<.97?"降下中":"着陸態勢";
  placePlane(p);document.title=(F.run?"✈ ":"⏸ ")+$("time").textContent;if(p>=1)land();
}
function stop(){clearInterval(timer);try{wl&&wl.release()}catch(e){}sound(false);document.title="StudyFlight"}
function land(){
  stop();chime();document.body.className="";
  S.log.push({d:new Date().toDateString(),min:F.min,seat:F.seat,goal:F.goal});if(S.log.length>500)S.log.shift();
  S.at=F.to;S.to=F.from;save();   // 到着空港を保存。次回はここが現在地
  $("landInfo").textContent=`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${SEATS[F.seat]} ${F.min}分`;$("landed").classList.remove("hide");
  F=null;ui();route();
}
$("board").onclick=start;$("again").onclick=start;
$("toHome").onclick=()=>$("landed").classList.add("hide");
$("bPause").onclick=()=>{if(F.run){F.acc+=Date.now()-F.t0;F.run=false;$("bPause").textContent="再開"}else{F.t0=Date.now();F.run=true;$("bPause").textContent="一時停止"}tick()};
$("bEnd").onclick=()=>{if(Date.now()<endArm){stop();F=null;document.body.className="";ui();route();return}
  endArm=Date.now()+3000;$("bEnd").textContent="もう一度で中断";setTimeout(()=>{if(F)$("bEnd").textContent="終了"},3000)};
$("bPure").onclick=e=>{e.stopPropagation();document.body.classList.toggle("pure")};
let lt=0;document.addEventListener("click",()=>{if(document.body.classList.contains("pure")){if(Date.now()-lt<350)document.body.classList.remove("pure");lt=Date.now()}});
addEventListener("keydown",e=>{if(e.key==="Escape")document.body.classList.remove("pure")});

opts();ui();route();
})();
