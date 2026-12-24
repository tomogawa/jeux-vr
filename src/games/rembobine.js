/* ===== REMBOBINE : boucles de 10 secondes et clones ===== */
K.accent='#3cf0d0';K.cross=true;
scene.background=new THREE.Color(0x0b1016);scene.fog=new THREE.Fog(0x0b1016,10,30);
scene.add(new THREE.HemisphereLight(0xd8f4ff,0x182028,1.2));
const dlR=new THREE.DirectionalLight(0xffffff,1.1);dlR.position.set(2,6,3);scene.add(dlR);
const SAVE=loadSave('rembobine.v1',{unlocked:1,best:{}});
const LOOP=10;
const E=(a,d,y,t0,t1)=>({a,d,y,t0,t1});
const LEVELS=[
 {name:'Premier écho',loops:2,en:[E(-20,6,1.3,2,5),E(20,6,1.3,2,5),E(160,6,1.3,2,5),E(200,6,1.3,2,5)]},
 {name:'Trois côtés',loops:3,en:[E(-10,6,1.3,3,6),E(10,6,1.3,3,6),E(110,6,1.3,3,6),E(130,6,1.3,3,6),E(230,6,1.3,3,6),E(250,6,1.3,3,6)]},
 {name:'Relais',loops:2,en:[E(0,6,1.4,1,3),E(180,6,1.4,1,3),E(-30,7,1.2,6,8),E(150,7,1.2,6,8),E(30,7,1.6,6,8)]},
 {name:'Fenêtres courtes',loops:3,en:[E(0,6,1.3,1,2.5),E(180,6,1.3,1,2.5),E(90,6,1.3,1,2.5),E(-90,6,1.3,4,5.5),E(45,6,1.3,4,5.5),E(225,6,1.3,4,5.5),E(135,6,1.3,7.5,9)]},
 {name:'Hauteurs',loops:3,en:[E(0,6,3.6,2,4.5),E(180,6,.5,2,4.5),E(90,6,3.6,2,4.5),E(-90,6,.5,5.5,8),E(45,6,3.6,5.5,8),E(225,6,.5,5.5,8)]},
 {name:'Cercle',loops:4,en:[0,45,90,135,180,225,270,315].map(a=>E(a,6.5,1.4,4,6.5))},
 {name:'Tempête',loops:3,en:[E(0,6,1.3,.8,2.5),E(120,6,1.3,.8,2.5),E(240,6,1.3,.8,2.5),E(60,7,2,3.5,5.5),E(180,7,2,3.5,5.5),E(300,7,2,3.5,5.5),E(30,6,1,7,9),E(150,6,1,7,9),E(270,6,1,7,9)]},
 {name:'Miroir',loops:4,en:[0,36,72,108,144].flatMap((a,i)=>[E(a,6,1.2+i*.3,1+i*1.6,2.8+i*1.6),E(a+180,6,1.2+i*.3,1+i*1.6,2.8+i*1.6)])},
 {name:'Dernière seconde',loops:4,en:[0,40,80,120,160,200,240,280,320].map((a,i)=>E(a,6+(i%2),1+(i%3)*.6,7.5,10))},
 {name:'Symphonie',loops:4,en:Array.from({length:12},(_,i)=>E(i*30,6+(i%3)*.8,.8+(i%4)*.7,1+(i%4)*2.2,2.8+(i%4)*2.2))},
];
/* arène */
const arena=new THREE.Group();scene.add(arena);
{const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,24),LM(0x1a222c));fl.rotation.x=-Math.PI/2;arena.add(fl);
 const g=new THREE.GridHelper(24,24,0x2a3a48,0x222d38);g.position.y=.005;arena.add(g);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;box(.6,5,.6,LM(0x2a3440),Math.sin(a)*10,2.5,Math.cos(a)*10,arena);}
 const ring=new THREE.Mesh(new THREE.RingGeometry(.8,.85,48),ADD(0x3cf0d0,.5));ring.rotation.x=-Math.PI/2;ring.position.y=.01;arena.add(ring);}
