/* ===== PARADE : duel à l'épée ===== */
K.accent='#ffc857';K.deskPitch=-.05;
scene.background=new THREE.Color(0x120d0a);scene.fog=new THREE.Fog(0x120d0a,8,26);
scene.add(new THREE.HemisphereLight(0xffe2c0,0x2a1d14,1.1));
const sunP=new THREE.DirectionalLight(0xffd9a8,1.3);sunP.position.set(-2,6,2);scene.add(sunP);
const SAVE=loadSave('parade.v1',{unlocked:1,wins:{}});
const FOES=[
 {name:'L\'Apprenti',tele:.85,dur:.34,combo:1,gap:[1.8,2.6],feint:0,guard:.25,counter:0,types:['hl','hr'],col:0x5a6b7a},
 {name:'La Garde',tele:.75,dur:.32,combo:1,gap:[1.5,2.3],feint:0,guard:.45,counter:.15,types:['hl','hr','th'],col:0x4a5a3a},
 {name:'Le Vif',tele:.6,dur:.28,combo:2,gap:[1.3,2],feint:0,guard:.4,counter:.2,types:['hl','hr','ll','lr'],col:0x6a3a2a},
 {name:'La Feinte',tele:.68,dur:.3,combo:2,gap:[1.3,2],feint:.35,guard:.5,counter:.2,types:['hl','hr','ll','lr','th'],col:0x3a2a5a},
 {name:'Le Mur',tele:.62,dur:.3,combo:2,gap:[1.2,1.8],feint:.15,guard:.8,counter:.4,types:['hl','hr','th'],col:0x2a3a4a},
 {name:'La Tempête',tele:.5,dur:.26,combo:3,gap:[1,1.6],feint:.2,guard:.55,counter:.3,types:['hl','hr','ll','lr','th'],col:0x5a2a3a},
 {name:'L\'Ombre',tele:.46,dur:.24,combo:3,gap:[.9,1.5],feint:.4,guard:.65,counter:.4,types:['hl','hr','ll','lr','th'],col:0x1c1c22},
 {name:'Le Maître d\'armes',tele:.42,dur:.22,combo:4,gap:[.8,1.3],feint:.4,guard:.8,counter:.55,types:['hl','hr','ll','lr','th'],col:0x5a4a2a},
];
const TOUCH=5;
/* salle */
const hall=new THREE.Group();scene.add(hall);
{const fl=new THREE.Mesh(new THREE.PlaneGeometry(30,30),LM(0x3a2a1e));fl.rotation.x=-Math.PI/2;hall.add(fl);
 const piste=new THREE.Mesh(new THREE.PlaneGeometry(1.8,14),LM(0x6b5640));piste.rotation.x=-Math.PI/2;piste.position.set(0,.005,-1);hall.add(piste);
 for(const z of[-1,-4,2]){const l=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.04),new THREE.MeshBasicMaterial({color:0xf3e6cf}));l.rotation.x=-Math.PI/2;l.position.set(0,.01,z);hall.add(l);}
 const stone=LM(0x5a4a3c);for(let i=0;i<10;i++){for(const s of[-1,1]){const c=new THREE.Mesh(CYL,stone);c.scale.set(.35,8,.35);c.position.set(s*6,4,-12+i*3);hall.add(c);}}
 const wall=LM(0x2e221a);box(30,9,.4,wall,0,4.5,-14,hall);box(.4,9,30,wall,-8,4.5,0,hall);box(.4,9,30,wall,8,4.5,0,hall);
 for(let i=0;i<8;i++){const t=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xffb24a}));t.position.set(i%2?5.6:-5.6,2.6,-11+i*3);hall.add(t);const pl=new THREE.PointLight(0xffa040,.8,6);pl.position.copy(t.position);hall.add(pl);}
 for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.PlaneGeometry(1.4,3.2),LM([0x8a1f1f,0x1f3a8a,0x8a1f1f,0x1f3a8a][i]));b.position.set(-4.5+i*3,5,-13.7);hall.add(b);}}
