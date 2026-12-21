(()=>{
const $=id=>document.getElementById(id),pad=n=>String(n).padStart(2,"0"),hm=d=>pad(d.getHours())+":"+pad(d.getMinutes());
const SEATS=["暗記","問題演習","読解・ノート","レポート・作文"],KEYS=Object.keys(AP);
let S={at:"KOJ",to:"KMI",dur:19,seat:0,goal:"",log:[],stamps:{},hm:null,rand:false,plateau:true,winStyle:"photo",hudColor:"#ffffff",hudHidden:false,autoHide:false};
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
function estMinutes(fromKey,toKey){
  const d=km(pos(fromKey),pos(toKey));
  return Math.max(15,Math.round(14+d/13));
}

const THEMES=[
  {h:0,  mb:0.45, ms:0.80, star:1.00, city:0.95, wb:0.38, dark:true,  sky:"linear-gradient(180deg,#030712 0%,#091326 52%,#111e38 100%)", cl:"rgba(148,163,184,.22)", cm:"rgba(51,65,85,.25)", cb:"rgba(9,13,22,.65)", cfb:"rgba(15,23,42,.55)"},
  {h:5,  mb:0.55, ms:0.85, star:0.75, city:0.65, wb:0.46, dark:true,  sky:"linear-gradient(180deg,#090d16 0%,#172554 58%,#334155 100%)", cl:"rgba(186,230,253,.38)", cm:"rgba(100,116,139,.40)", cb:"rgba(15,23,42,.55)", cfb:"rgba(30,41,59,.48)"},
  {h:6.5,mb:0.96, ms:1.10, star:0.12, city:0.15, wb:0.90, dark:false, sky:"linear-gradient(180deg,#1d4ed8 0%,#f97316 68%,#fde68a 100%)", cl:"rgba(255,237,213,.92)", cm:"rgba(253,186,116,.78)", cb:"rgba(254,215,170,.72)", cfb:"rgba(255,247,237,.88)"},
  {h:8.5,mb:1.08, ms:1.15, star:0.00, city:0.00, wb:1.04, dark:false, sky:"linear-gradient(180deg,#0284c7 0%,#38bdf8 55%,#bae6fd 100%)", cl:"rgba(255,255,255,.94)", cm:"rgba(226,232,240,.84)", cb:"rgba(241,245,249,.78)", cfb:"rgba(255,255,255,.92)"},
  {h:12, mb:1.12, ms:1.18, star:0.00, city:0.00, wb:1.08, dark:false, sky:"linear-gradient(180deg,#0369a1 0%,#0ea5e9 52%,#e0f2fe 100%)", cl:"rgba(255,255,255,.96)", cm:"rgba(241,245,249,.86)", cb:"rgba(248,250,252,.80)", cfb:"rgba(255,255,255,.95)"},
  {h:16.5,mb:0.95,ms:1.12, star:0.08, city:0.20, wb:0.86, dark:false, sky:"linear-gradient(180deg,#1e3a8a 0%,#ea580c 62%,#fbbf24 100%)", cl:"rgba(254,215,170,.90)", cm:"rgba(251,146,60,.74)", cb:"rgba(253,186,116,.68)", cfb:"rgba(255,237,213,.84)"},
  {h:18.5,mb:0.65,ms:0.95, star:0.55, city:0.75, wb:0.54, dark:true,  sky:"linear-gradient(180deg,#0f172a 0%,#4c1d95 52%,#c2410c 100%)", cl:"rgba(244,114,182,.42)", cm:"rgba(124,58,237,.35)", cb:"rgba(30,27,75,.65)", cfb:"rgba(49,46,129,.55)"},
  {h:20.5,mb:0.48,ms:0.82, star:0.95, city:0.92, wb:0.40, dark:true,  sky:"linear-gradient(180deg,#020617 0%,#0f172a 55%,#1e293b 100%)", cl:"rgba(148,163,184,.24)", cm:"rgba(51,65,85,.28)", cb:"rgba(9,13,22,.68)", cfb:"rgba(15,23,42,.58)"},
  {h:24, mb:0.45,ms:0.80, star:1.00, city:0.95, wb:0.38, dark:true,  sky:"linear-gradient(180deg,#030712 0%,#091326 52%,#111e38 100%)", cl:"rgba(148,163,184,.22)", cm:"rgba(51,65,85,.25)", cb:"rgba(9,13,22,.65)", cfb:"rgba(15,23,42,.55)"}
];
const lerp=(a,b,t)=>a+(b-a)*t;
function lerpRgba(a,b,t){
  const pa=a.match(/[\d.]+/g).map(Number),pb=b.match(/[\d.]+/g).map(Number);
  return `rgba(${Math.round(lerp(pa[0],pb[0],t))},${Math.round(lerp(pa[1],pb[1],t))},${Math.round(lerp(pa[2],pb[2],t))},${lerp(pa[3],pb[3],t).toFixed(2)})`;
}
function smoothstep(edge0, edge1, x){
  const t = Math.max(0, Math.min(1, (x - edge0) / ((edge1 - edge0) || 1)));
  return t * t * (3 - 2 * t);
}
function getTheme(mins){
  const h=mins/60;let i=0;while(i<THEMES.length-2 && THEMES[i+1].h<h)i++;
  const a=THEMES[i],b=THEMES[i+1],rawT=Math.max(0,Math.min(1,(h-a.h)/(b.h-a.h||1)));
  const t=rawT*rawT*(3-2*rawT);

  const duskBuild = smoothstep(15.2, 17.8, h) * (1 - smoothstep(18.0, 20.6, h));
  const dawnBuild = smoothstep(4.2, 6.2, h) * (1 - smoothstep(6.5, 8.5, h));
  const eveningAmt = Math.min(1, Math.max(duskBuild, dawnBuild * 0.85));

  const eveningToNight = smoothstep(17.5, 21.5, h);
  const nightToMorning = 1 - smoothstep(4.5, 7.5, h);
  const nightAmt = (h >= 17.5 || h <= 7.5) ? (h >= 17.5 ? eveningToNight : nightToMorning) : 0;

  const eOp = (0.48 * eveningAmt).toFixed(3);
  const eMid = (0.34 * eveningAmt).toFixed(3);
  const nTop = (0.52 * nightAmt).toFixed(3);
  const nBot = (0.76 * nightAmt).toFixed(3);

  const grad = `linear-gradient(180deg, rgba(15,23,42,${nTop}) 0%, rgba(194,65,12,${eMid}) 46%, rgba(251,146,60,${eOp}) 76%, rgba(2,6,23,${nBot}) 100%)`;
  const gradOp = Math.max(eveningAmt * 0.88, nightAmt * 0.92);

  const sepiaAmt = (0.34 * eveningAmt).toFixed(3);
  const satAmt = (1 + 0.42 * eveningAmt - 0.15 * nightAmt).toFixed(3);
  const hueAmt = (-12 * eveningAmt).toFixed(1);
  const brightAmt = (1 - 0.08 * eveningAmt - 0.32 * nightAmt).toFixed(3);
  const contrastAmt = (1 + 0.08 * nightAmt).toFixed(3);
  const winTone = (eveningAmt > 0.01 || nightAmt > 0.01)
    ? `sepia(${sepiaAmt}) saturate(${satAmt}) hue-rotate(${hueAmt}deg) brightness(${brightAmt}) contrast(${contrastAmt})`
    : "none";

  return{mb:lerp(a.mb,b.mb,t),ms:lerp(a.ms,b.ms,t),star:lerp(a.star,b.star,t),city:lerp(a.city,b.city,t),wb:lerp(a.wb,b.wb,t),dark:t<.5?a.dark:b.dark,sky:t<.5?a.sky:b.sky,cl:lerpRgba(a.cl,b.cl,t),cm:lerpRgba(a.cm,b.cm,t),cb:lerpRgba(a.cb,b.cb,t),cfb:lerpRgba(a.cfb,b.cfb,t),grad,gradOp,winTone};
}
function hourNow(){
  if(S.hm!=null)return S.hm;
  const d=new Date(),base=d.getHours()*60+d.getMinutes();
  return F?(base+Math.floor(el()/60000))%1440:base;
}

let ctlHidden=false,ctlTimer=null;
let F=null,P=null,pure=false,mapReady=false,uiTimer=null,rafId=null,endArm=0,wl=null,lastCamUpdate=0,lastLinePct=-1;
let appleMap=null,useApple=false,appleRouteOverlay=null,appleDoneOverlay=null,applePlaneAnnot=null,appleAnnots=[];
const planeEl=document.createElement("div");planeEl.className="plane";
planeEl.innerHTML='<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';

const map=new maplibregl.Map({
  container:"map",
  style:{version:8,sources:{satellite:{type:"raster",tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],tileSize:256,maxZoom:18,attribution:"© Esri"}},layers:[{id:"satellite",type:"raster",source:"satellite"}]},
  center:[137.5,35.5],zoom:5,minZoom:4,maxZoom:17,maxPitch:85
});
const planeMarker=new maplibregl.Marker({element:planeEl}).setLngLat([137.5,35.5]).addTo(map);
map.on("styledata",()=>{
  if(!map.getSource("routeLine")){
    map.addSource("routeLine",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"route-line",type:"line",source:"routeLine",paint:{"line-color":"#fff","line-width":2.5,"line-dasharray":[2,4],"line-opacity":.85}});
  }
  if(!map.getSource("doneLine")){
    map.addSource("doneLine",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"done-line",type:"line",source:"doneLine",paint:{"line-color":"#f59e0b","line-width":4.5,"line-opacity":.95}});
  }
  if(!map.getSource("contrail")){   // 飛行機雲（2本・後ろに向かって薄くなる）
    map.addSource("contrail",{type:"geojson",lineMetrics:true,data:{type:"FeatureCollection",features:[]}});
    [-3.5,3.5].forEach((off,i)=>map.addLayer({id:"contrail-"+i,type:"line",source:"contrail",layout:{"line-cap":"round"},paint:{"line-width":4,"line-offset":off,"line-blur":1.8,"line-gradient":["interpolate",["linear"],["line-progress"],0,"rgba(255,255,255,0)",.55,"rgba(255,255,255,.5)",1,"rgba(255,255,255,.95)"]}}));
  }
  if(!map.getSource("airportsPt")){
    map.addSource("airportsPt",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    map.addLayer({id:"airports-layer",type:"circle",source:"airportsPt",paint:{"circle-radius":["get","r"],"circle-color":["get","c"],"circle-stroke-width":2,"circle-stroke-color":"#fff"}});
  }
});

