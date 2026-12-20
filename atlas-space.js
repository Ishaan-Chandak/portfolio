
// ATLAS / Spatial archive. Real geometry, seven spatial stations, camera navigation.
// No remote asset dependencies except pinned Three.js modules.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.querySelector('#atlas-space'),cv=document.querySelector('#spatial-canvas');
if(host&&cv)try{boot()}catch(e){console.warn('Atlas spatial mode unavailable:',e);document.body.classList.add('atlas-fallback');document.querySelector('#atlas-notice').textContent='Spatial mode unavailable. Reading archive remains available.'}
function boot(){
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x141411);scene.fog=new THREE.Fog(0x141411,100,180);
const camera=new THREE.PerspectiveCamera(43,1,.1,220);
const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.09);scene.environment=env.texture;scene.environmentIntensity=.48;room.dispose();pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xe7dcc8,0x48423a,1.15));
const lighting=(c,n,x,y,z)=>{const l=new THREE.DirectionalLight(c,n);l.position.set(x,y,z);scene.add(l);return l};
const key=lighting(0xffe5ce,2.6,-18,27,15);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:100});key.shadow.normalBias=.035;key.shadow.bias=-.00015;lighting(0xc4d4ee,1.05,15,8,-18);lighting(0xe6925f,.35,4,-2,-5);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=THREE.MathUtils.lerp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},hash=n=>{const v=Math.sin(n*127.1+331.7)*43758.5453;return v-Math.floor(v)};
const palette={paper:0xd8c8ae,bronze:0xb17b50,accent:0xe48c51,black:0x2b2b28,mid:0x4d4c43,ivory:0xece6d8,green:0x91aa88};
const material=(color,metalness=.22,roughness=.62)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const mats={floor:material(0x23231e,.12,.86),dark:material(0x32322e,.32,.64),edge:material(0x6d6355,.46,.52),copper:material(0xae7047,.64,.44),accent:material(0xca8251,.26,.55),ivory:material(0xe1d5bd,.1,.72),green:material(0x9aaf8e,.18,.7),graphite:material(0x44463f,.35,.62)};
const lineM=new THREE.LineBasicMaterial({color:0x847765,transparent:true,opacity:.48}),dimM=new THREE.LineBasicMaterial({color:0x535147,transparent:true,opacity:.40}),routeM=new THREE.LineBasicMaterial({color:0xaec5a0,transparent:true,opacity:.92});
function mesh(g,geo,mat,x=0,y=0,z=0){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
function box(g,w,h,d,x,y,z,mat=mats.dark,r=.04){return mesh(g,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w*.25,h*.25,d*.25)):new THREE.BoxGeometry(w,h,d),mat,x,y,z)}
function line(g,pts,mat=lineM){const o=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat);g.add(o);return o}
function tube(g,pts,r,mat=mats.copper){const c=new THREE.CatmullRomCurve3(pts);return mesh(g,new THREE.TubeGeometry(c,Math.max(16,pts.length*8),r,6,false),mat)}
function textPlane(g,txt,w,h,x,y,z,opt={}){
 const c=document.createElement('canvas');c.width=Math.round(w*320);c.height=Math.round(h*320);const ctx=c.getContext('2d');ctx.scale(c.width/w,c.height/h);ctx.clearRect(0,0,w,h);
 if(opt.bg){ctx.fillStyle=opt.bg;ctx.fillRect(0,0,w,h)}if(opt.border){ctx.strokeStyle='#6c5e4d';ctx.lineWidth=.007;ctx.strokeRect(.015,.015,w-.03,h-.03)}
 ctx.font=(opt.bold?'700 ':'400 ')+(opt.size||.17)+'px '+(opt.mono===false?'Arial':'monospace');ctx.textBaseline='middle';ctx.textAlign=opt.align||'left';ctx.fillStyle=opt.color||'#d2c4ad';ctx.fillText(txt,opt.align==='center'?w/2:.06,h/2,w-.12);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});return mesh(g,new THREE.PlaneGeometry(w,h),m,x,y,z)
}
function sign(g,label,w,x,y,z){const p=textPlane(g,label,w,.32,x,y,z,{size:.12,border:true,bg:'#24221e',color:'#e5b786',align:'center'});return p}
const stations=[
 {id:'profile',name:'Profile',num:'00',z:0},
 {id:'bolchaal',name:'BolChaal',num:'01',z:-15},
 {id:'eventflow',name:'EventFlow',num:'02',z:-30},
 {id:'research',name:'Research',num:'03',z:-45},
 {id:'experience',name:'Experience',num:'04',z:-60},
 {id:'toolkit',name:'Toolkit',num:'05',z:-75},
 {id:'contact',name:'Contact',num:'06',z:-90}
];
const exhibits=[],animated=[],clickables=[];let selected=0,desired=0,position=0;