/* épées */
function blade(len,col,glow){const g=new THREE.Group();const grip=new THREE.Mesh(CYL,LM(0x3a2a1c));grip.scale.set(.016,.14,.016);grip.rotation.x=Math.PI/2;grip.position.z=.04;g.add(grip);
  const guard=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,6,16,Math.PI),LM(0xc9a24a));guard.position.z=-.03;g.add(guard);
  const b=new THREE.Mesh(new THREE.BoxGeometry(.012,.022,len),new THREE.MeshLambertMaterial({color:col,emissive:glow}));b.position.z=-.04-len/2;g.add(b);g.userData.len=len;g.userData.b=b;return g;}
const pSwords=[];
for(const h of vrHands){const s=blade(.9,0xdfe6ee,0x203040);h.ctrl.add(s);h.sword=s;pSwords.push(s);}
const dS=blade(.9,0xdfe6ee,0x203040);deskCtrl.add(dS);deskHand.sword=dS;
function setDagger(h){const isL=h.side==='left';const s=h.sword;const len=isL?.42:.9;s.userData.b.scale.z=len/.9;s.userData.b.position.z=-.04-len/2;s.userData.len=len;}
/* adversaire */
const opp={};
{const g=new THREE.Group();scene.add(g);opp.g=g;const mat=new THREE.MeshLambertMaterial({color:0x5a6b7a,flatShading:true});opp.mat=mat;
 const legs=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.11,.95,0);g.add(p);box(.13,.95,.15,mat,0,-.47,0,p);return p;});opp.legs=legs;
 box(.36,.2,.22,mat,0,1.0,0,g);const torso=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,.5,8),mat);torso.position.y=1.32;g.add(torso);
 const cape=new THREE.Mesh(new THREE.PlaneGeometry(.55,.9),new THREE.MeshLambertMaterial({color:0x2a1a14,side:THREE.DoubleSide}));cape.position.set(0,1.15,-.14);g.add(cape);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),LM(0x1a1a1e));head.position.y=1.68;g.add(head);opp.head=head;
 const mask=new THREE.Mesh(new THREE.BoxGeometry(.2,.06,.04),new THREE.MeshBasicMaterial({color:0xffc857}));mask.position.set(0,1.7,.11);g.add(mask);opp.mask=mask;
 opp.arm=new THREE.Mesh(CYL,mat);scene.add(opp.arm);opp.arm2=new THREE.Mesh(CYL,mat);scene.add(opp.arm2);
 opp.sword=blade(.95,0xd0d6dc,0x000000);scene.add(opp.sword);
 const arcG=new THREE.BufferGeometry();arcG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*24),3));opp.arc=new THREE.Line(arcG,new THREE.LineBasicMaterial({color:0xff4040,transparent:true,opacity:.8}));opp.arc.frustumCulled=false;scene.add(opp.arc);}
const oppParts=[opp.g,opp.arm,opp.arm2,opp.sword,opp.arc];
const showOpp=v=>oppParts.forEach(o=>o.visible=v);showOpp(false);
/* état */
let state='menu',foe=FOES[0],fi=0,pts=[0,0],ts=1,slowT=0,flash=0;
const O={st:'idle',t:0,timer:1.5,combo:0,atk:null,hand:new V3(),tip:new V3(),pHand:new V3(),pTip:new V3(),open:0,react:0};
const shoulderL=new V3(-.22,1.45,.02),shoulderR=new V3(.22,1.45,.02);
const ow=v=>v.clone().applyMatrix4(opp.g.matrixWorld);
function playerBlade(h){const s=h.sword;s.updateMatrixWorld(true);const a=new V3(0,0,-.04).applyMatrix4(s.matrixWorld),b=new V3(0,0,-.04-s.userData.len).applyMatrix4(s.matrixWorld);return[a,b];}
function torsoPts(){camera.getWorldPosition(headW);return[headW.clone().add(new V3(0,-.28,0)),headW.clone().add(new V3(0,-.75,0))];}
function beginAtk(short){
  const type=pick(foe.types);const feint=Math.random()<foe.feint&&!short;
  O.atk={type,feint,tele:(short?.55:1)*foe.tele,dur:type==='th'?foe.dur*.8:foe.dur,t:0,paths:null,hit:false};O.st='tele';O.t=0;sTone(520,560,.06,.1,'triangle');
}
function atkPath(type){
  camera.getWorldPosition(headW);const tgt=type[0]==='l'?headW.clone().add(new V3(0,-.55,0)):type==='th'?headW.clone().add(new V3(0,-.35,0)):headW.clone().add(new V3(0,-.05,0));
  const fwd=new V3().subVectors(headW,opp.g.position).setY(0).normalize(),side=new V3(-fwd.z,0,fwd.x);
  const s=type[1]==='l'?-1:1;
  if(type==='th'){const st=ow(new V3(0,1.25,.55));return{P0:st,P1:st.clone().lerp(tgt,.5),P2:tgt.clone().addScaledVector(fwd,.35)};}
  const up=type[0]==='h'?.55:-.1;const P0=tgt.clone().addScaledVector(side,s*.85).add(new V3(0,up,0)).addScaledVector(fwd,-.15),P2=tgt.clone().addScaledVector(side,-s*.75).add(new V3(0,-up*.6,0)).addScaledVector(fwd,.05);
  const P1=tgt.clone().multiplyScalar(2).sub(P0.clone().add(P2).multiplyScalar(.5));return{P0,P1,P2};
}
const bez=(P,u)=>{const a=1-u;return new V3().addScaledVector(P.P0,a*a).addScaledVector(P.P1,2*a*u).addScaledVector(P.P2,u*u);};
function setOppBlade(tip,handHint){const sh=ow(shoulderR);const dir=tip.clone().sub(handHint||sh).normalize();O.pTip.copy(O.tip);O.pHand.copy(O.hand);O.tip.copy(tip);O.hand.copy(tip).addScaledVector(dir,-.95);
  opp.sword.position.copy(O.hand);opp.sword.lookAt(O.hand.clone().sub(dir));stretch(opp.arm,sh,O.hand,.04);}
