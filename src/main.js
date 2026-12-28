import * as T from 'three';
import * as G from './gfx.js';
const $=id=>document.getElementById(id), KEY='living-bd-v1';
const MONTHS=['Boishakh','Joishtho','Ashar','Srabon','Bhadro','Ashwin','Kartik','Agrahayan','Poush','Magh','Falgun','Chaitra'];
const LEN=[31,31,31,31,31,31,30,30,30,30,29,30];
const SEASONS=['Summer','Monsoon','Autumn','Late Autumn','Winter','Spring'];
// name: [growth days, seasons, price]
const CROPS={rice:[6,[0,1,2],6],jute:[5,[0,1],7],wheat:[5,[3,4],6],mustard:[4,[3,4],8],potato:[5,[3,4],5],vegetables:[3,[0,1,2,3,4,5],4],lentils:[4,[3,4,5],7]};
const FISH={rui:12,katla:14,ilish:25,shing:10,magur:10};
const fresh=()=>({x:0,z:8,day:0,time:.3,hp:100,food:100,st:100,coins:40,inv:{},sold:{},seed:'rice',q:0,plots:Array.from({length:25},()=>({s:0}))});
let S=fresh(),run=false,fish=null,rain=false;

const R=new T.WebGLRenderer({antialias:true});R.setSize(innerWidth,innerHeight);R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,400);scene.background=new T.Color();scene.fog=new T.FogExp2(0,.008);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)};
const hemi=new T.HemisphereLight(0xcfe8ff,0x5a4a2a,1),sun=new T.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,far:150});scene.add(hemi,sun,sun.target);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.95});
function mesh(g,c,x=0,y=0,z=0,p=scene){const m=new T.Mesh(g,typeof c=='number'?mat(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const riverX=z=>42+Math.sin(z/30)*10;
function H(x,z){const d=Math.abs(x-riverX(z));if(d<11)return -3*Math.min(1,(11-d)/5);
 const far=Math.max(0,Math.hypot(x,z)-65)/80;return far*(3+3*Math.sin(x/17)*Math.cos(z/13))}
const gg=new T.PlaneGeometry(300,300,200,200);gg.rotateX(-Math.PI/2);const pos=gg.attributes.position;
for(let i=0;i<pos.count;i++)pos.setY(i,H(pos.getX(i),pos.getZ(i)));gg.computeVertexNormals();
const ground=G.M.grass;mesh(gg,ground);
const water=mesh(new T.PlaneGeometry(300,300),new T.MeshStandardMaterial({color:0x2f6b70,transparent:true,opacity:.85,roughness:.08,metalness:.4,normalMap:G.M.mud.normalMap.clone(),normalScale:new T.Vector2(.25,.25)}),0,-.8,0);water.material.normalMap.repeat.set(30,30);water.rotation.x=-Math.PI/2;water.castShadow=false;

const solids=[];
function hut(x,z,c=0xa9764a){const y=H(x,z);mesh(new T.BoxGeometry(5,2.6,4),G.M.mud,x,y+1.3,z);const r=mesh(new T.ConeGeometry(4.4,2.2,4),G.M.thatch,x,y+3.7,z);r.rotation.y=Math.PI/4;mesh(new T.BoxGeometry(1,1.8,.1),G.M.wood,x,y+.9,z+2.03);solids.push([x,z,2.9])}
const HOME=[0,0],MARKET=[14,18];
hut(0,0);[[-14,-8],[12,-12],[-8,22],[20,2],[-24,-16]].forEach(p=>hut(...p));
for(let i=0;i<4;i++)mesh(new T.CylinderGeometry(.1,.1,2.6),0xb89a4a,MARKET[0]+(i%2?2:-2),1.3,MARKET[1]+(i<2?1.5:-1.5));
mesh(new T.BoxGeometry(5,.2,4),0xb5482e,MARKET[0],2.7,MARKET[1]);mesh(new T.BoxGeometry(3,.9,1),0x7a5230,MARKET[0],.45,MARKET[1]);solids.push([...MARKET,1.6]);
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const N=600,trunk=new T.InstancedMesh(new T.CylinderGeometry(.2,.35,3,6),G.M.wood,N),leaf=new T.InstancedMesh(G.foliage(),G.leafMat,N),o=new T.Object3D();
trunk.castShadow=leaf.castShadow=true;scene.add(trunk,leaf);let n=0;
while(n<N){const forest=n<420,x=forest?-140+rnd()*100:rnd()*260-130,z=rnd()*260-130;
 if(Math.abs(x-riverX(z))<13||Math.hypot(x,z)<34)continue;const y=H(x,z),s=.7+rnd()*.6;
 o.position.set(x,y+1.5*s,z);o.scale.setScalar(s);o.updateMatrix();trunk.setMatrixAt(n,o.matrix);
 o.position.y=y+3.8*s;o.updateMatrix();leaf.setMatrixAt(n++,o.matrix);solids.push([x,z,.4*s])}

const person=c=>G.person(c,scene);
const hero=person(0x1f6f5c);
const NPC=[['Farmer Rahim','Plough, sow, then water each day.',-10,10,0x8a5a2b],['Fisher Jamila','Face the river and press F. Strike when the line jerks.',28,6,0x2b5f8a],['Merchant Gopal','My stall buys crops and fish.',14,14,0x8a2b4f],['Weaver Salma','Jute fetches a fair price after the rains.',-6,18,0xc27a2c],['Elder Haripada','This village was forgotten. Bring it back to life.',6,-6,0xdddddd]]
 .map(([name,line,x,z,c])=>({name,line,x,z,g:person(c)}));
const plots=S.plots.map((_,i)=>{const x=-26+(i%5)*2.6,z=4+Math.floor(i/5)*2.6,m=mat(0x8b7d45);mesh(new T.BoxGeometry(2.3,.12,2.3),m,x,.06,z);
 const c=new T.Group();c.position.set(x,.1,z);for(let k=0;k<9;k++)mesh(new T.ConeGeometry(.15,1.2,5),0x5fae3a,(k%3-1)*.6,.6,(Math.floor(k/3)-1)*.6,c);scene.add(c);return{x,z,m,c}});
const drops=new T.LineSegments(new T.BufferGeometry().setFromPoints(Array.from({length:1200},()=>{const v=new T.Vector3(Math.random()*40-20,Math.random()*20,Math.random()*40-20);return[v,v.clone().add(new T.Vector3(.08,.5,0))]}).flat()),new T.LineBasicMaterial({color:0xbcd4ea,transparent:true,opacity:.5}));scene.add(drops);

const date=()=>{let d=S.day%365,m=0;while(d>=LEN[m])d-=LEN[m++];return{d:d+1,m,y:Math.floor(S.day/365)+1,s:Math.floor(m/2)}};
let note='Walk to the market stall east of your home.',noteT=8;
const say=t=>{note=t;noteT=4};
const add=(k,n=1)=>{S.inv[k]=(S.inv[k]||0)+n;if(!S.inv[k])delete S.inv[k]};
const QUESTS=[['A New Beginning','Visit the market stall',20],['First Harvest','Grow and harvest rice',50],["River's Gift",'Catch a fish',40],['Village Market','Sell something at the market',60]];
function quest(i){if(S.q==i){S.coins+=QUESTS[i][2];S.q++;say(`Mission complete: ${QUESTS[i][0]} (+${QUESTS[i][2]} copper)`)}}
function newDay(){S.day++;const{s}=date();rain=Math.random()<[.15,.7,.3,.1,.03,.15][s];
 for(const p of S.plots){if(p.s==2){if(p.w&&CROPS[p.c][1].includes(s))p.g++;p.w=rain}}
 for(const k in S.sold)S.sold[k]=Math.max(0,S.sold[k]-2)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));say('Game saved.')}catch{say('Saving failed: browser storage is unavailable.')}}
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(!d||d.plots?.length!=25||!isFinite(d.x+d.z+d.day)||!d.inv)return false;S={...fresh(),...d};return true}catch{return false}}
const price=k=>Math.max(1,Math.round((FISH[k]||CROPS[k][2])*(1-Math.min(.5,(S.sold[k]||0)*.05))));
const near=(x,z,r)=>Math.hypot(S.x-x,S.z-z)<r;
function panel(title,buttons){const p=$('panel');p.hidden=false;document.exitPointerLock?.();p.innerHTML=`<h3>${title}</h3>`;
 for(const[t,f]of [...buttons,['Close',()=>p.hidden=true]]){const b=document.createElement('button');b.textContent=t;b.onclick=f;p.append(b)}}
