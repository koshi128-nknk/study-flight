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

// 朝・昼は明るく、夕方〜夜は暗くして星と雲海・翼の見え方を切り替える
// [mapBrightness, mapSaturate, starOp, wingBrightness, skyCss, cloudLight, cloudMid, cloudBase, cloudFrontBase]
const THEMES=[
  {h:0,  mb:0.42, ms:0.75, star:0.95, wb:0.35, sky:"linear-gradient(180deg,#020617 0%,#0f172a 55%,#1e293b 100%)", cl:"rgba(148,163,184,.35)", cm:"rgba(71,85,105,.35)", cb:"rgba(15,23,42,.55)", cfb:"rgba(30,41,59,.45)"},
  {h:5,  mb:0.48, ms:0.80, star:0.75, wb:0.42, sky:"linear-gradient(180deg,#0f172a 0%,#1e3a8a 60%,#475569 100%)", cl:"rgba(186,230,253,.45)", cm:"rgba(100,116,139,.45)", cb:"rgba(30,41,59,.55)", cfb:"rgba(51,65,85,.5)"},
  {h:6.5,mb:0.92, ms:1.10, star:0.15, wb:0.88, sky:"linear-gradient(180deg,#1d4ed8 0%,#f97316 68%,#fde68a 100%)", cl:"rgba(255,237,213,.92)", cm:"rgba(253,186,116,.78)", cb:"rgba(254,215,170,.72)", cfb:"rgba(255,247,237,.88)"},
  {h:8.5,mb:1.08, ms:1.15, star:0.00, wb:1.05, sky:"linear-gradient(180deg,#0284c7 0%,#38bdf8 55%,#e0f2fe 100%)", cl:"rgba(255,255,255,.96)", cm:"rgba(224,242,254,.86)", cb:"rgba(240,249,255,.82)", cfb:"rgba(255,255,255,.95)"},
  {h:12, mb:1.12, ms:1.18, star:0.00, wb:1.08, sky:"linear-gradient(180deg,#0369a1 0%,#38bdf8 52%,#f0f9ff 100%)", cl:"rgba(255,255,255,.98)", cm:"rgba(224,242,254,.88)", cb:"rgba(240,249,255,.85)", cfb:"rgba(255,255,255,.96)"},
  {h:15.5,mb:1.06,ms:1.12, star:0.00, wb:1.02, sky:"linear-gradient(180deg,#0284c7 0%,#60a5fa 58%,#fef3c7 100%)", cl:"rgba(255,251,235,.95)", cm:"rgba(254,243,199,.82)", cb:"rgba(254,249,195,.78)", cfb:"rgba(255,255,255,.92)"},
  {h:17.5,mb:0.86,ms:1.22, star:0.12, wb:0.84, sky:"linear-gradient(180deg,#1e1b4b 0%,#c2410c 58%,#fbbf24 100%)", cl:"rgba(254,215,170,.88)", cm:"rgba(251,146,60,.72)", cb:"rgba(124,45,18,.58)", cfb:"rgba(253,186,116,.68)"},
  {h:19, mb:0.56, ms:0.92, star:0.65, wb:0.48, sky:"linear-gradient(180deg,#090d16 0%,#1e1b4b 58%,#4c1d95 100%)", cl:"rgba(165,180,252,.42)", cm:"rgba(79,70,229,.35)", cb:"rgba(15,23,42,.62)", cfb:"rgba(30,27,75,.52)"},
  {h:20.5,mb:0.42, ms:0.75, star:0.95, wb:0.35, sky:"linear-gradient(180deg,#020617 0%,#0f172a 55%,#1e293b 100%)", cl:"rgba(148,163,184,.35)", cm:"rgba(71,85,105,.35)", cb:"rgba(15,23,42,.55)", cfb:"rgba(30,41,59,.45)"},
  {h:24, mb:0.42, ms:0.75, star:0.95, wb:0.35, sky:"linear-gradient(180deg,#020617 0%,#0f172a 55%,#1e293b 100%)", cl:"rgba(148,163,184,.35)", cm:"rgba(71,85,105,.35)", cb:"rgba(15,23,42,.55)", cfb:"rgba(30,41,59,.45)"}
];

