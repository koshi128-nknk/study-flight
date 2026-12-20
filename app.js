(()=>{
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0"),hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const SEATS=["暗記","問題演習","読解・ノート","レポート・作文"],KEYS=Object.keys(AP);
let S={at:"HND",to:"CTS",dur:25,seat:0,goal:"",log:[],stamps:{},hm:null,rand:false};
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
// 時刻ごとの見た目 [明るさ,彩度,セピア,色相,コントラスト, 色味RGBA(4), もやRGB(3), 街明かり]
const NI=[.3,.6,0,190,1.3,5,10,60,.3,7,12,38,1],DY=[1,1.1,0,0,1,0,0,0,0,188,216,245,0];
const KF=[[0,NI],[5,NI],[6.5,[.6,1,.4,-10,1.1,255,140,90,.18,255,170,120,.5]],[8,[1.05,1.2,.2,0,1,255,160,80,.12,255,217,176,0]],[10,DY],[15.5,DY],
  [17.5,[.8,1.5,.35,-15,1,255,80,50,.18,255,154,98,.1]],[19,[.5,1,.15,90,1.15,80,30,80,.25,90,50,90,.6]],[20.5,NI],[24,NI]];
function hourNow(){if(S.hm==null){const d=new Date();return d.getHours()+d.getMinutes()/60}return S.hm/60}
function look(h){const i=Math.max(1,KF.findIndex(k=>k[0]>h)),[a,x]=KF[i-1],[b,y]=KF[i],t=(h-a)/(b-a);return x.map((n,j)=>n+(y[j]-n)*t)}
function applyLook(){
  const v=look(hourNow()),st=document.body.style;
  st.setProperty("--bf",`brightness(${v[0]}) saturate(${v[1]}) sepia(${v[2]}) hue-rotate(${v[3]}deg) contrast(${v[4]})`);
  st.setProperty("--tint",`rgba(${v[5]|0},${v[6]|0},${v[7]|0},${v[8]})`);st.setProperty("--haze",`rgb(${v[9]|0},${v[10]|0},${v[11]|0})`);
  if(F&&v[12]>.02){if(!map.hasLayer(lights))lights.addTo(map);lights.setOpacity(v[12])}else if(map.hasLayer(lights))map.removeLayer(lights)}

/* ---- map ---- */
const map=L.map("map",{zoomControl:false,zoomSnap:0,touchZoom:"center",scrollWheelZoom:"center",doubleClickZoom:"center"}).fitBounds([[24,123],[45.6,146]]);
const lights=L.tileLayer("https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg",{maxNativeZoom:8,maxZoom:18,className:"lights",zIndex:2,attribution:"NASA GIBS"});
(async()=>{
  const o={maxZoom:18,className:"base",zIndex:1,updateWhenIdle:false,keepBuffer:4};
  if(typeof GOOGLE_MAPS_KEY==="string"&&GOOGLE_MAPS_KEY){try{
    const j=await(await fetch("https://tile.googleapis.com/v1/createSession?key="+GOOGLE_MAPS_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mapType:"satellite",language:"ja-JP",region:"JP"})})).json();
    if(!j.session)throw 0;L.tileLayer(`https://tile.googleapis.com/v1/2dtiles/{z}/{x}/{y}?session=${j.session}&key=${GOOGLE_MAPS_KEY}`,{...o,maxZoom:19,attribution:"© Google"}).addTo(map);return}catch(e){console.warn("Google tiles failed, using Esri")}}
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{...o,attribution:"Tiles © Esri"}).addTo(map);
})();
let F=null,P=null,pure=false,line,done,plane,timer,wl,endArm=0;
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
function drawRoute(f,t){
  [line,done].forEach(l=>l&&map.removeLayer(l));
  const a=pos(f),b=pos(t);
  line=L.polyline(Array.from({length:81},(_,i)=>gc(a,b,i/80)),{color:"#fff",weight:3,opacity:.8,dashArray:"2 10",lineCap:"round"}).addTo(map);
  done=L.polyline([a],{color:"#5b9bff",weight:5}).addTo(map);placePlane(0);
}
function route(){drawRoute(S.at,S.to);styleMk();fit()}
function fit(){const w=innerWidth<700;
  map.flyToBounds(L.latLngBounds([pos(S.at),pos(S.to)]).pad(.15),{paddingTopLeft:w?[30,30]:[420,40],paddingBottomRight:w?[30,Math.min($("panel").offsetHeight,innerHeight*.62)+20]:[40,40],duration:1.2,maxZoom:9})}
