/* ===== ÉCHO : tir au rythme ===== */
K.accent='#b26bff';K.cross=true;K.deskPitch=0;
scene.background=new THREE.Color(0x07040f);scene.fog=new THREE.Fog(0x07040f,14,45);
scene.add(new THREE.HemisphereLight(0xc9b8ff,0x140a24,1.1));
const dlE=new THREE.DirectionalLight(0xffffff,1);dlE.position.set(1,5,2);scene.add(dlE);
const SAVE=loadSave('echo.v1',{unlocked:1,best:{},offset:0});
const SONGS=[
  {name:'Signal',bpm:100,root:57,prog:[0,5,3,4],bars:44},
  {name:'Battement',bpm:115,root:50,prog:[0,3,5,4],bars:48},
  {name:'Fréquence',bpm:128,root:53,prog:[0,5,6,4],bars:52},
  {name:'Surcharge',bpm:145,root:52,prog:[0,6,5,4],bars:56},
];
const NOTE=n=>440*Math.pow(2,(n-69)/12),SC=[0,2,3,5,7,8,10];
const chord=(s,d)=>[0,2,4].map(k=>s.root+SC[(d+k)%7]+((d+k)>=7?12:0));
function secs(s){const o=[];const p=(n,k,i)=>{for(let j=0;j<n;j++)o.push({k,i});};p(4,'intro',.3);p(8,'build',.6);p(12,'drop',1);p(4,'break',.25);p(s.bars-32,'drop',1);p(4,'outro',.3);return o.slice(0,s.bars);}
const I={
  kick(t,v=1){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+.12);envG(g,t,.002,.28,.9*v);o.connect(g).connect(musicBus);o.start(t);o.stop(t+.35);},
  snare(t,v=1){const s=ac.createBufferSource();s.buffer=noiseBuf;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;const g=ac.createGain();envG(g,t,.001,.18,.45*v);s.connect(f).connect(g).connect(musicBus);s.start(t,Math.random()*.5);s.stop(t+.2);},
  hat(t,v=1){const s=ac.createBufferSource();s.buffer=noiseBuf;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=ac.createGain();envG(g,t,.001,.04,.16*v);s.connect(f).connect(g).connect(musicBus);s.start(t,Math.random()*.5);s.stop(t+.08);},
  bass(t,f,d,v=1){const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.setValueAtTime(900,t);fl.frequency.exponentialRampToValueAtTime(160,t+d);fl.Q.value=6;envG(g,t,.005,d,.3*v);o.connect(fl).connect(g).connect(musicBus);o.start(t);o.stop(t+d+.05);},
  lead(t,f,d,v=1){const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;envG(g,t,.005,d,.13*v);o.connect(g).connect(musicBus);o.start(t);o.stop(t+d+.05);},
  pad(t,fs,d){for(const f of fs){const o=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=f;fl.type='lowpass';fl.frequency.value=900;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.04,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(fl).connect(g).connect(musicBus);o.start(t);o.stop(t+d+.05);}},
};
let sched=null;
function pump(){if(!sched||!ac)return;const S=sched,s=S.song,ahead=ac.currentTime+.15;
  while(S.next<ahead&&S.bar<S.sec.length){const sec=S.sec[S.bar],t=S.next,st=S.step,ch=chord(s,s.prog[Math.floor(S.bar/2)%4]);
    if(sec.k==='intro'){if(st%4===0)I.kick(t,.6);if(st===0&&S.bar%2===0)I.pad(t,ch.map(NOTE),S.spb*8);if(st%2===0)I.hat(t,.5);}
    else if(sec.k==='build'){if(st%4===0)I.kick(t,.9);if(st%2===0)I.hat(t,.7);if(st%2===0)I.bass(t,NOTE(ch[0]-24),S.spb*.45,.8);if(st%4===2)I.lead(t,NOTE(ch[(st/4|0)%3]+12),S.spb*.4,.7);}
    else if(sec.k==='drop'){if(st%4===0)I.kick(t);if(st===4||st===12)I.snare(t);I.hat(t,st%2?.45:.8);if(st%2===1)I.bass(t,NOTE(ch[0]-24),S.spb*.4);const arp=[0,1,2,1,0,2,1,2];I.lead(t,NOTE(ch[arp[st%8]]+12),S.spb*.22);if(st===0)I.pad(t,ch.map(NOTE),S.spb*4);}
    else if(sec.k==='break'){if(st===0)I.pad(t,ch.map(NOTE),S.spb*4);if(st%4===0)I.lead(t,NOTE(ch[(st/4|0)%3]+24),S.spb*.8,.5);}
    else{if(st%4===0&&S.bar<S.sec.length-1)I.kick(t,.6);if(st===0)I.pad(t,ch.map(NOTE),S.spb*4);}
    S.next+=S.spb/4;S.step++;if(S.step>=16){S.step=0;S.bar++;}}}