function market(){quest(0);panel(`Market: ${S.coins} copper`,[...Object.keys(S.inv).map(k=>[`Sell ${k} ×${S.inv[k]} (${price(k)} each)`,()=>{while(S.inv[k]){S.coins+=price(k);S.sold[k]=(S.sold[k]||0)+1;add(k,-1)}quest(3);market()}]),
 ['Buy bread (8 copper)',()=>{if(S.coins>=8){S.coins-=8;add('bread')}market()}]])}
const inventory=()=>panel('Inventory',Object.keys(S.inv).map(k=>[`Eat ${k} ×${S.inv[k]}`,()=>{if(k!='jute'&&k!='mustard'){add(k,-1);S.food=Math.min(100,S.food+25);S.hp=Math.min(100,S.hp+10)}else say('You cannot eat that.');inventory()}]));
const pause=()=>panel('Paused',[['Save game',save],...Object.keys(Q).map(k=>[`Graphics: ${k}`,()=>quality(k)]),['Load game',()=>say(load()?'Game loaded.':'No valid save found.')]]);
function interact(){
 const npc=NPC.find(v=>near(v.g.position.x,v.g.position.z,2.5));if(npc)return say(`${npc.name}: ${npc.line}`);
 if(near(...MARKET,4))return market();
 if(near(...HOME,5)){do{S.time+=1}while(S.time<1);S.time=.25;newDay();S.st=100;S.hp=Math.min(100,S.hp+30);save();return say('You slept until morning. Game saved.')}
 const i=plots.findIndex(p=>near(p.x,p.z,1.3));if(i<0)return;const p=S.plots[i];
 if(p.s==0){p.s=1;say('Ploughed. Press E again to sow.')}
 else if(p.s==1){if(!CROPS[S.seed][1].includes(date().s))return say(`${S.seed} is out of season. Press Q to change seed.`);Object.assign(p,{s:2,c:S.seed,g:0,w:rain});say(`Sowed ${S.seed}. Press E to water.`)}
 else if(p.g>=CROPS[p.c][0]){add(p.c,4);if(p.c=='rice')quest(1);say(`Harvested 4 ${p.c}.`);S.plots[i]={s:0}}
 else{p.w=true;say(`Watered. ${p.g}/${CROPS[p.c][0]} days grown.`)}}