function applyTod(){applyLook()}
function cls(){document.body.className=[F&&"flying",pure&&"pure",F&&F.win&&"win",F&&F.hid&&!F.rev&&"mystery"].filter(Boolean).join(" ")}

/* ---- camera: 飛行機を常に中心に追従 ---- */
map.on("zoomstart",()=>{if(F&&!F.busy)F.pin=true});
map.on("zoomend",()=>{if(F&&!F.busy&&F.pin){F.pin=false;F.zb=Math.max(5,Math.min(15,F.zb+map.getZoom()-F.lz))}});
function cam(p){
  if(F.pin)return;
  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p);
  let z=F.zb;if(p<.06)z+=(1-p/.06)**2*4;else if(p>.9)z+=((p-.9)/.1)**2*4;   // 離陸・着陸でズーム
  z=Math.min(16,z);F.busy=true;F.lz=z;map.setView(c,z,{animate:false});F.busy=false;
  if(F.win){const h=brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01)));
    $("map").style.transform=`perspective(900px) translateY(16vh) rotateX(50deg) rotateZ(${-h}deg)`}
}

/* ---- home UI ---- */
function opts(){const o=KEYS.map(k=>`<option value="${k}">${AP[k][0]}（${k}）</option>`).join("");$("from").innerHTML=o;$("to").innerHTML=o;
  $("seats").innerHTML=SEATS.map((s,i)=>`<button data-s="${i}">${s}</button>`).join("");
  $("goal").value=S.goal}
function ui(){
  if(S.to===S.at)S.to=KEYS.find(k=>k!==S.at);
  $("from").value=S.at;$("to").value=S.to;$("to").disabled=S.rand;$("rand").checked=S.rand;
  $("info").textContent=(S.rand?"行き先は着陸まで秘密です":`約${Math.round(km(pos(S.at),pos(S.to))).toLocaleString()} km`)+` ・ 到着予定 ${hm(new Date(Date.now()+S.dur*6e4))}${S.rand?"":"　※地図の空港タップでも目的地を変更できます"}`;
  $("dur").value=S.dur;$("dur").style.setProperty("--p",(S.dur-5)/175*100+"%");$("durTxt").textContent=S.dur+"分";
  document.querySelectorAll("#pre button").forEach(b=>b.classList.toggle("on",+b.dataset.d===S.dur));
  document.querySelectorAll("#seats button").forEach(b=>b.classList.toggle("on",+b.dataset.s===S.seat));
  const nd=new Date(),m=S.hm==null?nd.getHours()*60+Math.floor(nd.getMinutes()/15)*15:S.hm,tx=pad(Math.floor(m/60))+":"+pad(m%60)+(S.hm==null?"（今）":"");
  $("hr").value=m;$("hr2").value=m;$("hrTxt").textContent=tx;$("hrTxt2").textContent=tx;$("hr").style.setProperty("--p",m/1439*100+"%");$("hr2").style.setProperty("--p",m/1439*100+"%");
  const t=new Date().toDateString(),tot=S.log.reduce((a,l)=>a+l.min,0);
  $("sToday").textContent=S.log.filter(l=>l.d===t).reduce((a,l)=>a+l.min,0);$("sCount").textContent=S.log.length;$("sHours").textContent=(tot/60).toFixed(1);
}
$("from").onchange=e=>{S.at=e.target.value;save();ui();route()};
$("to").onchange=e=>{S.to=e.target.value;save();ui();route()};
$("rand").onchange=e=>{S.rand=e.target.checked;save();ui()};
$("dur").oninput=e=>{S.dur=+e.target.value;save();ui()};
$("pre").onclick=e=>{if(e.target.dataset.d){S.dur=+e.target.dataset.d;save();ui()}};
$("seats").onclick=e=>{if(e.target.dataset.s){S.seat=+e.target.dataset.s;save();ui()}};
const setHm=v=>{S.hm=v;save();ui();applyLook()};
$("hr").oninput=e=>setHm(+e.target.value);$("hr2").oninput=e=>setHm(+e.target.value);$("hrNow").onclick=()=>setHm(null);
$("hrp").onclick=e=>{if(e.target.dataset.h)setHm(+e.target.dataset.h)};
$("goal").oninput=e=>{S.goal=e.target.value;save()};

