
import * as THREE from 'three';
import './style.css';

const app = document.querySelector<HTMLDivElement>('#app')!;
const loading = document.querySelector<HTMLDivElement>('#loading')!;
const startScreen = document.querySelector<HTMLElement>('#start-screen')!;
const hud = document.querySelector<HTMLElement>('#hud')!;
const message = document.querySelector<HTMLElement>('#message')!;
const xpLabel = document.querySelector<HTMLElement>('#xp')!;
const levelLabel = document.querySelector<HTMLElement>('#level')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87c9e8);
scene.fog = new THREE.Fog(0x87c9e8, 32, 105);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
app.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9edff, 0x64734b, 2.0));
const sun = new THREE.DirectionalLight(0xffedc4, 2.4);
sun.position.set(-20, 35, 18); sun.castShadow = true; scene.add(sun);

const mat = (color:number, roughness=1) => new THREE.MeshStandardMaterial({color, roughness, flatShading:true});
const sand = mat(0xe7d19a), grass = mat(0x4e9a58), darkGrass = mat(0x32734a), wood = mat(0x86552f), roof = mat(0xb94f35), stone = mat(0x8c9a91), leaf = mat(0x2e8750);
const water = new THREE.Mesh(new THREE.CircleGeometry(90, 64), mat(0x268eb4, .8));
water.rotation.x = -Math.PI/2; water.position.y=-.7; scene.add(water);
const island = new THREE.Mesh(new THREE.CylinderGeometry(23, 27, 3, 48), grass);
island.position.y=-.2; island.receiveShadow=true; scene.add(island);
const beach = new THREE.Mesh(new THREE.CylinderGeometry(25, 28, .5, 48), sand);
beach.position.y=.65; scene.add(beach);
const center = new THREE.Mesh(new THREE.CylinderGeometry(17, 18, .65, 40), grass);
center.position.y=.95; scene.add(center);

// Low-poly hills and rocky ridge
for(let i=0;i<9;i++){
 const a=i/9*Math.PI*2, r=13+Math.random()*4;
 const h=3+Math.random()*5;
 const hill=new THREE.Mesh(new THREE.ConeGeometry(3+Math.random()*2,h,6), i%2?darkGrass:grass);
 hill.position.set(Math.cos(a)*r,1+h/2,Math.sin(a)*r); hill.rotation.y=Math.random()*2; hill.castShadow=true; scene.add(hill);
}
function tree(x:number,z:number,s=1){
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*s,.35*s,2.4*s,6),wood); trunk.position.set(x,1.9*s,z); trunk.castShadow=true; scene.add(trunk);
 for(let i=0;i<5;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry(1.35*s,.8*s,5),leaf); crown.position.set(x+Math.cos(i*1.25)*.5*s,3*s+Math.sin(i)*.25*s,z+Math.sin(i*1.25)*.5*s); crown.rotation.z=(Math.cos(i*1.25))*.35; crown.castShadow=true; scene.add(crown);}
}
for(const p of [[-17,-7],[-15,7],[15,-9],[17,5],[-8,14],[8,14],[20,0],[-21,1]]) tree(p[0],p[1],.8+Math.random()*.5);

function house(x:number,z:number){
 const body=new THREE.Mesh(new THREE.BoxGeometry(3.2,2.4,2.8),mat(0xf0dfb8)); body.position.set(x,2.15,z); body.castShadow=true; scene.add(body);
 const top=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.7,4),roof); top.position.set(x,4.1,z); top.rotation.y=Math.PI/4; top.castShadow=true; scene.add(top);
 const door=new THREE.Mesh(new THREE.BoxGeometry(.65,1.35,.12),wood); door.position.set(x,1.65,z+1.46); scene.add(door);
}
house(-5,-4); house(0,-6); house(5,-3); house(8,1);
for(let i=0;i<10;i++){const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.5+Math.random()*.8,0),stone);rock.position.set((Math.random()-.5)*38,.8,(Math.random()-.5)*34);rock.castShadow=true;scene.add(rock);}

// Simple stylized player avatar
const player = new THREE.Group();
const skin=mat(0xe9b58b), shirt=mat(0xb83f32), pants=mat(0x315b87), black=mat(0x302b2a);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,4,8),shirt); torso.position.y=1.55; torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),skin);head.position.y=2.35;head.castShadow=true;player.add(head);
const hat=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.13,12),mat(0xe9c46b));hat.position.y=2.72;player.add(hat);
const hatTop=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),mat(0xe9c46b));hatTop.scale.y=.5;hatTop.position.y=2.78;player.add(hatTop);
for(const x of [-.22,.22]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.25,.7,.28),pants);leg.position.set(x,.55,0);player.add(leg);}
player.position.set(0,1.05,9);scene.add(player);

