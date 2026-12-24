/* ===== CHUTE LIBRE : tomber dans une tour sans fond ===== */
K.accent='#ff7a3c';K.deskLook=false;K.deskPitch=-1.2;
scene.background=new THREE.Color(0x0a0c12);scene.fog=new THREE.Fog(0x0a0c12,12,70);
scene.add(new THREE.HemisphereLight(0xffffff,0x202432,1.2));
const SAVE=loadSave('chute.v1',{unlocked:1,best:{},comfort:true,endless:0});
const TOWERS=[
 {name:'Le Puits',len:300,base:8,max:12,gap:16,col:0x6b5a4a,light:0xffb070,types:['beam','hole','ring']},
 {name:'La Fonderie',len:500,base:9,max:14,gap:14,col:0x4a5058,light:0xff6a2a,types:['beam','hole','cross','ring','fan']},
 {name:'Néon',len:800,base:10,max:16,gap:13,col:0x1c1a2e,light:0xff3fb4,types:['beam','laser','fan','hole','ring']},
 {name:'Le Verre',len:1200,base:11,max:18,gap:12,col:0x2a4a5a,light:0x7fe9ff,types:['beam','laser','fan','hole','cross','ring']},
 {name:'Le Vide',len:Infinity,base:11,max:22,gap:11,col:0x101014,light:0xffffff,types:['beam','laser','fan','hole','cross','ring']},
];
const S=2.4,HY=1.5;
const root=new THREE.Group();scene.add(root);
const shaft=new THREE.Group();root.add(shaft);
const walls=[];let wallMat,lightMat;
function buildWalls(T){for(const w of walls)shaft.remove(w);walls.length=0;
  wallMat=new THREE.MeshLambertMaterial({color:T.col});lightMat=new THREE.MeshBasicMaterial({color:T.light});
  for(let i=0;i<34;i++){const g=new THREE.Group();g.position.y=-i*4+8;
    for(let k=0;k<4;k++){const w=new THREE.Mesh(BOX,wallMat);w.scale.set(2*S+.4,4,.2);const a=k*Math.PI/2;w.position.set(Math.sin(a)*(S+.1),0,Math.cos(a)*(S+.1));w.rotation.y=a;g.add(w);
      if(i%2===0){const l=new THREE.Mesh(BOX,lightMat);l.scale.set(2*S,.06,.05);l.position.set(Math.sin(a)*S,1.9,Math.cos(a)*S);l.rotation.y=a;g.add(l);}
      if(i%3===0){const l=new THREE.Mesh(BOX,lightMat);l.scale.set(.12,.12,.05);l.position.set(Math.sin(a)*S+Math.cos(a)*rand(-1.8,1.8),rand(-1.5,1.5),Math.cos(a)*S-Math.sin(a)*rand(-1.8,1.8));g.add(l);}}
    shaft.add(g);walls.push(g);}}
