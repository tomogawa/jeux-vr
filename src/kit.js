/* ===== KIT commun : moteur, VR, menus, audio, mode ordinateur ===== */
const V3=THREE.Vector3,UP=new V3(0,1,0),DEG=Math.PI/180;
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
function seeded(s){return()=>(s=(s*16807)%2147483647,(s-1)/2147483646);}
const polar=(a,r,y=0)=>new V3(Math.sin(a*DEG)*r,y,-Math.cos(a*DEG)*r);
const _a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_e=new V3();
function segDist(p1,q1,p2,q2){
  const d1=_a.subVectors(q1,p1),d2=_b.subVectors(q2,p2),r=_c.subVectors(p1,p2);
  const a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r);let s,t;
  if(a<=1e-9&&e<=1e-9)return r.length();
  if(a<=1e-9){s=0;t=clamp(f/e,0,1);}
  else{const c=d1.dot(r);
    if(e<=1e-9){t=0;s=clamp(-c/a,0,1);}
    else{const b=d1.dot(d2),den=a*e-b*b;s=den!==0?clamp((b*f-c*e)/den,0,1):0;t=(b*s+f)/e;
      if(t<0){t=0;s=clamp(-c/a,0,1);}else if(t>1){t=1;s=clamp((b-c)/a,0,1);}}}
  _d.copy(p1).addScaledVector(d1,s);_e.copy(p2).addScaledVector(d2,t);return _d.distanceTo(_e);
}

const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');
document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.03,400);camera.rotation.order='YXZ';
const rig=new THREE.Group();rig.add(camera);scene.add(rig);camera.position.set(0,1.6,0);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const clock=new THREE.Clock();
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,12),SPH=new THREE.SphereGeometry(1,16,12);
const LM=c=>new THREE.MeshLambertMaterial({color:c});
const ADD=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false});
function box(w,h,d,m,x,y,z,p){const o=new THREE.Mesh(BOX,m);o.scale.set(w,h,d);o.position.set(x,y,z);(p||scene).add(o);return o;}
function stretch(m,a,b,r){m.position.copy(a).add(b).multiplyScalar(.5);const d=new V3().subVectors(b,a);const L=Math.max(d.length(),1e-3);m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(UP,d.divideScalar(L));}

/* --- audio --- */
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,master=null,sfxBus=null,musicBus=null,noiseBuf=null;
function initAudio(){try{if(!ac&&AC){ac=new AC();master=ac.createGain();master.gain.value=.75;master.connect(ac.destination);
  sfxBus=ac.createGain();sfxBus.gain.value=.6;sfxBus.connect(master);musicBus=ac.createGain();musicBus.gain.value=.6;musicBus.connect(master);
  const n=ac.sampleRate;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;}
  if(ac&&ac.state==='suspended')ac.resume();}catch(e){}}
function envG(g,t,a,d,p){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function sNoise(dur,f,q,g,type='bandpass',delay=0,bus){if(!ac)return;const t=ac.currentTime+delay;const s=ac.createBufferSource();s.buffer=noiseBuf;const fl=ac.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const gn=ac.createGain();envG(gn,t,.002,dur,g);s.connect(fl).connect(gn).connect(bus||sfxBus);s.start(t,Math.random()*.5);s.stop(t+dur+.05);}
function sTone(f1,f2,dur,g,type='sine',delay=0,bus){if(!ac)return;const t=ac.currentTime+delay;const o=ac.createOscillator(),gn=ac.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(f2,1),t+dur);envG(gn,t,.003,dur,g);o.connect(gn).connect(bus||sfxBus);o.start(t);o.stop(t+dur+.05);}
function buzz(h,s,ms){try{h&&h.src&&h.src.gamepad&&h.src.gamepad.hapticActuators&&h.src.gamepad.hapticActuators[0]&&h.src.gamepad.hapticActuators[0].pulse(s,ms);}catch(e){}}
function buzzAll(s,ms){hands.forEach(h=>buzz(h,s,ms));}