function toAppleCoords(coords){return coords.map(([lng,lat])=>new window.mapkit.Coordinate(lat,lng))}
function initAppleMaps(){
  if(!window.APPLE_MAPS_TOKEN || typeof window.APPLE_MAPS_TOKEN!=="string" || !window.APPLE_MAPS_TOKEN.trim())return;
  const host=document.createElement("div");host.id="appleMap";host.className="apple-map-host";
  document.body.insertBefore(host,$("map").nextSibling);
  const script=document.createElement("script");script.src="https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js";script.async=true;
  script.onload=()=>{
    if(!window.mapkit)return;
    window.mapkit.init({authorizationCallback:cb=>cb(window.APPLE_MAPS_TOKEN),language:"ja"});
    const th=getTheme(hourNow());
    appleMap=new window.mapkit.Map("appleMap",{
      center:new window.mapkit.Coordinate(35.5,137.5),
      showsCompass:window.mapkit.FeatureVisibility.Hidden,
      showsZoomControl:false,showsMapTypeControl:false,
      colorScheme:th.dark?window.mapkit.Map.ColorSchemes.Dark:window.mapkit.Map.ColorSchemes.Light
    });
    useApple=true;mapReady=true;$("map").style.display="none";
    styleMk();drawRoute(F?F.from:S.at,F?F.to:S.to);applyLook();if(!F)fit();
  };
  document.head.appendChild(script);
}

