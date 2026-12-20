
/* CONVERGENCE / an abstract, interwoven material sculpture.
   Three independently assembled strands. The existing Assembly scheduler
   owns the progress and the accessible canvas owns interaction. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const host=document.querySelector('.portrait'),fallback=host?.querySelector('[data-art="core"]');
if(host&&fallback)try{install()}catch(e){host.dataset.renderer='canvas';console.warn('Assembly WebGL unavailable',e)}
function install(){
 const canvas=document.createElement('canvas');canvas.className='hero3d-canvas';canvas.setAttribute('aria-hidden','true');
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 host.append(canvas);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#171719');
 const camera=new THREE.PerspectiveCamera(34,1,.1,60);camera.position.set(0,0,9);camera.lookAt(0,0,0);
 const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,.12);scene.environment=env.texture;scene.environmentIntensity=.43;room.dispose();pm.dispose();
 const light=(color,intensity,x,y,z)=>{const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)};
 light(0xffe8dc,2.8,-3,4,5);light(0xd8e0ef,1.8,4,2,-3);light(0xffffff,.45,1,-4,4);scene.add(new THREE.HemisphereLight(0xd5d7dc,0x48413c,.55));
 const root=new THREE.Group();scene.add(root);
 const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},V=(x,y,z)=>new THREE.Vector3(x,y,z);
 // Each ribbon is a solid bevelled sweep, not a wire or sprite. A slight
 // variation in radius and width gives the braid a deliberate silhouette.
 const N=3,sections=5,parts=[],surfaces=[];
 const palette=[{face:0xd6cfc1,edge:0xa8a092},{face:0xc64a33,edge:0x8e3528},{face:0x53545a,edge:0x303237}];
 const faceMats=palette.map(p=>new THREE.MeshStandardMaterial({color:p.face,metalness:.16,roughness:.48,envMapIntensity:.55}));
 const edgeMats=palette.map(p=>new THREE.MeshStandardMaterial({color:p.edge,metalness:.28,roughness:.42,envMapIntensity:.6}));
 const selectMats=palette.map(p=>new THREE.MeshStandardMaterial({color:p.face,metalness:.16,roughness:.43,envMapIntensity:.65,emissive:p.face,emissiveIntensity:.065}));
 const TAU=Math.PI*2,turns=1.02;
 function path(i,t){
   const a=TAU*(turns*t+i/N)+.30;
   const r=.83+.15*Math.sin(Math.PI*t)+.10*Math.cos(TAU*t+.45);
   const y=(t-.5)*3.46;
   return V(r*Math.cos(a),y,r*Math.sin(a));
 }
 function basis(i,t){
   const a=TAU*(turns*t+i/N)+.30,p=path(i,t),tangent=path(i,t+.0001).sub(path(i,t-.0001)).normalize();
   const radial=V(Math.cos(a),0,Math.sin(a));
   const wide=radial.clone().cross(tangent).normalize();
   // Rotate the ribbon face across the curve so its broad planes catch
   // light at different angles; all three strands retain physical volume.
   wide.applyAxisAngle(tangent,.38*Math.sin(TAU*t+.8)+.22);
   const normal=tangent.clone().cross(wide).normalize();
   const width=.49+.19*Math.sin(Math.PI*t)**.7;
   return {p,wide,normal,width};
 }
 function sweep(i,a,b){
   const n=46,verts=[],idx=[],groups=[];
   for(let j=0;j<=n;j++){
     const t=a+(b-a)*j/n,{p,wide,normal,width}=basis(i,t),hw=width/2,hh=.061,bevel=.027;
     const cross=[[-hw+bevel,-hh],[hw-bevel,-hh],[hw,-hh+bevel],[hw,hh-bevel],[hw-bevel,hh],[-hw+bevel,hh],[-hw,hh-bevel],[-hw,-hh+bevel]];
     for(const [x,y] of cross){const q=p.clone().addScaledVector(wide,x).addScaledVector(normal,y);verts.push(q.x,q.y,q.z)}
   }
   for(let side=0;side<8;side++){
     const start=idx.length;
     for(let j=0;j<n;j++){const k=j*8+side,l=j*8+(side+1)%8;idx.push(k,l,k+8,l,l+8,k+8)}
     groups.push({start,count:idx.length-start,material:side===0||side===4?0:1});
   }
   const start=idx.length,last=n*8;for(let k=1;k<7;k++){idx.push(0,k+1,k,last,last+k,last+k+1)}
   groups.push({start,count:idx.length-start,material:1});
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);groups.forEach(x=>g.addGroup(x.start,x.count,x.material));g.computeVertexNormals();return g;
 }
 // Narrow, deliberate seams show the independently fabricated segments.
 for(let i=0;i<N;i++)for(let k=0;k<sections;k++){
   const a=k/sections+(k===0?0:.0018),b=(k+1)/sections-(k===sections-1?0:.0018),mid=(a+b)/2,anchor=path(i,mid);
   const geo=sweep(i,a,b);geo.translate(-anchor.x,-anchor.y,-anchor.z);
   const mesh=new THREE.Mesh(geo,[faceMats[i],edgeMats[i]]);root.add(mesh);surfaces.push(mesh);
   const radial=V(anchor.x,0,anchor.z).normalize(),off=radial.clone().multiplyScalar(.62).add(V(0,(mid-.5)*.82,0));
   const start=.035+k*.13+i*.065,end=Math.min(1,start+.34);
   parts.push({mesh,i,k,anchor,radial,off,start,end});
 }
 // Fine construction rails disappear as the material is fully assembled.
 const guideGroup=new THREE.Group();root.add(guideGroup);
 for(let i=0;i<N;i++){const pts=Array.from({length:160},(_,j)=>path(i,j/159)),geo=new THREE.BufferGeometry().setFromPoints(pts);
 const guide=new THREE.Line(geo,new THREE.LineDashedMaterial({color:0xa39990,transparent:true,opacity:.35,dashSize:.035,gapSize:.028,depthWrite:false}));guide.computeLineDistances();guideGroup.add(guide)}
 // Small understated ground registration marks provide a depth reference.
 const marks=new THREE.Group();scene.add(marks);
 const markMat=new THREE.LineBasicMaterial({color:0x555154,transparent:true,opacity:.38});
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.25,p=V(Math.cos(a)*1.3,-1.99,Math.sin(a)*1.3),q=V(Math.cos(a)*1.43,-1.99,Math.sin(a)*1.43);marks.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([p,q]),markMat))}
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 let width=0,height=0,dpr=0,last=0,lastFrame=-100,anim=0,active=false,failed=false,oldTrigger=-100,exploded=false,spread=0,hover=-1,sequence=-1,emitted=false;
 function disable(e){failed=true;host.classList.remove('hero3d-active');host.dataset.renderer='canvas';if(e)console.warn('Assembly fallback',e);return false}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disable()});
 function resize(w,h){const ratio=Math.min(w<430?1.25:1.6,devicePixelRatio||1);if(w===width&&h===height&&ratio===dpr)return;
 width=w;height=h;dpr=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;
 // Fit the entire sculpture, including its exploded state, on narrow screens.
 camera.position.set(0,.02,Math.max(8.55,6.65/Math.min(1,camera.aspect)));camera.lookAt(0,0,0);camera.updateProjectionMatrix()}
 function draw({w,h,t,progress,paused,reduced,yaw,pitch,drag,pointer:mouse,trigger}){
  if(failed||!w||!h)return false;const dt=clamp(t-last,0,.06);last=t;if(!paused&&!reduced)anim+=dt;if(active&&w===width&&h===height&&!drag&&!reduced&&t-lastFrame<1/42)return true;
  try{
   resize(w,h);const p=clamp(progress);
   if(p<.04){exploded=false;spread=0;oldTrigger=trigger;sequence=-1;emitted=false}
   if(trigger!==oldTrigger){if(trigger>=0&&p>.96&&!reduced&&sequence<0){sequence=anim;emitted=false}oldTrigger=trigger}
   const elapsed=sequence<0?-1:anim-sequence;let want=0;if(elapsed>=0){if(elapsed<.44)want=.85*smooth(elapsed/.44);else if(elapsed<1.12)want=.85*(1-smooth((elapsed-.44)/.68));if(elapsed>=1.12&&!emitted){emitted=true;window.dispatchEvent(new CustomEvent('assembly:converged'))}if(elapsed>=1.6){sequence=-1;want=0}}spread=reduced?0:spread+(want-spread)*.18;
   camera.position.z=Math.max(8.55,6.65/Math.min(1,camera.aspect))+spread*2.1;camera.lookAt(0,0,0);
   const idle=reduced?0:anim*.14;
   root.rotation.set(.16+pitch*.65,yaw*.8+idle+(elapsed>=0?.22*Math.sin(Math.PI*clamp(elapsed/1.6)):0),-.16);
   guideGroup.visible=p>.015&&p<.96;guideGroup.children.forEach(x=>x.material.opacity=.30*(1-p));
   marks.visible=p>.9;
   for(const x of parts){const v=smooth((p-x.start)/(x.end-x.start));x.mesh.visible=v>.001;
    x.mesh.position.copy(x.anchor).addScaledVector(x.off,1-v).addScaledVector(x.radial,spread*.47);
    x.mesh.position.y+=(x.k-2)*spread*.12;
    x.mesh.rotation.set((1-v)*.12,(1-v)*(x.i-1)*.22,0);
    x.mesh.scale.setScalar(.84+.16*v);x.mesh.material=[faceMats[x.i],edgeMats[x.i]];
   }
   scene.updateMatrixWorld(true);hover=-1;
   if(mouse&&!drag&&p>.97){pointer.set(mouse[0]/w*2-1,1-mouse[1]/h*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(surfaces,false)[0];if(hit){hover=parts.findIndex(x=>x.mesh===hit.object);const x=parts[hover];if(x)x.mesh.material=[selectMats[x.i],edgeMats[x.i]]}}
   renderer.render(scene,camera);lastFrame=t;
   if(!active){active=true;host.classList.add('hero3d-active');host.dataset.renderer='webgl'}
   return true;
  }catch(e){return disable(e)}
 }
 window.AssemblyHero3D={draw};
}