function cast(){
 if(fish){if(fish.t>0)say('You pulled too early. The fish escaped.');else{const s=date().s,l=['rui','katla','shing','magur'];if(s==1||s==2)l.push('ilish','ilish');const f=l[Math.floor(Math.random()*l.length)];add(f);quest(2);say(`You caught a ${f}!`)}fish=null;return}
 if(Math.abs(S.x-riverX(S.z))>14)return say('Stand by the river to fish.');fish={t:2+Math.random()*4};say('Line cast. Wait for the bite...')}
const keys={};let yaw=0,pitch=.4,vy=0,jy=0;
onkeydown=e=>{if(e.key=='Alt')e.preventDefault();keys[e.code]=true;if(!run)return;const c=e.code;
 if(c=='Escape'||c=='KeyP')return $('panel').hidden?pause():($('panel').hidden=true);if(!$('panel').hidden||e.repeat)return;
 if(c=='KeyE'){interact();work=1.2}if(c=='KeyF')cast();if(c=='KeyI')inventory();
 if(c=='KeyQ'){const k=Object.keys(CROPS);S.seed=k[(k.indexOf(S.seed)+1)%k.length];say(`Seed: ${S.seed}`)}
 if(c=='Space'&&jy==0)vy=6};
onkeyup=e=>keys[e.code]=false;onblur=()=>{for(const k in keys)keys[k]=false};
R.domElement.onclick=()=>R.domElement.requestPointerLock();
onmousemove=e=>{if(document.pointerLockElement||e.buttons){yaw-=e.movementX*.004;pitch=Math.max(.05,Math.min(1.2,pitch+e.movementY*.003))}};
function start(){run=true;$('menu').hidden=true}
$('new').onclick=()=>{S=fresh();start()};$('cont').onclick=()=>load()?start():alert('No valid save found. Choose New game.');