function songNow(){if(!ac)return 0;let t=ac.currentTime-(ac.outputLatency||0);try{if(ac.getOutputTimestamp){const ts=ac.getOutputTimestamp();if(ts&&ts.performanceTime)t=ts.contextTime+(performance.now()-ts.performanceTime)/1000;}}catch(e){}return t-t0+SAVE.offset/1000;}
function stopMusic(){sched=null;if(musicBus){musicBus.disconnect();musicBus=ac.createGain();musicBus.gain.value=.6;musicBus.connect(master);}}

/* décor */
const stage=new THREE.Group();scene.add(stage);
const floorRings=[];
{const fl=new THREE.Mesh(new THREE.CircleGeometry(30,48),LM(0x0d0818));fl.rotation.x=-Math.PI/2;stage.add(fl);
 for(let i=0;i<6;i++){const r=new THREE.Mesh(new THREE.RingGeometry(1+i*2.2,1.06+i*2.2,64),ADD(0xb26bff,.35));r.rotation.x=-Math.PI/2;r.position.y=.01;stage.add(r);floorRings.push(r);}
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2,h=rand(3,10);const p=new THREE.Mesh(new THREE.BoxGeometry(.3,h,.3),ADD(i%2?0x2fd8ff:0xff3fb4,.5));p.position.set(Math.sin(a)*18,h/2,Math.cos(a)*18);stage.add(p);}}
let beatPulse=0;

/* armes */
function gun(){const g=new THREE.Group();box(.04,.06,.2,LM(0xe8e4f5),0,.01,-.06,g);box(.035,.1,.05,LM(0x2a2340),0,-.05,.02,g).rotation.x=-.25;
  const led=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),ADD(0xb26bff,1));led.position.set(0,.05,-.02);g.add(led);g.userData.led=led;return g;}
const guns=[];
for(const h of vrHands){const g=gun();h.ctrl.add(g);guns.push(g);}
const dg=gun();dg.scale.setScalar(.8);deskCtrl.add(dg);deskCtrl.position.set(.22,-.22,-.5);guns.push(dg);
const beams=[];
function beam(a,b,col){const geo=new THREE.BufferGeometry().setFromPoints([a,b]);const l=new THREE.Line(geo,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:1}));scene.add(l);beams.push({l,t:.12});}