/* obstacles */
let obs=[],nextD=0,T=null,ti=0,depth=0,vel=0,px=0,pz=0,vx=0,vz=0,lives=3,inv=0,rings=0,state='menu',t=0,flash=0,dive=1;
const obsMat=()=>new THREE.MeshLambertMaterial({color:0xd8d2c8,emissive:0x111111});
function mkObs(d){
  const type=pick(T.types),g=new THREE.Group();g.position.y=-d;shaft.add(g);const r=seeded(Math.floor(d*7)+ti*999);const o={type,g,d,crossed:false};
  const m=type==='laser'?new THREE.MeshBasicMaterial({color:0xff3050}):obsMat();
  if(type==='beam'){const n=2+Math.floor(r()*2),alongX=r()<.5;o.bars=[];for(let k=0;k<n;k++){const c=-S+.6+r()*(2*S-1.2),w=.35+r()*.35;o.bars.push({c,w});const b=new THREE.Mesh(BOX,m);if(alongX){b.scale.set(2*S,.25,w);b.position.z=c;}else{b.scale.set(w,.25,2*S);b.position.x=c;}g.add(b);}o.alongX=alongX;}
  if(type==='cross'){o.w=.5+r()*.3;const a=new THREE.Mesh(BOX,m);a.scale.set(2*S,.25,o.w);g.add(a);const b=new THREE.Mesh(BOX,m);b.scale.set(o.w,.25,2*S);g.add(b);o.rot=(r()-.5)*1.4;g.rotation.y=0;}
  if(type==='hole'){o.hx=(r()-.5)*2.4;o.hz=(r()-.5)*2.4;o.r=.75+r()*.25;const sh=new THREE.Shape();sh.moveTo(-S,-S);sh.lineTo(S,-S);sh.lineTo(S,S);sh.lineTo(-S,S);const h=new THREE.Path();h.absarc(o.hx,o.hz,o.r,0,Math.PI*2,true);sh.holes.push(h);
    const pl=new THREE.Mesh(new THREE.ShapeGeometry(sh,32),new THREE.MeshLambertMaterial({color:0xd8d2c8,side:THREE.DoubleSide}));pl.rotation.x=Math.PI/2;g.add(pl);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(o.r,.04,6,40),new THREE.MeshBasicMaterial({color:T.light}));rim.rotation.x=Math.PI/2;rim.position.set(o.hx,0,o.hz);g.add(rim);}
  if(type==='fan'){o.n=3;o.w=.55;o.sp=(r()<.5?-1:1)*(1+r()*1.2);o.blades=new THREE.Group();g.add(o.blades);for(let k=0;k<3;k++){const b=new THREE.Mesh(BOX,m);b.scale.set(S*1.05,.2,o.w);b.position.x=S*.52;const p=new THREE.Group();p.rotation.y=k*Math.PI*2/3;p.add(b);o.blades.add(p);}const hub=new THREE.Mesh(CYL,m);hub.scale.set(.32,.3,.32);g.add(hub);}
  if(type==='laser'){o.lines=[];const n=3+Math.floor(r()*2);for(let k=0;k<n;k++){const alongX=k%2===0,c=-S+.5+r()*(2*S-1);o.lines.push({alongX,c});const b=new THREE.Mesh(BOX,m);if(alongX){b.scale.set(2*S,.04,.04);b.position.z=c;}else{b.scale.set(.04,.04,2*S);b.position.x=c;}g.add(b);const glow=b.clone();glow.material=ADD(0xff3050,.25);glow.scale.multiply(new V3(1,4,4).set(alongX?1:4,4,alongX?4:1));g.add(glow);}}
  if(type==='ring'){o.x=(r()-.5)*3;o.z=(r()-.5)*3;const ring=new THREE.Mesh(new THREE.TorusGeometry(.45,.05,8,32),new THREE.MeshBasicMaterial({color:0xffd23f}));ring.rotation.x=Math.PI/2;ring.position.set(o.x,0,o.z);g.add(ring);o.mesh=ring;}
  obs.push(o);
}
function blocked(o,x,z){const R=.22;
  if(o.type==='beam')return o.bars.some(b=>Math.abs((o.alongX?z:x)-b.c)<b.w/2+R);
  if(o.type==='cross'){const c=Math.cos(-o.g.rotation.y),s=Math.sin(-o.g.rotation.y);const lx=x*c-z*s,lz=x*s+z*c;return Math.abs(lx)<o.w/2+R||Math.abs(lz)<o.w/2+R;}
  if(o.type==='hole')return Math.hypot(x-o.hx,z-o.hz)>o.r-R;
  if(o.type==='fan'){const rr=Math.hypot(x,z);if(rr<.32+R)return true;const a=Math.atan2(-z,x)-o.blades.rotation.y;for(let k=0;k<3;k++){let d=a-k*Math.PI*2/3;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)*rr<o.w/2+R&&Math.cos(d)>0)return true;}return false;}
  if(o.type==='laser')return o.lines.some(l=>Math.abs((l.alongX?z:x)-l.c)<.12);
  return false;}
/* vitesse */
const streaks=[];{const g=new THREE.BufferGeometry();const N=140,a=new Float32Array(N*6);g.setAttribute('position',new THREE.BufferAttribute(a,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.35}));l.frustumCulled=false;root.add(l);streaks.push(l);
  l.userData.p=Array.from({length:N},()=>new V3(rand(-S,S),rand(-30,10),rand(-S,S)));}