function guardPose(dt){
  // la garde suit ta lame avec un retard (plus ou moins habile)
  const h=hands.find(x=>x.side==='right')||hands[0];const[a,b]=playerBlade(h);const mid=a.clone().lerp(b,.6);
  const base=ow(new V3(.05,1.3,.45));const toward=mid.clone().sub(base);toward.clampLength(0,.35);
  const want=base.clone().addScaledVector(toward,foe.guard);O.gHand=(O.gHand||want.clone()).lerp(want,Math.min(1,dt*(2+foe.guard*8)));
  const tip=O.gHand.clone().add(ow(new V3(-.35,.75,.6)).sub(ow(new V3(0,0,0))).normalize().multiplyScalar(.95));
  const sh=ow(shoulderR);const dir=tip.clone().sub(O.gHand).normalize();O.pTip.copy(O.tip);O.pHand.copy(O.hand);O.hand.copy(O.gHand);O.tip.copy(tip);
  opp.sword.position.copy(O.hand);opp.sword.lookAt(O.hand.clone().sub(dir));stretch(opp.arm,sh,O.hand,.04);
}
function updateOpp(dtR){
  const dt=dtR*ts;const g=opp.g;camera.getWorldPosition(headW);
  const fwd=new V3().subVectors(headW,g.position).setY(0);const dist=fwd.length();fwd.normalize();
  const want=headW.clone().addScaledVector(fwd,-1.55);want.y=0;const mv=want.sub(g.position);mv.y=0;
  const sp=(O.st==='strike'?2.2:1)*dt;if(mv.length()>.02)g.position.addScaledVector(mv.normalize(),Math.min(mv.length(),sp));
  g.rotation.y=Math.atan2(fwd.x,fwd.z);g.updateMatrixWorld(true);
  const step=Math.sin(clock.elapsedTime*4)*.08;opp.legs[0].rotation.x=step;opp.legs[1].rotation.x=-step;
  stretch(opp.arm2,ow(shoulderL),ow(new V3(-.35,1.05,-.05)),.04);
  opp.arc.visible=false;
  if(state!=='fight'){guardPose(dtR);return;}
  O.t+=dt;O.open=Math.max(0,O.open-dt);O.react=Math.max(0,O.react-dt);
  if(O.st==='idle'||O.st==='open'){guardPose(dt);if(O.st==='open'&&O.open<=0)O.st='idle';if(O.st==='idle'){O.timer-=dt;if(O.timer<=0){O.combo=Math.floor(rand(1,foe.combo+1))-1;beginAtk(false);}}}
  else if(O.st==='tele'){const A=O.atk;if(!A.paths)A.paths=atkPath(A.type);
    const k=smooth(O.t/A.tele);const wind=A.paths.P0.clone().lerp(ow(new V3(0,1.3,.4)),.25);const tip=O.tip.clone().lerp(wind,Math.min(1,dt*10));setOppBlade(tip,ow(shoulderR));
    opp.sword.userData.b.material.emissive.setRGB(.2+k*.8,.05+k*.2,0);
    const arr=opp.arc.geometry.attributes.position.array;for(let i=0;i<24;i++){const p=bez(A.paths,i/23);arr.set([p.x,p.y,p.z],i*3);}opp.arc.geometry.attributes.position.needsUpdate=true;opp.arc.visible=true;opp.arc.material.opacity=.3+k*.6;
    if(A.feint&&O.t>A.tele*.75&&!A.switched){A.switched=true;const t=A.type;A.type=t.length>1?t[0]+(t[1]==='l'?'r':'l'):'hl';A.paths=atkPath(A.type);A.tele+=.16;sTone(700,500,.08,.1,'triangle');}
    if(O.t>=A.tele){O.st='strike';O.t=0;A.paths=atkPath(A.type);sNoise(.18,3000,.6,.25);}}
  else if(O.st==='strike'){const A=O.atk;const u=clamp(O.t/A.dur,0,1);const tip=bez(A.paths,u);setOppBlade(tip,ow(shoulderR));opp.sword.userData.b.material.emissive.setRGB(1,.3,0);
    if(!A.hit){
      for(const h of hands){const[a,b]=playerBlade(h);if(swept(O.pHand,O.pTip,O.hand,O.tip,a,b,.05)){A.hit=true;parried(h);break;}}
      if(!A.hit){camera.getWorldPosition(headW);const[t1,t2]=torsoPts();const near=(p,q,c,r)=>segDist(p,q,c,c)<r;
        if(near(O.pTip,O.tip,headW,.15)||segDist(O.pTip,O.tip,t1,t2)<.18||segDist(O.hand.clone().lerp(O.tip,.6),O.tip,t1,t2)<.16){A.hit=true;touched(false);}}}
    if(u>=1){O.st='recover';O.t=0;if(!A.hit){sTone(500,900,.08,.1,'triangle');popup('ESQUIVE',O.tip,'#9dff9d');}}}
  else if(O.st==='recover'){guardPose(dt);if(O.t>.4){if(O.combo>0){O.combo--;beginAtk(true);}else{O.st='idle';O.timer=rand(foe.gap[0],foe.gap[1]);}}}
  else if(O.st==='stun'){const tip=ow(new V3(.6,.6,.3));setOppBlade(O.tip.clone().lerp(tip,Math.min(1,dt*6)),ow(shoulderR));if(O.t>1.3){O.st='idle';O.timer=rand(.4,.9);}}
  if(O.st!=='tele'&&O.st!=='strike')opp.sword.userData.b.material.emissive.setRGB(0,0,0);
}
let nParry=0;function parried(h){nParry++;const perfect=h.speed>1.1;sNoise(.12,4000,1.5,.7);sTone(1800,1500,.25,.2,'square');buzz(h,1,perfect?150:60);
  sparks(O.tip.clone().lerp(O.hand,.4));
  if(perfect){slowT=1.3;O.st='stun';O.t=0;O.combo=0;popup('PARADE PARFAITE',O.tip,'#ffc857');}else{O.st='recover';O.t=0;popup('PARÉ',O.tip,'#dfe6ee');}}
