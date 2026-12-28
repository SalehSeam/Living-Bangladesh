import * as T from 'three';
const rand=(a,b)=>a+Math.random()*(b-a);
function tex(sx,sy,rep,contrast=60){const N=256,c=document.createElement('canvas'),n=c.cloneNode();c.width=c.height=n.width=n.height=N;
 const g=c.getContext('2d');g.fillStyle='#ddd';g.fillRect(0,0,N,N);
 for(let i=0;i<5000;i++){const v=rand(225-contrast,255)|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rand(0,N),rand(0,N),rand(1,sx),rand(1,sy))}
 const s=g.getImageData(0,0,N,N).data,h=g.createImageData(N,N),at=(x,y)=>s[(((y+N)%N)*N+(x+N)%N)*4];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)h.data.set([128+(at(x-1,y)-at(x+1,y)),128+(at(x,y+1)-at(x,y-1)),255,255],(y*N+x)*4);
 n.getContext('2d').putImageData(h,0,0);
 const[map,normalMap]=[c,n].map(i=>{const t=new T.CanvasTexture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);return t});map.colorSpace=T.SRGBColorSpace;return{map,normalMap}}
const std=(color,t,roughness=.95)=>new T.MeshStandardMaterial({color,roughness,...t});
export const M={grass:std(0x6f9a45,tex(5,9,90)),mud:std(0xb07c50,tex(9,9,2)),thatch:std(0xd0aa55,tex(2,50,3,110)),wood:std(0x6b4a2b,tex(3,70,1,100))};
export const wind={uTime:{value:0},uWind:{value:.3}};
function sway(m,amount){m.onBeforeCompile=s=>{Object.assign(s.uniforms,wind);s.vertexShader='uniform float uTime,uWind;\n'+s.vertexShader.replace('#include <begin_vertex>',
 `#include <begin_vertex>\nfloat ph=instanceMatrix[3].x*.35+instanceMatrix[3].z*.27;float k=uWind*${amount};transformed.x+=sin(uTime*2.2+ph+position.y)*k;transformed.z+=cos(uTime*1.7+ph+position.x)*k*.6;`)};return m}
export function foliage(){const p=[];for(let i=0;i<220;i++){const v=new T.Vector3().randomDirection().multiplyScalar(rand(.8,2));
 const q=new T.PlaneGeometry(.55,.3).rotateX(rand(-1,1)).rotateY(rand(0,6.3)).translate(v.x,v.y*.75,v.z).toNonIndexed();p.push(q)}
 const g=new T.BufferGeometry();for(const a of['position','normal'])g.setAttribute(a,new T.Float32BufferAttribute(p.flatMap(q=>[...q.attributes[a].array]),3));return g}
export const leafMat=sway(new T.MeshStandardMaterial({color:0x4d8a35,roughness:.8,side:T.DoubleSide}),'.12');

