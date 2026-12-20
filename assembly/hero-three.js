
/* ASSEMBLY / Cinematic optical computing sculpture.
   Rendering only: the existing assembly scheduler and accessible Canvas
   controls own progress, drag, keyboard navigation and signal triggers. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const host=document.querySelector('.portrait'),fallback=host?.querySelector('[data-art="core"]');
if(host&&fallback)try{install()}catch(e){host.dataset.renderer='canvas';console.warn('Assembly WebGL unavailable; using Canvas fallback.',e)}
function install(){
const canvas=document.createElement('canvas');canvas.className='hero3d-canvas';canvas.setAttribute('aria-hidden','true');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
renderer.setClearColor(0x101013,1);
host.append(canvas);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(37,1,.1,40);
camera.position.set(0,.15,7.8);camera.lookAt(0,0,0);
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.045);
scene.environment=env.texture;scene.environmentIntensity=.82;room.dispose();pmrem.dispose();
const bg=document.createElement('canvas');bg.width=bg.height=256;const bgc=bg.getContext('2d'),gradient=bgc.createRadialGradient(110,90,3,128,128,170);gradient.addColorStop(0,'#302a28');gradient.addColorStop(.45,'#1d1d20');gradient.addColorStop(1,'#0a0b0e');bgc.fillStyle=gradient;bgc.fillRect(0,0,256,256);const bgtex=new THREE.CanvasTexture(bg);bgtex.colorSpace=THREE.SRGBColorSpace;scene.background=bgtex;
function light(color,intensity,x,y,z){const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
light(0xffe0c6,4.1,-3,5,5);light(0xb7d8ff,2.0,5,1,-2);light(0xff7e3c,2.1,1,-3,-4);scene.add(new THREE.HemisphereLight(0xdce7ff,0x584137,.7));
const root=new THREE.Group();scene.add(root);
const titanium=new THREE.MeshStandardMaterial({color:0x76787f,metalness:.93,roughness:.29,envMapIntensity:1.15});
const graphite=new THREE.MeshStandardMaterial({color:0x22252c,metalness:.8,roughness:.32,envMapIntensity:1});
const silver=new THREE.MeshStandardMaterial({color:0xb9b6ac,metalness:.95,roughness:.24,envMapIntensity:1.25});
const copper=new THREE.MeshStandardMaterial({color:0xb96a38,metalness:.87,roughness:.33,envMapIntensity:1.2});
const warm=new THREE.MeshStandardMaterial({color:0xe39453,emissive:0xff8734,emissiveIntensity:2.0,metalness:.35,roughness:.35});
const soft=new THREE.MeshStandardMaterial({color:0x653e2d,emissive:0xdb6e2e,emissiveIntensity:.5,metalness:.4,roughness:.4});
const glass=new THREE.MeshPhysicalMaterial({color:0xb8d2d4,metalness:.07,roughness:.12,transmission:.64,thickness:.42,ior:1.45,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.1,transparent:true,opacity:.85});
const coreMat=new THREE.MeshStandardMaterial({color:0xe4b18c,metalness:.62,roughness:.24,emissive:0xb84b21,emissiveIntensity:.45});
const phaseParts=[],ringGroups=[],curves=[];
const add=(parent,g,m)=>{const mesh=new THREE.Mesh(g,m);parent.add(mesh);return mesh};
const rand=i=>{const x=Math.sin(i*127.1+19.4)*43758.5453;return x-Math.floor(x)};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function phase(group,start,end,offset=V(0,0,0)){phaseParts.push({group,start,end,offset});return group}
function ringGeometry(r,width,depth,a,b){
 // Bevelled annular rail, octagonal cross-section, radial sweep.
 const bevel=Math.min(width,depth)*.22, hw=width/2,hd=depth/2,section=[[-hw+bevel,-hd],[hw-bevel,-hd],[hw,-hd+bevel],[hw,hd-bevel],[hw-bevel,hd],[-hw+bevel,hd],[-hw,hd-bevel],[-hw,-hd+bevel]],count=Math.max(12,Math.ceil((b-a)*32)),pos=[],idx=[];
 for(let i=0;i<=count;i++){const t=a+(b-a)*i/count;for(const [dr,z] of section)pos.push((r+dr)*Math.cos(t),(r+dr)*Math.sin(t),z)}
 for(let i=0;i<count;i++)for(let j=0;j<8;j++){const k=i*8+j,n=i*8+(j+1)%8;idx.push(k,n,k+8,n,n+8,k+8)}
 for(let j=1;j<7;j++){idx.push(0,j+1,j);const k=count*8;idx.push(k,k+j,k+j+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function band(parent,r,rx,ry,rz,n,start,offset){
 const shell=new THREE.Group(),orbit=new THREE.Group();shell.rotation.set(rx,ry,rz);shell.add(orbit);root.add(shell);phase(shell,start,start+.32,offset);ringGroups.push({orbit,rate:((n%2)?1:-1)*(.045+n*.004)});
 const metal=[],edges=[],inlay=[],panel=[],t=2*Math.PI/n;
 for(let i=0;i<n;i++){
 const a=i*t+.035,b=(i+1)*t-.035;
 metal.push(ringGeometry(r,.135,.082,a,b));
 edges.push(ringGeometry(r+.074,.013,.03,a,b),ringGeometry(r-.074,.012,.026,a,b));
 inlay.push(ringGeometry(r-.031,.018,.014,a+.015,b-.015).translate(0,0,.047));
 if(i%2===0)panel.push(ringGeometry(r,.081,.024,a+.07,b-.07).translate(0,0,.05));
 }
 add(orbit,mergeGeometries(metal),titanium);add(orbit,mergeGeometries(edges),silver);add(orbit,mergeGeometries(inlay),copper);if(panel.length)add(orbit,mergeGeometries(panel),graphite);
 const ticks=new THREE.InstancedMesh(new THREE.BoxGeometry(.008,.034,.008),silver,n*10),o=new THREE.Object3D();
 for(let i=0;i<n*10;i++){const a=i/(n*10)*Math.PI*2;o.position.set((r+.008)*Math.cos(a),(r+.008)*Math.sin(a),.066);o.rotation.set(0,0,a-Math.PI/2);o.scale.set(1,i%5===0?1.55:.65,1);o.updateMatrix();ticks.setMatrixAt(i,o.matrix)}orbit.add(ticks);
 const contacts=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,9,6),warm,n);
 for(let i=0;i<n;i++){const a=i*t+.02;o.position.set(r*Math.cos(a),r*Math.sin(a),.057);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();contacts.setMatrixAt(i,o.matrix)}orbit.add(contacts);
 // A thin secondary copper rail, offset in depth, creates visible parallax.
 add(orbit,new THREE.TorusGeometry(r-.12,.011,7,120),copper).position.z=-.065;
}
band(1.87,.82,.30,-.35,7,.02,V(-.38,.24,-.85));
band(1.67,-.56,.85,.18,8,.13,V(.64,-.2,.6));
band(1.48,.30,-.78,.68,6,.24,V(-.55,-.40,.45));
const inner=new THREE.Group();root.add(inner);phase(inner,.06,.42,V(0,.13,1.0));
// An optical core: real faceted glass shell around a machined seed crystal.
add(inner,new THREE.IcosahedronGeometry(.55,1),glass);
const seed=add(inner,new THREE.IcosahedronGeometry(.31,0),coreMat);
const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(.57,1),18),new THREE.LineBasicMaterial({color:0xc4b6a9,transparent:true,opacity:.28}));inner.add(outline);
const coreCoils=new THREE.Group();inner.add(coreCoils);
for(let i=0;i<3;i++){const coil=add(coreCoils,new THREE.TorusGeometry(.70+i*.075,.018,8,72),i===1?silver:copper);coil.rotation.set(.45+i*.65,.6-i*.7,i*.8)}
const centralLamp=new THREE.PointLight(0xff843e,8,3.2,2);inner.add(centralLamp);
const fiberRoot=new THREE.Group();root.add(fiberRoot);phase(fiberRoot,.31,.72,V(0,-.15,.55));
const nodeRoot=new THREE.Group();root.add(nodeRoot);phase(nodeRoot,.48,.87,V(0,.26,-.5));
const nodePositions=[];const count=34,golden=Math.PI*(3-Math.sqrt(5));
for(let i=0;i<count;i++){const y=1-2*(i+.5)/count,r=Math.sqrt(1-y*y),a=i*golden;nodePositions.push(V(Math.cos(a)*r*1.26,y*1.30,Math.sin(a)*r*1.23))}
const connect=new Set(),fiberGeo=[],fineGeo=[];
for(let i=0;i<count;i++){
 const list=nodePositions.map((p,j)=>({j,d:p.distanceTo(nodePositions[i])})).filter(x=>x.j!==i).sort((a,b)=>a.d-b.d).slice(0,i%3===0?3:2);
 for(const {j} of list){const k=[i,j].sort((a,b)=>a-b).join(':');if(connect.has(k))continue;connect.add(k);const a=nodePositions[i],b=nodePositions[j],m=a.clone().add(b).normalize().multiplyScalar(1.48+rand(i*13+j)*.12),curve=new THREE.QuadraticBezierCurve3(a,m,b);curves.push({curve,a:i,b:j,phase:rand(i*19+j),speed:.22+rand(i+j*11)*.18});fiberGeo.push(new THREE.TubeGeometry(curve,24,.011,6,false));const c=new THREE.QuadraticBezierCurve3(a.clone().multiplyScalar(.987),m.clone().multiplyScalar(.975),b.clone().multiplyScalar(.987));fineGeo.push(new THREE.TubeGeometry(c,18,.0045,5,false))}
}
add(fiberRoot,mergeGeometries(fiberGeo),copper);add(fiberRoot,mergeGeometries(fineGeo),soft);
const spokes=[];for(let i=0;i<count;i+=2){const p=nodePositions[i],a=p.clone().normalize().multiplyScalar(.58),m=p.clone().multiplyScalar(.71).add(V(.15*Math.sin(i),.08*Math.cos(i*2),.1*Math.sin(i*3))),curve=new THREE.QuadraticBezierCurve3(a,m,p);spokes.push(new THREE.TubeGeometry(curve,20,.006,5,false));curves.push({curve,a:i,b:i,phase:rand(i*23),speed:.32})}add(fiberRoot,mergeGeometries(spokes),soft);
// Tiny radial opto-electronic connectors, drawn with GPU instancing.
const sockets=new THREE.InstancedMesh(new THREE.CylinderGeometry(.047,.064,.105,8),graphite,count),collars=new THREE.InstancedMesh(new THREE.CylinderGeometry(.052,.052,.024,8),silver,count),lights=new THREE.InstancedMesh(new THREE.SphereGeometry(.029,9,7),warm,count),dummy=new THREE.Object3D(),up=V(0,1,0),normal=new THREE.Vector3();
for(let i=0;i<count;i++){const p=nodePositions[i];normal.copy(p).normalize();dummy.quaternion.setFromUnitVectors(up,normal);dummy.scale.set(1,1,1);dummy.position.copy(p);dummy.updateMatrix();sockets.setMatrixAt(i,dummy.matrix);dummy.position.copy(p).addScaledVector(normal,.046);dummy.updateMatrix();collars.setMatrixAt(i,dummy.matrix);dummy.position.copy(p).addScaledVector(normal,.069);dummy.updateMatrix();lights.setMatrixAt(i,dummy.matrix);lights.setColorAt(i,new THREE.Color(i%5===0?0xffc18f:0xff9653))}
nodeRoot.add(sockets,collars,lights);
// Fine, depth-tested GPU particle field. A radial sprite avoids square pixels.
const sprite=document.createElement('canvas');sprite.width=sprite.height=32;const sc=sprite.getContext('2d'),sg=sc.createRadialGradient(16,16,0,16,16,16);sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(.25,'rgba(255,255,255,.75)');sg.addColorStop(1,'rgba(255,255,255,0)');sc.fillStyle=sg;sc.fillRect(0,0,32,32);const tex=new THREE.CanvasTexture(sprite);
const pc=new THREE.BufferGeometry(),pos=[],colors=[],c1=new THREE.Color(0xc99e7f),c2=new THREE.Color(0x8399aa);
for(let i=0;i<1550;i++){const y=rand(i*7+3)*2-1,a=rand(i*17+6)*Math.PI*2,r=Math.sqrt(1-y*y),rad=.48+rand(i*31+9)*.89;pos.push(Math.cos(a)*r*rad,y*rad,Math.sin(a)*r*rad);const c=c1.clone().lerp(c2,rand(i*13+4)*.75);colors.push(c.r,c.g,c.b)}
pc.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));pc.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));const cloud=new THREE.Points(pc,new THREE.PointsMaterial({size:.022,map:tex,vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:THREE.AdditiveBlending}));const cloudGroup=new THREE.Group();cloudGroup.add(cloud);root.add(cloudGroup);phase(cloudGroup,.42,.88,V(.1,0,0));
const pulseRoot=new THREE.Group();root.add(pulseRoot);phase(pulseRoot,.69,.98);
const pulseMat=new THREE.MeshStandardMaterial({color:0xffc49a,emissive:0xff9a54,emissiveIntensity:4.3,roughness:.3,metalness:.1});
const pulses=new THREE.InstancedMesh(new THREE.SphereGeometry(.019,8,6),pulseMat,curves.length);pulses.instanceMatrix.setUsage(THREE.DynamicDrawUsage);pulses.frustumCulled=false;pulseRoot.add(pulses);
const marker=add(root,new THREE.TorusGeometry(.092,.009,7,32),warm);marker.visible=false;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),nodeWorld=new THREE.Vector3();
let composer=null;try{composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new THREE.Vector2(512,512),.83,.38,1.05));composer.addPass(new OutputPass())}catch{composer=null}
let width=0,height=0,dpr=0,last=0,animTime=0,active=false,failed=false,triggerTime=-100,lastTrigger=-100,completed=false,lastRendered=-100,hover=-1;
function disable(e){failed=true;active=false;host.classList.remove('hero3d-active');host.dataset.renderer='canvas';if(e)console.warn('Assembly hero reverted to Canvas.',e);return false}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disable()});
function resize(w,h){const ratio=Math.min(w<430?1.2:1.55,window.devicePixelRatio||1);if(width===w&&height===h&&dpr===ratio)return;const changed=width!==w||height!==h;width=w;height=h;dpr=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);if(composer){composer.setPixelRatio(ratio);composer.setSize(w,h)}if(changed){camera.aspect=w/h;const fitRadius=2.03;const halfFov=THREE.MathUtils.degToRad(camera.fov/2),fit=fitRadius/Math.tan(halfFov)/Math.min(1,camera.aspect);camera.position.set(0,.15,Math.max(6.75,fit*1.09));camera.lookAt(0,0,0);camera.updateProjectionMatrix()}}
function updatePulse(t,energy,selected,reduced){const q=new THREE.Vector3();for(let i=0;i<curves.length;i++){const x=curves[i],u=reduced?x.phase:(t*x.speed+x.phase)%1;x.curve.getPoint(u,q);dummy.position.copy(q);dummy.quaternion.identity();const size=1+energy*1.9+(x.a===selected||x.b===selected?.7:0);dummy.scale.setScalar(size);dummy.updateMatrix();pulses.setMatrixAt(i,dummy.matrix)}pulses.instanceMatrix.needsUpdate=true}
function draw(state){
 if(failed)return false;const {w,h,t,progress,paused,reduced,yaw,pitch,drag,pointer:mouse,trigger}=state;
 if(!w||!h)return false;
 const dt=clamp(t-last,0,.05);last=t;if(!paused&&!reduced)animTime+=dt;
 const changed=w!==width||h!==height,interval=w<430?1/30:1/45;
 if(active&&!changed&&!reduced&&!drag&&t-lastRendered<interval)return true;
 try{resize(w,h);const p=clamp(progress);if(p<.04){completed=false;triggerTime=-100}if(p>=.995&&!completed){completed=true;triggerTime=animTime}
 if(trigger!==lastTrigger){lastTrigger=trigger;if(trigger>=0)triggerTime=animTime}
 const energy=reduced?0:Math.exp(-Math.max(0,animTime-triggerTime)*1.6)*(animTime>=triggerTime?1:0);
 for(const x of phaseParts){const v=smooth((p-x.start)/(x.end-x.start));x.group.visible=v>.002;x.group.scale.setScalar(.67+.33*v);x.group.position.copy(x.offset).multiplyScalar(1-v)}
 const idle=reduced||drag?0:.11*Math.sin(animTime*.29);
 root.rotation.set(pitch+.08+idle*.5,yaw+idle,-.29+idle*.25);
 ringGroups.forEach((x,i)=>{x.orbit.rotation.z=reduced?0:animTime*x.rate*(1+energy*.5)});
 seed.rotation.set(animTime*.15,animTime*.22,animTime*.09);coreCoils.rotation.set(animTime*.07,animTime*.12,0);cloud.rotation.y=animTime*.045;
 centralLamp.intensity=6+energy*10;coreMat.emissiveIntensity=.42+energy*1.4;
 scene.updateMatrixWorld(true);hover=-1;if(mouse&&p>.95&&!drag){pointer.set(mouse[0]/w*2-1,1-mouse[1]/h*2);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObject(sockets,false);if(hits.length)hover=hits[0].instanceId;else{let best=16;for(let i=0;i<count;i++){nodeWorld.copy(nodePositions[i]);nodeRoot.localToWorld(nodeWorld);nodeWorld.project(camera);const dist=Math.hypot((nodeWorld.x-pointer.x)*w/2,(nodeWorld.y-pointer.y)*h/2);if(dist<best){best=dist;hover=i}}}}
 marker.visible=hover>=0&&p>.95;if(marker.visible){marker.position.copy(nodePositions[hover]);marker.quaternion.setFromUnitVectors(V(0,0,1),nodePositions[hover].clone().normalize())}
 updatePulse(animTime,energy,hover,reduced);
 if(composer)composer.render();else renderer.render(scene,camera);
 lastRendered=t;if(!active){active=true;host.classList.add('hero3d-active');host.dataset.renderer='webgl';}return true
 }catch(e){return disable(e)}
}
window.AssemblyHero3D={draw};
}