/* armes */
function gun(col=0xe8f2f5,ghost=false){const g=new THREE.Group();const m=ghost?ADD(0x3cf0d0,.5):LM(col);box(.04,.06,.2,m,0,.01,-.06,g);box(.035,.1,.05,ghost?m:LM(0x23303a),0,-.05,.02,g).rotation.x=-.25;return g;}
for(const h of vrHands)h.ctrl.add(gun());
const dg=gun();dg.scale.setScalar(.8);deskCtrl.add(dg);deskCtrl.position.set(.22,-.22,-.5);
/* état */
let state='menu',lvI=0,L=null,loopN=0,loopT=0,pauseT=0,recs=[],cur=null,enemies=[],bullets=[],ghosts=[],cd={};
const qInv=new THREE.Quaternion();
const toL=v=>arena.worldToLocal(v.clone());
function mkEnemy(d){
  const g=new THREE.Group();const p=polar(d.a,d.d,0);g.position.set(p.x,0,p.z);arena.add(g);
  const col=LM(0x56606c);const base=new THREE.Mesh(CYL,col);base.scale.set(.25,d.y,.25);base.position.y=d.y/2;g.add(base);
  const head=new THREE.Group();head.position.y=d.y+.2;g.add(head);
  const hb=new THREE.Mesh(new THREE.BoxGeometry(.45,.35,.4),new THREE.MeshLambertMaterial({color:0x7d8894,emissive:0}));head.add(hb);
  const eye=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0x333333}));eye.position.z=.21;head.add(eye);
  const sh=new THREE.Mesh(new THREE.SphereGeometry(.55,20,14),new THREE.MeshBasicMaterial({color:0x3cf0d0,transparent:true,opacity:.18,depthWrite:false}));sh.position.y=d.y+.2;g.add(sh);
  const lab=label(.7,.22,256);lab.position.y=d.y+.85;g.add(lab);lab.userData.draw((c,W,H)=>{c.fillStyle='rgba(10,16,22,.8)';rr(c,0,0,W,H,18);c.textAlign='center';c.textBaseline='middle';c.font=`800 ${H*.6}px ${FONT}`;c.fillStyle='#3cf0d0';c.fillText(`${d.t0}–${d.t1} s`,W/2,H/2);});
  return{d,g,head,hb,eye,sh,lab,alive:true,cd:.5,c:new V3(p.x,d.y+.2,p.z)};
}
function startLevel(i){
  lvI=i;L=LEVELS[i];menuRoot.visible=false;panelRoot.visible=false;placeAtHead(arena);qInv.copy(arena.quaternion).invert();
  for(const e of enemies)arena.remove(e.g);enemies=L.en.map(mkEnemy);
  for(const g of ghosts)arena.remove(g.g);ghosts=[];recs=[];loopN=0;beginLoop();hud.visible=true;
}
function makeGhost(){const g=new THREE.Group();const m=ADD(0x3cf0d0,.35);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),m);g.add(head);const visor=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,.04),ADD(0xffffff,.6));visor.position.set(0,.01,-.12);head.add(visor);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.16,.12,.6,10),ADD(0x3cf0d0,.15));g.add(body);
  const hl=gun(0,true),hr=gun(0,true);g.add(hl,hr);arena.add(g);return{g,head,body,hl,hr,i:0};}
