
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const dialog=document.querySelector('#unfold-dialog'),view=document.querySelector('#unfold-view'),canvas=document.querySelector('#unfold-canvas');
let renderer,scene,camera,env,root,models={},active=null,raf=0,opened=0,closing=0,rotation=0,pitch=0,drag=null,lastFocus=null,scenario='success',workers=4,dest=0,lang='en',inspect=0,isolated=false,simStart=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const $=s=>dialog.querySelector(s),all=s=>[...dialog.querySelectorAll(s)];
const data={
 flow:{title:'EventFlow',subtitle:'Durable delivery / exploded architecture',nodes:[
 ['API','Accepts a webhook event and records its durable delivery intent.'],['OUTBOX','The event is committed with its transactional outbox record. A relay publishes it to Redis Streams.'],['REDIS STREAM','Buffers work for a consumer group. Pending entries remain recoverable after worker interruption.'],['WORKERS','Concurrent consumers send requests, record outcomes and acknowledge successful deliveries.'],['RETRY','Retryable failures are scheduled for later delivery with backoff.']],note:'Illustrative state model. Worker count changes visible concurrency; no live requests or throughput claims.'},
 map:{title:'BolChaal',subtitle:'Landmark-aware routing / layered navigation engine',nodes:[
 ['ROUTE GEOMETRY','A routing service supplies the path. This demo uses predefined illustrative routes.'],['CANDIDATES','Retrieve nearby landmarks and apply category-specific spatial eligibility.'],['RANKING','Combine relevance, distance and maneuver context; adjust for preferences.'],['GUIDANCE','Consolidate nearby landmarks and narrate useful checkpoints in the chosen language.']],note:'Illustrative street geometry and landmark choices, not live routing or backend predictions.'}
};
function material(c,m=.3,r=.5){return new THREE.MeshStandardMaterial({color:c,metalness:m,roughness:r})}
const mats={base:material(0x252523,.45,.58),edge:material(0xa87854,.65,.39),dark:material(0x171b1c,.25,.72),ivory:material(0xd9c9af,.16,.60),copper:material(0xb06b42,.55,.44),green:material(0xa8c796,.15,.65),dim:material(0x555b52,.25,.65),red:material(0xb65742,.22,.5)};
function mesh(g,geo,mat,x=0,y=0,z=0){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m}
function box(g,w,h,d,x,y,z,m=mats.base){return mesh(g,new RoundedBoxGeometry(w,h,d,2,Math.min(.055,w*.18,h*.18,d*.18)),m,x,y,z)}
function line(g,pts,mat){return mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(12,pts.length*8),.018,6,false),mat)}
function label(g,text,x,y,z,w=2.6,h=.40){const c=document.createElement('canvas');c.width=768;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle='#22201c';ctx.fillRect(0,0,768,128);ctx.strokeStyle='#a87b52';ctx.lineWidth=3;ctx.strokeRect(4,4,760,120);ctx.fillStyle='#f2ddbf';ctx.font='bold 44px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,64,710);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return mesh(g,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,toneMapped:false}),x,y,z)}
function plate(g,w,d){box(g,w,.16,d,0,-.10,0,mats.base);box(g,w+.04,.04,d+.04,0,-.02,0,mats.edge);box(g,w-.12,.025,d-.12,0,.015,0,mats.dark);for(const x of [-w/2+.16,w/2-.16])for(const z of [-d/2+.16,d/2-.16])mesh(g,new THREE.CylinderGeometry(.045,.045,.035,10),mats.ivory,x,.045,z)}
function layer(model,index,x,y,z){const g=new THREE.Group();model.group.add(g);model.parts.push({g,index,anchor:V(x,y,z)});return g}
function init(){if(renderer)return;renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;scene=new THREE.Scene();scene.background=new THREE.Color(0x161513);camera=new THREE.PerspectiveCamera(39,1,.1,70);scene.add(new THREE.HemisphereLight(0xf3e4ce,0x39332d,1.2));const light=(c,n,x,y,z)=>{const l=new THREE.DirectionalLight(c,n);l.position.set(x,y,z);scene.add(l)};light(0xffdfbc,2.6,-6,9,8);light(0xc6d5e5,1.25,7,4,-6);const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();env=pm.fromScene(room,.1);scene.environment=env.texture;scene.environmentIntensity=.55;room.dispose();pm.dispose();root=new THREE.Group();scene.add(root);models.flow=buildFlow();models.map=buildMap();Object.values(models).forEach(m=>{root.add(m.group);m.group.visible=false})}
function buildFlow(){
 const m={group:new THREE.Group(),parts:[],packets:[],tracks:[]};
 const coords=[[-3.05,1.1],[-1.55,.25],[0,0],[1.7,-.2],[1.7,1.7]];
 const base=new THREE.Group();m.group.add(base);plate(base,8.9,5.15);base.position.y=-1.37;
 for(let x=-4;x<=4;x+=.5){box(base,.008,.012,4.7,x,.04,0,mats.dim)}for(let z=-2.2;z<2.4;z+=.5)box(base,8.3,.012,.008,0,.04,z,mats.dim);
 coords.forEach(([x,z],i)=>{const g=layer(m,i,x,[-.22,.28,.75,1.1,.28][i],z);plate(g,1.48,1.44);const heights=[.55,1.03,.8,1.12,.58],h=heights[i];
 if(i===3){for(let k=0;k<3;k++){box(g,.36,h,.91,(k-1)*.45,h/2+.05,0,mats.base);for(let j=0;j<4;j++){box(g,.28,.023,.025,(k-1)*.45,.17+j*.20,.47,mats.edge);mesh(g,new THREE.SphereGeometry(.023,8,6),mats.green,(k-1)*.45+.11,.17+j*.20,.49)}}}
 else {for(let k=0;k<(i===1?4:3);k++){const a=h/(i===1?4:3);box(g,1.12,a-.035,1.05,0,.05+a*(k+.5),0,i===4?mats.copper:mats.base);box(g,.8,.025,.028,0,.06+a*(k+.5),.55,mats.edge);for(let j=0;j<3;j++)mesh(g,new THREE.SphereGeometry(.025,8,6),j===0?mats.green:mats.ivory,.19+j*.095,.09+a*(k+.5),.56)}}
 label(g,['01 / API','02 / OUTBOX','03 / STREAM','04 / WORKERS','05 / RETRY'][i],0,h+.38,0,1.45,.24);
 });
 const edges=[[0,1],[1,2],[2,3],[3,4],[4,3]];m.edges=edges;
 m.links=edges.map(([a,b],i)=>{const g=new THREE.Group();m.group.add(g);return g});
 for(let i=0;i<8;i++)m.packets.push(box(m.group,.125,.125,.125,0,0,0,mats.ivory));
 m.queue=Array.from({length:8},(_,i)=>box(m.parts[1].g,.13,.09,.13,(i%4-1.5)*.23,1.18+Math.floor(i/4)*.15,.1,mats.copper));
 return m
}
const paths=[[[ -3.45,1.5],[-2.2,1.5],[-2.2,-.1],[.2,-.1],[.2,-1.5],[3.35,-1.5]], [[-3.45,1.5],[-2.2,1.5],[-2.2,-1.5],[.2,-1.5],[.2,1.5],[3.35,1.5]], [[-3.45,1.5],[.2,1.5],[.2,-.1],[2.2,-.1],[2.2,-1.5],[3.35,-1.5]]];
function buildMap(){
 const m={group:new THREE.Group(),parts:[],routes:[],pins:[]};
 const base=layer(m,0,0,-1.50,0);plate(base,8.7,4.55);
 const roadsX=[-2.2,.2,2.2],roadsZ=[-1.5,-.1,1.5];for(const x of roadsX)box(base,.29,.014,4.2,x,.045,0,mats.dim);for(const z of roadsZ)box(base,8.2,.014,.28,0,.045,z,mats.dim);
 for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=-3.75+i*1.04,z=-1.89+j*.94;if(roadsX.some(v=>Math.abs(x-v)<.38)||roadsZ.some(v=>Math.abs(z-v)<.31))continue;const h=.09+((i*13+j*7)%5)*.075;box(base,.49,h,.46,x,.05+h/2,z,mats.base);box(base,.52,.025,.49,x,.05+h,z,mats.edge)}
 m.routes=paths.map((p,i)=>{const g=new THREE.Group();base.add(g);const points=p.map(([x,z])=>V(x,.11,z));for(let k=1;k<points.length;k++)line(g,[points[k-1],points[k]],mats.green);points.forEach(v=>mesh(g,new THREE.SphereGeometry(.055,10,8),mats.ivory,v.x,.12,v.z));g.visible=i===0;return {g,c:new THREE.CurvePath(),points}});m.routes.forEach(r=>{for(let i=1;i<r.points.length;i++)r.c.add(new THREE.LineCurve3(r.points[i-1],r.points[i]))});
 m.car=box(base,.20,.14,.32,0,.21,0,mats.ivory);
 const candidates=layer(m,1,0,-.45,0);plate(candidates,8.7,4.55);candidates.children[0].material=material(0x3e4c42,.1,.6);for(let i=0;i<9;i++){const x=-3.5+(i%5)*1.7,z=-1.5+Math.floor(i/5)*2.9;mesh(candidates,new THREE.CylinderGeometry(.085,.13,.24,12),mats.edge,x,.13,z);mesh(candidates,new THREE.SphereGeometry(.065,12,8),mats.ivory,x,.29,z);m.pins.push({x,z,marker:candidates.children[candidates.children.length-1]})}label(candidates,'02 / LANDMARK CANDIDATES',0,.42,-1.94,3.7,.27);
 const ranking=layer(m,2,0,.55,0);plate(ranking,6.7,2.0);[.65,.2,.15].forEach((v,i)=>{box(ranking,3.4,.055,.25,.2,.07,-.56+i*.56,mats.base);box(ranking,3.4*v,.085,.25,-1.5+1.7*v,.09,-.56+i*.56,i===0?mats.green:mats.copper);label(ranking,['R .65','D .20','M .15'][i],-2.4,.38,-.56+i*.56,1.2,.20)});label(ranking,'03 / RANKING',1.85,.42,-.82,2.3,.24);
 const guide=layer(m,3,0,1.48,0);plate(guide,5.4,1.35);for(let i=0;i<23;i++){const h=.08+.38*Math.abs(Math.sin(i*.91)*Math.cos(i*.37));box(guide,.075,h,.15,-1.9+i*.17,.05+h/2,0,mats.ivory)}label(guide,'04 / VOICE GUIDANCE',0,.55,-.43,3.1,.26);
 return m
}
function refresh(){
 const d=data[active];$('#unfold-title').textContent=d.title;$('#unfold-subtitle').textContent=d.subtitle;$('#unfold-note').textContent=d.note;$('#flow-controls').hidden=active!=='flow';$('#map-controls').hidden=active!=='map';
 const list=$('#unfold-components');list.replaceChildren();d.nodes.forEach((n,i)=>{const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0')+' / '+n[0];b.setAttribute('aria-pressed',String(i===inspect));b.addEventListener('click',()=>{inspect=i;refreshInspector()});list.append(b)});refreshInspector();updateStatus()
}
function refreshInspector(){const n=data[active].nodes[inspect];$('#unfold-inspector-title').textContent=n[0];$('#unfold-inspector-text').textContent=n[1];all('#unfold-components button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===inspect)))}
const cues={en:['Continue to the junction. Turn right.','Follow the road towards the park.','Turn left at the market.'],hi:['चौराहे तक जाएँ। दाएँ मुड़ें।','पार्क की ओर आगे बढ़ें।','बाज़ार पर बाएँ मुड़ें।'],kn:['ಜಂಕ್ಷನ್‌ವರೆಗೆ ಸಾಗಿರಿ. ಬಲಕ್ಕೆ ತಿರುಗಿ.','ಉದ್ಯಾನವನದ ಕಡೆ ಸಾಗಿರಿ.','ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಎಡಕ್ಕೆ ತಿರುಗಿ.']};
function updateStatus(){if(!active)return;$('#unfold-status').textContent=active==='flow'?{success:'DELIVERY / successful acknowledgement',retry:'HTTP 500 / retry branch active',outage:'REDIS OFFLINE / committed outbox retained'}[scenario]:cues[lang][dest]}
all('[data-uf-scenario]').forEach(b=>b.addEventListener('click',()=>{scenario=b.dataset.ufScenario;simStart=performance.now();all('[data-uf-scenario]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateStatus()}));
$('#uf-workers').addEventListener('input',e=>{workers=Number(e.target.value);$('#uf-worker-value').textContent=String(workers)});
all('[data-uf-dest]').forEach(b=>b.addEventListener('click',()=>{dest=Number(b.dataset.ufDest);all('[data-uf-dest]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateStatus()}));
all('[data-uf-lang]').forEach(b=>b.addEventListener('click',()=>{lang=b.dataset.ufLang;all('[data-uf-lang]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));updateStatus()}));
function open(kind,source){if(dialog.open)return;rw=0;rh=0;rd=0;lastFocus=source||document.activeElement;active=kind;inspect=0;isolated=false;$('#unfold-isolate').setAttribute('aria-pressed','false');$('#unfold-isolate').textContent='Isolate component';simStart=performance.now();rotation=0;pitch=0;closing=0;refresh();dialog.showModal();document.body.classList.add('unfolding');$('#unfold-close').focus();try{init();canvas.hidden=false;delete canvas.dataset.error;$('#unfold-fallback').hidden=true;Object.entries(models).forEach(([k,m])=>m.group.visible=k===kind);opened=performance.now();raf=requestAnimationFrame(safeFrame)}catch(e){console.warn('Atlas unfolding WebGL unavailable',e);canvas.hidden=true;$('#unfold-fallback').hidden=false}}
function close(){if(!dialog.open)return;closing=performance.now();if(!renderer||canvas.hidden||reduce)finish()}
function finish(){cancelAnimationFrame(raf);raf=0;dialog.close();document.body.classList.remove('unfolding');active=null;closing=0;lastFocus?.focus()}
$('#unfold-isolate').addEventListener('click',()=>{isolated=!isolated;$('#unfold-isolate').setAttribute('aria-pressed',String(isolated));$('#unfold-isolate').textContent=isolated?'Show all layers':'Isolate component'});$('#unfold-close').addEventListener('click',close);dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
document.addEventListener('atlas-unfold',e=>{if(['map','flow'].includes(e.detail?.kind))open(e.detail.kind,e.detail.source)});
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,rotation,pitch};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag){rotation=clamp(drag.rotation+(e.clientX-drag.x)*.008,-1.15,1.15);pitch=clamp(drag.pitch+(e.clientY-drag.y)*.006,-.40,.40)}});
for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=null);
canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='Home'){rotation=0;pitch=0}else if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotation=clamp(rotation+(e.key==='ArrowLeft'?-.12:.12),-1.15,1.15);else pitch=clamp(pitch+(e.key==='ArrowUp'?-.08:.08),-.4,.4)}});
let rw=0,rh=0,rd=0;
function frame(now){
 if(!active)return;const r=view.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<2||h<2){raf=requestAnimationFrame(frame);return}
 const d=Math.min(devicePixelRatio||1,2.3,Math.sqrt(7000000/(w*h)));if(w!==rw||h!==rh||d!==rd){renderer.setPixelRatio(d);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();rw=w;rh=h;rd=d}
 const t=Math.max(0,(now-opened)/1000),unfold=reduce?1:closing?1-ease((now-closing)/500):ease(t/.9);if(closing&&now-closing>=500){finish();return}
 const m=models[active];m.parts.forEach(({g,anchor,index})=>{const p=reduce?unfold:closing?unfold:ease((t-index*.075)/.75);g.visible=!isolated||index===inspect;g.position.copy(anchor).multiplyScalar(p);if(isolated&&index===inspect)g.position.set(0,0,0);g.position.y+=(1-p)*(-1.1+index*.085);g.rotation.x=(1-p)*(-.23+index*.065);g.scale.setScalar(.85+.15*p)});
 const a=rotation+.38,dist=Math.max(12.5,9.8/camera.aspect);camera.position.set(Math.sin(a)*dist,7.4+pitch*5,Math.cos(a)*dist);camera.lookAt(0,.05,0);
 if(active==='flow'){
  // Rebuild only five line segments each frame via scaling reusable straight connectors.
  m.edges.forEach(([i,j],k)=>{const a=m.parts[i].g.position.clone().add(V(0,.18,0)),b=m.parts[j].g.position.clone().add(V(0,.18,0)),g=m.links[k],delta=b.clone().sub(a),len=delta.length();
   if(!g.children.length)mesh(g,new THREE.CylinderGeometry(.024,.024,1,8),mats.edge);g.position.copy(a).lerp(b,.5);g.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());g.scale.y=len;g.visible=!isolated&&unfold>.55&&(k<3||scenario==='retry');g.children[0].material=k>=3?mats.red:(scenario==='outage'&&k>0?mats.dim:mats.edge)});
  const order=scenario==='outage'?[0]:scenario==='retry'?[0,1,2,3,4]:[0,1,2];
  m.packets.forEach((p,i)=>{p.visible=!isolated&&i<workers&&unfold>.85;const u=reduce?i/workers:(t*(.16+workers*.012)+i/workers)%1,idx=clamp(Math.floor(u*order.length),0,order.length-1),f=u*order.length-idx,[a,b]=m.edges[order[idx]];p.position.copy(m.parts[a].g.position).lerp(m.parts[b].g.position,f);p.position.y+=.21;p.material=scenario==='retry'&&idx>=3?mats.red:mats.ivory});
  m.queue.forEach((p,i)=>p.visible=unfold>.7&&(scenario==='outage'?i<Math.min(8,1+Math.floor(Math.max(0,now-simStart)/1000*.8)):scenario==='retry'&&i<2));
 }else{m.routes.forEach((p,i)=>p.g.visible=i===dest);m.pins.forEach(({x,z,marker})=>{const p=paths[dest];let min=Infinity;for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],dx=c-a,dz=d-b,u=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));min=Math.min(min,Math.hypot(x-a-u*dx,z-b-u*dz))}marker.material=min<.65?mats.green:mats.ivory});const p=m.routes[dest].c.getPointAt(reduce?.3:(t*.09)%1);m.car.position.set(p.x,.20,p.z)}
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);renderer.render(scene,camera);canvas.dataset.drawCalls=String(renderer.info.render.calls);canvas.dataset.frame=String(Math.round(t*1000));raf=requestAnimationFrame(safeFrame)
}
function safeFrame(now){try{frame(now)}catch(e){console.warn('Atlas model frame failed',e);canvas.hidden=true;$('#unfold-fallback').hidden=false;canvas.dataset.error=String(e);cancelAnimationFrame(raf)}}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);canvas.hidden=true;$('#unfold-fallback').hidden=false;renderer=null});