function applyLook(){
  const th=getTheme(hourNow()),st=document.body.style;
  st.setProperty("--bf",`brightness(${th.mb.toFixed(3)}) saturate(${th.ms.toFixed(3)})`);
  st.setProperty("--star-op",th.star.toFixed(3));
  st.setProperty("--tint",`rgba(4,9,26,${Math.max(0,Math.min(.7,1-th.mb)).toFixed(3)})`);
  st.setProperty("--city-op",th.city.toFixed(3));
  try{if(map.getLayer("lights"))map.setPaintProperty("lights","raster-opacity",F&&F.win?Math.min(.8,th.city*.85):0)}catch(e){}
  st.setProperty("--wing-filter",`brightness(${th.wb.toFixed(3)})`);
  st.setProperty("--plateau-op",S.plateau?"0.85":"0.00");
  st.setProperty("--sky-bg",th.sky);
  st.setProperty("--cloud-light",th.cl);st.setProperty("--cloud-mid",th.cm);
  st.setProperty("--cloud-base",th.cb);st.setProperty("--cloud-front-base",th.cfb);
  const beacon=$("wingBeacon");
  if(beacon)beacon.setAttribute("opacity",th.star>0.25?"0.95":"0.35");
  if(useApple && appleMap && window.mapkit && window.mapkit.Map && window.mapkit.Map.ColorSchemes){
    appleMap.colorScheme=th.dark?window.mapkit.Map.ColorSchemes.Dark:window.mapkit.Map.ColorSchemes.Light;
  }
}

