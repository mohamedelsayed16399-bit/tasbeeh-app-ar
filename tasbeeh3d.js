/* مسبحة النور — مسبحة 3D بزمرد/ذهب واقعي وانعكاس HDRI (Poly Haven CC0 عبر shared3d، Three.js MIT) تلف عند الضغط.
   طبقة بصرية فوق العدّاد الأصلي: لا تغيّر العدّ ولا الحفظ ولا زر APK. */
(function(){
"use strict";
var api={ready:false,frames:0,error:"",angle:0,spins:0,assets:false};
window.__tasbeeh3d=api;
function fail(m){api.error=String(m||"webgl");}
if(!window.THREE){fail("no-three");return;}
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
function init(){
  var tap=document.getElementById("beadTap");if(!tap||document.getElementById("tasbeeh3dCanvas"))return;
  var renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});}catch(e){fail(e);return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
  renderer.domElement.id="tasbeeh3dCanvas";
  renderer.domElement.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1";
  renderer.domElement.setAttribute("aria-hidden","true");
  if(getComputedStyle(tap).position==="static")tap.style.position="relative";
  tap.appendChild(renderer.domElement);
  var center=tap.querySelector(".ring-center");if(center){center.style.zIndex="2";}
  var svg=document.getElementById("beadSvg");if(svg)svg.style.opacity=".10";
  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(42,1,.1,50);camera.position.set(0,1.0,8.6);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xfff6dd,0x0a3d34,1.1));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  var S3=window.Shared3D||null;if(S3){api.assets=true;S3.env(scene,renderer,'day',.85,false);}
  var emeraldNor=S3?S3.tex('rock','nor',2,2,false):null;
  var goldRough=S3?S3.tex('metal','rough',1,1,false):null;
  var goldNor=S3?S3.tex('metal','nor',1,1,false):null;
  function emeraldMat(){return new THREE.MeshPhysicalMaterial({color:0x0a7a5c,roughness:.14,metalness:.05,
    clearcoat:1,clearcoatRoughness:.12,normalMap:emeraldNor,normalScale:new THREE.Vector2(.18,.18),
    envMapIntensity:1.35,emissive:0x06382c,emissiveIntensity:.5});}
  function goldMat(){return new THREE.MeshPhysicalMaterial({color:0xe8b84b,roughness:.3,metalness:1,
    roughnessMap:goldRough,normalMap:goldNor,normalScale:new THREE.Vector2(.25,.25),
    clearcoat:.6,clearcoatRoughness:.25,envMapIntensity:1.7,emissive:0x6b4300,emissiveIntensity:.35});}
  var key=new THREE.DirectionalLight(0xffe9b0,2.4);key.position.set(4,6,5);scene.add(key);
  var rim=new THREE.PointLight(0x2ee6a8,20,20);rim.position.set(-5,2,4);scene.add(rim);
  var group=new THREE.Group();group.rotation.x=.42;scene.add(group);
  var N=33,R=2.38,beads=[];
  var cord=new THREE.Mesh(new THREE.TorusGeometry(R,.022,10,120),
    goldMat());
  group.add(cord);
  var beadGeo=new THREE.SphereGeometry(.205,26,20);
  for(var i=0;i<N;i++){
    var a=(i/N)*Math.PI*2-Math.PI/2;
    var mat=emeraldMat();
    var b=new THREE.Mesh(beadGeo,mat);
    b.position.set(Math.cos(a)*R,Math.sin(a)*R,0);b.userData.i=i;
    group.add(b);beads.push(b);
    var cap=new THREE.Mesh(new THREE.TorusGeometry(.085,.018,8,20),
      goldMat());
    cap.position.copy(b.position);cap.position.z=.19;group.add(cap);
  }
  /* حبة الإمام والشرّابة */
  var imam=new THREE.Mesh(new THREE.SphereGeometry(.30,28,22),goldMat());
  imam.position.set(0,-R-.18,0);group.add(imam);
  var tassel=new THREE.Mesh(new THREE.ConeGeometry(.20,.78,18),
    new THREE.MeshStandardMaterial({color:0x0e6b57,roughness:.6}));
  tassel.position.set(0,-R-.78,0);tassel.rotation.x=Math.PI;group.add(tassel);
  var halo=new THREE.Mesh(new THREE.TorusGeometry(R+.38,.012,8,140),
    new THREE.MeshBasicMaterial({color:0xf6d488,transparent:true,opacity:.5}));
  group.add(halo);
  function counts(){
    var c=parseInt((document.getElementById("countNum")||{}).textContent||"0",10)||0;
    var gl=document.getElementById("goalLabel"),goal=0;
    if(gl){var m=gl.textContent.match(/الهدف\s*(\d+)/);if(m)goal=parseInt(m[1],10);}
    return {count:c,goal:goal};
  }
  function paint(){
    var s=counts(),cyc=s.goal>0?s.count%s.goal:0;
    var lit=s.goal>0?((s.count>0&&cyc===0)?N:Math.round((cyc/s.goal)*N)):0;
    beads.forEach(function(b,i){
      var on=i<lit;
      b.material.color.setHex(on?0xf0c25e:0x0a7a5c);
      b.material.emissive.setHex(on?0x8a5a00:0x06382c);
      b.material.emissiveIntensity=on?.9:.5;
      b.material.metalness=on?1:.05;b.material.roughness=on?.3:.14;
      var sc=on?1.14:1;b.scale.set(sc,sc,sc);
    });
  }
  paint();
  var targetAngle=0,vel=0,lastCount=counts().count;
  function step(){
    var c=counts().count;
    if(c!==lastCount){var d=c-lastCount;lastCount=c;
      targetAngle-=d*(Math.PI*2/N);vel-=d*.055;api.spins+=Math.abs(d);paint();}
  }
  tap.addEventListener("click",function(){setTimeout(step,0);});
  var cn=document.getElementById("countNum");
  if(cn)new MutationObserver(step).observe(cn,{childList:true,characterData:true,subtree:true});
  setInterval(paint,1500);
  function resize(){var w=tap.clientWidth||320,h=tap.clientHeight||320;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  resize();addEventListener("resize",resize);
  var visible=true;
  new IntersectionObserver(function(en){visible=en[0].isIntersecting;if(visible)resize();}).observe(tap);
  var t0=performance.now(),prev=t0;
  (function loop(now){
    requestAnimationFrame(loop);
    var dt=Math.min(.05,(now-prev)/1000);prev=now;
    if(!visible||document.hidden)return;
    var t=(now-t0)/1000;api.frames++;
    vel*=.90;targetAngle+=vel;
    group.rotation.z+=(targetAngle-group.rotation.z)*Math.min(1,dt*16);
    api.angle=group.rotation.z;
    if(!reduced){group.rotation.x=.42+Math.sin(t*.8)*.05;group.position.y=Math.sin(t*1.1)*.045;
      halo.rotation.z=t*.12;imam.rotation.y=t*1.2;}
    renderer.render(scene,camera);api.ready=true;
  })(t0);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