function beginLoop(){
  loopN++;loopT=0;pauseT=1.6;state='pause';
  for(const b of bullets)arena.remove(b.m);bullets=[];
  for(const e of enemies){e.alive=true;e.g.visible=true;e.g.scale.setScalar(1);}
  for(const g of ghosts){arena.remove(g.g);}ghosts=recs.map(()=>makeGhost());
  for(const r of recs)for(const sh of r.shots)sh.done=false;
  cur={frames:[],shots:[]};
  showMsg([`BOUCLE ${loopN} / ${L.loops}`,loopN===1?L.name:`${recs.length} écho${recs.length>1?'s':''} avec toi`],1.5,{sizes:[100,46]});
  sTone(300,900,.4,.15,'triangle');
}
function endLoop(reason){
  if(state!=='run')return;
  recs.push(cur);state='rewind';pauseT=1.1;rewindFx=1;sTone(1200,120,1,.25,'sawtooth');sNoise(1,1500,.4,.3);
  if(reason==='hit')buzzAll(1,200);
}
function win(){state='over';hud.visible=false;sTone(523,523,.4,.2,'triangle');sTone(784,784,.5,.2,'triangle',.12);
  SAVE.unlocked=Math.max(SAVE.unlocked,lvI+2);const b=SAVE.best[lvI];if(!b||loopN<b)SAVE.best[lvI]=loopN;storeSave('rembobine.v1',SAVE);
  showPanel(['NIVEAU RÉUSSI',`en ${loopN} boucle${loopN>1?'s':''} sur ${L.loops}`,loopN<L.loops?'Moins de boucles = mieux':'Parfait timing'],[...(lvI<9?[['Suivant',()=>startLevel(lvI+1)]]:[]),['Rejouer',()=>startLevel(lvI)],['Menu',menu]]);}
function lose(){state='over';hud.visible=false;sTone(300,100,.6,.3,'sawtooth');
  showPanel(['PLUS DE BOUCLES',`${enemies.filter(e=>!e.alive).length} / ${enemies.length} cibles détruites`,'Planifie : regarde les horaires au-dessus des tourelles'],[['Rejouer',()=>startLevel(lvI)],['Menu',menu]]);}
/* tirs */
const bGeo=new THREE.SphereGeometry(.04,8,6);
function spawnBullet(oL,dL,ghost,enemy){const m=new THREE.Mesh(bGeo,enemy?new THREE.MeshBasicMaterial({color:0xff4060}):ghost?ADD(0x3cf0d0,1):new THREE.MeshBasicMaterial({color:0xffffff}));m.position.copy(oL);arena.add(m);
  bullets.push({m,d:dL.clone(),sp:enemy?5.5:26,enemy,life:0});}
function playerShoot(h,originW,dirW){if(state!=='run')return;const k=h.vr?h.i:'d';if((cd[k]||0)>0)return;cd[k]=.3;
  const oL=toL(originW),dL=dirW.clone().applyQuaternion(qInv);cur.shots.push({t:loopT,o:oL.toArray(),d:dL.toArray()});spawnBullet(oL,dL,false,false);
  sNoise(.08,2500,.8,.5);sTone(500,200,.08,.2,'square');buzz(h,.6,40);}
let rewindFx=0;const tint=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0x3cf0d0,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));tint.renderOrder=30;camera.add(tint);
let hurtFx=0;
/* HUD */
const hud=label(1.2,.18,1024);scene.add(hud);hud.visible=false;let hudT=0;
function drawHud(){hud.userData.draw((c,W,H)=>{c.fillStyle='rgba(10,16,22,.8)';rr(c,0,0,W,H,20);c.textBaseline='middle';c.font=`800 44px ${FONT}`;
  c.textAlign='left';c.fillStyle='#3cf0d0';c.fillText(`Boucle ${loopN}/${L.loops}`,22,H*.42);c.textAlign='right';c.fillStyle='#fff';c.fillText(`${enemies.filter(e=>e.alive).length} cibles`,W-22,H*.42);
  c.textAlign='center';c.fillStyle='#ffd27a';c.fillText(`${Math.max(0,LOOP-loopT).toFixed(1)} s`,W/2,H*.42);
  c.fillStyle='rgba(255,255,255,.15)';rr(c,20,H-22,W-40,12,6);c.fillStyle='#3cf0d0';rr(c,20,H-22,(W-40)*clamp(loopT/LOOP,0,1),12,6);
  for(const e of enemies){c.fillStyle=e.alive?'rgba(255,90,110,.8)':'rgba(255,255,255,.25)';const x=20+(W-40)*e.d.t0/LOOP,w=(W-40)*(e.d.t1-e.d.t0)/LOOP;c.fillRect(x,H-6,w,4);}});}
