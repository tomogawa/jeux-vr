/* ===== BULLET BALLET : chorégraphies de balles, le temps suit tes gestes ===== */
K.accent='#ff5ac8';K.cross=true;K.deskPitch=-.1;K.tile='rgba(42,26,58,.95)';K.panel='rgba(42,26,58,.92)';
scene.background=new THREE.Color(0xf2eef6);scene.fog=new THREE.Fog(0xf2eef6,10,40);
scene.add(new THREE.HemisphereLight(0xffffff,0xc8c0d8,1.4));
const dlB=new THREE.DirectionalLight(0xffffff,.8);dlB.position.set(2,6,2);scene.add(dlB);
const SAVE=loadSave('ballet.v1',{unlocked:1,best:{},endless:0});
/* scène */
const stage=new THREE.Group();scene.add(stage);
const spin=new THREE.Group();stage.add(spin);
{const fl=new THREE.Mesh(new THREE.CircleGeometry(9,64),LM(0xe4dcea));fl.rotation.x=-Math.PI/2;stage.add(fl);
 for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.RingGeometry(1.5+i*2,1.54+i*2,64),new THREE.MeshBasicMaterial({color:0x2a1a3a,transparent:true,opacity:.25}));r.rotation.x=-Math.PI/2;r.position.y=.005;spin.add(r);}
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const p=new THREE.Mesh(CYL,LM(0x2a1a3a));p.scale.set(.12,6,.12);p.position.set(Math.sin(a)*10,3,Math.cos(a)*10);spin.add(p);
   const c=new THREE.Mesh(new THREE.OctahedronGeometry(.3),LM(0xff5ac8));c.position.set(Math.sin(a)*10,6.3,Math.cos(a)*10);spin.add(c);}}