function clearAppleAnnotations(){
  if(!useApple||!appleMap)return;
  if(appleAnnots.length){appleMap.removeAnnotations(appleAnnots);appleAnnots=[]}
}
function styleMk(){
  if(!mapReady)return;
  if(useApple && appleMap){
    clearAppleAnnotations();
    const list=F?[F.from,F.to]:KEYS;
    list.forEach(k=>{
      const [lng,lat]=pos(k);
      const isAt=k===S.at||(F&&k===F.from),isTo=k===S.to||(F&&k===F.to);
      const dot=document.createElement("button");
      dot.type="button";
      dot.style.cssText=`padding:2px 6px;border-radius:7px;border:1.5px solid #fff;background:${isAt?"#22c55e":isTo?"#f59e0b":"rgba(15,23,42,.85)"};color:${isTo?"#0b1220":"#fff"};font-weight:800;font-size:11px;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.5)`;
      dot.textContent=`✈ ${k}`;
      dot.onclick=()=>{if(!F && k!==S.at){S.to=k;save();ui();route()}};
      appleAnnots.push(new window.mapkit.Annotation(new window.mapkit.Coordinate(lat,lng),()=>dot));
    });
    appleMap.addAnnotations(appleAnnots);
    return;
  }
  const src=map.getSource("airportsPt");
  if(!src)return;
  const pts=F?[F.from,F.to]:KEYS;
  src.setData({type:"FeatureCollection",features:pts.map(k=>{
    const isAt=k===S.at||(F&&k===F.from),isTo=k===S.to||(F&&k===F.to);
    return{type:"Feature",geometry:{type:"Point",coordinates:pos(k)},properties:{code:k,r:isAt||isTo?9:5,c:isAt?"#22c55e":isTo?"#f59e0b":"#7aa7ff"}};
  })});
}
let appleContrail=null,lastCt=0,ctEmpty=true,lastFrame=0;
function altAt(p){const c=F?F.cruise:9000,ez=x=>x*x*(3-2*x);return p<.06?400+(c-400)*ez(p/.06):p>.9?400+(c-400)*ez(1-(p-.9)/.1):c}
function setContrail(coords){
  if(!coords.length&&ctEmpty)return;ctEmpty=!coords.length;
  if(useApple&&appleMap){
    if(appleContrail){appleMap.removeOverlay(appleContrail);appleContrail=null}
    if(coords.length>1){appleContrail=new window.mapkit.PolylineOverlay(toAppleCoords(coords),{style:new window.mapkit.Style({lineWidth:7,strokeColor:"#ffffff",lineOpacity:.55})});appleMap.addOverlay(appleContrail)}
    return;
  }
  const src=map.getSource("contrail");
  if(src)src.setData({type:"FeatureCollection",features:coords.length>1?[{type:"Feature",geometry:{type:"LineString",coordinates:coords},properties:{}}]:[]});
}
function updateContrail(a,b,p){   // 高度が上がると飛行機雲が伸びる（約0.35秒ごとに更新）
  if(!F||!mapReady)return;
  const now=performance.now();if(now-lastCt<350)return;lastCt=now;
  const k=Math.max(0,Math.min(1,(altAt(p)-4500)/3500)),dk=Math.max(1,km(a,b)),len=Math.min(p,70/dk)*k;
  setContrail(len>.003?Array.from({length:25},(_,i)=>gc(a,b,p-len+len*i/24)):[]);
}
function renderWin(p,force){   // 窓の景色は「経過時間から今の位置・高度・時刻」を計算して描く
  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p),hd=brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01))),alt=altAt(p);
  window.GEarth&&GEarth.update(c[1],c[0],hd,alt);
  window.GroundView&&GroundView.update(c[1],c[0],hd,alt,hourNow()/60,{cruise:F.cruise,zoom:1/(F.wz||1),force});
}
function updateDoneLine(a,b,p){
  if(!mapReady)return;
  const q=Math.round(p*100);
  if(q===lastLinePct)return;
  lastLinePct=q;
  const coords=p>0?Array.from({length:31},(_,i)=>gc(a,b,p*i/30)):[a];
  if(useApple && appleMap){
    if(appleDoneOverlay){appleMap.removeOverlay(appleDoneOverlay);appleDoneOverlay=null}
    if(coords.length>1){
      appleDoneOverlay=new window.mapkit.PolylineOverlay(toAppleCoords(coords),{style:new window.mapkit.Style({lineWidth:5,strokeColor:"#f59e0b",lineOpacity:0.95})});
      appleMap.addOverlay(appleDoneOverlay);
    }
    return;
  }
  const doneSrc=map.getSource("doneLine");
  if(doneSrc)doneSrc.setData({type:"FeatureCollection",features:[{type:"Feature",geometry:{type:"LineString",coordinates:coords},properties:{}}]});
}
function placePlane(p){
  const a=pos(F?F.from:S.at),b=pos(F?F.to:S.to),c=gc(a,b,p);
  const ang=brg(gc(a,b,Math.max(0,p-.005)),gc(a,b,Math.min(1,p+.005)));
  if(useApple && appleMap){
    if(applePlaneAnnot)appleMap.removeAnnotation(applePlaneAnnot);
    const el=document.createElement("div");el.className="plane";
    el.innerHTML=`<svg viewBox="0 0 24 24" style="transform:rotate(${ang.toFixed(1)}deg)"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>`;
    applePlaneAnnot=new window.mapkit.Annotation(new window.mapkit.Coordinate(c[1],c[0]),()=>el);
    appleMap.addAnnotation(applePlaneAnnot);
  }else{
    planeMarker.setLngLat(c);
    if(planeEl.firstChild)planeEl.firstChild.style.transform=`rotate(${ang.toFixed(1)}deg)`;
  }
  updateDoneLine(a,b,p);
}
function drawRoute(f,t){
  lastLinePct=-1;setContrail([]);
  const a=pos(f),b=pos(t),pts=Array.from({length:61},(_,i)=>gc(a,b,i/60));
  if(useApple && appleMap){
    if(appleRouteOverlay){appleMap.removeOverlay(appleRouteOverlay);appleRouteOverlay=null}
    appleRouteOverlay=new window.mapkit.PolylineOverlay(toAppleCoords(pts),{style:new window.mapkit.Style({lineWidth:3,strokeColor:"#ffffff",lineOpacity:0.85,lineDash:[2,4]})});
    appleMap.addOverlay(appleRouteOverlay);
  }else if(mapReady){
    const routeSrc=map.getSource("routeLine");
    if(routeSrc)routeSrc.setData({type:"FeatureCollection",features:[{type:"Feature",geometry:{type:"LineString",coordinates:pts},properties:{}}]});
  }
  placePlane(0);
}
function route(){drawRoute(S.at,S.to);styleMk();fit();positionRangeCircle()}
function fit(){
  if(!mapReady)return;
  const a=pos(S.at),b=pos(S.to);
  const minLng=Math.min(a[0],b[0]),maxLng=Math.max(a[0],b[0]),minLat=Math.min(a[1],b[1]),maxLat=Math.max(a[1],b[1]),w=innerWidth<700;
  if(useApple && appleMap){
    appleMap.setRegionAnimated(new window.mapkit.CoordinateRegion(
      new window.mapkit.Coordinate((minLat+maxLat)/2-(w?0.8:0),(minLng+maxLng)/2-(w?0:1.2)),
      new window.mapkit.CoordinateSpan(Math.max(2.5,(maxLat-minLat)*1.45),Math.max(2.5,(maxLng-minLng)*1.45))
    ),true);
    return;
  }
  map.fitBounds([[minLng,minLat],[maxLng,maxLat]],{
    padding:{top:w?40:50,bottom:w?Math.min($("panel").offsetHeight,innerHeight*.58)+30:50,left:w?35:430,right:w?35:50},
    maxZoom:7.5,duration:600
  });
}