/* ennemis */
let G=null,events=[],enemies=[],shots=[],songI=0,t0=0,songLen=0,state='menu',spb=.5;
const eGeo=new THREE.OctahedronGeometry(.32,0);
function mkEnemy(type,p,t){
  const g=new THREE.Group();const col=type==='tank'?0xff3fb4:type==='swarm'?0x2fd8ff:0xb26bff;
  const core=new THREE.Mesh(eGeo,new THREE.MeshLambertMaterial({color:col,emissive:new THREE.Color(col).multiplyScalar(.35),flatShading:true}));g.add(core);
  if(type==='tank'){core.scale.setScalar(1.5);}if(type==='swarm')core.scale.setScalar(.6);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.5*(type==='tank'?1.4:type==='swarm'?.6:1),.02,6,30),ADD(col,.7));g.add(ring);
  g.position.copy(p);g.scale.setScalar(.01);stage.add(g);
  const fires=[];const nf=type==='swarm'?1:type==='tank'?4:2;for(let k=0;k<nf;k++)fires.push(t+spb*(2+k*(type==='tank'?2:4)));
  return{type,g,core,ring,p:p.clone(),t,hp:type==='tank'?3:1,fires,leave:fires[fires.length-1]+spb*2,dead:false,ph:Math.random()*6,col};
}
function buildEvents(s){
  const sec=secs(s),r=seeded(s.bpm*13),ev=[];
  for(let b=0;b<sec.length;b++){const k=sec[b].k;let n=k==='intro'?(b%2?0:1):k==='build'?1:k==='drop'?2:0;if(k==='drop'&&s.bpm>=128&&b%2)n++;
    for(let j=0;j<n;j++){const beat=b*4+Math.floor(r()*4);let type='basic';const x=r();if(k==='drop'&&x<.18)type='tank';else if(k==='drop'&&x<.45)type='swarm';
      const a=(r()-.5)*150,d=6+r()*7,y=1+r()*2.6;ev.push({t:beat*spb,type,p:polar(a,d,y)});
      if(type==='swarm'){for(let q=1;q<3;q++)ev.push({t:(beat+q*.5)*spb,type,p:polar(a+q*8,d,y+q*.3)});}}}
  return ev.sort((a,b)=>a.t-b.t);
}
function startSong(i){
  initAudio();stopMusic();clear();songI=i;const s=SONGS[i];spb=60/s.bpm;
  menuRoot.visible=false;panelRoot.visible=false;placeAtHead(stage);
  events=buildEvents(s);songLen=s.bars*4*spb;
  G={score:0,combo:0,maxCombo:0,hp:5,kills:0,total:0,perfect:0,shotsFired:0,hits:0};G.total=events.length;
  t0=ac.currentTime+2;sched={song:s,spb,sec:secs(s),bar:0,step:0,next:t0};
  state='play';hud.visible=true;showMsg([s.name,`${s.bpm} BPM`,'Tire sur le temps : dégâts ×2'],2.2,{sizes:[110,50,36]});
}
function clear(){for(const e of enemies)stage.remove(e.g);for(const s of shots)stage.remove(s.m);enemies=[];shots=[];}
const sGeo=new THREE.SphereGeometry(.12,12,8);
function fire(e,t){camera.getWorldPosition(headW);const hl=stage.worldToLocal(headW.clone());const from=e.g.position.clone();const dir=hl.clone().sub(from);const dist=dir.length();dir.normalize();
  const m=new THREE.Mesh(sGeo,ADD(e.col,1));m.position.copy(from);stage.add(m);const halo=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),ADD(e.col,.3));m.add(halo);
  shots.push({m,from,dir,speed:dist/(2*spb),t,dead:false});sTone(500,300,.08,.08,'square');}
function onBeat(){const t=songNow()/spb;const sub=t*2;const d=Math.abs(sub-Math.round(sub))*spb/2;return d<.085;}
function shoot(h,origin,dir){
  if(state!=='play')return;G.shotsFired++;const perfect=onBeat();
  const o=stage.worldToLocal(origin.clone()),dl=dir.clone().applyQuaternion(stage.quaternion.clone().invert());
  let best=null,bd=1e9;const rc=new THREE.Ray(o,dl);
  for(const e of enemies){if(e.dead||e.g.scale.x<.5)continue;const r=.45*(e.type==='tank'?1.4:e.type==='swarm'?.7:1);const d=rc.distanceToPoint(e.g.position);const along=e.g.position.clone().sub(o).dot(dl);if(d<r&&along>0&&along<bd){bd=along;best=e;}}
  for(const s of shots){if(s.dead)continue;const d=rc.distanceToPoint(s.m.position);const along=s.m.position.clone().sub(o).dot(dl);if(d<.28&&along>0&&along<bd){bd=along;best=s;}}
  const end=o.clone().addScaledVector(dl,best?bd:30);beam(origin.clone(),stage.localToWorld(end),perfect?0xffffff:0xb26bff);
  sNoise(.08,perfect?4000:2200,.8,.5);sTone(perfect?880:440,perfect?660:220,.1,.18,'square');buzz(h,perfect?1:.5,40);
  if(!best){G.combo=0;return;}
  G.hits++;
  if(best.dir){best.dead=true;stage.remove(best.m);G.score+=perfect?50:20;pop(perfect?'PARFAIT':'+20',best.m.position,perfect);if(perfect)G.combo++;return;}
  const e=best;e.hp-=perfect?2:1;
  if(perfect){G.perfect++;G.combo++;G.maxCombo=Math.max(G.maxCombo,G.combo);}else G.combo=0;
  if(e.hp<=0){e.dead=true;G.kills++;const pts=(e.type==='tank'?300:e.type==='swarm'?80:150)*(perfect?2:1)*(1+Math.min(G.combo,20)*.05);G.score+=Math.round(pts);burst(e.g.position,e.col);pop(perfect?'PARFAIT ×2':'+'+Math.round(pts),e.g.position,perfect);stage.remove(e.g);sNoise(.3,3000,.5,.6,'highpass');}
  else{e.core.material.emissive.set(0xffffff);setTimeout(()=>e.core.material.emissive.set(new THREE.Color(e.col).multiplyScalar(.35)),80);pop(perfect?'PARFAIT':'×',e.g.position,perfect);}
}
let parts=[];
function burst(p,col){for(let k=0;k<14;k++){const m=new THREE.Mesh(new THREE.TetrahedronGeometry(.06),ADD(col,1));m.position.copy(p);stage.add(m);parts.push({m,v:new V3(rand(-3,3),rand(-2,3),rand(-3,3)),t:0});}}
const pops=[0,1,2,3,4,5].map(()=>{const m=label(.8,.22,512);m.visible=false;stage.add(m);return m;});let popI=0;
function pop(t,p,perf){const m=pops[popI++%pops.length];m.userData.draw((c,W,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`800 ${H*.7}px ${FONT}`;c.lineWidth=8;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(t,W/2,H/2);c.fillStyle=perf?'#fff36b':'#e3d6ff';c.fillText(t,W/2,H/2);});
  m.position.copy(p);m.position.y+=.5;m.userData.t=.8;m.visible=true;m.lookAt(stage.worldToLocal(camera.getWorldPosition(new V3())));const d=p.length();m.scale.setScalar(clamp(d*.12,.6,2));}