/* --- sauvegarde --- */
function loadSave(key,def){try{const s=JSON.parse(localStorage.getItem(key));return Object.assign(def,s||{});}catch(e){return def;}}
function storeSave(key,v){try{localStorage.setItem(key,JSON.stringify(v));}catch(e){}}

/* --- textes 3D --- */
const FONT='"Archivo","Arial Black",Arial,sans-serif';
function label(w,h,res=512){
  const cv=document.createElement('canvas');cv.width=res;cv.height=Math.round(res*h/w);
  const ctx=cv.getContext('2d');const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,fog:false});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.renderOrder=20;
  m.userData.draw=fn=>{ctx.clearRect(0,0,cv.width,cv.height);fn(ctx,cv.width,cv.height);tex.needsUpdate=true;};return m;
}
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill();}
function drawLines(c,W,H,lines,o={}){
  if(o.bg){c.fillStyle=o.bg;rr(c,0,0,W,H,24);}
  c.textAlign='center';c.textBaseline='middle';
  const sz=o.sizes||[100,44,34],cols=o.cols||['#fff',K.accent,'#dfe3ee'];
  let tot=0;lines.forEach((l,i)=>tot+=(sz[i]||sz[sz.length-1])*1.25);let y=H/2-tot/2;
  lines.forEach((l,i)=>{const s=sz[i]||sz[sz.length-1];y+=s*.625;c.font=`800 ${s}px ${FONT}`;if(o.stroke){c.lineWidth=s*.12;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(l,W/2,y);}c.fillStyle=cols[i]||cols[cols.length-1];c.fillText(l,W/2,y);y+=s*.625;});
}
const K={accent:'#2fd8ff',panel:'rgba(12,14,26,.92)',tile:'rgba(30,34,56,.95)',tileInk:'#f1f2fa',onInk:'#08101a',ar:false,deskLook:true,deskH:1.6,hooks:{}};

/* --- menus --- */
let uiTargets=[];
const menuRoot=new THREE.Group();scene.add(menuRoot);menuRoot.visible=false;
const panelRoot=new THREE.Group();scene.add(panelRoot);panelRoot.visible=false;
function tile(w,h,parent,x,y,z,fn){const m=label(w,h,512);m.position.set(x,y,z);parent.add(m);m.userData.onClick=fn;m.userData.enabled=true;uiTargets.push(m);return m;}
function drawTile(m,big,small,o={}){m.userData.draw((c,W,H)=>{
  c.fillStyle=o.on?(o.c||K.accent):o.locked?'rgba(28,30,44,.9)':K.tile;rr(c,6,6,W-12,H-12,24);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=o.on?K.onInk:o.locked?'#6c7088':K.tileInk;
  c.font=`800 ${o.bs||Math.round(H*.3)}px ${FONT}`;c.fillText(big,W/2,small?H*.4:H*.5);
  if(small){c.font=`600 ${Math.max(28,Math.round(H*.15))}px ${FONT}`;c.fillText(small,W/2,H*.77);}});}
function menuTitle(text,y=2.3,z=-2.4,w=2.6){const t=label(w,.5,1024);t.position.set(0,y,z);menuRoot.add(t);t.userData.draw((c,W,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`800 140px ${FONT}`;c.fillStyle='#fff';c.fillText(text,W/2,H/2);});return t;}
function menuHelp(title,lines,x=2.35,y=1.45,z=-1.75){const h=label(1.3,1.3,512);h.position.set(x,y,z);h.rotation.y=-.8;menuRoot.add(h);
  h.userData.draw((c,W,H)=>{c.fillStyle=K.panel;rr(c,0,0,W,H,24);c.textAlign='left';c.textBaseline='top';c.fillStyle=K.accent;c.font=`800 36px ${FONT}`;c.fillText(title,28,26);c.font=`600 26px ${FONT}`;c.fillStyle='#e6e8f2';lines.forEach((s,i)=>c.fillText(s,28,84+i*38));});return h;}