let winOn=false;
function setWinView(on){
  if(!mapReady)return;
  try{
    ["route-line","done-line","airports-layer"].forEach(id=>map.getLayer(id)&&map.setLayoutProperty(id,"visibility",on?"none":"visible"));
    if(on){
      if(!map.getSource("dem"))map.addSource("dem",{type:"raster-dem",tiles:["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],encoding:"terrarium",tileSize:256,maxzoom:14});
      map.setTerrain({source:"dem",exaggeration:1.3});
    }else map.setTerrain(null);
  }catch(e){console.warn(e)}
  applyLook();
}
function cls(){
  document.body.className=[
    F&&"flying",pure&&"pure",F&&F.win&&"win",F&&F.hid&&!F.rev&&"mystery",
    S.hudHidden&&"hud-hidden",ctlHidden&&"ctl-hidden",S.winStyle==="cinema"?"win-cinema":"win-photo"
  ].filter(Boolean).join(" ");
  const wv=false;   // 窓表示中は地図を描かない（負荷軽減）if(wv!==winOn){winOn=wv;setWinView(wv)}
  document.body.style.setProperty("--hud-col",S.hudColor||"#ffffff");
}

map.on("zoomstart",()=>{if(F&&!F.busy)F.pin=true});
map.on("zoomend",()=>{if(F&&!F.busy&&F.pin){F.pin=false;F.zb=Math.max(5.5,Math.min(12,F.zb+map.getZoom()-F.lz))}});
function cam(p,force=false){
  if(!F||!mapReady||F.pin)return;
  if(F.win&&!useApple)return;
  const now=performance.now();
  if(!force && now-lastCamUpdate<180)return;
  lastCamUpdate=now;
  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p);
  let z=F.zb;
  if(p<.05)z+=1.2*(1-p/.05);else if(p>.95)z+=1.2*((p-.95)/.05);
  z=Math.max(5.5,Math.min(12,z));
  if(useApple && appleMap){
    const span=Math.max(0.6,Math.min(8,48/Math.pow(2,z-5)));
    appleMap.setRegionAnimated(new window.mapkit.CoordinateRegion(new window.mapkit.Coordinate(c[1],c[0]),new window.mapkit.CoordinateSpan(span,span)),true);
    return;
  }
  const heading=F.win?brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01))):0;
  F.busy=true;F.lz=z;
  map.easeTo({center:c,zoom:z,pitch:F.win?42:0,bearing:heading,duration:220,easing:x=>x});
  F.busy=false;
}
map.on("click","airports-layer",e=>{
  const feat=e.features && e.features[0],k=feat && feat.properties && feat.properties.code;
  if(k && !F && k!==S.at){S.to=k;save();ui();route()}
});
map.on("move",positionRangeCircle);
map.on("load",()=>{if(useApple)return;mapReady=true;
  try{map.addSource("lights",{type:"raster",tiles:["https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpg"],tileSize:256,maxzoom:8,attribution:"NASA GIBS"});
    map.addLayer({id:"lights",type:"raster",source:"lights",paint:{"raster-opacity":0}},map.getLayer("route-line")?"route-line":undefined)}catch(e){}
  styleMk();drawRoute(F?F.from:S.at,F?F.to:S.to);applyLook();if(!F)fit()});

function positionRangeCircle(){
  const overlay=$("rangeOverlay"),pulse=$("rangePulse");
  if(!overlay||!pulse)return;
  const ratio=Math.max(0,Math.min(1,(S.dur-5)/175));
  const zoomFactor=!F && mapReady && !useApple ? Math.pow(1.12, map.getZoom()-5) : 1;
  const baseDiameter=120+ratio*520;
  const diameter=Math.max(96,Math.min(760,Math.round(baseDiameter*zoomFactor)));
  pulse.style.width=diameter+"px";
  pulse.style.height=diameter+"px";
  if(!F && mapReady && !useApple && AP[S.at]){
    const pt=map.project(pos(S.at));
    overlay.style.left=pt.x+"px";overlay.style.top=pt.y+"px";
  }else{
    overlay.style.left="50%";overlay.style.top="50%";
  }
  overlay.style.right="auto";overlay.style.bottom="auto";overlay.style.transform="translate(-50%,-50%)";
}

function renderReachableCards(){
  const minDur=Math.max(1,S.dur-5),maxDur=S.dur+5;
  const within=KEYS.filter(k=>k!==S.at).map(k=>{
    const mins=estMinutes(S.at,k),dist=Math.round(km(pos(S.at),pos(k)));
    return{code:k,name:AP[k][0],mins,dist};
  }).filter(c=>c.mins>=minDur && c.mins<=maxDur).sort((a,b)=>a.mins-b.mins || a.dist-b.dist);
  if($("reachLabel"))$("reachLabel").textContent=`${S.dur}分選択（${minDur}〜${maxDur}分）で行ける空港`;
  $("reachCount").textContent=`${within.length}空港`;
  if(!within.length){
    $("reachCards").innerHTML=`<div class="reach-empty">${minDur}〜${maxDur}分の範囲で行ける空港がありません（時間を変えてみてね）</div>`;
    return;
  }
  $("reachCards").innerHTML=within.map(c=>{
    const active=!S.rand && S.to===c.code;
    return `<button type="button" class="reach-card ${active?"on":""}" data-to="${c.code}">
      <div class="reach-top"><span class="reach-badge">✈ ${c.code}</span><span class="reach-sub">${c.mins}m</span></div>
      <span class="reach-name">${c.name}</span>
      <span class="reach-sub">${c.dist.toLocaleString()} km</span>
    </button>`;
  }).join("");
}
$("reachCards").onclick=e=>{
  const btn=e.target.closest("[data-to]");
  if(!btn)return;
  S.rand=false;S.to=btn.dataset.to;
  save();ui();route();
};