/* balles (instanciées) */
const MAXB=600;const bMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshLambertMaterial({color:0x2a1a3a,emissive:0x220a2a}),MAXB);bMesh.frustumCulled=false;stage.add(bMesh);
const B=[];const _m=new THREE.Matrix4();
function addB(p,v){if(B.length>=MAXB)B.shift();B.push({p:p.clone(),v:v.clone()});}
const bars=[];
/* chorégraphies : pistes = {type, a (degrés), t0, per, n, params} */
const T=(type,a,t0,per,o={})=>Object.assign({type,a,t0,per},o);
const WAVES=[
 {name:'Prélude',orbs:5,tracks:[T('aimed',0,1,2.2,{n:1}),T('aimed',180,2.1,2.2,{n:1})]},
 {name:'Valse',orbs:6,tracks:[T('ring',0,1,3,{n:12}),T('ring',120,2,3,{n:12}),T('ring',240,3,3,{n:12})]},
 {name:'Spirale',orbs:6,tracks:[T('spiral',0,.5,.12,{n:2,w:1.6})]},
 {name:'Pluie',orbs:7,tracks:[T('rain',0,.5,.18,{}),T('aimed',90,2,2.5,{n:3})]},
 {name:'Tango',orbs:7,tracks:[T('wall',0,1,3.2,{gap:1}),T('wall',180,2.6,3.2,{gap:1}),T('aimed',90,1.5,2,{n:2})]},
 {name:'Boléro',orbs:8,tracks:[T('bar',0,2,5,{h:1.45}),T('ring',60,1,2.4,{n:16}),T('ring',240,2.2,2.4,{n:16})]},
 {name:'Tourbillon',orbs:8,tracks:[T('spiral',0,.5,.1,{n:3,w:2.2}),T('spiral',180,.55,.1,{n:3,w:-2.2})]},
 {name:'Requiem',orbs:9,tracks:[T('rain',0,.5,.12,{}),T('wall',90,1,3,{gap:.9}),T('bar',0,3,6,{h:1.0})]},
 {name:'Fugue',orbs:9,tracks:[T('aimed',0,.5,1.2,{n:3}),T('aimed',120,.9,1.2,{n:3}),T('aimed',240,1.3,1.2,{n:3}),T('ring',60,2,3,{n:18})]},
 {name:'Finale',orbs:10,tracks:[T('spiral',0,.5,.1,{n:2,w:1.8}),T('wall',0,2,4,{gap:.9}),T('wall',180,4,4,{gap:.9}),T('bar',90,3,5,{h:1.4}),T('rain',0,.5,.3,{})]},
];
function endlessWave(k){const types=['aimed','ring','spiral','rain','wall','bar'];const r=seeded(k*31+7);const n=2+Math.min(3,Math.floor(k/2));const tr=[];for(let i=0;i<n;i++){const t=types[Math.floor(r()*types.length)];tr.push(T(t,r()*360,.5+r()*2,t==='spiral'?.1:t==='rain'?.2:t==='bar'?5:2+r()*1.5,{n:t==='ring'?12+Math.floor(r()*8):t==='spiral'?2:2,w:(r()<.5?-1:1)*(1.5+r()),gap:1,h:r()<.5?1.0:1.45}));}return{name:`Infini ${k+1}`,orbs:6+Math.min(6,k),tracks:tr};}
/* état */
let state='menu',wi=0,W=null,gt=0,ts=.05,orbsLeft=0,orb=null,deaths=0,endless=false,endlessK=0,hurtFx=0,musicT=0;
const emitPos=a=>{const p=polar(a+gt*6,7.5,1.4);return p;};
function fireTrack(tr,k){
  camera.getWorldPosition(headW);const hl=stage.worldToLocal(headW.clone());
  if(tr.type==='aimed'){const o=emitPos(tr.a);for(let i=0;i<tr.n;i++){const d=hl.clone().sub(o).normalize();d.applyAxisAngle(UP,(i-(tr.n-1)/2)*.12);addB(o,d.multiplyScalar(3.2));}}
  if(tr.type==='ring'){const o=emitPos(tr.a);for(let i=0;i<tr.n;i++){const a=i/tr.n*Math.PI*2+k*.3;addB(o,new V3(Math.cos(a),(i%2?.08:-.08),Math.sin(a)).multiplyScalar(2.4));}}
  if(tr.type==='spiral'){const o=new V3(0,1.3,0);const a=gt*tr.w;for(let i=0;i<tr.n;i++){const aa=a+i*Math.PI*2/tr.n;const p=o.clone().add(new V3(Math.cos(aa),0,Math.sin(aa)).multiplyScalar(6.5));addB(p,new V3(-Math.cos(aa),(Math.sin(gt*2)*.15),-Math.sin(aa)).multiplyScalar(2));}}
  if(tr.type==='rain'){const p=new V3(hl.x+rand(-1.6,1.6),5,hl.z+rand(-1.6,1.6));addB(p,new V3(0,-2.6,0));}
  if(tr.type==='wall'){const dir=polar(tr.a+gt*6,1,0).normalize();const side=new V3(-dir.z,0,dir.x);const gapX=rand(-1.2,1.2),gapY=rand(.9,1.6);
    for(let x=-2.4;x<=2.41;x+=.3)for(let y=.4;y<=2.2;y+=.3){if(Math.abs(x-gapX)<tr.gap/2&&Math.abs(y-gapY)<tr.gap/2)continue;const p=dir.clone().multiplyScalar(7).addScaledVector(side,x);p.y=y;p.add(new V3(hl.x,0,hl.z));addB(p,dir.clone().multiplyScalar(-2.2));}}
  if(tr.type==='bar'){const m=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:0xff5ac8}));m.scale.set(12,.06,.06);m.position.set(0,tr.h,0);const z=-7;stage.add(m);bars.push({m,h:tr.h,z,a:(tr.a+gt*6)*DEG,life:0});}
}
function spawnOrb(){camera.getWorldPosition(headW);const hl=stage.worldToLocal(headW.clone());const a=rand(0,Math.PI*2),r=mode==='vr'?rand(.45,.8):rand(.9,1.4);
  const p=new V3(hl.x+Math.cos(a)*r,mode==='vr'?rand(.8,1.9):hl.y-.1,hl.z+Math.sin(a)*r);p.x=clamp(p.x,-1.6,1.6);p.z=clamp(p.z,-1.6,1.6);orb.position.copy(p);orb.visible=true;}
orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.09,1),new THREE.MeshBasicMaterial({color:0xffc83d}));const orbHalo=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),ADD(0xffc83d,.35));orb.add(orbHalo);stage.add(orb);orb.visible=false;
function startWave(i,isEndless){endless=!!isEndless;wi=i;W=endless?endlessWave(i):WAVES[i];menuRoot.visible=false;panelRoot.visible=false;placeAtHead(stage);
  B.length=0;for(const b of bars)stage.remove(b.m);bars.length=0;for(const tr of W.tracks)tr.next=tr.t0,tr.k=0;
  gt=0;orbsLeft=W.orbs;state='play';spawnOrb();hud.visible=true;camera.getWorldPosition(headW);prevHead.copy(headW);
  showMsg([endless?W.name:`${i+1}. ${W.name}`,`${W.orbs} notes d'or à cueillir`,'Le temps n\'avance que si tu bouges'],2.4,{sizes:[100,46,34],cols:['#2a1a3a','#ff5ac8','#4a3a5a']});}