const vign=new THREE.Mesh(new THREE.RingGeometry(.09,.5,48),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false}));vign.position.z=-.1;vign.renderOrder=29;camera.add(vign);
const flashS=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xff3020,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));flashS.renderOrder=30;camera.add(flashS);
let wind=null;function startWind(){if(!ac||wind)return;const s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.6;const g=ac.createGain();g.gain.value=0;s.connect(f).connect(g).connect(sfxBus);s.start();wind={s,f,g};}
const hud=label(1.1,.16,1024);camera.add(hud);hud.position.set(0,-.5,-1.1);hud.scale.setScalar(.8);hud.visible=false;let hudT=0;
function drawHud(){hud.userData.draw((c,W,H)=>{c.fillStyle='rgba(10,12,18,.7)';rr(c,0,0,W,H,20);c.textBaseline='middle';c.font=`800 46px ${FONT}`;
  c.textAlign='left';c.fillStyle='#ff5a5a';c.fillText('♥'.repeat(lives)+'♡'.repeat(Math.max(0,3-lives)),20,H/2);
  c.textAlign='center';c.fillStyle='#fff';c.fillText(`${Math.floor(depth)} m${T.len<Infinity?` / ${T.len}`:''}`,W/2,H/2);
  c.textAlign='right';c.fillStyle='#ffd23f';c.fillText(`◯ ${rings} · ${Math.round(vel*3.6)} km/h`,W-20,H/2);});}
function start(i){ti=i;T=TOWERS[i];menuRoot.visible=false;panelRoot.visible=false;initAudio();startWind();
  placeAtHead(root);buildWalls(T);for(const o of obs)shaft.remove(o.g);obs=[];
  scene.fog.color.set(0x0a0c12);depth=0;vel=T.base*.5;px=0;pz=0;vx=0;vz=0;lives=3;inv=2;rings=0;nextD=20;t=0;state='fall';hud.visible=true;
  camera.getWorldPosition(headW);root.userData.h0=root.worldToLocal(headW.clone());
  showMsg([T.name,T.len<Infinity?`${T.len} mètres`:'sans fond','Penche-toi pour te diriger'],2.4,{sizes:[100,48,36]});}
function finish(win){state='over';hud.visible=false;if(wind)wind.g.gain.value=0;
  if(win){SAVE.unlocked=Math.max(SAVE.unlocked,ti+2);const b=SAVE.best[ti];if(b===undefined||rings>b)SAVE.best[ti]=rings;}
  if(T.len===Infinity)SAVE.endless=Math.max(SAVE.endless,Math.floor(depth));storeSave('chute.v1',SAVE);
  showPanel([win?'ATTERRISSAGE':'CHUTE TERMINÉE',`${Math.floor(depth)} m · ${rings} anneaux`,win?'Tour suivante débloquée':T.len===Infinity?`record ${SAVE.endless} m`:'Plus de vies'],[...(win&&ti<4?[['Suivante',()=>start(ti+1)]]:[]),['Rejouer',()=>start(ti)],['Menu',menu]]);}
menuTitle('CHUTE LIBRE');
const tT=TOWERS.map((x,i)=>tile(.6,.34,menuRoot,(i-2)*.66,1.75,-2.2,()=>start(i)));
const cT=tile(.9,.26,menuRoot,0,1.3,-2.2,()=>{SAVE.comfort=!SAVE.comfort;storeSave('chute.v1',SAVE);refresh();});
menuHelp('Comment tomber',['Penche la tête ou le corps','  pour glisser sur le côté','Bras collés au corps :','  plongeon plus rapide','Bras écartés : freinage','Joystick : direction aussi','Passe dans les trous,','  évite poutres et lasers','B / Y : menu']);
function refresh(){TOWERS.forEach((x,i)=>{const lk=i+1>SAVE.unlocked;tT[i].userData.enabled=!lk;drawTile(tT[i],lk?'?':x.name,lk?'verrouillée':x.len<Infinity?`${x.len} m${SAVE.best[i]!==undefined?' · ◯'+SAVE.best[i]:''}`:`record ${SAVE.endless} m`,{locked:lk,bs:46});});
  drawTile(cT,`Confort : ${SAVE.comfort?'oui':'non'}`,'assombrit les bords à grande vitesse',{bs:40});}