const pTitle=label(2.4,.85,1024);pTitle.position.set(0,.6,0);panelRoot.add(pTitle);
const pBtns=[0,1,2,3,4].map(()=>tile(.6,.3,panelRoot,0,0,0,()=>{}));
function showPanel(lines,btns,o={}){
  pTitle.userData.draw((c,W,H)=>drawLines(c,W,H,lines,Object.assign({sizes:[100,46,34],bg:K.panel},o)));
  const n=btns.length,w=.68;pBtns.forEach((b,i)=>{const d=btns[i];b.visible=!!d;if(d){b.position.set((i-(n-1)/2)*w,0,0);b.userData.onClick=d[1];b.userData.enabled=d[2]!==false;drawTile(b,d[0],d[3]||'',{bs:d[3]?46:54,on:i===0&&d[2]!==false,locked:d[2]===false});}});
  placeInFront(panelRoot,1.8);panelRoot.position.y=Math.max(1,headW.y-.3);panelRoot.visible=true;
}
const msg=label(2.2,.9,1024);scene.add(msg);msg.visible=false;let msgT=0;
function showMsg(lines,dur,o={}){msg.userData.draw((c,W,H)=>drawLines(c,W,H,lines,Object.assign({stroke:true},o)));placeInFront(msg,2.6);msg.position.y+=.25;msg.visible=true;msg.material.opacity=1;msgT=dur;}
const headW=new V3();
function headYaw(){const f=camera.getWorldDirection(new V3());return Math.atan2(-f.x,-f.z);}
function placeAtHead(o){camera.getWorldPosition(headW);o.position.set(headW.x,0,headW.z);o.rotation.set(0,headYaw(),0);o.updateMatrixWorld(true);}
function placeInFront(o,dist,y){camera.getWorldPosition(headW);const yaw=headYaw();o.position.set(headW.x-Math.sin(yaw)*dist,y??headW.y,headW.z-Math.cos(yaw)*dist);o.rotation.set(0,yaw,0);}
function openMenu(){if(document.pointerLockElement)document.exitPointerLock();panelRoot.visible=false;msg.visible=false;placeAtHead(menuRoot);camera.getWorldPosition(headW);menuRoot.position.y=Math.max(0,headW.y-1.6);menuRoot.visible=true;}