function touched(byPlayer){
  if(byPlayer){pts[0]++;sTone(660,660,.2,.25,'triangle');sTone(990,990,.3,.2,'triangle',.1);}else{pts[1]++;flash=1;sTone(220,80,.4,.35,'sawtooth');buzzAll(1,200);}
  drawBoard();if(pts[0]>=TOUCH||pts[1]>=TOUCH){end(pts[0]>=TOUCH);return;}
  state='reset';resetT=1.6;O.st='idle';O.timer=1.2;showMsg([byPlayer?'TOUCHE !':'TOUCHÉ',`${pts[0]} – ${pts[1]}`],1.4,{sizes:[110,70],cols:[byPlayer?'#ffc857':'#ff5a5a','#fff']});
}
let resetT=0;
function playerAttack(){
  if(state!=='fight')return;
  for(const h of hands){if(h.cool>0)continue;const[a,b]=playerBlade(h);h.pTip=h.pTip||b.clone();const tipSp=b.distanceTo(h.pTip)/Math.max(lastDt,1e-3);const pt=h.pTip.clone();h.pTip.copy(b);
    if(tipSp<1.3)continue;
    if(O.st!=='strike'&&(segDist(pt,b,O.hand,O.tip)<.05||segDist(a,b,O.hand,O.tip)<.035||segDist(pt,b,O.gHand||O.hand,O.tip)<.05)){h.cool=.35;sNoise(.08,3500,1.5,.5);sTone(1500,1300,.15,.15,'square');buzz(h,.6,50);popup('GARDE',b,'#c9d2de');
      if(O.st==='idle'&&Math.random()<foe.counter){O.combo=0;beginAtk(true);}continue;}
    const head=opp.head.getWorldPosition(new V3());const t1=ow(new V3(0,1.55,0)),t2=ow(new V3(0,1.05,0));
    if(segDist(pt,b,head,head)<.15||segDist(pt,b,t1,t2)<.21){h.cool=.5;buzz(h,1,90);touched(true);return;}}
}
let lastDt=.016;
function swept(ph,pt,h,t,a,b,r){for(let u=0;u<=1.001;u+=.2){const H=ph.clone().lerp(h,u),T=pt.clone().lerp(t,u);if(segDist(H,T,a,b)<r)return true;}return false;}
function sparks(p){for(let k=0;k<12;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.012,.012,.012),ADD(0xffd27a,1));m.position.copy(p);scene.add(m);fx.push({m,v:new V3(rand(-2,2),rand(-1,2.5),rand(-2,2)),t:0});}}
let fx=[];
const pops=[0,1,2,3].map(()=>{const m=label(.7,.16,512);m.visible=false;scene.add(m);return m;});let popI=0;
function popup(t,p,col){const m=pops[popI++%4];m.userData.draw((c,W,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`800 ${H*.6}px ${FONT}`;c.lineWidth=8;c.strokeStyle='rgba(0,0,0,.6)';c.strokeText(t,W/2,H/2);c.fillStyle=col;c.fillText(t,W/2,H/2);});m.position.copy(p);m.position.y+=.2;m.visible=true;m.userData.t=.9;}
const board=label(1.2,.32,1024);scene.add(board);board.visible=false;
function drawBoard(){board.userData.draw((c,W,H)=>{c.fillStyle='rgba(20,14,10,.85)';rr(c,0,0,W,H,20);c.textBaseline='middle';c.textAlign='center';c.font=`600 40px ${FONT}`;c.fillStyle='#d9c9a8';c.fillText(foe.name,W/2,H*.25);
  c.font=`800 110px ${FONT}`;c.fillStyle='#ffc857';c.fillText(String(pts[0]),W*.25,H*.65);c.fillStyle='#fff';c.fillText('–',W/2,H*.65);c.fillStyle='#ff6a6a';c.fillText(String(pts[1]),W*.75,H*.65);
  c.font=`600 28px ${FONT}`;c.fillStyle='#d9c9a8';c.fillText('TOI',W*.25,H*.92);c.fillText(`premier à ${TOUCH}`,W/2,H*.92);c.fillText('LUI',W*.75,H*.92);});}