/* ---- boarding pass ---- */
function showPass(){
  const others=KEYS.filter(k=>k!==S.at),to=S.rand?others[Math.floor(Math.random()*others.length)]:S.to;
  P={from:S.at,to,hid:S.rand};
  const seat=(8+Math.floor(Math.random()*30))+"ABCD"[S.seat];
  $("pF").textContent=P.from;$("pFn").textContent=AP[P.from][0];$("pT").textContent=P.hid?"???":P.to;$("pTn").textContent=P.hid?"おまかせ":AP[P.to][0];
  $("pMeta").innerHTML=`<div><small>FLIGHT</small>SF${100+Math.floor(Math.random()*900)}</div><div><small>SEAT</small>${seat}</div><div><small>時間</small>${S.dur}分</div><div><small>到着予定</small>${hm(new Date(Date.now()+S.dur*6e4))}</div>`;
  $("pSeat").innerHTML=`<small>${SEATS[S.seat]}</small><b style="font-size:1.8rem">${seat}</b>`;
  $("landed").classList.add("hide");$("ticket").classList.remove("tear");$("pass").classList.remove("hide");
}
$("board").onclick=showPass;$("again").onclick=showPass;$("pBack").onclick=()=>$("pass").classList.add("hide");
$("tear").onclick=()=>{$("ticket").classList.add("tear");setTimeout(start,900)};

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
const routeTxt=()=>F.hid&&!F.rev?"行き先は着陸まで秘密 ・ "+SEATS[F.seat]:`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${SEATS[F.seat]}`;
function start(){
  F={from:P.from,to:P.to,hid:P.hid,rev:false,total:S.dur*6e4,acc:0,t0:Date.now(),run:true,seat:S.seat,goal:S.goal,min:S.dur,win:true,zb:9,pin:false};
  $("pass").classList.add("hide");pure=false;map.dragging.disable();
  drawRoute(F.from,F.to);cls();applyTod();map.invalidateSize({animate:false});
  $("route").textContent=routeTxt();$("goalTxt").textContent=F.goal?"目標：「"+F.goal+"」":"";
  $("bWin").textContent="地図表示";$("bPause").textContent="一時停止";$("bEnd").textContent="終了";
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(e){}
  clearInterval(timer);timer=setInterval(tick,50);tick();
}
function tick(){
  const e=el(),p=Math.min(1,e/F.total),left=Math.max(0,F.total-e),s=Math.ceil(left/1000);
  $("time").textContent=pad(Math.floor(s/60))+":"+pad(s%60);$("prog").style.width=p*100+"%";$("pct").textContent=Math.floor(p*100)+"%";
  $("eta").textContent=hm(new Date(Date.now()+left));
  $("phase").textContent=!F.run?"一時停止中":p<.06?"離陸":p<.2?"上昇中":p<.88?"巡航中":p<.97?"降下中":"着陸態勢";
  if(F.hid&&!F.rev&&p>.9){F.rev=true;$("route").textContent=routeTxt();cls()}
  if(S.hm==null&&Math.floor(e/10000)!==F.lk){F.lk=Math.floor(e/10000);applyLook()}placePlane(p);cam(p);document.title=(F.run?"✈ ":"⏸ ")+$("time").textContent;if(p>=1)land();
}
function stop(){clearInterval(timer);try{wl&&wl.release()}catch(e){}sound(false);document.title="StudyFlight"}
function cleanup(){F=null;pure=false;cls();$("map").style.transform="";map.dragging.enable();applyTod();map.invalidateSize({animate:false});ui();route()}
function land(){
  stop();chime();
  const isNew=!S.stamps[F.to],d=Math.round(km(pos(F.from),pos(F.to)));S.stamps[F.to]=(S.stamps[F.to]||0)+1;
  S.log.push({d:new Date().toDateString(),min:F.min,seat:F.seat,goal:F.goal,from:F.from,to:F.to,km:d});if(S.log.length>500)S.log.shift();
  S.at=F.to;S.to=F.from;save();   // 到着空港を保存
  $("landInfo").textContent=`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${d.toLocaleString()} km ・ ${SEATS[F.seat]} ${F.min}分`;
  $("landStamp").textContent=isNew?`🎉 新しいスタンプを獲得！（${AP[F.to][0]}）`:`スタンプ ${AP[F.to][0]} ×${S.stamps[F.to]}`;
  const to=F.to;cleanup();$("landed").classList.remove("hide");
}
$("bPause").onclick=()=>{if(F.run){F.acc+=Date.now()-F.t0;F.run=false;$("bPause").textContent="再開"}else{F.t0=Date.now();F.run=true;$("bPause").textContent="一時停止"}tick()};
$("bEnd").onclick=()=>{if(Date.now()<endArm){stop();cleanup();return}
  endArm=Date.now()+3000;$("bEnd").textContent="もう一度で中断";setTimeout(()=>{if(F)$("bEnd").textContent="終了"},3000)};