/* --- mains --- */
function makeHand(ctrl,grip,vr,i){
  const h={i,ctrl,grip,vr,src:null,side:i?'right':'left',posW:new V3(),fwdW:new V3(),upW:new V3(),gripW:new V3(),prevW:new V3(),vel:new V3(),speed:0,quat:new THREE.Quaternion(),hover:null,btn:[],axes:[0,0]};
  const lg=new THREE.BufferGeometry().setFromPoints([new V3(),new V3(0,0,-1)]);h.laser=new THREE.Line(lg,new THREE.LineBasicMaterial({color:K.accent}));h.laser.visible=false;ctrl.add(h.laser);
  return h;
}
const vrHands=[0,1].map(i=>{
  const c=renderer.xr.getController(i),g=renderer.xr.getControllerGrip(i);rig.add(c);rig.add(g);const h=makeHand(c,g,true,i);
  for(const o of[c,g]){o.addEventListener('connected',e=>{h.src=e.data;h.side=e.data.handedness||h.side;});o.addEventListener('disconnected',()=>{h.src=null;});}
  c.addEventListener('selectstart',()=>{initAudio();if(uiClick(h))return;K.hooks.select&&K.hooks.select(h,true);});
  c.addEventListener('selectend',()=>{K.hooks.select&&K.hooks.select(h,false);});
  c.addEventListener('squeezestart',()=>{initAudio();K.hooks.squeeze&&K.hooks.squeeze(h,true);});
  c.addEventListener('squeezeend',()=>{K.hooks.squeeze&&K.hooks.squeeze(h,false);});
  return h;
});
const deskCtrl=new THREE.Group(),deskGrip=new THREE.Group();camera.add(deskCtrl);camera.add(deskGrip);
const deskHand=makeHand(deskCtrl,deskGrip,false,1);deskHand.side='right';
let hands=[deskHand],mode='none',salon=false;
const handBy=side=>hands.find(h=>h.side===side)||hands[0];
function trackHands(dt){
  for(const h of hands){
    h.prevW.copy(h.gripW);h.grip.getWorldPosition(h.gripW);h.ctrl.getWorldPosition(h.posW);h.ctrl.getWorldQuaternion(h.quat);
    h.fwdW.set(0,0,-1).applyQuaternion(h.quat);h.upW.set(0,1,0).applyQuaternion(h.quat);
    const inst=_c.subVectors(h.gripW,h.prevW).divideScalar(dt);if(inst.length()>25)inst.set(0,0,0);h.vel.lerp(inst,.6);h.speed=h.vel.length();
    if(h.vr){const gp=h.src&&h.src.gamepad;if(gp){const b=gp.buttons.map(x=>!!(x&&x.pressed));h.axes=[gp.axes[2]||0,gp.axes[3]||0];
      for(const k of[4,5]){if(b[k]&&!h.btn[k]){if(k===5&&K.hooks.menu)K.hooks.menu();else K.hooks.button&&K.hooks.button(h,k);}}h.btn=b;}}
  }
}
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let mouseX=0,mouseY=0,locked=false;
function uiActive(){return (K.hooks.uiActive?K.hooks.uiActive():false)||panelRoot.visible||menuRoot.visible;}
function updateUI(){
  const ui=uiActive();
  for(const h of hands){h.laser.visible=ui&&h.vr;let hit=null;
    if(ui){if(h.vr)ray.set(h.posW,h.fwdW);else{mv.set(locked?0:mouseX,locked?0:mouseY);ray.setFromCamera(mv,camera);}
      const vis=uiTargets.filter(t=>t.visible&&t.userData.enabled&&isShown(t));const r=ray.intersectObjects(vis,false)[0];
      if(r){hit=r.object;if(h.vr)h.laser.scale.z=r.distance;}else if(h.vr)h.laser.scale.z=3;}
    if(h.hover!==hit){if(h.hover)h.hover.scale.setScalar(1);if(hit){hit.scale.setScalar(1.07);buzz(h,.15,10);}h.hover=hit;}}
  renderer.domElement.style.cursor=hands.some(h=>h.hover)?'pointer':'default';
}
function isShown(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
function uiClick(h){if(!uiActive())return false;updateUI();if(!h.hover)return false;sTone(820,900,.05,.15);const f=h.hover.userData.onClick;h.hover.scale.setScalar(1);h.hover=null;f();return true;}

/* --- ordinateur --- */
const keys={};let yaw=0,pitch=0;
addEventListener('keydown',e=>{if(mode!=='desk')return;keys[e.code]=true;initAudio();if(e.code==='Space')e.preventDefault();if(e.code==='KeyM'&&K.hooks.menu)K.hooks.menu();K.hooks.key&&K.hooks.key(e.code,true);});
addEventListener('keyup',e=>{keys[e.code]=false;if(mode==='desk')K.hooks.key&&K.hooks.key(e.code,false);});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('mousedown',e=>{if(mode!=='desk')return;initAudio();mouseX=e.clientX/innerWidth*2-1;mouseY=-(e.clientY/innerHeight)*2+1;
  if(uiClick(deskHand))return;
  if(K.deskLook&&!locked&&!uiActive()){try{const p=renderer.domElement.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(err){}}
  K.hooks.mouse&&K.hooks.mouse(e.button,true);});
addEventListener('mouseup',e=>{if(mode==='desk')K.hooks.mouse&&K.hooks.mouse(e.button,false);});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
addEventListener('mousemove',e=>{mouseX=e.clientX/innerWidth*2-1;mouseY=-(e.clientY/innerHeight)*2+1;if(mode!=='desk'||!locked)return;yaw-=e.movementX*.0022;pitch=clamp(pitch-e.movementY*.0022,-1.4,1.3);K.hooks.look&&K.hooks.look(e.movementX,e.movementY);});

/* --- boucle --- */
let xrSettle=0;
function kitLoop(){
  const dt=Math.min(Math.max(clock.getDelta(),1e-3),.05);
  if(mode==='desk'||mode==='none'){if(!K.deskCam){camera.position.set(0,K.deskH,0);camera.rotation.set(pitch,yaw,0);}}
  if(xrSettle>0){xrSettle--;if(xrSettle===0)K.hooks.menu&&K.hooks.menu();}
  trackHands(dt);
  K.hooks.update&&K.hooks.update(dt);
  if(msgT>0){msgT-=dt;if(msgT<.4)msg.material.opacity=Math.max(0,msgT/.4);if(msgT<=0)msg.visible=false;}
  updateUI();
  K.hooks.preRender&&K.hooks.preRender(dt);
  renderer.render(scene,camera);
}
function startKit(){
  const ov=document.getElementById('ov'),bvr=document.getElementById('bvr'),bar=document.getElementById('bar'),bpc=document.getElementById('bpc'),note=document.getElementById('note'),hint=document.getElementById('hint'),cross=document.getElementById('cross');
  renderer.setAnimationLoop(kitLoop);
  K.hooks.menu&&K.hooks.menu();
  if(navigator.xr&&navigator.xr.isSessionSupported){
    navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(ok){bvr.disabled=false;note.textContent='Casque détecté.';}else note.textContent='VR indisponible ici : ouvre cette page dans le navigateur du Meta Quest.';}).catch(()=>{note.textContent='La VR est bloquée sur cette page : ouvre le fichier hébergé dans le navigateur du Quest.';});
    if(bar)navigator.xr.isSessionSupported('immersive-ar').then(ok=>{if(ok)bar.disabled=false;}).catch(()=>{});
  }else note.textContent='WebXR absent : ouvre cette page dans le navigateur du Meta Quest.';
  async function enter(kind){
    initAudio();
    try{const s=await navigator.xr.requestSession(kind,kind==='immersive-ar'?{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']}:{optionalFeatures:['local-floor','bounded-floor']});
      renderer.xr.setFoveation&&renderer.xr.setFoveation(1);await renderer.xr.setSession(s);
      salon=kind==='immersive-ar';mode='vr';hands=vrHands;deskCtrl.visible=false;deskGrip.visible=false;camera.position.set(0,0,0);camera.rotation.set(0,0,0);
      ov.style.display='none';if(hint)hint.style.display='none';if(cross)cross.style.display='none';menuRoot.visible=false;K.hooks.enter&&K.hooks.enter();xrSettle=6;
      s.addEventListener('end',()=>{salon=false;mode='none';hands=[deskHand];deskCtrl.visible=true;deskGrip.visible=true;camera.position.set(0,K.deskH,0);ov.style.display='flex';K.hooks.exit&&K.hooks.exit();K.hooks.menu&&K.hooks.menu();});
    }catch(err){note.textContent='Impossible de lancer la session : '+(err&&err.message||err);}
  }
  bvr.addEventListener('click',()=>enter('immersive-vr'));
  if(bar)bar.addEventListener('click',()=>enter('immersive-ar'));
  bpc.addEventListener('click',()=>{initAudio();mode='desk';hands=[deskHand];ov.style.display='none';if(hint)hint.style.display='block';if(cross&&K.cross)cross.style.display='block';yaw=0;pitch=K.deskPitch||0;K.hooks.desk&&K.hooks.desk();K.hooks.menu&&K.hooks.menu();});
}
/* ===== FIN DU KIT ===== */