const flashS=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xff2020,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));flashS.renderOrder=30;camera.add(flashS);
function startDuel(i){fi=i;foe=FOES[i];opp.mat.color.set(foe.col);pts=[0,0];menuRoot.visible=false;panelRoot.visible=false;placeAtHead(hall);hall.position.z+=0;
  camera.getWorldPosition(headW);const yw=headYaw();opp.g.position.set(headW.x-Math.sin(yw)*1.6,0,headW.z-Math.cos(yw)*1.6);opp.g.scale.setScalar(clamp(headW.y/1.65,.85,1.1));
  showOpp(true);O.st='idle';O.timer=1.5;O.t=0;board.visible=true;drawBoard();state='reset';resetT=2.2;
  for(const h of vrHands)setDagger(h);
  showMsg([foe.name,`Duel ${i+1} / 8`,'Pare, puis touche'],2,{sizes:[100,48,36]});sTone(392,392,.3,.15,'triangle');}
function end(win){state='over';board.visible=true;
  if(win){SAVE.unlocked=Math.max(SAVE.unlocked,fi+2);SAVE.wins[fi]=true;storeSave('parade.v1',SAVE);}
  showPanel([win?'VICTOIRE':'DÉFAITE',`${pts[0]} – ${pts[1]} contre ${foe.name}`,win?'Ta lame est plus rapide.':'Regarde l\'arc rouge : il montre le chemin de sa lame.'],[...(win&&fi<7?[['Suivant',()=>startDuel(fi+1)]]:[]),['Rejouer',()=>startDuel(fi)],['Menu',menu]]);}
