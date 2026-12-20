// Google Photorealistic 3D Maps（Map3DElement）で、機内の窓から「今いる場所の街」を見せる
(()=>{
const R=Math.PI/180,box=document.getElementById("gearth");
let m3d=null,ready=false,loading=false,last=0;
const key=()=>typeof GOOGLE_MAPS_KEY==="string"?GOOGLE_MAPS_KEY.trim():"";
window.gm_authFailure=()=>{ready=false;document.documentElement.classList.remove("gearth-on");console.warn("Google Maps APIキーが無効です")};
function init(){
  if(ready||loading||!key()||!box)return;loading=true;
  window.__gmInit=async()=>{
    try{
      const{Map3DElement,MapMode}=await google.maps.importLibrary("maps3d");
      m3d=new Map3DElement({mode:MapMode?MapMode.SATELLITE:"SATELLITE",defaultUIHidden:true,
        center:{lat:35.68,lng:139.76,altitude:0},range:15000,tilt:55,heading:0,fov:45});
      m3d.style.pointerEvents="none";box.appendChild(m3d);ready=true;
      document.documentElement.classList.add("gearth-on");
    }catch(e){console.warn("3D map failed",e);loading=false}
  };
  const s=document.createElement("script");s.async=true;
  s.src="https://maps.googleapis.com/maps/api/js?key="+encodeURIComponent(key())+"&v=beta&libraries=maps3d&loading=async&callback=__gmInit";
  document.head.appendChild(s);
}
// lat,lng=機体の位置 / hd=機首方位 / alt=高度(m)。右側の窓から外を見る想定
function update(lat,lng,hd,alt){
  if(!ready)return;const n=performance.now();if(n-last<33)return;last=n;
  const tilt=55,view=(hd+90)%360,range=alt/Math.cos(tilt*R),d=alt*Math.tan(tilt*R);
  m3d.center={lat:lat+d*Math.cos(view*R)/111320,lng:lng+d*Math.sin(view*R)/(111320*Math.cos(lat*R)),altitude:0};
  m3d.heading=view;m3d.tilt=tilt;m3d.range=range;
}
window.GEarth={init,update};
})();