function menu(){state='menu';hud.visible=false;if(wind)wind.g.gain.value=0;for(const o of obs)shaft.remove(o.g);obs=[];placeAtHead(root);if(!T){T=TOWERS[0];buildWalls(T);}shaft.position.set(0,0,0);openMenu();refresh();}
K.hooks={menu,uiActive:()=>state==='menu',
  update(dt){
    if(flash>0)flash=Math.max(0,flash-dt*2);flashS.material.opacity=flash*.45;flashS.visible=flash>0;
    if(state!=='fall'){vign.material.opacity=0;return;}
    t+=dt;inv=Math.max(0,inv-dt);
    // contrôle
    camera.getWorldPosition(headW);const hL=root.worldToLocal(headW.clone());const h0=root.userData.h0;
    let sx=0,sz=0;dive=1;
    if(mode==='vr'){const lx=hL.x-h0.x,lz=hL.z-h0.z;const dz=v=>Math.abs(v)<.05?0:v-Math.sign(v)*.05;sx+=dz(lx)*5;sz+=dz(lz)*5;
      const L=handBy('left'),R=handBy('right');if(L&&R&&L!==R){const lh=root.worldToLocal(L.gripW.clone()),rh=root.worldToLocal(R.gripW.clone());const span=lh.distanceTo(rh);
        sx+=clamp((rh.y-lh.y)*-2.2,-1.2,1.2);if(span>1.1)dive=.7;else if(span<.45&&lh.y<hL.y-.2&&rh.y<hL.y-.2)dive=1.4;}
      for(const h of hands){sx+=h.axes[0]*1.2;sz+=h.axes[1]*1.2;}}
    else{sx=((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.KeyQ||keys.ArrowLeft)?1:0);sz=((keys.KeyS||keys.ArrowDown)?1:0)-((keys.KeyW||keys.KeyZ||keys.ArrowUp)?1:0);sx*=1.3;sz*=1.3;if(keys.Space)dive=1.4;if(keys.ShiftLeft||keys.ShiftRight)dive=.7;}
    const steer=dive<1?3.2:dive>1?1.6:2.4;vx+=(clamp(sx,-1.4,1.4)*steer-vx)*Math.min(1,dt*4);vz+=(clamp(sz,-1.4,1.4)*steer-vz)*Math.min(1,dt*4);
    px=clamp(px+vx*dt,-S+.3,S-.3);pz=clamp(pz+vz*dt,-S+.3,S-.3);
    const target=Math.min(T.max,T.base+depth/120)*dive;vel+=(target-vel)*Math.min(1,dt*1.5);
    const prevD=depth;depth+=vel*dt;
    shaft.position.set(-px,depth,-pz);
    // murs recyclés
    for(const w of walls){const wy=w.position.y+depth;if(wy>12)w.position.y-=34*4;}
    // obstacles
    while(nextD<depth+90&&(T.len===Infinity||nextD<T.len-10)){mkObs(nextD);nextD+=T.gap*rand(.8,1.15)*(1-Math.min(.3,depth/3000));}
    const bx=px+(mode==='vr'?hL.x-h0.x:0),bz=pz+(mode==='vr'?hL.z-h0.z:0);
    for(const o of obs){if(o.type==='fan')o.blades.rotation.y+=o.sp*dt;if(o.type==='cross')o.g.rotation.y+=o.rot*dt;
      const relPrev=-o.d+prevD,rel=-o.d+depth;const cy=HY;
      if(!o.crossed&&relPrev<cy&&rel>=cy){o.crossed=true;
        if(o.type==='ring'){if(Math.hypot(bx-o.x,bz-o.z)<.5){rings++;o.mesh.visible=false;sTone(1200,1200,.08,.15,'square');sTone(1600,1600,.12,.15,'square',.07);buzzAll(.4,40);}}
        else if(inv<=0&&blocked(o,bx,bz)){lives--;inv=1.5;flash=1;vel*=.5;sNoise(.4,600,.5,.8);sTone(200,60,.3,.4,'sawtooth');buzzAll(1,200);if(lives<=0){finish(false);return;}}
        else{sNoise(.15,2000,.6,.25);}}
      if(rel>14){shaft.remove(o.g);o.dead=true;}}
    obs=obs.filter(o=>!o.dead);
    if(T.len<Infinity&&depth>=T.len){finish(true);return;}
    // effets
    const l=streaks[0],arr=l.geometry.attributes.position.array,ps=l.userData.p;const len=vel*.05;
    ps.forEach((p,i)=>{p.y+=vel*dt;if(p.y>10){p.y-=40;p.x=rand(-S,S);p.z=rand(-S,S);}arr.set([p.x-px*0,p.y,p.z,p.x,p.y-len,p.z],i*6);});l.geometry.attributes.position.needsUpdate=true;
    vign.material.opacity=SAVE.comfort?clamp((vel-9)/10,0,.85):0;
    if(wind){wind.g.gain.value=.05+vel*.02;wind.f.frequency.value=300+vel*60;}
    hudT-=dt;if(hudT<=0){drawHud();hudT=.1;}
  }};
startKit();
window.__g={start,get state(){return state},get depth(){return depth},get lives(){return lives},get rings(){return rings}};
