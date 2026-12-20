
/* Living Assembly: a physical, exploded editorial workspace.
   The existing assembly scheduler controls progressive build and input. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.querySelector('.portrait'),fallback=host?.querySelector('[data-art="core"]');
if(host&&fallback)try{install()}catch(e){host.dataset.renderer='canvas';console.warn('Assembly WebGL unavailable',e)}
function install(){
const canvas=document.createElement('canvas');canvas.className='hero3d-canvas';canvas.setAttribute('aria-hidden','true');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
host.append(canvas);
const scene=new THREE.Scene();scene.background=new THREE.Color('#121214');
const camera=new THREE.PerspectiveCamera(34,1,.1,60);camera.position.set(0,0,9);camera.lookAt(0,0,0);
const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pm.fromScene(room,.07);scene.environment=env.texture;scene.environmentIntensity=.55;room.dispose();pm.dispose();
function light(c,i,x,y,z){const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
light(0xffe2ca,2.8,-3,5,6);light(0xd3e0f5,1.5,4,2,-3);light(0xff7346,.36,-4,-2,-3);scene.add(new THREE.HemisphereLight(0xdfdfdf,0x413833,.65));
const root=new THREE.Group();scene.add(root);
const C={bg:'#161619',ink:'#eee9df',muted:'#aaa49c',line:'#454146',accent:'#ff6547',dim:'#736d68'};
const material=(c,m=.45,r=.55)=>new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r});
const baseMat=material(0x303036,.56,.48),edgeMat=material(0x555259,.6,.47),graphite=material(0x222328,.5,.54),copper=material(0xa95b43,.66,.43),orange=material(0xa54a35,.2,.55);
const parts=[],targets=[],guides=new THREE.Group(),slots=new THREE.Group(),agents=new THREE.Group();root.add(guides,slots,agents);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)};
function mesh(parent,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
function line(parent,pts,color=0x726760,opacity=.65){const g=new THREE.BufferGeometry().setFromPoints(pts),m=new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});const l=new THREE.Line(g,m);parent.add(l);return l}
function rect(parent,x,y,w,h,z,c=0x726760,opacity=.5){return line(parent,[V(x-w/2,y-h/2,z),V(x+w/2,y-h/2,z),V(x+w/2,y+h/2,z),V(x-w/2,y+h/2,z),V(x-w/2,y-h/2,z)],c,opacity)}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=Math.round(w*320);c.height=Math.round(h*320);const g=c.getContext('2d');g.scale(c.width/w,c.height/h);g.fillStyle=C.bg;g.fillRect(0,0,w,h);draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t
}
function txt(g,s,x,y,size=.09,color=C.ink,bold=false,mono=true){g.font=(bold?'700 ':'400 ')+size+'px '+(mono?'monospace':'Arial');g.textBaseline='top';g.fillStyle=color;g.fillText(s,x,y)}
function stroke(g,x,y,w,h,c=C.line){g.strokeStyle=c;g.lineWidth=.004;g.strokeRect(x,y,w,h)}
function bar(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function segment(g,ax,ay,bx,by,c=C.line,weight=.006){g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.strokeStyle=c;g.lineWidth=weight;g.stroke()}
function dot(g,x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
function frame(g,w,h,kicker,index){stroke(g,.035,.035,w-.07,h-.07);txt(g,kicker,.10,.10,.065,C.muted,true);txt(g,index,w-.27,.10,.065,C.accent);segment(g,.10,.225,w-.10,.225,C.line)}
function plate(name,w,h,x,y,z,start,end,off,draw,accent=false){
 const group=new THREE.Group();root.add(group);const slab=mesh(group,new RoundedBoxGeometry(w,h,.065,3,.022),accent?copper:baseMat);
 const t=texture(w-.035,h-.035,draw),surface=mesh(group,new THREE.PlaneGeometry(w-.035,h-.035),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),0,0,.034);
 const back=mesh(group,new THREE.PlaneGeometry(w-.04,h-.04),graphite,0,0,-.034);back.rotation.y=Math.PI;
 targets.push({mesh:surface,name,group});
 const p={group,name,base:V(x,y,z),off,start,end,w,h};parts.push(p);
 // The chassis carries an outlined destination for each physical module.
 rect(slots,x,y,w+.025,h+.025,.08,0xc27e65,.46);
 for(const sx of [-1,1])for(const sy of [-1,1]){
  const xx=x+sx*w/2,yy=y+sy*h/2;line(slots,[V(xx-sx*.065,yy,.085),V(xx,yy,.085),V(xx,yy-sy*.065,.085)],0xf18b68,.85)
 }
 return p
}
// An etched, dark construction grid—not a chip or a glowing reactor.
const boardW=3.25,boardH=3.66;
const board=new THREE.Group();root.add(board);
mesh(board,new RoundedBoxGeometry(boardW,boardH,.1,4,.035),graphite,0,0,-.03);
const boardTex=texture(boardW-.035,boardH-.035,(g,w,h)=>{
 g.fillStyle='#1b1b1e';g.fillRect(0,0,w,h);for(let x=.09;x<w;x+=.12)segment(g,x,.04,x,h-.04,'#2c2c30',.003);for(let y=.09;y<h;y+=.12)segment(g,.04,y,w-.04,y,'#2c2c30',.003);
 stroke(g,.06,.06,w-.12,h-.12,'#63534b');stroke(g,.14,.14,w-.28,h-.28,'#393639');txt(g,'BUILD GRID / 01',.18,h-.22,.062,'#9f9087');
});
mesh(board,new THREE.PlaneGeometry(boardW-.035,boardH-.035),new THREE.MeshBasicMaterial({map:boardTex,toneMapped:false}),0,0,.022);
for(const x of [-1.52,1.52])for(const y of [-1.72,1.72]){
 const bolt=mesh(board,new THREE.CylinderGeometry(.036,.036,.017,12),edgeMat,x,y,.042);bolt.rotation.x=Math.PI/2;
 line(board,[V(x-.018,y,.052),V(x+.018,y,.052)],0x161618,1)
}
// Real independent content components, staged by the existing portfolio build.
plate('Layout / header',2.94,.48,0,1.43,.29,.04,.26,V(-.44,.46,.53),(g,w,h)=>{
 frame(g,w,h,'ASSEMBLY / WORKSPACE','01');txt(g,'SYSTEMS  /  DESIGN  /  BUILD',.10,.30,.074,C.ink,true);for(let i=0;i<3;i++)dot(g,w-.12-i*.065,.34,.015,i===0?C.accent:'#696462')
});
plate('Typography / introduction',1.61,1.46,-.66,.37,.48,.18,.49,V(-.58,.15,.68),(g,w,h)=>{
 frame(g,w,h,'TYPOGRAPHY','02');txt(g,'BUILD',.10,.34,.37,C.ink,true,false);txt(g,'SYSTEMS.',.10,.72,.26,C.accent,true,false);segment(g,.10,1.08,w-.10,1.08,C.line);bar(g,.10,1.18,w*.66,.024,'#a8a19b');bar(g,.10,1.28,w*.46,.019,'#5b5655')
},true);
plate('Systems / task graph',1.23,1.46,.83,.37,.37,.30,.58,V(.55,.10,.38),(g,w,h)=>{
 frame(g,w,h,'TASK GRAPH','03');const a=[ [.20,.43],[.82,.43],[.48,.76],[.22,1.08],[.87,1.08] ];
 for(const [i,j] of [[0,2],[1,2],[2,3],[2,4],[0,3]])segment(g,a[i][0],a[i][1],a[j][0],a[j][1],'#ab6c55',.012);
 a.forEach(([x,y],i)=>{g.fillStyle=i===2?C.accent:'#343336';g.fillRect(x-.075,y-.065,.15,.13);g.strokeStyle=i===2?'#f9a487':'#858079';g.lineWidth=.009;g.strokeRect(x-.075,y-.065,.15,.13)});txt(g,'HANDOFF / 04',.10,1.30,.065,C.muted)
});
plate('Visual / route and data',1.61,1.08,-.66,-.98,.28,.45,.73,V(-.50,-.43,.33),(g,w,h)=>{
 frame(g,w,h,'PROJECT SYSTEM','04');
 for(let i=0;i<9;i++)segment(g,.10+i*.16,.32,.10+i*.16,.79,'#343b39',.004);
 for(let i=0;i<4;i++)segment(g,.10,.32+i*.14,w-.10,.32+i*.14,'#343b39',.004);
 const p=[[.18,.76],[.40,.58],[.60,.61],[.83,.39],[1.06,.53],[1.38,.36]];
 for(let i=1;i<p.length;i++)segment(g,...p[i-1],...p[i],C.accent,.018);p.forEach(([x,y],i)=>dot(g,x,y,.027,i===p.length-1?C.ink:C.accent));
 txt(g,'ROUTE / FLOW',.10,.90,.068,C.muted)
});
plate('QA / validation',1.23,1.08,.83,-.98,.54,.61,.88,V(.50,-.45,.46),(g,w,h)=>{
 frame(g,w,h,'VALIDATION','05');
 ['LAYOUT','SYSTEM','LINKS'].forEach((x,i)=>{const y=.34+i*.20;stroke(g,.11,y,.12,.12,'#807a70');segment(g,.13,y+.06,.16,y+.10,'#c9bcaa',.011);segment(g,.16,y+.10,.22,y+.025,'#c9bcaa',.011);txt(g,x,.30,y+.016,.076,C.ink)});
 txt(g,'03 / 03',.10,.94,.064,C.accent,true)
},true);
plate('Grid / footer',2.94,.20,0,-1.62,.21,.77,1,V(0,-.30,.36),(g,w,h)=>{
 stroke(g,.02,.02,w-.04,h-.04);txt(g,'LAYOUT  ·  SYSTEMS  ·  TYPOGRAPHY  ·  QA',.07,.064,.058,C.muted,true);bar(g,w-.26,.063,.17,.065,C.accent)
});
const edges=[];parts.forEach(p=>{for(const [sx,sy] of [[-1,1],[1,-1]]){
 const x=p.base.x+sx*(p.w/2-.025),y=p.base.y+sy*(p.h/2-.025);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x,y,.085,x,y,p.base.z],3));
 const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xb17a63,transparent:true,opacity:.55,depthWrite:false}));guides.add(l);edges.push({p,l,x,y})
}});
const caretShape=new THREE.Shape();caretShape.moveTo(0,0);caretShape.lineTo(.105,-.17);caretShape.lineTo(.067,-.151);caretShape.lineTo(.040,-.205);caretShape.lineTo(.021,-.196);caretShape.lineTo(.045,-.143);caretShape.lineTo(0,-.160);caretShape.closePath();
const agentDefs=[['LAYOUT',0xff795b,0],['TYPE',0xfbc66c,1],['SYSTEMS',0xc5a7ff,2],['QA',0xd1e1ff,4]];
const agentObjects=agentDefs.map(([name,col,idx])=>{
 const group=new THREE.Group();agents.add(group);mesh(group,new THREE.ShapeGeometry(caretShape),new THREE.MeshBasicMaterial({color:col,toneMapped:false,side:THREE.DoubleSide}));
 const w=name.length*.065+.14,h=.125;
 const t=texture(w,h,(g,w,h)=>{g.fillStyle='#17171a';g.fillRect(0,0,w,h);stroke(g,.008,.008,w-.016,h-.016,'#'+col.toString(16).padStart(6,'0'));txt(g,name,.045,.027,.072,'#'+col.toString(16).padStart(6,'0'),true)});
 mesh(group,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false}),.08+w/2,-.15,.002);return {group,idx}
});
const highlight=new THREE.Group();root.add(highlight);const highlightLine=rect(highlight,0,0,1,1,0,0xffae89,1);highlight.visible=false;
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
let width=0,height=0,dpr=0,last=0,anim=0,active=false,failed=false,oldTrigger=-100,expanded=true,spread=1,lastFrame=-100;
function disable(e){failed=true;host.classList.remove('hero3d-active');host.dataset.renderer='canvas';if(e)console.warn('Assembly hero reverted to Canvas.',e);return false}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disable()});
function resize(w,h){const ratio=Math.min(w<430?1.25:1.6,devicePixelRatio||1);if(w===width&&h===height&&ratio===dpr)return;width=w;height=h;dpr=ratio;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.set(0,.02,Math.max(8.3,6.65/Math.min(1,camera.aspect)));camera.lookAt(0,0,0);camera.updateProjectionMatrix()}
function draw({w,h,t,progress,paused,reduced,yaw,pitch,drag,pointer:mouse,trigger}){
 if(failed||!w||!h)return false;const dt=clamp(t-last,0,.06);last=t;if(!paused&&!reduced)anim+=dt;if(active&&w===width&&h===height&&!drag&&!reduced&&t-lastFrame<1/40)return true;
 try{resize(w,h);const p=clamp(progress);if(p<.04){expanded=true;spread=1;oldTrigger=trigger}if(trigger!==oldTrigger){if(trigger>=0&&p>.96)expanded=!expanded;oldTrigger=trigger}
 const want=expanded?1:0;spread=reduced?want:spread+(want-spread)*.09;
 const idle=reduced||drag?0:Math.sin(anim*.40)*.05;
 root.rotation.set(.14+pitch*.75+idle*.45,-.18+yaw*.72+idle,-.07);
 board.scale.setScalar(.93+.07*smooth(p*4));board.visible=p>.005;slots.visible=p>.02;guides.visible=p>.05;
 for(const x of parts){const v=smooth((p-x.start)/(x.end-x.start));x.group.visible=v>.001;x.group.scale.setScalar(.87+.13*v);x.group.position.copy(x.base);x.group.position.z=.12+(x.base.z-.12)*spread;x.group.position.x+=Math.sign(x.base.x)*.055*spread;x.group.position.y+=Math.sign(x.base.y)*.035*spread;x.group.position.addScaledVector(x.off,1-v);x.group.rotation.set(.035*(1-v),-.12*(1-v),0)}
 for(const {p:x,l,x:xx,y:yy} of edges){const v=smooth((p-x.start)/(x.end-x.start));l.visible=v>.05;const a=l.geometry.attributes.position; a.setXYZ(1,xx+x.group.position.x-x.base.x,yy+x.group.position.y-x.base.y,x.group.position.z-.04);a.needsUpdate=true;l.material.opacity=.35*spread*v}
 for(const {group,idx} of agentObjects){const x=parts[idx],v=smooth((p-x.start)/(x.end-x.start));group.visible=p>.04&&v>0&&p<.99;group.position.copy(x.group.position).add(V(x.w*.40+.10*Math.sin(anim*1.5+idx),x.h*.37+.05*Math.cos(anim*1.4+idx),.08))}
 scene.updateMatrixWorld(true);highlight.visible=false;if(mouse&&!drag&&p>.97){pointer.set(mouse[0]/w*2-1,1-mouse[1]/h*2);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(targets.map(x=>x.mesh),false);if(hits.length){const item=targets.find(x=>x.mesh===hits[0].object),part=parts.find(x=>x.group===item.group);highlight.visible=true;highlight.position.copy(part.group.position);highlight.position.z+=.041;highlight.scale.set(part.w+.045,part.h+.045,1)}}
 renderer.render(scene,camera);lastFrame=t;if(!active){active=true;host.classList.add('hero3d-active');host.dataset.renderer='webgl'}return true
 }catch(e){return disable(e)}
}
window.AssemblyHero3D={draw};
}