function hourNow(){
  if(S.hm==null){const d=new Date();return d.getHours()+d.getMinutes()/60}
  return S.hm/60;
}
function lerp(a,b,t){return a+(b-a)*t}
function getTheme(h){
  const idx=Math.max(1,THEMES.findIndex(k=>k.h>h));
  const a=THEMES[idx-1],b=THEMES[idx];
  const t=Math.max(0,Math.min(1,(h-a.h)/(b.h-a.h)));
  const pick=t<.5?a:b;
  return{
    mb:lerp(a.mb,b.mb,t),
    ms:lerp(a.ms,b.ms,t),
    star:lerp(a.star,b.star,t),
    wb:lerp(a.wb,b.wb,t),
    sky:pick.sky,
    cl:pick.cl,
    cm:pick.cm,
    cb:pick.cb,
    cfb:pick.cfb
  };
}

let F=null,P=null,pure=false,uiTimer,rafId=0,wl,endArm=0,mapReady=false,lastLinePct=-1,lastCamUpdate=0;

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
      {
        id:"route-line-layer",
        type:"line",
        source:"routeLine",
        paint:{"line-color":"#ffffff","line-width":3,"line-opacity":0.85,"line-dasharray":[2,4]}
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
  zoom:5.2,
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
  const th=getTheme(hourNow());
  const st=document.body.style;
  st.setProperty("--bf",`brightness(${th.mb.toFixed(3)}) saturate(${th.ms.toFixed(3)})`);
  st.setProperty("--star-op",th.star.toFixed(3));
  st.setProperty("--wing-filter",`brightness(${th.wb.toFixed(3)})`);
  st.setProperty("--sky-bg",th.sky);
  st.setProperty("--cloud-light",th.cl);
  st.setProperty("--cloud-mid",th.cm);
  st.setProperty("--cloud-base",th.cb);
  st.setProperty("--cloud-front-base",th.cfb);
  const beacon=$("wingBeacon");
  if(beacon){
    beacon.setAttribute("opacity",th.star>0.25?"0.95":"0.35");
  }
}

function styleMk(){
  if(!mapReady)return;
  const src=map.getSource("airportsPt");
  if(!src)return;
  if(F){
    const pts=[F.from,F.to];
    src.setData({
      type:"FeatureCollection",
      features:pts.map(k=>{
        const isAt=k===F.from;
        return{
          type:"Feature",
          geometry:{type:"Point",coordinates:pos(k)},
          properties:{code:k,name:AP[k][0]+"空港",r:9,c:isAt?"#4ade80":"#ffb84d"}
        };
      })
    });
    return;
  }
  src.setData({
    type:"FeatureCollection",
    features:KEYS.map(k=>{
      const isAt=k===S.at,isTo=k===S.to;
      return{
        type:"Feature",
        geometry:{type:"Point",coordinates:pos(k)},
        properties:{code:k,name:AP[k][0]+"空港",r:isAt||isTo?9:5,c:isAt?"#4ade80":isTo?"#ffb84d":"#7aa7ff"}
      };
    })
  });
}

function updateDoneLine(a,b,p){
  if(!mapReady)return;
  const q=Math.round(p*100);
  if(q===lastLinePct)return;
  lastLinePct=q;
  const doneSrc=map.getSource("doneLine");
  if(!doneSrc)return;
  const coords=p>0 ? Array.from({length:31},(_,i)=>gc(a,b,p*i/30)) : [a];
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
          geometry:{type:"LineString",coordinates:Array.from({length:61},(_,i)=>gc(a,b,i/60))},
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
    maxZoom:7.5,
    duration:600
  });
}

function applyTod(){applyLook()}
function cls(){document.body.className=[F&&"flying",pure&&"pure",F&&F.win&&"win",F&&F.hid&&!F.rev&&"mystery"].filter(Boolean).join(" ")}

map.on("zoomstart",()=>{if(F&&!F.busy)F.pin=true});
map.on("zoomend",()=>{if(F&&!F.busy&&F.pin){F.pin=false;F.zb=Math.max(5.5,Math.min(12,F.zb+map.getZoom()-F.lz))}});