$("bPure").onclick=e=>{e.stopPropagation();pure=!pure;cls()};
$("bWin").onclick=()=>{F.win=!F.win;F.zb=F.win?9:7;$("map").style.transform="";cls();map.invalidateSize({animate:false});$("bWin").textContent=F.win?"地図表示":"窓表示";cam(Math.min(1,el()/F.total))};
$("bZm").onclick=()=>{F.zb=Math.max(5,F.zb-1);cam(Math.min(1,el()/F.total))};
$("bZp").onclick=()=>{F.zb=Math.min(15,F.zb+1);cam(Math.min(1,el()/F.total))};
let lt=0;document.addEventListener("click",()=>{if(pure){if(Date.now()-lt<350){pure=false;cls()}lt=Date.now()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&pure){pure=false;cls()}});
$("toHome").onclick=()=>$("landed").classList.add("hide");

/* ---- log / stamps ---- */
$("openLog").onclick=()=>{
  const tk=S.log.reduce((a,l)=>a+(l.km||0),0);
  $("lMiles").textContent=Math.round(tk*.621).toLocaleString();$("lCnt").textContent=S.log.length;$("lSt").textContent=Object.keys(S.stamps).length+"/"+KEYS.length;
  $("stamps").innerHTML=KEYS.map(k=>`<div class="st ${S.stamps[k]?"on":""}"><b>${k}</b>${AP[k][0]}${S.stamps[k]?`<i>×${S.stamps[k]}</i>`:""}</div>`).join("");
  $("logList").innerHTML=S.log.slice(-20).reverse().map(l=>{const d=new Date(l.d);return `<li><span>${d.getMonth()+1}/${d.getDate()} ${l.from?l.from+" → "+l.to:""}</span><span>${SEATS[l.seat]} ${l.min}分${l.km?" ・ "+l.km+"km":""}</span></li>`}).join("")||"<li>まだ記録がありません</li>";
  $("logv").classList.remove("hide")};
$("logX").onclick=()=>$("logv").classList.add("hide");

opts();ui();route();
})();