export function person(cloth,scene){const g=new T.Group(),skin=std(0x9b6a44,{},.7),shirt=std(cloth),dhoti=std(0xe9dfc8);
 const add=(p,geo,m,y=0)=>{const o=new T.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const joint=(p,x,y)=>{const j=new T.Group();j.position.set(x,y,0);p.add(j);return j},cap=(r,l)=>new T.CapsuleGeometry(r,l,4,10);
 const body=joint(g,0,.92),torso=joint(body,0,0);add(torso,cap(.17,.34),shirt,.33).scale.z=.7;add(torso,new T.SphereGeometry(.125,16,12),skin,.73);
 add(torso,new T.SphereGeometry(.132,16,8,0,6.3,0,1.3),std(0x17100c),.75);add(body,new T.CylinderGeometry(.16,.23,.32,12),dhoti,-.06);
 const limb=(p,x,y,l,r,m1,m2)=>{const a=joint(p,x,y);add(a,cap(r,l-r),m1,-l/2);const b=joint(a,0,-l);add(b,cap(r*.8,l-r),m2,-l/2);return[a,b]};
 g.legs=[-.1,.1].map(x=>limb(body,x,-.04,.43,.08,dhoti,skin));g.arms=[-.23,.23].map(x=>limb(torso,x,.54,.3,.052,shirt,skin));
 g.body=body;g.torso=torso;g.phase=0;scene.add(g);return g}
export function animate(g,speed,dt,pose,t){g.phase+=speed*dt*(speed>6?1.5:2.3);const s=Math.sin(g.phase),run=speed>6,a=speed?(run?.95:.55):0,b=1-Math.exp(-12*dt);
 const go=(o,x)=>o.rotation.x+=(x-o.rotation.x)*b;let lean=run?.25:0,y=.92+(speed?Math.abs(Math.cos(g.phase))*.04:Math.sin(t*2)*.008);
 g.legs.forEach(([h,k],i)=>{const d=i?-1:1;let hx=s*d*a,kx=Math.max(0,-Math.cos(g.phase)*d)*a*1.6;
  if(pose=='crouch'){hx-=1.1;kx+=1.7}if(pose=='jump'){hx=-.6;kx=1.1}if(pose=='swim'){hx=Math.sin(t*6)*d*.4;kx=.2}go(h,hx);go(k,kx)});
 g.arms.forEach(([h,e],i)=>{const d=i?1:-1;let ax=s*d*a*.8,ex=run?-1.3:-.15;
  if(pose=='work'){ax=-1+Math.sin(t*9)*.6;ex=-.5}if(pose=='fish'){ax=-1.2;ex=-.4}if(pose=='jump')ax=-.8;if(pose=='swim'){ax=-2+Math.sin(t*5+i*3.14)*1.2;ex=-.2}go(h,ax);go(e,ex)});
 if(pose=='work')lean=.7;if(pose=='crouch'){lean=.35;y=.6}if(pose=='swim')lean=1.3;go(g.torso,lean);g.body.position.y+=(y-g.body.position.y)*b}

export function environment(scene,H,riverX,blocked){
 const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d'),gr=x.createLinearGradient(0,0,0,32);
 gr.addColorStop(0,'#6fa4e0');gr.addColorStop(.5,'#f3e3c4');gr.addColorStop(.52,'#6b6038');gr.addColorStop(1,'#2e2a18');x.fillStyle=gr;x.fillRect(0,0,64,32);
 const env=new T.CanvasTexture(c);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;scene.environment=env;
 const blade=new T.BufferGeometry().setFromPoints([[-.03,0,0],[.03,0,0],[0,.45,0],[0,0,-.03],[.1,.35,.02],[0,0,.03],[-.01,0,0],[-.11,.3,-.03],[.04,0,0]].map(p=>new T.Vector3(...p)));blade.computeVertexNormals();
 const gm=sway(new T.MeshStandardMaterial({color:0x8fbc4c,side:T.DoubleSide,roughness:1}),'position.y*position.y'),grass=new T.InstancedMesh(blade,gm,30000),o=new T.Object3D();
 for(let i=0;i<30000;){const px=rand(-55,55),pz=rand(-55,55);if(blocked(px,pz))continue;o.position.set(px,H(px,pz),pz);o.rotation.y=rand(0,6.3);o.scale.setScalar(rand(.5,1.2));o.updateMatrix();grass.setMatrixAt(i++,o.matrix)}
 grass.receiveShadow=true;scene.add(grass);
 const cloud=(n,geo,m)=>{const p=new T.Points(new T.BufferGeometry().setFromPoints(Array.from({length:n},geo)),new T.PointsMaterial(m));p.frustumCulled=false;scene.add(p);return p};
 const falling=cloud(160,()=>new T.Vector3(rand(-20,20),rand(0,8),rand(-20,20)),{color:0xc99a2e,size:.13});
 const splash=cloud(250,()=>new T.Vector3(),{color:0xdcefff,size:.09,transparent:true,opacity:.7});
 const puddleMat=new T.MeshStandardMaterial({color:0x4a3c28,roughness:.04,metalness:.6,transparent:true,opacity:0,depthWrite:false});
 for(let i=0;i<60;){const px=rand(-30,30),pz=rand(-30,30);if(blocked(px,pz))continue;const p=new T.Mesh(new T.CircleGeometry(rand(.3,1.2),20),puddleMat);p.rotation.x=-Math.PI/2;p.scale.y=rand(.4,.8);p.position.set(px,H(px,pz)+.02,pz);scene.add(p);i++}
 const d=document.createElement('canvas');d.width=d.height=64;const y=d.getContext('2d'),r=y.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(1,'#fff0');y.fillStyle=r;y.fillRect(0,0,64,64);
 const mistMat=new T.SpriteMaterial({map:new T.CanvasTexture(d),transparent:true,depthWrite:false,opacity:0});
 for(let z=-130;z<130;z+=7){const s=new T.Sprite(mistMat);s.position.set(riverX(z)+rand(-9,9),rand(0,1),z);s.scale.set(rand(14,24),rand(3,5),1);scene.add(s)}
 let wet=0;
 return{grass,update(dt,t,px,pz,rain,time,season,light){
  wet=Math.max(0,Math.min(1,wet+dt*(rain?.15:-.02)));wind.uTime.value=t;wind.uWind.value=rain?.32:.1+.05*Math.sin(t*.2);
  for(const k in M)M[k].roughness=.95-wet*(k=='grass'?.45:.6);M.mud.color.set(0xb07c50).multiplyScalar(1-wet*.4);
  puddleMat.opacity=wet*.85;mistMat.opacity=Math.max(0,1-Math.abs(time-.3)/.12)*.45+(rain?.12:0);scene.environmentIntensity=.1+light*.35;
  leafMat.color.set([0x4d8a35,0x35792f,0x55823a,0x8a8a34,0x77702f,0x6fa83c][season]);
  falling.visible=season>1&&season<5;falling.position.set(px,H(px,pz),pz);const a=falling.geometry.attributes.position;
  for(let i=0;i<a.count;i++){let v=a.getY(i)-dt*.7,u=a.getX(i)+dt*wind.uWind.value*6;if(v<0)v=8;if(u>20)u=-20;a.setXY(i,u+Math.sin(t*2+i)*dt,v)}a.needsUpdate=true;
  splash.visible=rain;const b=splash.geometry.attributes.position;for(let i=0;i<b.count;i++){const u=px+rand(-12,12),v=pz+rand(-12,12);b.setXYZ(i,u,Math.max(H(u,v),-.8)+.05,v)}b.needsUpdate=true}}}