function opts(){
  const o=KEYS.map(k=>`<option value="${k}">${AP[k][0]}（${k}）</option>`).join("");
  $("from").innerHTML=o;$("to").innerHTML=o;
  $("seats").innerHTML=SEATS.map((s,i)=>`<button type="button" data-s="${i}">${s}</button>`).join("");
  $("goal").value=S.goal;
}
function ui(){
  if(S.to===S.at)S.to=KEYS.find(k=>k!==S.at);
  $("from").value=S.at;$("to").value=S.to;$("to").disabled=S.rand;$("rand").checked=S.rand;$("usePlateau").checked=Boolean(S.plateau);
  $("hudColor").value=S.hudColor||"#ffffff";
  document.body.style.setProperty("--hud-col",S.hudColor||"#ffffff");
  const ws=S.winStyle||"photo";
  document.querySelectorAll("#winStyles button").forEach(b=>b.classList.toggle("on",b.dataset.ws===ws));
  if($("winPhotoImg"))$("winPhotoImg").src=ws==="cinema"?"win2.jpg":"win1.jpg";
  document.querySelectorAll("#hudSwatches .sw").forEach(b=>b.classList.toggle("on",b.dataset.col.toLowerCase()===(S.hudColor||"#ffffff").toLowerCase()));
  if($("bHudTogglePanel"))$("bHudTogglePanel").textContent=S.hudHidden?"タイマー表示":"タイマー隠す";
  if($("bHudHide"))$("bHudHide").textContent=S.hudHidden?"タイマー表示":"タイマー非表示";
  cls();
  $("dur").value=S.dur;$("dur").style.setProperty("--p",(S.dur-5)/175*100+"%");$("durTxt").textContent=S.dur+"分";
  positionRangeCircle();
  renderReachableCards();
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
$("usePlateau").onchange=e=>{S.plateau=e.target.checked;save();ui();applyLook();cls()};
$("dur").oninput=e=>{
  S.dur=+e.target.value;
  if(!S.rand){
    const cands=KEYS.filter(k=>k!==S.at).map(k=>({k,m:estMinutes(S.at,k)})).sort((a,b)=>a.m-b.m);
    const fitCands=cands.filter(c=>c.m<=S.dur+5);
    const pick=(fitCands.length?fitCands[fitCands.length-1]:cands[0]).k;
    if(pick && pick!==S.at){S.to=pick;route()}
  }
  save();ui();
};
$("pre").onclick=e=>{if(e.target.dataset.d){S.dur=+e.target.dataset.d;save();ui()}};
$("seats").onclick=e=>{if(e.target.dataset.s){S.seat=+e.target.dataset.s;save();ui()}};
const setHm=v=>{S.hm=v;save();ui();applyLook()};
$("hr").oninput=e=>setHm(+e.target.value);$("hr2").oninput=e=>setHm(+e.target.value);$("hrNow").onclick=()=>setHm(null);
$("hrp").onclick=e=>{if(e.target.dataset.h)setHm(+e.target.dataset.h)};
$("goal").oninput=e=>{S.goal=e.target.value;save()};
$("winStyles").onclick=e=>{const b=e.target.closest("[data-ws]");if(!b)return;S.winStyle=b.dataset.ws;save();ui()};
$("hudColor").oninput=e=>{S.hudColor=e.target.value;save();ui()};
$("hudSwatches").onclick=e=>{const b=e.target.closest("[data-col]");if(!b)return;S.hudColor=b.dataset.col;save();ui()};
const toggleHudHide=()=>{S.hudHidden=!S.hudHidden;save();ui()};
if($("bHudTogglePanel"))$("bHudTogglePanel").onclick=toggleHudHide;
if($("bHudHide"))$("bHudHide").onclick=toggleHudHide;

let tearingDone=false,dragStart=null,currentTearVal=0;
function setTearProgress(val){
  if(tearingDone)return;
  const v=Math.max(0,Math.min(100,Math.round(+val||0))),t=v/100;
  currentTearVal=v;
  $("tearRange").value=v;$("tearFill").style.width=v+"%";
  $("ticket").classList.toggle("tearing",v>0 && v<100);
  const st=$("ticketStub").style;
  st.setProperty("--tear-x",(t*68).toFixed(1)+"px");
  st.setProperty("--tear-y",(t*24).toFixed(1)+"px");
  st.setProperty("--tear-r",(t*5.5).toFixed(2)+"deg");
  st.opacity=(1-t*0.35).toFixed(2);
  $("tearLabel").textContent=v>=72?"手を離すと離陸します！":"半券を指やマウスで引っ張って切り離し（"+v+"%）";
  if(v>=95)completeTearAndTakeoff();
}
function completeTearAndTakeoff(){
  if(tearingDone)return;
  tearingDone=true;dragStart=null;currentTearVal=100;
  $("tearRange").value=100;$("tearFill").style.width="100%";
  $("tearLabel").textContent="搭乗券を切り離しました！離陸します…";
  const st=$("ticketStub").style;
  st.removeProperty("--tear-x");st.removeProperty("--tear-y");st.removeProperty("--tear-r");st.opacity="";
  $("ticket").classList.remove("tearing");$("ticket").classList.add("torn");
  setTimeout(start,650);
}
const stubEl=$("ticketStub");
stubEl.addEventListener("pointerdown",e=>{
  if(tearingDone)return;
  dragStart={x:e.clientX,y:e.clientY};
  stubEl.setPointerCapture(e.pointerId);
  $("ticket").classList.add("tearing");
});
stubEl.addEventListener("pointermove",e=>{
  if(!dragStart||tearingDone)return;
  const dx=Math.max(0,e.clientX-dragStart.x);
  const dy=Math.max(0,e.clientY-dragStart.y);
  const pull=Math.max(dx,dy*1.25);
  setTearProgress((pull/110)*100);
});
function endStubDrag(){
  if(!dragStart||tearingDone)return;
  dragStart=null;
  if(currentTearVal>=72)completeTearAndTakeoff();
  else setTearProgress(0);
}
stubEl.addEventListener("pointerup",endStubDrag);
stubEl.addEventListener("pointercancel",endStubDrag);
$("tearRange").oninput=e=>setTearProgress(e.target.value);
$("tearRange").onchange=e=>{if(!tearingDone && +e.target.value<72)setTearProgress(0);else if(!tearingDone)completeTearAndTakeoff()};
$("tear").onclick=completeTearAndTakeoff;

function showPass(){
  tearingDone=false;$("ticket").classList.remove("torn","tearing");setTearProgress(0);
  const others=KEYS.filter(k=>k!==S.at),to=S.rand?others[Math.floor(Math.random()*others.length)]:S.to;
  P={from:S.at,to,hid:S.rand};
  const seatNum=pad(1+Math.floor(Math.random()*28))+"ABCD"[S.seat];
  const dist=Math.round(km(pos(P.from),pos(P.to)));
  const now=new Date(),dateStr=`${now.getFullYear()}/${pad(now.getMonth()+1)}/${pad(now.getDate())}`;
  $("pF").textContent=P.from;$("pFn").textContent=AP[P.from][0];
  $("pT").textContent=P.hid?"???":P.to;$("pTn").textContent=P.hid?"おまかせ":AP[P.to][0];
  $("pDur").textContent=S.dur+"m";$("pSeatVal").textContent=seatNum;$("pDistVal").textContent=dist.toLocaleString()+" km";
  $("pBoardVal").textContent="今";$("pDateVal").textContent=dateStr;
  $("landed").classList.add("hide");$("pass").classList.remove("hide");
}
$("board").onclick=showPass;$("again").onclick=showPass;$("pBack").onclick=()=>$("pass").classList.add("hide");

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

function updateRealisticCabinMotion(elapsedMs,p){
  const phaseFactor=p<.08||p>.92?1.35:0.75;
  const gust=0.65+0.35*Math.sin(elapsedMs/6200);
  const swayX=Math.sin(elapsedMs/1700)*2.4*phaseFactor*gust;
  const swayY=Math.cos(elapsedMs/1250)*3.2*phaseFactor*gust;
  const swayR=Math.sin(elapsedMs/2600)*0.42*phaseFactor*gust;
  const wingBob=Math.cos(elapsedMs/1150)*4.8*phaseFactor*gust;
  const wingRoll=Math.sin(elapsedMs/2400)*0.55*phaseFactor*gust;
  const st=document.body.style;
  st.setProperty("--sway-x",swayX.toFixed(2)+"px");
  st.setProperty("--sway-y",swayY.toFixed(2)+"px");
  st.setProperty("--sway-r",swayR.toFixed(2)+"deg");
  st.setProperty("--wing-bob",wingBob.toFixed(2)+"px");
  st.setProperty("--wing-roll",wingRoll.toFixed(2)+"deg");
  st.setProperty("--plateau-x",(swayX*2.4).toFixed(2)+"px");
  st.setProperty("--plateau-y",(swayY*2.4).toFixed(2)+"px");
}
// 窓から見た景色：機体の位置・高度から、右側の窓の向きに斜め下を見る
let lastWin=0;
function winCam(p){
  const t=performance.now();if(t-lastWin<40)return;lastWin=t;
  const a=pos(F.from),b=pos(F.to),c=gc(a,b,p),hd=brg(gc(a,b,Math.max(0,p-.01)),gc(a,b,Math.min(1,p+.01))),ez=x=>x*x*(3-2*x);
  const alt=(p<.06?400+8600*ez(p/.06):p>.9?400+8600*ez(1-(p-.9)/.1):9000)*(F.wz||1),th=76,view=(hd+90)%360;
  const H=map.getContainer().clientHeight||800,mpp=alt/Math.cos(th*R)/(1.5*H),lat=c[1];
  const zoom=Math.max(5,Math.min(16.5,Math.log2(78271.517*Math.cos(lat*R)/mpp))),off=alt*Math.tan(th*R)/1000;
  const ctr=[c[0]+off*Math.sin(view*R)/(111.32*Math.cos(lat*R)),lat+off*Math.cos(view*R)/111.32];
  F.pin=false;F.busy=true;F.lz=zoom;map.jumpTo({center:ctr,zoom,pitch:th,bearing:view});F.busy=false;
}
function frameLoop(){
  if(!F)return;
  const now=performance.now();
  if(!F.win&&now-lastFrame<33){rafId=requestAnimationFrame(frameLoop);return}   // 地図表示は30fpsで十分
  lastFrame=now;
  const e=el(),p=Math.min(1,e/F.total);
  if(F.hid&&!F.rev&&p>.9){F.rev=true;$("route").textContent=routeTxt();cls()}
  if(F.win){renderWin(p,false);updateRealisticCabinMotion(e,p)}   // 窓表示：窓の景色だけ描く
  else{placePlane(p);cam(p);updateContrail(pos(F.from),pos(F.to),p)}   // 地図表示：窓は描かず、地図だけ更新
  if(p>=1){land();return}
  rafId=requestAnimationFrame(frameLoop);
}
function start(){
  F={from:P.from,to:P.to,hid:P.hid,rev:false,total:S.dur*6e4,acc:0,t0:Date.now(),run:true,seat:S.seat,goal:S.goal,min:S.dur,win:true,zb:7.2,pin:false,cruise:Math.max(3800,Math.min(10000,2800+km(pos(P.from),pos(P.to))*10))};
  lastCamUpdate=0;window.GEarth&&GEarth.init();
  $("pass").classList.add("hide");pure=false;if(!useApple)map.dragPan.disable();
  drawRoute(F.from,F.to);styleMk();cls();applyLook();if(!useApple)map.resize();
  $("route").textContent=routeTxt();$("goalTxt").textContent=F.goal?"目標：「"+F.goal+"」":"";
  $("bWin").textContent=F.win?"地図表示":"窓表示";$("bPause").textContent="一時停止";$("bEnd").textContent="終了";
  $("bCtlHide").textContent=S.autoHide?"操作を自動で隠す：ON":"操作を自動で隠す";ctlHidden=false;armCtl();
  try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(l=>wl=l).catch(()=>{})}catch(e){}
  clearInterval(uiTimer);uiTimer=setInterval(tickUi,250);tickUi();cam(0,true);
  cancelAnimationFrame(rafId);rafId=requestAnimationFrame(frameLoop);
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
function stop(){clearInterval(uiTimer);cancelAnimationFrame(rafId);try{wl&&wl.release()}catch(e){}sound(false);document.title="StudyFlight"}
function cleanup(){
  F=null;pure=false;clearTimeout(ctlTimer);ctlHidden=false;cls();
  if(!useApple){map.dragPan.enable();map.setPitch(0);map.setBearing(0);map.resize()}
  styleMk();applyLook();ui();route();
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
/* 操作ボタンの自動非表示：ONにすると、触らずに4秒たつと消え、画面をタップすると戻る */
function armCtl(){
  clearTimeout(ctlTimer);
  if(!F||!S.autoHide)return;
  ctlTimer=setTimeout(()=>{if(!F||!S.autoHide)return;if(F.run){ctlHidden=true;cls()}else armCtl()},4000);
}
function wakeCtl(){if(ctlHidden){ctlHidden=false;cls()}armCtl()}
document.addEventListener("pointerdown",()=>{if(F)wakeCtl()},true);
$("bCtlHide").onclick=()=>{
  S.autoHide=!S.autoHide;save();
  $("bCtlHide").textContent=S.autoHide?"操作を自動で隠す：ON":"操作を自動で隠す";
  if(S.autoHide)armCtl();else clearTimeout(ctlTimer);
};
$("bPure").onclick=e=>{e.stopPropagation();pure=!pure;cls()};
$("bWin").onclick=()=>{
  if(!F)return;
  F.win=!F.win;F.zb=F.win?8.2:7.2;cls();if(!useApple)map.resize();
  $("bWin").textContent=F.win?"地図表示":"窓表示";
  const pp=Math.min(1,el()/F.total);
  if(F.win)renderWin(pp,true);else{placePlane(pp);cam(pp,true);lastCt=0;updateContrail(pos(F.from),pos(F.to),pp)}
};
$("bZm").onclick=()=>{if(!F)return;if(F.win&&!useApple){F.wz=Math.min(2.5,(F.wz||1)*1.35);renderWin(Math.min(1,el()/F.total),true);return}F.zb=Math.max(5.5,F.zb-0.8);cam(Math.min(1,el()/F.total),true)};
$("bZp").onclick=()=>{if(!F)return;if(F.win&&!useApple){F.wz=Math.max(.25,(F.wz||1)/1.35);renderWin(Math.min(1,el()/F.total),true);return}F.zb=Math.min(12,F.zb+0.8);cam(Math.min(1,el()/F.total),true)};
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

// 目的地と所要時間がずれていたら、その区間の正しい時間に直す（例：鹿児島→宮崎＝約19分）
if(!S.rand&&S.at!==S.to&&Math.abs(S.dur-estMinutes(S.at,S.to))>5){S.dur=estMinutes(S.at,S.to);save()}
opts();ui();route();initAppleMaps();
})();