function update(dt){
 S.time+=dt/240;if(S.time>=1){S.time-=1;newDay()}
 let f=(keys.KeyW|0)-(keys.KeyS|0),r=(keys.KeyD|0)-(keys.KeyA|0);const moving=f||r,swim=H(S.x,S.z)<-1.6,sprint=moving&&keys.ShiftLeft&&S.st>1;
 if(moving){fish=null;const v=(swim?2.5:sprint?7:keys.KeyC?1.2:keys.AltLeft?1.6:4)*dt/Math.hypot(f,r),dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*v,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*v;
  const free=(x,z)=>Math.abs(x)<140&&Math.abs(z)<140&&!solids.some(([a,b,c])=>Math.hypot(x-a,z-b)<c+.35);
  if(free(S.x+dx,S.z))S.x+=dx;if(free(S.x,S.z+dz))S.z+=dz;hero.rotation.y=Math.atan2(dx,dz)}
 S.st=Math.max(0,Math.min(100,S.st+(sprint?-15:10)*dt));S.food=Math.max(0,S.food-dt*.2);if(!S.food)S.hp=Math.max(10,S.hp-dt);
 vy-=15*dt;jy=Math.max(0,jy+vy*dt);if(!jy)vy=0;
 if(fish){fish.t-=dt;if(fish.t<=0&&!fish.bit){fish.bit=true;say('BITE! Press F now!')}if(fish.t<-1){fish=null;say('The fish slipped away.')}}}
const map=$('map').getContext('2d');
function drawMap(){map.fillStyle='#5d7f3a';map.fillRect(0,0,150,150);const dot=(x,z,c,s=4)=>{map.fillStyle=c;map.fillRect(75+x/2-s/2,75+z/2-s/2,s,s)};
 for(let z=-150;z<150;z+=4)dot(riverX(z),z,'#4aa',8);dot(...HOME,'#fd8',6);dot(...MARKET,'#e53',6);dot(-21,9,'#a72',8);dot(S.x,S.z,'#fff',5)}
