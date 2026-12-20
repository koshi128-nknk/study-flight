(()=>{
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0"),hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const SEATS=["暗記","問題演習","読解・ノート","レポート・作文"],KEYS=Object.keys(AP);
let S={at:"HND",to:"CTS",dur:25,seat:0,goal:"",log:[],stamps:{},hm:null,rand:false};
try{Object.assign(S,JSON.parse(localStorage.getItem("sf2")||"{}"))}catch(e){}
if(!AP[S.at])S.at="HND";
const save=()=>{try{localStorage.setItem("sf2",JSON.stringify(S))}catch(e){}};
const pos=k=>[AP[k][2],AP[k][1]],R=Math.PI/180;

function gc(a,b,f){
  const lon1=a[0]*R,lat1=a[1]*R,lon2=b[0]*R,lat2=b[1]*R;
  const d=2*Math.asin(Math.sqrt(Math.sin((lat2-lat1)/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin((lon2-lon1)/2)**2));
  if(d<1e-9)return a;
  const A=Math.sin((1-f)*d)/Math.sin(d),B=Math.sin(f*d)/Math.sin(d);
  const x=A*Math.cos(lat1)*Math.cos(lon1)+B*Math.cos(lat2)*Math.cos(lon2);
  const y=A*Math.cos(lat1)*Math.sin(lon1)+B*Math.cos(lat2)*Math.sin(lon2);
  const z=A*Math.sin(lat1)+B*Math.sin(lat2);
  return[Math.atan2(y,x)/R,Math.atan2(z,Math.hypot(x,y))/R];
}
function brg(a,b){
  const lon1=a[0]*R,lat1=a[1]*R,lon2=b[0]*R,lat2=b[1]*R,dl=lon2-lon1;
  const y=Math.sin(dl)*Math.cos(lat2);
  const x=Math.cos(lat1)*Math.sin(lat2)-Math.sin(lat1)*Math.cos(lat2)*Math.cos(dl);
  return (Math.atan2(y,x)/R+360)%360;
}
function km(a,b){
  const lon1=a[0]*R,lat1=a[1]*R,lon2=b[0]*R,lat2=b[1]*R;
  const h=Math.sin((lat2-lat1)/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin((lon2-lon1)/2)**2;
  return 2*6371*Math.asin(Math.min(1,Math.sqrt(h)));
}

// 時刻ごとの見た目 [明るさ,彩度,セピア,色相,コントラスト, 色味RGBA(4), もやRGB(3), 街明かり・星空強度]
const NI=[.42,.72,0,195,1.18,6,12,68,.25,8,14,42,1],DY=[1.05,1.12,0,0,1,0,0,0,0,188,216,245,0];
const KF=[[0,NI],[5,NI],[6.5,[.85,1.08,.2,-8,1.05,255,155,95,.1,255,180,130,.25]],[8,[1.06,1.15,.1,0,1,255,170,90,.06,255,217,176,0]],[10,DY],[15.5,DY],
  [17.5,[.88,1.3,.22,-12,1.04,255,100,60,.12,255,160,105,.15]],[19,[.58,1,.12,60,1.1,60,28,75,.2,65,40,80,.65]],[20.5,NI],[24,NI]];
function hourNow(){if(S.hm==null){const d=new Date();return d.getHours()+d.getMinutes()/60}return S.hm/60}
function look(h){const i=Math.max(1,KF.findIndex(k=>k[0]>h)),[a,x]=KF[i-1],[b,y]=KF[i],t=(h-a)/(b-a);return x.map((n,j)=>n+(y[j]-n)*t)}

let F=null,P=null,pure=false,uiTimer,rafId=0,wl,endArm=0,mapReady=false,lastLinePct=-1;

const map=new maplibregl.Map({
  container:"map",
  style:{
    version:8,
    sources:{
      gsiPhoto:{
        type:"raster",
        tiles:["https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg"],
        tileSize:256,
        maxzoom:18
      },
      cityLights:{
        type:"raster",
        tiles:["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg"],
        tileSize:256,
        maxzoom:8
      },
      routeLine:{
        type:"geojson",
        data:{type:"FeatureCollection",features:[]}
      },
      doneLine:{
        type:"geojson",
        data:{type:"FeatureCollection",features:[]}
      },
      airportsPt:{
        type:"geojson",
        data:{type:"FeatureCollection",features:[]}
      }
    },
    layers:[
      {id:"gsi-photo-layer",type:"raster",source:"gsiPhoto",paint:{"raster-opacity":1}},
      {id:"city-lights-layer",type:"raster",source:"cityLights",paint:{"raster-opacity":0}},
      {
        id:"route-line-layer",
        type:"line",
        source:"routeLine",
        paint:{"line-color":"#ffffff","line-width":3,"line-opacity":0.8,"line-dasharray":[2,4]}
      },
      {
        id:"done-line-layer",
        type:"line",
        source:"doneLine",
        paint:{"line-color":"#5b9bff","line-width":5,"line-opacity":0.95}
      },
      {
        id:"airports-layer",
        type:"circle",
        source:"airportsPt",
        paint:{
          "circle-radius":["get","r"],
          "circle-color":["get","c"],
          "circle-stroke-color":"#ffffff",
          "circle-stroke-width":2,
          "circle-opacity":0.95
        }
      }
    ]
  },
  center:[137.5,35.5],
  zoom:4.6,
  pitch:0,
  bearing:0
});

const PLANE_SVG='<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
const planeEl=document.createElement("div");
planeEl.className="plane";
planeEl.style.pointerEvents="none";
planeEl.style.zIndex="4";
planeEl.innerHTML=PLANE_SVG;
const planeMarker=new maplibregl.Marker({element:planeEl}).setLngLat(pos(S.at)).addTo(map);

function applyLook(){
  const v=look(hourNow()),st=document.body.style;
  st.setProperty("--bf",`brightness(${v[0].toFixed(3)}) saturate(${v[1].toFixed(3)}) sepia(${v[2].toFixed(3)}) hue-rotate(${v[3].toFixed(1)}deg) contrast(${v[4].toFixed(3)})`);
  st.setProperty("--tint",`rgba(${v[5]|0},${v[6]|0},${v[7]|0},${v[8].toFixed(3)})`);
  st.setProperty("--haze",`rgb(${v[9]|0},${v[10]|0},${v[11]|0})`);
  const spaceEl=$("spaceOverlay");
  if(spaceEl){
    // 昼（v[12]が0付近）は星・宇宙暗転を出さず、夕方〜夜にかけてだけ暗くして星を出す
    spaceEl.style.opacity=Math.max(0,Math.min(1,v[12])).toFixed(3);
  }
  if(mapReady && map.getLayer("city-lights-layer")){
    map.setPaintProperty("city-lights-layer","raster-opacity",v[12]>.05 ? Math.min(1,v[12]) : 0);
  }
}

function styleMk(){
  if(!mapReady)return;
  const src=map.getSource("airportsPt");
  if(!src)return;
  const activeFrom=F?F.from:S.at;
  const activeTo=F?F.to:S.to;
  src.setData({
    type:"FeatureCollection",
    features:KEYS.map(k=>{
      const isAt=k===activeFrom,isTo=k===activeTo;
      return{
        type:"Feature",
        geometry:{type:"Point",coordinates:pos(k)},
        properties:{
          code:k,
          name:AP[k][0]+"空港",
          r:isAt||isTo?9:5,
          c:isAt?"#4ade80":isTo?"#ffb84d":"#7aa7ff"
        }
      };
    })
  });
}

function updateDoneLine(a,b,p){
  if(!mapReady)return;
  const q=Math.round(p*200);
  if(q===lastLinePct)return;
  lastLinePct=q;
  const doneSrc=map.getSource("doneLine");
  if(!doneSrc)return;
  const coords=p>0 ? Array.from({length:41},(_,i)=>gc(a,b,p*i/40)) : [a];
  doneSrc.setData({
    type:"FeatureCollection",
    features:[{type:"Feature",geometry:{type:"LineString",coordinates:coords},properties:{}}]
  });
}

function placePlane(p){
  const a=pos(F?F.from:S.at),b=pos(F?F.to:S.to);
  const c=gc(a,b,p);
  const ang=brg(gc(a,b,Math.max(0,p-.005)),gc(a,b,Math.min(1,p+.005)));
  planeMarker.setLngLat(c);
  if(planeEl.firstChild){
    planeEl.firstChild.style.transform=`rotate(${ang.toFixed(1)}deg)`;
  }
  updateDoneLine(a,b,p);
}

function drawRoute(f,t){
  lastLinePct=-1;
  const a=pos(f),b=pos(t);
  if(mapReady){
    const routeSrc=map.getSource("routeLine");
    if(routeSrc){
      routeSrc.setData({
        type:"FeatureCollection",
        features:[{
          type:"Feature",
          geometry:{type:"LineString",coordinates:Array.from({length:81},(_,i)=>gc(a,b,i/80))},
          properties:{}
        }]
      });
    }
  }
  placePlane(0);
}

function route(){drawRoute(S.at,S.to);styleMk();fit()}

function fit(){
  if(!mapReady)return;
  const a=pos(S.at),b=pos(S.to);
  const minLng=Math.min(a[0],b[0]),maxLng=Math.max(a[0],b[0]);
  const minLat=Math.min(a[1],b[1]),maxLat=Math.max(a[1],b[1]);
  const w=innerWidth<700;
  map.fitBounds([[minLng,minLat],[maxLng,maxLat]],{
    padding:{
      top:w?40:50,
      bottom:w?Math.min($("panel").offsetHeight,innerHeight*.58)+30:50,
      left:w?35:430,
      right:w?35:50
    },
    maxZoom:8.5,
    duration:800
  });
}

function applyTod(){applyLook()}
function cls(){document.body.className=[F&&"flying",pure&&"pure",F&&F.win&&"win",F&&F.hid&&!F.rev&&"mystery"].filter(Boolean).join(" ")}

/* ---- camera: requestAnimationFrame でなめらかに追従 ---- */
map.on("zoomstart",()=>{if(F&&!F.busy)F.pin=true});
map.on("zoomend",()=>{if(F&&!F.busy&&F.pin){F.pin=false;F.zb=Math.max(4,Math.min(15,F.zb+map.getZoom()-F.lz))}});

function cam(p){
  if(!F||!mapReady||F.pin)return;
  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p);
  let z=F.zb;
  if(p<.06)z+=(1-p/.06)**2*3.5;
  else if(p>.9)z+=((p-.9)/.1)**2*3.5;
  z=Math.min(16,z);
  const heading=brg(gc(a,b,Math.max(0,p-.005)),gc(a,b,Math.min(1,p+.005)));
  F.busy=true;
  F.lz=z;
  map.jumpTo({
    center:c,
    zoom:z,
    pitch:F.win?55:0,
    bearing:F.win?heading:0
  });
  F.busy=false;
}

map.on("click","airports-layer",e=>{
  const feat=e.features && e.features[0];
  const k=feat && feat.properties && feat.properties.code;
  if(k && !F && k!==S.at){
    S.to=k;save();ui();route();
  }
});

map.on("load",()=>{
  mapReady=true;
  styleMk();
  drawRoute(F?F.from:S.at,F?F.to:S.to);
  applyLook();
  if(!F)fit();
});

/* ---- home UI ---- */
function opts(){
  const o=KEYS.map(k=>`<option value="${k}">${AP[k][0]}（${k}）</option>`).join("");
  $("from").innerHTML=o;$("to").innerHTML=o;
  $("seats").innerHTML=SEATS.map((s,i)=>`<button data-s="${i}">${s}</button>`).join("");
  $("goal").value=S.goal;
}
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

function frameLoop(){
  if(!F)return;
  const e=el(),p=Math.min(1,e/F.total);
  if(F.hid&&!F.rev&&p>.9){F.rev=true;$("route").textContent=routeTxt();cls()}
  placePlane(p);
  cam(p);
  if(p>=1){
    land();
    return;
  }
  rafId=requestAnimationFrame(frameLoop);
}

function start(){
  F={from:P.from,to:P.to,hid:P.hid,rev:false,total:S.dur*6e4,acc:0,t0:Date.now(),run:true,seat:S.seat,goal:S.goal,min:S.dur,win:true,zb:8.5,pin:false};
  $("pass").classList.add("hide");pure=false;map.dragPan.disable();
  drawRoute(F.from,F.to);styleMk();cls();applyTod();map.resize();
  $("route").textContent=routeTxt();$("goalTxt").textContent=F.goal?"目標：「"+F.goal+"」":"";
  $("bWin").textContent="地図表示";$("bPause").textContent="一時停止";$("bEnd").textContent="終了";
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(e){}
  clearInterval(uiTimer);
  uiTimer=setInterval(tickUi,250);
  tickUi();
  cancelAnimationFrame(rafId);
  rafId=requestAnimationFrame(frameLoop);
}

function tickUi(){
  if(!F)return;
  const e=el(),p=Math.min(1,e/F.total),left=Math.max(0,F.total-e),s=Math.ceil(left/1000);
  $("time").textContent=pad(Math.floor(s/60))+":"+pad(s%60);$("prog").style.width=p*100+"%";$("pct").textContent=Math.floor(p*100)+"%";
  $("eta").textContent=hm(new Date(Date.now()+left));
  $("phase").textContent=!F.run?"一時停止中":p<.06?"離陸":p<.2?"上昇中":p<.88?"巡航中":p<.97?"降下中":"着陸態勢";
  if(S.hm==null&&Math.floor(e/10000)!==F.lk){F.lk=Math.floor(e/10000);applyLook()}
  document.title=(F.run?"✈ ":"⏸ ")+$("time").textContent;
}

function stop(){
  clearInterval(uiTimer);
  cancelAnimationFrame(rafId);
  try{wl&&wl.release()}catch(e){}
  sound(false);
  document.title="StudyFlight";
}

function cleanup(){
  F=null;pure=false;cls();
  map.dragPan.enable();
  map.setPitch(0);map.setBearing(0);
  styleMk();applyTod();map.resize();ui();route();
}

function land(){
  stop();chime();
  const isNew=!S.stamps[F.to],d=Math.round(km(pos(F.from),pos(F.to)));S.stamps[F.to]=(S.stamps[F.to]||0)+1;
  S.log.push({d:new Date().toDateString(),min:F.min,seat:F.seat,goal:F.goal,from:F.from,to:F.to,km:d});if(S.log.length>500)S.log.shift();
  S.at=F.to;S.to=F.from;save();
  $("landInfo").textContent=`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${d.toLocaleString()} km ・ ${SEATS[F.seat]} ${F.min}分`;
  $("landStamp").textContent=isNew?`🎉 新しいスタンプを獲得！（${AP[F.to][0]}）`:`スタンプ ${AP[F.to][0]} ×${S.stamps[F.to]}`;
  cleanup();$("landed").classList.remove("hide");
}

$("bPause").onclick=()=>{
  if(!F)return;
  if(F.run){F.acc+=Date.now()-F.t0;F.run=false;$("bPause").textContent="再開"}
  else{F.t0=Date.now();F.run=true;$("bPause").textContent="一時停止"}
  tickUi();
};
$("bEnd").onclick=()=>{
  if(!F)return;
  if(Date.now()<endArm){stop();cleanup();return}
  endArm=Date.now()+3000;$("bEnd").textContent="もう一度で中断";
  setTimeout(()=>{if(F)$("bEnd").textContent="終了"},3000);
};
$("bPure").onclick=e=>{e.stopPropagation();pure=!pure;cls()};
$("bWin").onclick=()=>{
  if(!F)return;
  F.win=!F.win;F.zb=F.win?8.5:6.5;cls();map.resize();
  $("bWin").textContent=F.win?"地図表示":"窓表示";
  cam(Math.min(1,el()/F.total));
};
$("bZm").onclick=()=>{if(!F)return;F.zb=Math.max(4,F.zb-1);cam(Math.min(1,el()/F.total))};
$("bZp").onclick=()=>{if(!F)return;F.zb=Math.min(15,F.zb+1);cam(Math.min(1,el()/F.total))};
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