const world=new THREE.Group();scene.add(world);
const floor=new THREE.Group();world.add(floor);
const locations=[V(0,0,0),V(-8,0,-7.2),V(8,0,-7.2),V(-8,0,7.2),V(8,0,7.2),V(0,0,-13.8),V(0,0,13.8)];
const groups=[],bridges=[],districts=[],pickables=[];
const ground=material(0x393d36,.03,.93), asphalt=material(0x24292a,.02,.88), pavement=material(0x8c8677,.04,.83), turf=material(0x455742,.02,.93), lake=material(0x35555a,.22,.33);
const cityMat=[material(0xaaa293,.12,.70),material(0x797d78,.14,.66),material(0x565e60,.32,.48),material(0x96765e,.10,.75),material(0xc2b7a1,.10,.72),material(0x4d5355,.30,.48)];
const glass=material(0x678087,.35,.35),windowDark=material(0x35464b,.28,.44),windowWarm=material(0xc7b28c,.06,.65),roof=material(0x525650,.18,.77), bark=material(0x65523f,.03,.9), leaves=[material(0x556d4a,.02,.94),material(0x71835c,.02,.92),material(0x3d5947,.02,.94)];
// Instancing for repeating city detail. Every building has a designed facade,
// roof equipment and a physical footprint; no individual draw call per window.
const batches=new Map(),cubeGeo=new THREE.BoxGeometry(1,1,1),treeGeo=new THREE.IcosahedronGeometry(1,1),trunkGeo=new THREE.CylinderGeometry(1,1,1,7),dummy=new THREE.Object3D();
function inst(geo,mat,x,y,z,w,h,d,rot=0){const k=geo.uuid+mat.uuid;if(!batches.has(k))batches.set(k,{geo,mat,items:[]});dummy.position.set(x,y,z);dummy.rotation.set(0,rot,0);dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(k).items.push(dummy.matrix.clone())}
const ib=(mat,x,y,z,w,h,d,rot=0)=>inst(cubeGeo,mat,x,y,z,w,h,d,rot);
function tree(x,z,n){const h=.36+hash(n)*.30;inst(trunkGeo,bark,x,-1.70+h*.36,z,.045,h*.75,.045);inst(treeGeo,leaves[n%3],x,-1.65+h,z,.22+h*.14,.25+h*.25,.22+h*.14);inst(treeGeo,leaves[(n+1)%3],x+.11,-1.58+h,z+.06,.18,.20,.18)}
function building(x,z,w,d,h,n){
 const base=-1.76,mat=cityMat[n%cityMat.length],tall=h>2.3;
 ib(pavement,x,base+.035,z,w+.16,.07,d+.16);
 ib(mat,x,base+h/2,z,w,h,d);
 ib(roof,x,base+h+.045,z,w+.06,.09,d+.06);
 const stories=Math.max(1,Math.floor(h/.29)),floorH=h/stories;
 const facade=tall?windowDark:glass;
 for(let k=0;k<stories;k++){
  const y=base+(k+.52)*floorH;
  const nx=Math.max(1,Math.floor(w/.29)),nz=Math.max(1,Math.floor(d/.29));
  for(let j=0;j<nx;j++){const xx=x+(j-(nx-1)/2)*w/nx,wm=hash(n*71+k*19+j)>.88?windowWarm:facade;ib(wm,xx,y,z+d/2+.006,w/nx*.60,floorH*.56,.018);ib(facade,xx,y,z-d/2-.006,w/nx*.60,floorH*.56,.018)}
  for(let j=0;j<nz;j++){const zz=z+(j-(nz-1)/2)*d/nz;ib(facade,x+w/2+.006,y,zz,.018,floorH*.56,d/nz*.60);ib(facade,x-w/2-.006,y,zz,.018,floorH*.56,d/nz*.60)}
  if(tall&&k%2===0){ib(mat,x,y-floorH*.47,z,w+.035,.038,d+.035)}
 }
 if(tall){ib(roof,x,base+h+.16,z,w*.64,.23,d*.60);ib(mat,x,base+h+.32,z,w*.28,.14,d*.28);if(n%3===0){ib(roof,x,base+h+.55,z,.035,.6,.035)}}
 else {ib(roof,x+w*.19,base+h+.14,z-d*.17,w*.28,.17,d*.29)}
 // Visible ground-floor entrance and awning.
 ib(windowDark,x,base+.12,z+d/2+.018,w*.22,.24,.026);ib(mat,x,base+.28,z+d/2+.075,w*.34,.043,.16)
}
box(floor,40,.65,43,0,-2.19,-.7,ground,.10);
box(floor,40.15,.075,43.15,0,-2.53,-.7,mats.edge,.015);
const xs=[-15.5,-10.5,-5.25,0,5.25,10.5,15.5],zs=[-17.5,-12.5,-7.5,-2.5,2.5,7.5,12.5,17.5];
for(const x of xs){ib(pavement,x,-1.82,-.1,1.30,.10,40);ib(asphalt,x,-1.759,-.1,.88,.035,40)}
for(const z of zs){ib(pavement,0,-1.82,z,37,.10,1.30);ib(asphalt,0,-1.755,z,37,.037,.88)}
// Crosswalks and lane markings, kept above the road and below vehicles.
for(const x of xs)for(const z of zs){for(let j=0;j<5;j++){ib(pavement,x-.30+j*.15,-1.730,z+.67,.072,.007,.24);ib(pavement,x+.67,-1.730,z-.30+j*.15,.24,.007,.072)}}
for(const x of xs)for(let z=-19;z<20;z+=1.15){if(zs.some(v=>Math.abs(z-v)<.9))continue;ib(pavement,x,-1.730,z,.024,.008,.36)}
for(const z of zs)for(let x=-18;x<19;x+=1.15){if(xs.some(v=>Math.abs(x-v)<.9))continue;ib(pavement,x,-1.730,z,.36,.008,.024)}
// A network of connected urban blocks surrounding the seven project sites.
const reserved=(x,z)=>locations.some((p,i)=>Math.abs(x-p.x)<(i===1?4.0:3.6)&&Math.abs(z-p.z)<(i===1?3.1:2.8));
let n=0;
for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
 const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2;
 if(reserved(x,z))continue;
 const park=(i===0&&j===3)||(i===5&&j===5)||(i===2&&j===0)||(i===4&&j===6);
 if(park){ib(turf,x,-1.77,z,3.76,.09,3.65);ib(pavement,x,-1.71,z,.22,.018,3.45);ib(pavement,x,-1.71,z,3.45,.018,.22);for(let k=0;k<12;k++)tree(x+(k%4-1.5)*.83,z+(Math.floor(k/4)-1)*1.02,n++);if(i===0){ib(lake,x-.75,-1.701,z-.75,1.08,.015,1.15)}continue}
 ib(pavement,x,-1.79,z,3.77,.13,3.63);
 for(let dx of [-1.0,1.0])for(let dz of [-.98,.98]){
 const bx=x+dx,bz=z+dz;if(reserved(bx,bz))continue;
 const central=Math.max(0,1-Math.hypot(bx,bz)/24),q=hash(n*33+9),h=.62+Math.pow(q,1.5)*(1.15+central*3.8),w=.88+hash(n*3+7)*.48,d=.87+hash(n*5+11)*.55;
 building(bx,bz,w,d,h,n++);if(n%3===0)tree(bx+.72,bz+.72,n++);
 }
}
for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length-1;j++){const x=xs[i],z=(zs[j]+zs[j+1])/2;if(!reserved(x+.83,z)){tree(x+.86,z-.75,n++);tree(x+.86,z+.75,n++)}}
for(let i=0;i<zs.length;i++)for(let j=0;j<xs.length-1;j++){const x=(xs[j]+xs[j+1])/2,z=zs[i];if(!reserved(x,z+.83))tree(x,z+.86,n++)}
// City edge: planted promenade, continuous perimeter roads.
for(let x=-18;x<=18;x+=1.1){tree(x,-20,n++);tree(x,19.5,n++)}
for(let z=-18;z<19;z+=1.2){tree(-18.8,z,n++);tree(18.8,z,n++)}
function district(s,i){
 const g=new THREE.Group();world.add(g);g.position.copy(locations[i]);groups.push(g);exhibits.push(g);
 // Flush public plaza embedded into the ground rather than a floating tile.
 const w=i===1?7.4:6.85,d=i===1?5.4:5.15;
 box(g,w,.09,d,0,-1.82,0,pavement,.025);
 box(g,w-.12,.018,d-.12,0,-1.766,0,i===0?turf:ground,.01);
 const hit=mesh(g,new THREE.BoxGeometry(w,.035,d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,-1.74,0);hit.userData.chapter=i;pickables.push(hit);
 const marker=sign(g,s.num+' / '+s.name.toUpperCase(),3.6,0,-1.54,d/2-.10);marker.rotation.x=-.10;
 // Campus framing: trees, bollards, public seating.
 for(const side of [-1,1])for(let k=0;k<3;k++){const px=locations[i].x+side*(w/2-.20),pz=locations[i].z-1.65+k*1.48;tree(px,pz,n++)}
 return g
}
stations.forEach(district);
// Additional architectural landmarks frame the infrastructure / lab / career sites.
for(const i of [2,3,4,5,6]){
 const p=locations[i],sg=i%2===0?1:-1;
 for(let k=0;k<3;k++){const x=p.x+sg*(3.95+k*.68),z=p.z-2.15+k*.87;if(Math.abs(x)<18&&Math.abs(z)<19&&!reserved(x,z))building(x,z,.74,.82,1.05+hash(i*19+k)*2.8,n++)}
}
for(const {geo,mat,items}of batches.values()){
 const batch=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((m,i)=>batch.setMatrixAt(i,m));batch.instanceMatrix.needsUpdate=true;batch.castShadow=mat!==windowDark&&mat!==glass&&mat!==windowWarm&&mat!==asphalt;batch.receiveShadow=true;batch.computeBoundingSphere();floor.add(batch)
}
// Small traffic vehicles travel along the street network continuously.
const carGeo=new THREE.BoxGeometry(.18,.12,.35),carMats=[mats.ivory,mats.copper,material(0x74858a,.2,.57),material(0x4f5f4a,.12,.65)];
for(let k=0;k<28;k++){const axis=k%2,x=xs[k%xs.length],z=zs[(k*3)%zs.length],g=new THREE.Group();floor.add(g);mesh(g,carGeo,carMats[k%4],0,.07,0);box(g,.14,.06,.16,0,.15,-.025,glass,.008);g.rotation.y=axis?Math.PI/2:0;
 animated.push(t=>{const u=((t*(.017+(k%4)*.003)+hash(k*71))%1);g.position.set(axis?-18+36*u:x+(k%3-1)*.19,-1.73,axis?z+(k%3-1)*.18:-19+38*u)})}
// The physical atlas: two hinged covers and folded pages. It appears only
// during the explicit opening sequence; the overview is never auto-triggered.
const book=new THREE.Group();scene.add(book);book.position.y=-.1;book.visible=false;
const bookLeft=new THREE.Group(),bookRight=new THREE.Group();book.add(bookLeft,bookRight);
for(const [g,side]of [[bookLeft,-1],[bookRight,1]]){
 box(g,3.1,.16,4.15,side*1.55,0,0,mats.dark,.055);box(g,2.91,.28,3.96,side*1.55,.18,0,mats.ivory,.018);
 box(g,3.1,.07,4.15,side*1.55,.35,0,mats.copper,.035);
 for(let k=0;k<7;k++)line(g,[V(side*.12,.38,-1.75+k*.53),V(side*2.94,.38,-1.75+k*.53)],lineM);
 const title=textPlane(g,side===-1?'ATLAS':'VOL. 01',2.48,.56,side*1.55,.405,0,{size:.36,bold:true,color:'#221c17',align:'center'});title.rotation.x=-Math.PI/2;
}
box(book,.21,.39,4.15,0,.14,0,mats.edge,.035);
// 00: orbital atlas. Distinct solid sphere, etched graticule, brass meridians.
{
const g=groups[0],earth=new THREE.Group();earth.position.y=.32;g.add(earth);
const globeMat=material(0x4d4a3e,.34,.57);
mesh(earth,new THREE.SphereGeometry(1.77,64,48),globeMat);
const geo=(lat,lon,r=1.79)=>{const a=lat*Math.PI/180,b=lon*Math.PI/180;return V(r*Math.cos(a)*Math.sin(b),r*Math.sin(a),r*Math.cos(a)*Math.cos(b))};
const gridMat=new THREE.LineBasicMaterial({color:0xb39c78,transparent:true,opacity:.30});
for(let lat=-75;lat<=75;lat+=15)line(earth,Array.from({length:129},(_,j)=>geo(lat,j*360/128)),gridMat);
for(let lon=0;lon<360;lon+=18)line(earth,Array.from({length:81},(_,j)=>geo(-90+j*180/80,lon)),gridMat);
const nodes=[['01',16,20,1],['02',-25,65,2],['03',36,-48,3],['04',-25,-70,4],['05',32,143,5],['06',-23,-145,6]];
const land=[];
for(let i=0;i<3200;i++){const y=1-2*(i+.5)/3200,lat=Math.asin(y)*180/Math.PI,lon=(i*137.507764+180)%360-180;for(const [n,a,b]of nodes){const dx=((lon-b+540)%360-180)*Math.cos(a*Math.PI/180),dy=lat-a,t=Math.atan2(dy,dx),r=23*(.82+.15*Math.sin(t*3+Number(n))+.10*Math.cos(t*5));if(Math.hypot(dx,dy)<r){land.push(geo(lat,lon,1.795));break}}}
const pos=new Float32Array(land.length*3);land.forEach((p,i)=>p.toArray(pos,i*3));const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(pos,3));earth.add(new THREE.Points(pgeo,new THREE.PointsMaterial({color:0xcdb58e,size:.017,sizeAttenuation:true,transparent:true,opacity:.76})));
const pts=nodes.map(([n,a,b,id])=>{const p=geo(a,b,1.83);const m=mesh(earth,new THREE.SphereGeometry(.065,12,8),mats.ivory,p.x,p.y,p.z);m.userData.chapter=id;clickables.push(m);const marker=geo(a,b,1.95);const label=sign(earth,n,.36,marker.x,marker.y,marker.z);label.lookAt(marker.clone().multiplyScalar(2));return geo(a,b,1).normalize()});
for(const [i,j]of [[0,1],[0,2],[0,3],[1,4],[2,4],[3,5],[4,5]]){const a=pts[i],b=pts[j],theta=Math.acos(clamp(a.dot(b),-1,1)),ss=Math.sin(theta);const arc=Array.from({length:65},(_,q)=>{const t=q/64;return a.clone().multiplyScalar(Math.sin((1-t)*theta)/ss).addScaledVector(b,Math.sin(t*theta)/ss).multiplyScalar(1.83+.23*Math.sin(Math.PI*t))});tube(earth,arc,.011,mats.copper)}
const orbit=mesh(g,new THREE.TorusGeometry(2.2,.033,10,128),mats.copper,0,.3,0);orbit.rotation.set(Math.PI*.34,.3,.2);const orbit2=mesh(g,new THREE.TorusGeometry(2.35,.013,8,128),mats.edge,0,.3,0);orbit2.rotation.set(Math.PI*.49,-.37,.35);
box(g,2.55,.22,2.55,0,-1.78,0,mats.dark);mesh(g,new THREE.CylinderGeometry(.28,.53,.28,32),mats.copper,0,-1.58,0);
animated.push((t)=>{earth.rotation.y=t*.085+.15;earth.rotation.z=-.1;orbit.rotation.z=.2+t*.025});
}
// 01: geospatial diorama. Solid buildings, navigable street grid and voice marker.
{
const g=groups[1],map=new THREE.Group();map.rotation.y=0;g.add(map);
box(map,6.7,.10,4.8,0,-1.76,0,pavement);
const roads=[-2.1,-.55,1.1,2.5];const rows=[-1.8,-.25,1.35];
for(const x of roads)box(map,.23,.018,4.55,x,-1.64,0,mats.dark,0);
for(const z of rows)box(map,6.45,.018,.22,0,-1.64,z,mats.dark,0);
for(let i=0;i<11;i++)for(let j=0;j<8;j++){
 const x=-3+i*.60,z=-2.07+j*.58;if(roads.some(r=>Math.abs(x-r)<.36)||rows.some(r=>Math.abs(z-r)<.33)||hash(i*17+j*9)<.21)continue;
 const h=.19+hash(i*55+j*41)*.86;box(map,.39,h,.39,x,-1.64+h/2,z,hash(i*7+j*11)>.68?mats.edge:mats.dark,.018);box(map,.41,.025,.41,x,-1.64+h+.012,z,mats.graphite,.006);
 if(h>.55)for(let k=1;k<4;k++)line(map,[V(x-.16,-1.63+h*k/4,z+.20),V(x+.16,-1.63+h*k/4,z+.20)],dimM);
}
const path=[V(-3,-1.54,1.35),V(-2.1,-1.54,1.35),V(-2.1,-1.54,-.25),V(-.55,-1.54,-.25),V(-.55,-1.54,-1.8),V(2.5,-1.54,-1.8),V(2.5,-1.54,-.25),V(3,-1.54,-.25)];

const routePaths=[path,[V(-3,-1.54,1.35),V(-2.1,-1.54,1.35),V(-2.1,-1.54,-1.8),V(1.1,-1.54,-1.8),V(1.1,-1.54,1.35),V(3,-1.54,1.35)],[V(-3,-1.54,1.35),V(-.55,-1.54,1.35),V(-.55,-1.54,-.25),V(1.1,-1.54,-.25),V(1.1,-1.54,-1.8),V(3,-1.54,-1.8)]];
const routeGroups=routePaths.map((points,i)=>{const r=new THREE.Group();map.add(r);r.visible=i===0;for(let j=1;j<points.length;j++)tube(r,[points[j-1],points[j]],.046,mats.green);for(let j=0;j<points.length;j+=2){const p=points[j];mesh(r,new THREE.CylinderGeometry(.08,.08,.035,16),mats.ivory,p.x,p.y,p.z)}return r});
const routeCurves=routePaths.map(points=>{const c=new THREE.CurvePath();for(let j=1;j<points.length;j++)c.add(new THREE.LineCurve3(points[j-1],points[j]));return c});
for(const [i,label]of [[1,'START'],[3,'JUNCTION'],[5,'LANDMARK'],[7,'DESTINATION']]){const p=path[i];line(map,[p,V(p.x,.24,p.z)],lineM);sign(map,label,1.22,p.x,.35,p.z+.06)}
const vehicle=box(map,.22,.13,.33,0,-1.44,0,mats.ivory,.028);
let destination=0,routeStart=0;
document.querySelectorAll('[data-world-dest]').forEach(b=>b.addEventListener('click',()=>{destination=Number(b.dataset.worldDest);routeStart=performance.now()/1000;routeGroups.forEach((r,i)=>r.visible=i===destination);document.querySelectorAll('[data-world-dest]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateWorldCue()}));
const localCues={en:['Continue to the junction. Turn right.','Continue towards the park.','Turn left at the market.'],hi:['चौराहे तक जाएँ। दाएँ मुड़ें।','पार्क की ओर आगे बढ़ें।','बाज़ार पर बाएँ मुड़ें।'],kn:['ಜಂಕ್ಷನ್‌ವರೆಗೆ ಸಾಗಿರಿ. ಬಲಕ್ಕೆ ತಿರುಗಿ.','ಉದ್ಯಾನವನದ ಕಡೆ ಸಾಗಿರಿ.','ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಎಡಕ್ಕೆ ತಿರುಗಿ.']};
let language='en';function updateWorldCue(){document.querySelector('#world-cue').textContent=localCues[language][destination]}
document.querySelectorAll('[data-world-lang]').forEach(b=>b.addEventListener('click',()=>{language=b.dataset.worldLang;document.querySelectorAll('[data-world-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateWorldCue()}));
animated.push(t=>{const u=((Math.max(0,t-routeStart)*.075)%1),c=routeCurves[destination],p=c.getPointAt(u),q=c.getPointAt(Math.min(1,u+.003));vehicle.position.set(p.x,-1.40,p.z);vehicle.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)});
const tower=new THREE.Group();tower.position.set(-.2,1.42,-1.8);g.add(tower);const label=sign(tower,'VOICE → ROUTE → LANDMARK',4.3,0,0,0);textPlane(tower,'EN / HI / KN',2.6,.32,0,-.38,.015,{size:.13,color:'#c9bb9f',align:'center'});
}
// 02: distributed architecture, physical server towers and moving packets.
{
const g=groups[2],system=new THREE.Group();g.add(system);const coords=[[-2.7,0,'API'],[-.9,0,'OUTBOX'],[.95,0,'STREAM'],[2.75,-1.15,'WORKER'],[2.75,1.15,'RETRY']];
coords.forEach(([x,z,label],i)=>{const h=i===1?1.85:1.32;box(system,.98,.12,1.12,x,-1.80,z,mats.edge);for(let j=0;j<4;j++){const y=-1.60+(h/4)*j;box(system,.85,h/4-.035,.92,x,y+h/8,z,i===4?mats.copper:mats.dark,.025);box(system,.62,.035,.026,x,y+.09,z+.48,mats.edge,.006);for(let k=0;k<3;k++)mesh(system,new THREE.SphereGeometry(.023,8,6),k===2?mats.green:mats.ivory,x+.17+k*.075,y+.11,z+.49)}sign(system,label,1.33,x,-1.47+h+.31,z+.03)});

let scenario='success',workerCount=4,scenarioStart=0;
const edges=[[0,1],[1,2],[2,3],[2,4]],tracks=edges.map(([i,j])=>{const a=coords[i],b=coords[j],p=V(a[0],-1.7,a[1]),q=V(b[0],-1.7,b[1]);const c=new THREE.CatmullRomCurve3([p,V(lerp(p.x,q.x,.5),-1.38,lerp(p.z,q.z,.5)),q]);mesh(system,new THREE.TubeGeometry(c,24,.029,7,false),mats.copper);return c});
const packets=Array.from({length:8},()=>box(system,.15,.10,.15,0,0,0,mats.ivory,.015));
const queue=Array.from({length:8},(_,i)=>box(system,.13,.08,.13,-.9+(i%4-.5)*.19,.39+Math.floor(i/4)*.12,0,mats.accent,.012));
const descriptions={success:'Delivered → acknowledged. Workers process queued events.',retry:'HTTP 500 → backoff → retry. Event remains recoverable.',outage:'Redis unavailable. Events remain in the committed outbox.'};
document.querySelectorAll('[data-world-scenario]').forEach(b=>b.addEventListener('click',()=>{scenario=b.dataset.worldScenario;scenarioStart=performance.now()/1000;document.querySelectorAll('[data-world-scenario]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelector('#world-flow-status').textContent=descriptions[scenario]}));
document.querySelector('#world-workers').addEventListener('input',e=>{workerCount=Number(e.target.value);document.querySelector('#world-worker-count').textContent=String(workerCount)});
animated.push(t=>{const time=Math.max(0,t-scenarioStart),speed=.22+workerCount*.035;
 packets.forEach((p,i)=>{p.visible=i<workerCount;if(!p.visible)return;const u=(time*speed+i/workerCount)%1;
 const order=scenario==='outage'?[0]:scenario==='retry'?[0,1,2,3]:[0,1,2];const phase=Math.min(order.length-1,Math.floor(u*order.length)),f=u*order.length-phase;p.position.copy(tracks[order[phase]].getPoint(f));p.material=scenario==='retry'&&phase===3?mats.accent:mats.ivory});
 queue.forEach((p,i)=>p.visible=scenario==='outage'&&i<Math.min(8,1+Math.floor(time*1.3))||scenario==='retry'&&i<2);
});
sign(g,'DURABLE STATE / RETRY-AWARE DELIVERY',5.1,0,1.9,-1.4);textPlane(g,'153.1 EVENTS / SECOND',4,.38,0,1.41,-1.39,{size:.17,color:'#e8ba88',align:'center'});
}
// 03: acoustic sample and detector exhibit, individual layers.
{
const g=groups[3],lab=new THREE.Group();g.add(lab);
const panel=(x,label)=>{box(lab,3.15,2.95,.13,x,-.21,-.85,mats.dark);box(lab,3.0,2.80,.025,x,-.21,-.77,mats.floor,.015);sign(lab,label,2.95,x,1.43,-.69)};
panel(-1.76,'ACOUSTIC / MFCC');panel(1.76,'DEPTH / VISION');
for(let x=0;x<32;x++)for(let y=0;y<12;y++){const v=hash(x*39+y*57)*.4+.65*Math.exp(-((x-12)**2)/38)*Math.exp(-y/8)+.35*Math.exp(-((x-25)**2)/19);box(lab,.071,.075,.035,-3.02+x*.081,-1.3+y*.082,-.72,v>.63?mats.ivory:v>.4?mats.copper:v>.25?mats.edge:mats.graphite,0)}
const wave=[];for(let i=0;i<150;i++){const e=.12+.78*Math.exp(-((i-62)**2)/360)+.46*Math.exp(-((i-105)**2)/130);wave.push(V(-3.08+i*2.65/149,.56+Math.sin(i*1.3)*Math.cos(i*.31)*e*.38,-.68))}line(lab,wave,new THREE.LineBasicMaterial({color:0xd8b28d}));
for(let i=0;i<3;i++){const x=.89+i*.85,y=-.17+(i%2)*.65;const fruit=mesh(lab,new THREE.SphereGeometry(.33,24,16),i===1?mats.ivory:mats.accent,x,y,-.42);fruit.scale.set(.8,1.20,.68);fruit.rotation.z=(i-1)*.29;line(lab,[V(x-.37,y-.48,-.16),V(x+.37,y-.48,-.16),V(x+.37,y+.48,-.16),V(x-.37,y+.48,-.16),V(x-.37,y-.48,-.16)],lineM)}
sign(g,'96.67% / DATASET ACCURACY',3.15,-1.76,-1.64,.35);sign(g,'83.2% / SIZE GRADING',3.15,1.76,-1.64,.35);
}
// 04: career milestones as physical layered archive drawers, chronological heights.
{
const g=groups[4],y0=-1.75,labels=['VJTI','IOCL','TECHLIGENCE','GS / INTERN','GS / ANALYST'];
for(let i=0;i<5;i++){const x=-2.72+i*1.36,h=.47+i*.41;box(g,1.09,h,1.42,x,y0+h/2,.25,mats.dark,.03);box(g,1.13,.06,1.47,x,y0+h+.03,.25,i===4?mats.copper:mats.edge,.014);for(let j=0;j<3;j++)box(g,.76,.035,.02,x,y0+.13+j*.11,.976,mats.edge,.004);sign(g,labels[i],1.25,x,y0+h+.27,.3)}
line(g,[V(-3.1,-1.64,1.24),V(3.15,-1.64,1.24)],lineM);sign(g,'2021 → PRESENT / PRODUCTION ENGINEERING',5.45,0,1.8,-.8);textPlane(g,'~40K PLATFORM USERS / 15+ DATASETS',5.2,.4,0,1.36,-.79,{size:.15,color:'#e8b889',align:'center'});
}
// 05: a three-dimensional, connected technology stack.
{
const g=groups[5],stack=new THREE.Group();stack.position.y=-.25;g.add(stack);const labels=['PRODUCT / INTERFACE','SYSTEMS / BACKEND','DATA / INFRASTRUCTURE','AI / INTELLIGENCE'];
for(let k=0;k<4;k++){const y=-1.1+k*.91;const tray=box(stack,4.5,.11,2.6,0,y,0,k===3?mats.copper:mats.edge);box(stack,4.34,.035,2.44,0,y+.07,0,mats.dark,.012);for(let i=0;i<6;i++)box(stack,.5,.13,.58,-1.53+(i%3)*1.53,y+.15,-.64+Math.floor(i/3)*1.28,i%3===0?mats.copper:mats.graphite,.018);sign(stack,labels[k],3.7,0,y+.26,1.32);for(const x of [-1.95,1.95])for(const z of [-1.02,1.02])if(k<3)line(stack,[V(x,y+.09,z),V(x,y+.84,z)],lineM)}
animated.push(t=>{stack.rotation.y=.14*Math.sin(t*.24)});
}
// 06: the archive's final portal, a split solid ring, simple and monumental.
{
const g=groups[6];const ring=new THREE.Group();ring.position.y=.2;g.add(ring);
for(let i=0;i<12;i++){const t=i*TAU/12;const m=mesh(ring,new THREE.TorusGeometry(1.64,.10,12,20,TAU/12-.055),i%4===0?mats.copper:mats.edge);m.rotation.z=t}
const center=mesh(ring,new THREE.IcosahedronGeometry(.62,0),mats.ivory);animated.push(t=>{center.rotation.set(t*.13,t*.21,t*.07);ring.rotation.y=Math.sin(t*.25)*.28});sign(g,'CONTINUE EXPLORING',3.8,0,-1.4,1.2);
}
const nav=[...document.querySelectorAll('[data-station]')],copy=[...document.querySelectorAll('.spatial-chapter')],rail=document.querySelector('#atlas-rail'),read=document.querySelector('#reading-toggle'),status=document.querySelector('#atlas-status'),step=document.querySelector('#atlas-step'),notice=document.querySelector('#atlas-notice'),progress=document.querySelector('#atlas-progress');
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,reading=false,last=0,raf=0,mouseX=0,mouseY=0,visible=true,drag=null,orbitX=0,orbitY=0,scrollLock=false,overview=true,unfoldStart=-1,flyStart=-1,flyFrom=null,flyTo=null,flyIndex=0;const overviewButton=document.querySelector('#world-overview'),unfoldButton=document.querySelector('#world-unfold'),worldLabel=document.querySelector('#world-mode');
function chapterFromHash(){const hash=location.hash.slice(1);return stations.findIndex(s=>s.id===hash)}
function update(i){i=clamp(i,0,6);if(selected===i&&copy[i]?.classList.contains('active'))return;selected=i;copy.forEach((e,k)=>{e.classList.toggle('active',k===i);e.inert=k!==i});nav.forEach(e=>{const on=Number(e.dataset.station)===i;e.classList.toggle('active',on);if(on)e.setAttribute('aria-current','location');else e.removeAttribute('aria-current')});step.textContent=String(i+1).padStart(2,'0')+' / 07';status.textContent=stations[i].name;document.body.dataset.station=String(i);document.querySelector('#prev-station').disabled=i===0;document.querySelector('#next-station').disabled=i===6}
function select(i,{behavior='smooth',hash=true}={}){i=clamp(i,0,6);if(reading){document.getElementById(stations[i].id)?.scrollIntoView({behavior:reduce?'instant':behavior});return}if(unfoldStart>=0)return;overview=false;worldLabel.textContent='DISTRICT / '+stations[i].name.toUpperCase();if(hash)history.replaceState(null,'','#'+stations[i].id);window.scrollTo({top:i*innerHeight*.84,behavior:'instant'});desired=i;update(i);flyFrom=camera.position.clone();flyTo=lookAtTarget.clone();flyIndex=i;flyStart=reduce?-1:performance.now()/1000;}
function showOverview(){if(reading||unfoldStart>=0)return;overview=true;worldLabel.textContent='WORLD / OVERVIEW';flyFrom=camera.position.clone();flyTo=lookAtTarget.clone();flyIndex=-1;flyStart=reduce?-1:performance.now()/1000;}
overviewButton.addEventListener('click',showOverview);
unfoldButton.addEventListener('click',()=>{if(unfoldStart>=0||reading)return;if(reduce){showOverview();return}unfoldStart=performance.now()/1000;flyStart=-1;overview=true;worldLabel.textContent='ATLAS / UNFOLDING';unfoldButton.disabled=true;world.visible=false;book.visible=true;});

function sync(){if(reading||overview||unfoldStart>=0)return;const next=clamp(scrollY/(innerHeight*.84),0,6);if(Math.round(next)!==selected){flyStart=-1;update(Math.round(next));worldLabel.textContent='DISTRICT / '+stations[selected].name.toUpperCase()}desired=next;progress.style.width=(desired/6*100)+'%'}
nav.forEach(e=>e.addEventListener('click',ev=>{ev.preventDefault();select(Number(e.dataset.station))}));
document.querySelector('#prev-station').addEventListener('click',()=>select(selected-1));document.querySelector('#next-station').addEventListener('click',()=>select(selected+1));document.querySelectorAll('[data-spatial-next]').forEach(e=>e.addEventListener('click',()=>select(Number(e.dataset.spatialNext))));
document.querySelectorAll('[data-read]').forEach(e=>e.addEventListener('click',ev=>{ev.preventDefault();setReading(true,e.dataset.read)}));
function setReading(on,id){reading=on;document.body.classList.toggle('atlas-reading',on);read.setAttribute('aria-pressed',String(on));read.textContent=on?'Spatial mode ↗':'Reading view ↗';if(on){host.inert=true;const target=id||stations[selected].id;requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({behavior:'instant'}))}else{host.inert=false;requestAnimationFrame(()=>select(selected,{behavior:'instant'}))}}
read.addEventListener('click',()=>{if(unfoldStart>=0){unfoldStart=-1;book.visible=false;world.visible=true;unfoldButton.disabled=false;groups.forEach((g,i)=>{g.position.copy(locations[i]);g.scale.setScalar(1)});bridges.forEach(g=>{g.visible=true;g.scale.setScalar(1)})}setReading(!reading)});
addEventListener('scroll',sync,{passive:true});addEventListener('resize',()=>{if(!reading&&!overview){const i=selected;requestAnimationFrame(()=>window.scrollTo({top:i*innerHeight*.84,behavior:'instant'}))}resize()});
addEventListener('hashchange',()=>{const i=chapterFromHash();if(i>=0)select(i,{hash:false})});
const pointer=new THREE.Vector2(),ray=new THREE.Raycaster();
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drag={x:e.clientX,y:e.clientY,ox:orbitX,oy:orbitY,moved:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(drag.moved){orbitX=clamp(drag.ox+dx*.008,-1,1);orbitY=clamp(drag.oy+dy*.006,-.7,.7)}});
cv.addEventListener('pointerup',e=>{if(drag&&!drag.moved&&unfoldStart<0){const r=cv.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(overview?pickables:clickables,false)[0];if(hit&&(overview||selected===0))select(hit.object.userData.chapter)}drag=null});
cv.addEventListener('pointercancel',()=>drag=null);cv.addEventListener('lostpointercapture',()=>drag=null);
addEventListener('pointermove',e=>{mouseX=(e.clientX/innerWidth-.5)*2;mouseY=(e.clientY/innerHeight-.5)*2},{passive:true});
addEventListener('keydown',e=>{if(reading||e.altKey||e.ctrlKey||e.metaKey||['INPUT','TEXTAREA','BUTTON','A'].includes(document.activeElement?.tagName))return;if(['ArrowRight','ArrowDown','PageDown','ArrowLeft','ArrowUp','PageUp','Home','End'].includes(e.key)){e.preventDefault();select(e.key==='Home'?0:e.key==='End'?6:selected+(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1))}});
let renderWidth=0,renderHeight=0,renderRatio=0;
function resize(){const r=cv.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<2||h<2)return false;
const ratio=Math.min(devicePixelRatio||1,2.5,Math.sqrt(10000000/(w*h)));
if(w===renderWidth&&h===renderHeight&&ratio===renderRatio)return true;
renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderWidth=w;renderHeight=h;renderRatio=ratio;cv.dataset.resolution=cv.width+'x'+cv.height;return true}
if('ResizeObserver' in window)new ResizeObserver(resize).observe(cv);

const lookAtTarget=V(0,-.5,0),tempTarget=V(0,0,0);
const cinematic=[{offset:V(7,6,10),target:V(0,.1,0)},{offset:V(7,7,10),target:V(0,-.7,0)},{offset:V(4,5,10),target:V(0,-.3,0)},{offset:V(3,3,10),target:V(0,-.2,0)},{offset:V(5,4,10),target:V(0,-.4,0)},{offset:V(5,5,10),target:V(0,-.15,0)},{offset:V(4,3,10),target:V(0,.1,0)}];
function render(now){
 raf=requestAnimationFrame(render);if(reading||document.hidden||!resize()){last=now;return}
 const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;const t=now/1000,mobile=innerWidth<760;
 position=reduce?desired:lerp(position,desired,1-Math.exp(-dt*5.5));
 const target=V(0,-.4,0),cam=V(0,0,0);
 if(overview){const a=(reduce?.52:.52+orbitX*.45+Math.sin(t*.08)*.065);cam.set(Math.sin(a)*(mobile?49:46),mobile?49:43,Math.cos(a)*(mobile?49:46));target.set(0,-.7,-1.2)}
 else{const lo=Math.floor(position),hi=Math.min(6,lo+1),u=position-lo,p=locations[lo].clone().lerp(locations[hi],u),preset=cinematic[selected];target.copy(p).add(preset.target);cam.copy(p).add(preset.offset);if(mobile)cam.add(V(0,2,2.4));cam.x+=orbitX*2.4;cam.y+=orbitY*1.7}
 if(unfoldStart>=0){
  const e=t-unfoldStart,f=smooth((e-.55)/1.25),open=smooth(e/.85),reveal=smooth((e-1.25)/1.45),rise=smooth((e-1.65)/1.25);
  book.visible=e<1.8;book.scale.setScalar(1-.9*smooth((e-1.20)/.6));bookLeft.rotation.z=-Math.PI*.47*(1-open);bookRight.rotation.z=Math.PI*.47*(1-open);
  world.visible=e>.95;floor.scale.setScalar(Math.max(.001,smooth((e-1.15)/1.7)));groups.forEach((g,i)=>{const local=smooth((e-1.1-i*.075)/1.35);g.position.copy(locations[i]).multiplyScalar(local);g.position.y=-3*(1-local);g.scale.setScalar(.12+.88*local)});
  bridges.forEach((g,i)=>{const a=smooth((e-1.75-i*.045)/.65);g.visible=a>.01;g.scale.set(1,1,Math.max(.001,a))});
  const start=V(7,8,11);cam.lerpVectors(start,cam,f);target.y=lerp(-.1,-.7,reveal);
  if(e>3.25){unfoldStart=-1;book.visible=false;world.visible=true;floor.scale.setScalar(1);groups.forEach((g,i)=>{g.position.copy(locations[i]);g.scale.setScalar(1)});bridges.forEach(g=>{g.visible=true;g.scale.setScalar(1)});unfoldButton.disabled=false;worldLabel.textContent='WORLD / OVERVIEW'}
 }else if(flyStart>=0){const e=(t-flyStart)/1.65,q=smooth(e);const lift=Math.sin(Math.PI*clamp(e,0,1))*4;cam.lerpVectors(flyFrom,cam,q);cam.y+=lift;target.lerpVectors(flyTo,target,q);if(e>=1)flyStart=-1}
 if(!reduce){cam.x+=mouseX*.12;cam.y+=mouseY*.10}
 camera.position.copy(cam);lookAtTarget.copy(target);camera.lookAt(target);
 if(!mobile){const ww=renderWidth,hh=renderHeight;camera.setViewOffset(ww,hh,-ww*(overview?.10:.18),0,ww,hh)}else camera.clearViewOffset();
 animated.forEach(fn=>fn(reduce?0:t));renderer.render(scene,camera);
}
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);document.body.classList.add('atlas-fallback');notice.textContent='Spatial renderer lost. The reading archive is available.'});
const initial=chapterFromHash();if(initial>0){selected=initial;desired=initial;position=initial;overview=false}update(selected);document.body.classList.add('atlas-spatial-ready');resize();requestAnimationFrame(()=>{resize();if(!overview){window.scrollTo({top:selected*innerHeight*.84,behavior:'instant'});worldLabel.textContent='DISTRICT / '+stations[selected].name.toUpperCase();sync()}});raf=requestAnimationFrame(render)
}