function die(){state='dead';hurtFx=1;deaths++;sTone(300,60,.6,.4,'sawtooth');buzzAll(1,250);showMsg(['TOUCHÉ'],1.2,{sizes:[150],cols:['#ff2a6a']});deadT=1.3;}
let deadT=0;
function cleared(){state='over';hud.visible=false;sTone(523,523,.3,.2,'triangle');sTone(659,659,.3,.2,'triangle',.1);sTone(784,784,.5,.2,'triangle',.2);
  if(endless){SAVE.endless=Math.max(SAVE.endless,wi+1);storeSave('ballet.v1',SAVE);startWave(wi+1,true);return;}
  SAVE.unlocked=Math.max(SAVE.unlocked,wi+2);SAVE.best[wi]=true;storeSave('ballet.v1',SAVE);
  showPanel(['RÉVÉRENCE',`${W.name} terminé`,wi===9?'Le mode infini t\'attend':`chorégraphie ${wi+2} débloquée`],[...(wi<9?[['Suivante',()=>startWave(wi+1)]]:[['Infini',()=>startWave(0,true)]]),['Rejouer',()=>startWave(wi)],['Menu',menu]],{cols:['#fff','#ff5ac8','#e6e0ee']});}
const hud=label(1.1,.16,1024);stage.add(hud);hud.visible=false;let hudT=0;
function drawHud(){hud.userData.draw((c,W2,H)=>{c.fillStyle='rgba(42,26,58,.85)';rr(c,0,0,W2,H,20);c.textBaseline='middle';c.font=`800 44px ${FONT}`;
  c.textAlign='left';c.fillStyle='#ffc83d';c.fillText('● '.repeat(W.orbs-orbsLeft)+'○ '.repeat(orbsLeft),22,H/2);
  c.textAlign='right';c.fillStyle='#ff5ac8';c.fillText(`temps ×${ts.toFixed(2)}`,W2-22,H/2);});}
const tint=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xff2a6a,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));tint.renderOrder=30;camera.add(tint);
menuTitle('BULLET BALLET');
const wT=WAVES.map((w,i)=>tile(.5,.32,menuRoot,(i%5-2)*.55,1.8-Math.floor(i/5)*.38,-2.2,()=>startWave(i)));
const eT=tile(1.0,.3,menuRoot,0,1.0,-2.2,()=>startWave(0,true));
menuHelp('La danse',['Le temps n\'avance que','  lorsque tu bouges.','Immobile : tout se fige.','Cueille les notes d\'or','  avec les mains.','Esquive avec tout le corps :','  tête et torse comptent.','B / Y : menu']);
function refresh(){WAVES.forEach((w,i)=>{const lk=i+1>SAVE.unlocked;wT[i].userData.enabled=!lk;drawTile(wT[i],lk?`${i+1}. ?`:`${i+1}. ${w.name}`,lk?'verrouillée':SAVE.best[i]?'dansée':'à danser',{locked:lk,bs:40,on:!!SAVE.best[i],c:'#ff5ac8'});});
  const eu=SAVE.unlocked>10;eT.userData.enabled=eu;drawTile(eT,'Infini',eu?`record : ${SAVE.endless} vagues`:'termine les 10 chorégraphies',{locked:!eu,bs:50});}