const npc = new THREE.Group();
const npcBody=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.75,4,8),mat(0x477b9a));npcBody.position.y=1.5;npc.add(npcBody);
const npcHead=new THREE.Mesh(new THREE.SphereGeometry(.34,12,10),skin);npcHead.position.y=2.3;npc.add(npcHead);
npc.position.set(2,1.05,-4);scene.add(npc);

let started=false, xp=0, level=1;
const saved=localStorage.getItem('yoa-save');
if(saved){try{const d=JSON.parse(saved);xp=d.xp||0;level=d.level||1;player.position.set(d.x||0,1.05,d.z||9);}catch{}}
function save(){localStorage.setItem('yoa-save',JSON.stringify({xp,level,x:player.position.x,z:player.position.z}));}
function toast(t:string){message.textContent=t;message.classList.remove('hidden');window.setTimeout(()=>message.classList.add('hidden'),2600);}
function gainXp(n:number){xp+=n;if(xp>=level*100){xp-=level*100;level++;toast('Livello aumentato! Ora sei al livello '+level);}xpLabel.textContent=String(xp);levelLabel.textContent=String(level);save();}

let moveX=0,moveY=0,joyActive=false;
const joystick=document.querySelector<HTMLDivElement>('#joystick')!,stick=document.querySelector<HTMLDivElement>('#stick')!;
function joystickMove(e:PointerEvent){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}moveX=dx/max;moveY=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`;}
joystick.addEventListener('pointerdown',e=>{joyActive=true;joystick.setPointerCapture(e.pointerId);joystickMove(e);});
joystick.addEventListener('pointermove',e=>{if(joyActive)joystickMove(e);});
function joyEnd(){joyActive=false;moveX=moveY=0;stick.style.transform='translate(0,0)';}
joystick.addEventListener('pointerup',joyEnd);joystick.addEventListener('pointercancel',joyEnd);

const keys=new Set<string>();window.addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
let yaw=0;let dragging=false,lastX=0;
renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){dragging=true;lastX=e.clientX;}});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX;}});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(started){
  let x=moveX,z=moveY;
  if(keys.has('w')||keys.has('arrowup'))z=-1;if(keys.has('s')||keys.has('arrowdown'))z=1;if(keys.has('a')||keys.has('arrowleft'))x=-1;if(keys.has('d')||keys.has('arrowright'))x=1;
  const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);
  const dir=right.multiplyScalar(x).add(forward.multiplyScalar(z));
  if(dir.lengthSq()>.01){dir.normalize();player.position.addScaledVector(dir,dt*7);player.rotation.y=Math.atan2(dir.x,dir.z);}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-21,21);player.position.z=THREE.MathUtils.clamp(player.position.z,-21,21);
  const target=new THREE.Vector3(player.position.x,player.position.y+2,player.position.z);
  const camOffset=new THREE.Vector3(Math.sin(yaw)*10,7,Math.cos(yaw)*10);
  camera.position.lerp(target.clone().add(camOffset),1-Math.pow(.001,dt));camera.lookAt(target);
 }
 renderer.render(scene,camera);
}
camera.position.set(0,9,20);camera.lookAt(0,1,0);animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
document.querySelector('#start-button')!.addEventListener('click',()=>{started=true;startScreen.classList.add('hidden');hud.classList.remove('hidden');toast('Benvenuto sulla tua prima isola!');});
document.querySelector('#interact')!.addEventListener('click',()=>{if(player.position.distanceTo(npc.position)<4){toast('Abitante: cerco qualcuno che mi aiuti. Torna quando sarai pronto!');gainXp(10);}else toast('Avvicinati a un personaggio per interagire.');});
document.querySelector('#attack')!.addEventListener('click',()=>toast('Il sistema di combattimento a tempo arriverà nel prossimo aggiornamento.'));
document.querySelector('#menu-button')!.addEventListener('click',()=>{save();toast('Partita salvata sul dispositivo.');});
loading.remove();
if('serviceWorker' in navigator && location.protocol!=='file:'){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));}