const hud=label(1.4,.2,1024);stage.add(hud);hud.visible=false;hud.position.set(0,.35,-2.2);hud.rotation.x=-.5;
function drawHud(){hud.userData.draw((c,W,H)=>{c.fillStyle='rgba(10,6,20,.75)';rr(c,0,0,W,H,20);c.textBaseline='middle';c.font=`800 44px ${FONT}`;
  c.textAlign='left';c.fillStyle='#ff5a8a';c.fillText('♥'.repeat(G.hp)+'♡'.repeat(5-G.hp),24,H/2);
  c.textAlign='center';c.fillStyle='#fff';c.fillText(G.score.toLocaleString('fr-FR'),W/2,H/2);
  c.textAlign='right';c.fillStyle='#fff36b';c.fillText(`combo ${G.combo}`,W-24,H/2);
  c.fillStyle='rgba(255,255,255,.4)';rr(c,0,H-8,W*clamp(songNow()/songLen,0,1),8,4);});}
function hurt(){G.hp--;G.combo=0;buzzAll(1,200);sTone(200,60,.3,.4,'sawtooth');flash=1;if(G.hp<=0)end(false);}
let flash=0;const flashS=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xff2050,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));flashS.renderOrder=30;camera.add(flashS);
function end(win){state='over';stopMusic();hud.visible=false;const s=SONGS[songI];
  const acc=G.shotsFired?Math.round(G.hits/G.shotsFired*100):0;const pct=G.kills/Math.max(1,G.total);const rk=!win?'—':pct>.9?'S':pct>.75?'A':pct>.55?'B':'C';
  if(win){SAVE.unlocked=Math.max(SAVE.unlocked,songI+2);const b=SAVE.best[songI];if(!b||G.score>b.score)SAVE.best[songI]={score:G.score,rank:rk};storeSave('echo.v1',SAVE);}
  showPanel([win?`RANG ${rk}`:'ÉCHEC',`${G.score.toLocaleString('fr-FR')} points`,`${G.kills} ennemis · ${G.perfect} tirs parfaits · précision ${acc} % · combo ${G.maxCombo}`],
    [...(win&&songI<3?[['Suivant',()=>startSong(songI+1)]]:[]),['Rejouer',()=>startSong(songI)],['Menu',menu]]);}
/* menu */
menuTitle('ÉCHO');
const songTiles=SONGS.map((s,i)=>tile(.62,.36,menuRoot,(i-1.5)*.68,1.7,-2.2,()=>startSong(i)));
const offT=tile(.8,.28,menuRoot,0,1.2,-2.2,()=>{SAVE.offset=SAVE.offset>=120?-120:SAVE.offset+20;storeSave('echo.v1',SAVE);refresh();});
menuHelp('Comment jouer',['Gâchette : tirer','Tire sur le temps de la','  musique : dégâts ×2','Les tirs ennemis arrivent','  aussi sur le temps','Abats-les ou esquive','B / Y : menu']);
function refresh(){SONGS.forEach((s,i)=>{const lk=i+1>SAVE.unlocked,b=SAVE.best[i];songTiles[i].userData.enabled=!lk;drawTile(songTiles[i],lk?'?':s.name,lk?'verrouillé':`${s.bpm} BPM${b?` · ${b.rank}`:''}`,{locked:lk,bs:50});});
  drawTile(offT,`Décalage ${SAVE.offset>0?'+':''}${SAVE.offset} ms`,'si les tirs semblent décalés',{bs:40});}