function cam(p,force=false){
  if(!F||!mapReady||F.pin)return;
  const now=performance.now();
  if(!force && now-lastCamUpdate<180)return;
  lastCamUpdate=now;

  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p);
  let z=F.zb;
  if(p<.05)z+=1.2*(1-p/.05);
  else if(p>.95)z+=1.2*((p-.95)/.05);
  z=Math.max(5.5,Math.min(12,z));

  const heading=F.win?brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01))):0;
  F.busy=true;
  F.lz=z;
  map.easeTo({
    center:c,
    zoom:z,
    pitch:F.win?42:0,
    bearing:heading,
    duration:220,
    easing:x=>x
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

let AC,gain,on=false;
function sound(v){try{
  if(v){AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume();
    if(!gain){const n=AC.sampleRate*4,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}
      const s=AC.createBufferSource(),f=AC.createBiquadFilter();s.buffer=b;s.loop=true;f.type="lowpass";f.frequency.value=700;gain=AC.createGain();s.connect(f);f.connect(gain);gain.connect(AC.destination);s.start()}
    gain.gain.value=$("vol").value/125}else if(gain)gain.gain.value=0;on=v}catch(e){on=false}
  $("bSound").textContent="環境音 "+(on?"ON":"OFF")}
$("bSound").onclick=()=>sound(!on);$("vol").oninput=e=>{if(on)gain.gain.value=e.target.value/125};
function chime(){try{AC=AC||new AudioContext();[660,880,1100].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.25;o.frequency.value=f;o.connect(g);g.connect(AC.destination);g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.6);o.start(t);o.stop(t+.7)})}catch(e){}}

const el=()=>F.acc+(F.run?Date.now()-F.t0:0);
const routeTxt=()=>F.hid&&!F.rev?"行き先は着陸まで秘密 ・ "+SEATS[F.seat]:`${AP[F.from][0]} → ${AP[F.to][0]} ・ ${SEATS[F.seat]}`;

function frameLoop(){
  if(!F)return;
  const e=el(),p=Math.min(1,e/F.total);
  if(F.hid&&!F.rev&&p>.9){F.rev=true;$("route").textContent=routeTxt();cls()}
  placePlane(p);
  cam(p);
  if(F.win){
    const bob=Math.sin(e/900)*4;
    document.body.style.setProperty("--wing-bob",bob.toFixed(1)+"px");
  }
  if(p>=1){
    land();
    return;
  }
  rafId=requestAnimationFrame(frameLoop);
}

function start(){
  F={from:P.from,to:P.to,hid:P.hid,rev:false,total:S.dur*6e4,acc:0,t0:Date.now(),run:true,seat:S.seat,goal:S.goal,min:S.dur,win:true,zb:7.2,pin:false};
  lastCamUpdate=0;
  $("pass").classList.add("hide");pure=false;map.dragPan.disable();
  drawRoute(F.from,F.to);styleMk();cls();applyTod();map.resize();
  $("route").textContent=routeTxt();$("goalTxt").textContent=F.goal?"目標：「"+F.goal+"」":"";
  $("bWin").textContent=F.win?"地図表示":"窓表示";$("bPause").textContent="一時停止";$("bEnd").textContent="終了";
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(e){}
  clearInterval(uiTimer);
  uiTimer=setInterval(tickUi,250);
  tickUi();
  cam(0,true);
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
  F.win=!F.win;F.zb=F.win?8.2:7.2;cls();map.resize();
  $("bWin").textContent=F.win?"地図表示":"窓表示";
  cam(Math.min(1,el()/F.total),true);
};
$("bZm").onclick=()=>{if(!F)return;F.zb=Math.max(5.5,F.zb-0.8);cam(Math.min(1,el()/F.total),true)};
$("bZp").onclick=()=>{if(!F)return;F.zb=Math.min(12,F.zb+0.8);cam(Math.min(1,el()/F.total),true)};
let lt=0;document.addEventListener("click",()=>{if(pure){if(Date.now()-lt<350){pure=false;cls()}lt=Date.now()}});
addEventListener("keydown",e=>{if(e.key==="Escape"&&pure){pure=false;cls()}});
$("toHome").onclick=()=>$("landed").classList.add("hide");

$("openLog").onclick=()=>{
  const tk=S.log.reduce((a,l)=>a+(l.km||0),0);
  $("lMiles").textContent=Math.round(tk*.621).toLocaleString();$("lCnt").textContent=S.log.length;$("lSt").textContent=Object.keys(S.stamps).length+"/"+KEYS.length;
  $("stamps").innerHTML=KEYS.map(k=>`<div class="st ${S.stamps[k]?"on":""}"><b>${k}</b>${AP[k][0]}${S.stamps[k]?`<i>×${S.stamps[k]}</i>`:""}</div>`).join("");
  $("logList").innerHTML=S.log.slice(-20).reverse().map(l=>{const d=new Date(l.d);return `<li><span>${d.getMonth()+1}/${d.getDate()} ${l.from?l.from+" → "+l.to:""}</span><span>${SEATS[l.seat]} ${l.min}分${l.km?" ・ "+l.km+"km":""}</span></li>`}).join("")||"<li>まだ記録がありません</li>";
  $("logv").classList.remove("hide")};
$("logX").onclick=()=>$("logv").classList.add("hide");

opts();ui();route();
})();