const fx=G.environment(scene,H,riverX,(x,z)=>Math.abs(x-riverX(z))<11||(x>-28&&x<-13&&z>2&&z<17)||solids.some(([a,b,c])=>Math.hypot(x-a,z-b)<c+.5));
const Q={Low:[0,0,.8],Medium:[1024,8000,1],High:[2048,18000,1.5],Ultra:[4096,30000,2]};
function quality(k){if(!Q[k])k='Medium';const[sh,gr,pr]=Q[k];sun.castShadow=sh>0;if(sh){sun.shadow.mapSize.set(sh,sh);sun.shadow.map?.dispose();sun.shadow.map=null}fx.grass.count=gr;R.setPixelRatio(Math.min(devicePixelRatio,pr));try{localStorage.setItem(KEY+'q',k)}catch{}}
let q0;try{q0=localStorage.getItem(KEY+'q')}catch{}quality(q0);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
let dist=6,work=0;const look=new T.Vector3();addEventListener('wheel',e=>dist=Math.max(2.5,Math.min(12,dist+e.deltaY*.005)));
document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;pointer-events:none;box-shadow:inset 0 0 140px #0007"></div>');
let last=0,clock=0;
R.setAnimationLoop(t=>{const dt=Math.min((t-last)/1000,.05);last=t;clock+=dt;
 if(run&&$('panel').hidden)update(dt);
 const ground0=H(S.x,S.z),y=Math.max(ground0,-1.9)+jy,walking=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD;
 hero.position.set(S.x,y,S.z);work-=dt;const swim=ground0<-1.6,speed=walking&&run&&$('panel').hidden?(swim?2.5:keys.ShiftLeft&&S.st>1?7:keys.KeyC?1.2:keys.AltLeft?1.6:4):0;
 G.animate(hero,speed,dt,swim?'swim':jy>0?'jump':fish?'fish':work>0?'work':keys.KeyC?'crouch':'',clock);
 NPC.forEach((v,i)=>{const night=S.time>.8||S.time<.2,a=clock*.15+i*2,talk=near(v.g.position.x,v.g.position.z,2.5),x=v.x+(night?0:Math.cos(a)*3),z=v.z+(night?0:Math.sin(a)*3);
  if(!talk){v.g.position.set(x,H(x,z),z);v.g.rotation.y=-a;G.animate(v.g,night?0:.45,dt,'',clock)}});
 plots.forEach((p,i)=>{const q=S.plots[i];p.m.color.set(q.w?0x3f2a18:q.s?0x7a5230:0x8b7d45);p.c.visible=q.s==2;
  if(q.s==2){const k=Math.min(1,q.g/CROPS[q.c][0]);p.c.scale.set(1,.2+k*.8,1);p.c.children[0].material.color.set(k==1?0xe0b93c:0x5fae3a);p.c.children.forEach(m=>m.material=p.c.children[0].material)}});
 const d=date(),light=Math.max(0,Math.sin((S.time-.25)*Math.PI*2));
 const golden=light<.4?1-light/.4:0;scene.background.set(0x141f3d).lerp(new T.Color(rain?0x84919c:0x9cc4e4),Math.min(1,light*1.5));if(light>0)scene.background.lerp(new T.Color(0xf0975a),golden*(rain?.1:.6));
 scene.fog.color.copy(scene.background);scene.fog.density=rain?.018:Math.abs(S.time-.3)<.1?.016:d.s==4?.012:.006;
 const moon=light==0;hemi.intensity=moon?.45:.3+light*.7;hemi.color.set(moon?0x6f86c4:0xcfe4ff);
 sun.color.set(moon?0x9db4ff:0xfff1d8);if(!moon)sun.color.lerp(new T.Color(0xff9440),golden);sun.intensity=moon?.5:(.4+light*2.4)*(rain?.45:1);
 const az=(S.time-.25)*Math.PI*2;sun.position.set(S.x+(moon?20:Math.cos(az)*40),moon?35:8+light*40,S.z+18);sun.target.position.set(S.x,0,S.z);R.toneMappingExposure=moon?1.1:1;
 water.material.normalMap.offset.set(clock*.01,clock*.016);fx.update(dt,clock,S.x,S.z,rain,S.time,d.s,light);
 ground.color.set([0x85a047,0x4f8f3f,0x6f9a45,0x93924a,0x8f8a5a,0x72a63e][d.s]);water.position.y=d.s==1?-.45:d.s==4?-1.2:-.8;
 drops.visible=rain;drops.position.set(S.x,-(clock*14%8),S.z);
 let far=.5;const cx=Math.sin(yaw)*Math.cos(pitch),cz=Math.cos(yaw)*Math.cos(pitch);while(far<dist&&!solids.some(([a,b,c])=>c>1&&Math.hypot(S.x+cx*far-a,S.z+cz*far-b)<c))far+=.25;
 const want=new T.Vector3(S.x+cx*far,y+1.5+Math.sin(pitch)*far,S.z+cz*far);want.y=Math.max(want.y,H(want.x,want.z)+.4);cam.position.lerp(want,1-Math.exp(-14*dt));
 cam.lookAt(look.set(S.x,y+1.4,S.z));
 noteT-=dt;const plot=plots.some(p=>near(p.x,p.z,1.3)),hint=NPC.some(v=>near(v.g.position.x,v.g.position.z,2.5))?'E: talk':near(...MARKET,4)?'E: trade':near(...HOME,5)?'E: sleep and save':plot?'E: farm, Q: change seed':'WASD move, F fish, I inventory, P pause';
 $('msg').textContent=noteT>0?note:hint;
 $('hud').innerHTML=`${d.d} ${MONTHS[d.m]}, year ${d.y}<br>${SEASONS[d.s]}${rain?', raining':''}<br>Health ${S.hp|0}<br>Food ${S.food|0}<br>Stamina ${S.st|0}<br>${S.coins} copper<br>Seed: ${S.seed}`;
 const q=QUESTS[S.q];$('quest').textContent=q?`${q[0]}: ${q[1]}`:'Free life: farm, fish and explore.';
 drawMap();R.render(scene,cam)});