/* menu */
menuTitle('REMBOBINE');
const lvT=LEVELS.map((l,i)=>tile(.5,.32,menuRoot,(i%5-2)*.55,1.8-Math.floor(i/5)*.38,-2.2,()=>startLevel(i)));
menuHelp('Le principe',['Chaque boucle dure 10 s.','Puis le temps se rembobine','  et ton écho rejoue tout','  ce que tu as fait.','Les tourelles ne sont','  vulnérables qu\'aux heures','  affichées au-dessus.','Gâchette : tirer','B / Y : menu']);
function refresh(){LEVELS.forEach((l,i)=>{const lk=i+1>SAVE.unlocked,b=SAVE.best[i];lvT[i].userData.enabled=!lk;drawTile(lvT[i],lk?`${i+1}. ?`:`${i+1}. ${l.name}`,lk?'verrouillé':b?`réussi en ${b}/${l.loops}`:`${l.loops} boucles max`,{locked:lk,bs:38,on:!!b&&!lk,c:'#3cf0d0'});});}
function menu(){state='menu';hud.visible=false;for(const e of enemies)arena.remove(e.g);enemies=[];for(const g of ghosts)arena.remove(g.g);ghosts=[];for(const b of bullets)arena.remove(b.m);bullets=[];placeAtHead(arena);openMenu();refresh();}
/* replay */
const _q=new THREE.Quaternion(),_v=new V3();
function poseArr(obj){obj.getWorldPosition(_v);obj.getWorldQuaternion(_q);const p=arena.worldToLocal(_v.clone());const q=_q.clone().premultiply(qInv);return[p.x,p.y,p.z,q.x,q.y,q.z,q.w];}
function applyPose(o,a){o.position.set(a[0],a[1],a[2]);o.quaternion.set(a[3],a[4],a[5],a[6]);}
K.hooks={menu,uiActive:()=>state==='menu',
  select(h,down){if(down)playerShoot(h,h.posW.clone().addScaledVector(h.fwdW,.2),h.fwdW.clone());},
  mouse(b,down){if(down&&b===0){const d=camera.getWorldDirection(new V3());playerShoot(deskHand,deskHand.posW.clone(),camera.getWorldPosition(new V3()).addScaledVector(d,30).sub(deskHand.posW).normalize());}},
  button(h,k){if(k===4&&state==='run')endLoop('manual');},
  key(c,d){if(d&&c==='KeyR'&&state==='run')endLoop('manual');},
  update(dt){
    for(const k in cd)cd[k]=Math.max(0,cd[k]-dt);
    if(rewindFx>0)rewindFx=Math.max(0,rewindFx-dt*.9);if(hurtFx>0)hurtFx=Math.max(0,hurtFx-dt*2);
    tint.material.color.set(hurtFx>0?0xff3050:0x3cf0d0);tint.material.opacity=Math.max(rewindFx*.45,hurtFx*.5);tint.visible=tint.material.opacity>0;
    if(!L||state==='menu'||state==='over')return;
    camera.getWorldPosition(headW);const hL=toL(headW);
    if(state==='pause'||state==='rewind'){pauseT-=dt;
      for(let gi=0;gi<ghosts.length;gi++){const f=recs[gi].frames[0];if(f){applyPose(ghosts[gi].head,f.h);ghosts[gi].body.position.set(f.h[0],f.h[1]-.5,f.h[2]);applyPose(ghosts[gi].hl,f.l);applyPose(ghosts[gi].hr,f.r);}}
      if(pauseT<=0){if(state==='rewind'){if(loopN>=L.loops)lose();else beginLoop();}else{state='run';sTone(880,880,.15,.15,'triangle');}}
      hudT-=dt;if(hudT<=0){drawHud();hudT=.1;}placeHud();return;}
    loopT+=dt;
    // enregistrement
    const lh=handBy('left'),rh=handBy('right');
    cur.frames.push({t:loopT,h:poseArr(camera),l:poseArr(mode==='vr'?lh.ctrl:deskCtrl),r:poseArr(mode==='vr'?rh.ctrl:deskCtrl)});
    // échos
    for(let gi=0;gi<ghosts.length;gi++){const R=recs[gi],G=ghosts[gi];while(G.i<R.frames.length-1&&R.frames[G.i+1].t<=loopT)G.i++;const f=R.frames[G.i];
      if(f){applyPose(G.head,f.h);G.body.position.set(f.h[0],f.h[1]-.5,f.h[2]);applyPose(G.hl,f.l);applyPose(G.hr,f.r);G.hl.visible=mode==='vr'||true;}
      G.g.visible=loopT<=R.frames[R.frames.length-1].t+.05;
      for(const s of R.shots){if(!s.done&&s.t<=loopT){s.done=true;spawnBullet(new V3(...s.o),new V3(...s.d),true,false);sNoise(.06,3000,.8,.25);}}}
    // tourelles
    for(const e of enemies){if(!e.alive)continue;const act=loopT>=e.d.t0&&loopT<=e.d.t1;e.sh.visible=!act;e.eye.material.color.set(act?0xff3050:0x333333);e.hb.material.emissive.set(act?0x401018:0);
      e.head.lookAt(arena.localToWorld(hL.clone()));
      if(act){e.cd-=dt;if(e.cd<=0){e.cd=1.3;const dir=hL.clone().sub(e.c).normalize();spawnBullet(e.c.clone().addScaledVector(dir,.3),dir,false,true);sTone(400,250,.1,.08,'square');}}}
    // balles
    for(const b of bullets){if(b.dead)continue;const p0=b.m.position.clone();b.m.position.addScaledVector(b.d,b.sp*dt);b.life+=dt;const p1=b.m.position;
      if(b.enemy){if(!window.__god&&segDist(p0,p1,hL,hL)<.16){b.dead=true;arena.remove(b.m);hurtFx=1;sTone(200,60,.3,.4,'sawtooth');endLoop('hit');break;}}
      else for(const e of enemies){if(!e.alive)continue;if(segDist(p0,p1,e.c,e.c)<.55){const act=loopT>=e.d.t0&&loopT<=e.d.t1;b.dead=true;arena.remove(b.m);
        if(act){e.alive=false;e.g.visible=false;burst(e.c);sNoise(.3,2500,.5,.6,'highpass');buzzAll(.4,40);}else{sTone(2000,1800,.05,.1,'triangle');}break;}}
      if(!b.dead&&(b.life>4||p1.y<0)){b.dead=true;arena.remove(b.m);}}
    bullets=bullets.filter(b=>!b.dead);
    for(const p of parts){p.t+=dt;p.m.position.addScaledVector(p.v,dt);p.v.y-=6*dt;p.m.material.opacity=Math.max(0,1-p.t);if(p.t>1){arena.remove(p.m);p.dead=true;}}parts=parts.filter(p=>!p.dead);
    if(enemies.every(e=>!e.alive)){win();return;}
    if(loopT>=LOOP)endLoop('time');
    hudT-=dt;if(hudT<=0){drawHud();hudT=.1;}placeHud();
  }};
let parts=[];
function burst(p){for(let k=0;k<14;k++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.06),ADD(0xff5a70,1));m.position.copy(p);arena.add(m);parts.push({m,v:new V3(rand(-3,3),rand(0,4),rand(-3,3)),t:0});}}
function placeHud(){placeInFront(hud,2.2);hud.position.y=Math.max(.6,headW.y-.7);hud.rotation.x=-.4;hud.rotation.order='YXZ';}
startKit();
window.__g={start:startLevel,get state(){return state},get loopN(){return loopN},get alive(){return enemies.filter(e=>e.alive).length},
  aimShoot:(back)=>{const t=enemies.find(e=>e.alive&&loopT>=e.d.t0&&loopT<=e.d.t1&&(back===undefined||(Math.cos(e.d.a*DEG)<0)===back));if(!t)return false;const p=arena.localToWorld(t.c.clone());const o=camera.getWorldPosition(new V3());const d=p.sub(o).normalize();yaw=Math.atan2(-d.x,-d.z);pitch=Math.asin(d.y);playerShoot(deskHand,o,d);return true;}};