menuTitle('PARADE');
const fT=FOES.map((f,i)=>tile(.6,.32,menuRoot,(i%4-1.5)*.66,1.8-Math.floor(i/4)*.38,-2.2,()=>startDuel(i)));
menuHelp('L\'escrime',['Main droite : épée','Main gauche : dague','L\'arc rouge montre son','  prochain coup','Place ta lame dessus','Parade rapide = ralenti','Touche-le : 5 points','B / Y : menu']);
function refresh(){FOES.forEach((f,i)=>{const lk=i+1>SAVE.unlocked;fT[i].userData.enabled=!lk;drawTile(fT[i],lk?'?':f.name,lk?'verrouillé':SAVE.wins[i]?'vaincu':`duel ${i+1}`,{locked:lk,on:!!SAVE.wins[i],bs:40});});}
function menu(){state='menu';showOpp(false);board.visible=false;placeAtHead(hall);openMenu();refresh();}
/* ordinateur : la souris guide la lame */
const dT=new V3();let thrust=0,thrustBody=false;
function deskSword(dt){
  mv.set(mouseX,mouseY);ray.setFromCamera(mv,camera);const pl=new THREE.Plane(new V3(0,0,1),.9);const tgt=new V3();ray.ray.intersectPlane(pl,tgt);
  let k=0;if(thrust>0){thrust-=dt;k=Math.sin((1-thrust/.25)*Math.PI);const aim=thrustBody?opp.g.localToWorld(new V3(0,1.25,0)):opp.head.getWorldPosition(new V3());tgt.lerp(aim,k*.85);}
  dT.lerp(tgt,Math.min(1,dt*25));const grip=new V3(.25+dT.x*.3,dT.y-.45,-.2-k*.55);
  camera.updateMatrixWorld(true);deskCtrl.position.copy(camera.worldToLocal(grip.clone()));deskCtrl.updateMatrixWorld(true);deskCtrl.lookAt(grip.clone().multiplyScalar(2).sub(dT));
}
K.deskLook=false;
K.hooks={menu,uiActive:()=>state==='menu',
  mouse(b,down){if(down&&(state==='fight')&&thrust<=0){thrust=.25;thrustBody=b===2;}},
  update(dt){lastDt=dt;
    for(const h of hands)h.cool=Math.max(0,(h.cool||0)-dt);
    if(mode==='desk'){camera.rotation.set(-.05,0,0);deskSword(dt);}
    if(slowT>0){slowT-=dt;ts=.28;}else ts=Math.min(1,ts+dt*3);
    if(flash>0)flash=Math.max(0,flash-dt*2);flashS.material.opacity=flash*.45;flashS.visible=flash>0;
    for(const f of fx){f.t+=dt;f.m.position.addScaledVector(f.v,dt*ts);f.m.material.opacity=Math.max(0,1-f.t*1.6);if(f.t>.6){scene.remove(f.m);f.dead=true;}}fx=fx.filter(f=>!f.dead);
    for(const m of pops){if(!m.visible)continue;m.userData.t-=dt;m.position.y+=dt*.3;m.lookAt(camera.getWorldPosition(new V3()));m.material.opacity=Math.min(1,m.userData.t/.3);if(m.userData.t<=0)m.visible=false;}
    if(state==='menu')return;
    if(state==='reset'){resetT-=dt;if(resetT<=0){state='fight';sTone(880,880,.12,.15,'triangle');}}
    updateOpp(dt);if(state==='fight')playerAttack();
    camera.getWorldPosition(headW);board.position.copy(opp.g.position).addScaledVector(new V3().subVectors(opp.g.position,headW).setY(0).normalize(),2.2);board.position.y=headW.y+1.0;board.lookAt(headW);
  }};
startKit();
window.__g={start:startDuel,get state(){return state},get pts(){return pts},get O(){return O},ts:()=>ts,get nParry(){return nParry}};