function menu(){state='menu';hud.visible=false;orb.visible=false;B.length=0;for(const b of bars)stage.remove(b.m);bars.length=0;bMesh.count=0;placeAtHead(stage);openMenu();refresh();}
/* boucle */
const prevHead=new V3(),prevQ=new THREE.Quaternion(),cq=new THREE.Quaternion();let mouseAcc=0;
K.hooks.look=(dx,dy)=>{mouseAcc+=Math.abs(dx)+Math.abs(dy);};
let deskX=0,deskZ=0,deskY=1.6;
Object.assign(K.hooks,{menu,uiActive:()=>state==='menu',
  update(dt){
    if(hurtFx>0)hurtFx=Math.max(0,hurtFx-dt*1.5);tint.material.opacity=hurtFx*.4;tint.visible=hurtFx>0;
    if(mode==='desk'){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
      const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);deskX=clamp(deskX+(fx*f+rx*s)*1.6*dt,-1.6,1.6);deskZ=clamp(deskZ+(fz*f+rz*s)*1.6*dt,-1.6,1.6);
      deskY+=((keys.KeyC||keys.ControlLeft?1.0:1.6)-deskY)*Math.min(1,dt*8);K.deskCam=true;camera.position.set(deskX,deskY,deskZ);camera.rotation.set(pitch,yaw,0);}
    camera.getWorldPosition(headW);camera.getWorldQuaternion(cq);
    let m=headW.distanceTo(prevHead)/dt*1.4+cq.angleTo(prevQ)/dt*.25;prevHead.copy(headW);prevQ.copy(cq);
    for(const h of hands)if(h.vr)m+=Math.max(0,h.speed-.1)*.35;if(mode==='desk')m+=Math.min(1,mouseAcc*.015);mouseAcc=0;
    const target=state==='play'?clamp(.04+m,.04,1):1;ts+=(target-ts)*Math.min(1,dt*(target>ts?12:6));
    const gdt=dt*ts;
    if(state==='dead'){deadT-=dt;if(deadT<=0)startWave(wi,endless);}
    if(state!=='play'&&state!=='dead'){bMesh.count=0;return;}
    gt+=gdt;spin.rotation.y=gt*.1;
    // musique au temps du jeu
    musicT+=gdt;if(musicT>.5&&state==='play'){musicT=0;const sc=[0,3,5,7,10,12,15];const n=sc[Math.floor(gt*2)%7];sTone(220*Math.pow(2,n/12),220*Math.pow(2,n/12),.5,.06+ts*.06,'triangle');}
    if(state==='play')for(const tr of W.tracks){while(gt>=tr.next){fireTrack(tr,tr.k++);tr.next+=tr.per;}}
    const hl=stage.worldToLocal(headW.clone());const t1=hl.clone().add(new V3(0,-.3,0)),t2=hl.clone().add(new V3(0,-.95,0));
    let hit=false;bMesh.count=B.length;
    for(let i=0;i<B.length;i++){const b=B[i];const p0=b.p.clone();b.p.addScaledVector(b.v,gdt);_m.makeTranslation(b.p.x,b.p.y,b.p.z);bMesh.setMatrixAt(i,_m);
      if(state==='play'&&!window.__god&&(segDist(p0,b.p,hl,hl)<.2||segDist(p0,b.p,t1,t2)<.22))hit=true;}
    bMesh.instanceMatrix.needsUpdate=true;
    for(let i=B.length-1;i>=0;i--){const p=B[i].p;if(p.lengthSq()>150||p.y<0||p.y>7)B.splice(i,1);}
    for(const b of bars){b.life+=gdt;b.z+=gdt*1.8;const c=Math.cos(b.a),s=Math.sin(b.a);b.m.position.set(-s*b.z*-1,b.h,-c*b.z*-1).set(Math.sin(b.a)*-b.z,b.h,Math.cos(b.a)*-b.z);b.m.rotation.y=b.a;
      const pa=b.m.position.clone().add(new V3(Math.cos(b.a)*6,0,-Math.sin(b.a)*6)),pb=b.m.position.clone().add(new V3(-Math.cos(b.a)*6,0,Math.sin(b.a)*6));
      if(state==='play'&&!window.__god&&(segDist(pa,pb,hl,hl)<.16||segDist(pa,pb,t1,t2)<.18))hit=true;if(b.z>8){stage.remove(b.m);b.dead=true;}}
    for(let i=bars.length-1;i>=0;i--)if(bars[i].dead)bars.splice(i,1);
    if(hit){die();return;}
    // notes d'or
    if(orb.visible){orb.rotation.y+=dt*2;orbHalo.scale.setScalar(1+Math.sin(clock.elapsedTime*5)*.15);let got=false;
      for(const h of hands){const hp=stage.worldToLocal((h.vr?h.gripW:headW).clone());if(hp.distanceTo(orb.position)<(h.vr?.14:.4))got=true;}
      if(got){orbsLeft--;sTone(988,988,.15,.18,'triangle');sTone(1318,1318,.25,.15,'triangle',.08);buzzAll(.5,50);if(orbsLeft<=0){orb.visible=false;cleared();return;}spawnOrb();}}
    hud.position.copy(hl).add(new V3(0,-.75,0));placeInFront(hud,1.6);hud.position.y=Math.max(.5,headW.y-.75);hud.position.copy(stage.worldToLocal(hud.position.clone()));hud.lookAt(headW);
    hudT-=dt;if(hudT<=0){drawHud();hudT=.1;}
  }});
startKit();
window.__g={orb:()=>{const p=stage.localToWorld(orb.position.clone());deskX=p.x;deskZ=p.z;},start:startWave,get state(){return state},get orbsLeft(){return orbsLeft},get nb(){return B.length},ts:()=>ts};