function menu(){stopMusic();clear();state='menu';hud.visible=false;placeAtHead(stage);openMenu();refresh();}
/* boucle */
K.hooks={menu,uiActive:()=>state==='menu',
  select(h,down){if(down&&state==='play'){shoot(h,h.posW.clone().addScaledVector(h.fwdW,.2),h.fwdW.clone());}},
  mouse(b,down){if(down&&b===0&&state==='play'){const d=camera.getWorldDirection(new V3());shoot(deskHand,deskHand.posW.clone(),camera.getWorldPosition(new V3()).addScaledVector(d,30).sub(deskHand.posW).normalize());}},
  update(dt){
    for(const b of beams){b.t-=dt;b.l.material.opacity=Math.max(0,b.t/.12);if(b.t<=0){scene.remove(b.l);b.l.geometry.dispose();b.dead=true;}}beams.splice(0,beams.length,...beams.filter(b=>!b.dead));
    for(const p of parts){p.t+=dt;p.m.position.addScaledVector(p.v,dt);p.m.material.opacity=Math.max(0,1-p.t*1.5);if(p.t>.7){stage.remove(p.m);p.dead=true;}}parts=parts.filter(p=>!p.dead);
    for(const m of pops){if(!m.visible)continue;m.userData.t-=dt;m.position.y+=dt*.5;m.material.opacity=Math.min(1,m.userData.t/.3);if(m.userData.t<=0)m.visible=false;}
    if(flash>0)flash=Math.max(0,flash-dt*2.5);flashS.material.opacity=flash*.5;flashS.visible=flash>0;
    if(state!=='play')return;
    pump();const t=songNow();
    const beat=t/spb;const bp=1-(beat-Math.floor(beat));beatPulse=Math.pow(bp,3);
    floorRings.forEach((r,i)=>{r.material.opacity=.15+beatPulse*.5*(1-i*.1);});
    guns.forEach(g=>g.userData.led.scale.setScalar(.6+beatPulse*1.2));
    while(events.length&&events[0].t-spb*.5<=t){const e=events.shift();enemies.push(mkEnemy(e.type,e.p,e.t));}
    camera.getWorldPosition(headW);const hl=stage.worldToLocal(headW.clone());
    for(const e of enemies){if(e.dead)continue;
      const age=t-(e.t-spb*.5);e.g.scale.setScalar(clamp(age/(spb*.5),.01,1)*(1+beatPulse*.12));
      e.ph+=dt;e.g.position.set(e.p.x+(e.type==='swarm'?Math.sin(e.ph*3)*.6:0),e.p.y+Math.sin(e.ph*2)*.15,e.p.z);
      e.g.rotation.y+=dt*1.5;e.ring.lookAt(stage.localToWorld(hl.clone()));
      const nf=e.fires[0];if(nf!==undefined){const tele=clamp(1-(nf-t)/spb,0,1);e.core.material.emissive.setRGB(.2+tele*.8,.1+tele*.5,.3+tele*.6);if(t>=nf){fire(e,nf);e.fires.shift();}}
      if(t>e.leave){e.p.y+=dt*6;if(e.p.y>12){e.dead=true;stage.remove(e.g);}}}
    enemies=enemies.filter(e=>!e.dead);
    for(const s of shots){if(s.dead)continue;const k=(t-s.t)*s.speed;const p0=s.m.position.clone();s.m.position.copy(s.from).addScaledVector(s.dir,k);
      if(segDist(p0,s.m.position,hl,hl)<.2){s.dead=true;stage.remove(s.m);hurt();continue;}
      if(k>40){s.dead=true;stage.remove(s.m);}}
    shots=shots.filter(s=>!s.dead);
    updateLoop-=dt;if(updateLoop<=0){drawHud();updateLoop=.1;}
    if(state==='play'&&t>songLen+1&&!enemies.length)end(true);
  }};
let updateLoop=0;
startKit();
window.__g={start:startSong,get state(){return state},get G(){return G},shootAt:()=>{const e=enemies.find(x=>!x.dead&&x.g.scale.x>.5);if(!e)return false;const p=e.g.getWorldPosition(new V3());const o=camera.getWorldPosition(new V3());shoot(deskHand,o,p.sub(o).normalize());return true;}};
