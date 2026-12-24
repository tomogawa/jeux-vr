/* ===== RICOCHET : casse-briques en 3D ===== */
K.accent='#4dffb5';K.deskLook=false;K.deskPitch=-.08;
scene.background=new THREE.Color(0x05080c);scene.fog=new THREE.Fog(0x05080c,9,24);
scene.add(new THREE.HemisphereLight(0xdfffff,0x102020,1.1));
const dlC=new THREE.DirectionalLight(0xffffff,.9);dlC.position.set(0,5,3);scene.add(dlC);
const SAVE=loadSave('ricochet.v1',{unlocked:1,best:{}});
const W=2,Y0=.25,Y1=3.1,ZF=-10,ZB=.9;
const room=new THREE.Group();scene.add(room);
{const lm=new THREE.LineBasicMaterial({color:0x1d6b55,transparent:true,opacity:.6});
 for(let z=ZB;z>=ZF;z-=1){const g=new THREE.BufferGeometry().setFromPoints([new V3(-W,Y0,z),new V3(W,Y0,z),new V3(W,Y1,z),new V3(-W,Y1,z),new V3(-W,Y0,z)]);room.add(new THREE.Line(g,lm));}
 for(const[x,y]of[[-W,Y0],[W,Y0],[W,Y1],[-W,Y1],[0,Y0],[0,Y1],[-W,1.7],[W,1.7]]){const g=new THREE.BufferGeometry().setFromPoints([new V3(x,y,ZB),new V3(x,y,ZF)]);room.add(new THREE.Line(g,lm));}
 const back=new THREE.Mesh(new THREE.PlaneGeometry(2*W,Y1-Y0),new THREE.MeshLambertMaterial({color:0x0b1a18}));back.position.set(0,(Y0+Y1)/2,ZF-.01);room.add(back);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(2*W,ZB-ZF),new THREE.MeshLambertMaterial({color:0x08100f,transparent:true,opacity:.9}));fl.rotation.x=-Math.PI/2;fl.position.set(0,Y0-.002,(ZB+ZF)/2);room.add(fl);
 const miss=new THREE.Mesh(new THREE.PlaneGeometry(2*W,Y1-Y0),ADD(0xff3050,.06));miss.position.set(0,(Y0+Y1)/2,ZB);room.add(miss);}
/* boucliers */
function shield(col){const g=new THREE.Group();const d=new THREE.Mesh(new THREE.CircleGeometry(.17,32),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));g.add(d);
  const r=new THREE.Mesh(new THREE.TorusGeometry(.17,.012,6,40),new THREE.MeshBasicMaterial({color:col}));g.add(r);g.userData.d=d;return g;}
const shields=[];
for(const h of vrHands){const s=shield(h.i?0x4dffb5:0x4db8ff);h.grip.add(s);s.position.set(0,0,-.06);s.rotation.x=-Math.PI/2*.0;h.shield=s;shields.push(s);}
const dS=shield(0x4dffb5);scene.add(dS);deskHand.shield=dS;
/* niveaux */
const LV=[
 {name:'Échauffement',rows:['..XXXX..','.XXXXXX.','XXXXXXXX']},
 {name:'Pyramide',rows:['...XX...','..XXXX..','.XXXXXX.','XXXXXXXX']},
 {name:'Damier',rows:['X.X.X.X.','.X.X.X.X','X.X.X.X.','.X.X.X.X']},
 {name:'Blindés',rows:['22222222','X1XX1XX1','XXXXXXXX']},
 {name:'Bonus',rows:['XMXXXXMX','XXBXXBXX','X2X22X2X','XXXXXXXX']},
 {name:'Deux murs',rows:['XXXXXXXX','........','33333333'],depth:[0,0,1.6]},
 {name:'Le visage',rows:['.XXXXXX.','X2XXXX2X','XXXEXXXX','X3XXXX3X','.X3333X.']},
 {name:'Mouvant',rows:['XXXX....','....XXXX','XXXX....','....XXXX'],moving:true},
 {name:'Forteresse',rows:['33333333','3XXEEXX3','3XMXXBX3','33333333']},
 {name:'Le noyau',rows:['22222222','2333E332','23EMBE32','2333E332','22222222'],moving:true},
];
let bricks=[],balls=[],lv=0,lives=3,score=0,combo=0,state='menu',serveT=0,bigT=0,fx=[];
const brickGeo=new THREE.BoxGeometry(.44,.26,.3);
const BC={'X':0x4dffb5,'1':0x4db8ff,'2':0xa58bff,'3':0xff6aa8,'M':0xffd23f,'B':0x7fe9ff,'E':0xff7a3c};
function build(i){
  for(const b of bricks)room.remove(b.m);bricks=[];const L=LV[i];const rows=L.rows;
  rows.forEach((row,r)=>{[...row].forEach((c,k)=>{if(c==='.')return;const hp=c==='2'?2:c==='3'?3:1;
    const m=new THREE.Mesh(brickGeo,new THREE.MeshLambertMaterial({color:BC[c],emissive:new THREE.Color(BC[c]).multiplyScalar(.25)}));
    const x=-W+.25+k*.5,y=1.55+(rows.length-1)*.16-r*.32,z=ZF+.4+((L.depth&&L.depth[r])||0);m.position.set(x,y,z);room.add(m);
    bricks.push({m,c,hp,x0:x,ph:r,alive:true});});});
}
const ballGeo=new THREE.SphereGeometry(.09,16,12);
function addBall(pos,vel){const m=new THREE.Mesh(ballGeo,new THREE.MeshBasicMaterial({color:0xffffff}));const halo=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),ADD(0x4dffb5,.35));m.add(halo);m.position.copy(pos);room.add(m);
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3*12),3));const tr=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0x4dffb5,transparent:true,opacity:.5}));tr.frustumCulled=false;room.add(tr);
  const b={m,v:vel.clone(),tr,hist:[],held:!vel.lengthSq(),cool:0};balls.push(b);return b;}
function serve(){camera.getWorldPosition(headW);const hl=room.worldToLocal(headW.clone());addBall(new V3(clamp(hl.x,-1.5,1.5),clamp(hl.y-.25,.8,2.4),hl.z-(mode==='vr'?.55:.72)),new V3());showMsg(['FRAPPE LA BALLE'],1.2,{sizes:[70]});}
function start(i){lv=i;menuRoot.visible=false;panelRoot.visible=false;placeAtHead(room);build(i);for(const b of balls){room.remove(b.m);room.remove(b.tr);}balls=[];lives=3;score=0;combo=0;state='play';hud.visible=true;serve();
  showMsg([`${i+1}. ${LV[i].name}`,'Renvoie la balle avec tes boucliers'],2,{sizes:[90,40]});}
function hitBrick(b,ball){b.hp--;combo++;score+=10*combo;sTone(500+combo*60,500+combo*60,.08,.15,'square');
  if(b.hp>0){b.m.material.color.set(b.hp===2?BC['2']:BC['X']);b.m.material.emissive.copy(b.m.material.color).multiplyScalar(.25);return;}
  b.alive=false;room.remove(b.m);boom(b.m.position,BC[b.c]);
  if(b.c==='M'){const v=ball.v.clone().applyAxisAngle(UP,.5);addBall(ball.m.position.clone(),v);popup('MULTI',b.m.position);}
  if(b.c==='B'){bigT=12;popup('GRANDS BOUCLIERS',b.m.position);}
  if(b.c==='E'){sNoise(.4,300,.5,.7);for(const o of bricks)if(o.alive&&o.m.position.distanceTo(b.m.position)<.75){o.hp=0;o.alive=false;room.remove(o.m);boom(o.m.position,BC[o.c]);score+=20;}popup('BOUM',b.m.position);}
}
function boom(p,col){for(let k=0;k<10;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.05),ADD(col,1));m.position.copy(p);room.add(m);fx.push({m,v:new V3(rand(-2,2),rand(-1,2),rand(0,3)),t:0});}}
const pops=[0,1,2].map(()=>{const m=label(.9,.2,512);m.visible=false;room.add(m);return m;});let popI=0;
function popup(t,p){const m=pops[popI++%3];m.userData.draw((c,W2,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`800 ${H*.6}px ${FONT}`;c.fillStyle='#ffd23f';c.fillText(t,W2/2,H/2);});m.position.copy(p);m.position.z+=.4;m.visible=true;m.userData.t=1.2;m.scale.setScalar(1.6);}
const hud=label(1.6,.18,1024);room.add(hud);hud.position.set(0,Y1+.25,ZF+1);hud.scale.setScalar(2);hud.visible=false;
function drawHud(){hud.userData.draw((c,W2,H)=>{c.fillStyle='rgba(5,12,12,.8)';rr(c,0,0,W2,H,20);c.textBaseline='middle';c.font=`800 46px ${FONT}`;
  c.textAlign='left';c.fillStyle='#ff5a8a';c.fillText('♥'.repeat(lives),22,H/2);c.textAlign='center';c.fillStyle='#fff';c.fillText(score.toLocaleString('fr-FR'),W2/2,H/2);
  c.textAlign='right';c.fillStyle='#4dffb5';c.fillText(`${bricks.filter(b=>b.alive).length} briques`,W2-22,H/2);});}
function endLv(win){state='over';hud.visible=false;
  if(win){SAVE.unlocked=Math.max(SAVE.unlocked,lv+2);const b=SAVE.best[lv];if(!b||score>b)SAVE.best[lv]=score;storeSave('ricochet.v1',SAVE);sTone(523,523,.3,.2,'triangle');sTone(784,784,.4,.2,'triangle',.12);}else sTone(300,100,.6,.3,'sawtooth');
  showPanel([win?'MUR DÉTRUIT':'PARTIE TERMINÉE',`${score.toLocaleString('fr-FR')} points`,win?`niveau ${lv+1} réussi`:`${bricks.filter(b=>b.alive).length} briques restantes`],[...(win&&lv<9?[['Suivant',()=>start(lv+1)]]:[]),['Rejouer',()=>start(lv)],['Menu',menu]]);}
menuTitle('RICOCHET');
const lT=LV.map((l,i)=>tile(.5,.32,menuRoot,(i%5-2)*.55,1.8-Math.floor(i/5)*.38,-2.2,()=>start(i)));
menuHelp('Comment jouer',['Un bouclier sur chaque main','Frappe la balle vers le mur','Geste rapide = balle rapide','Frappe le bord du bouclier','  pour l\'angler','Jaune : multi-balle','Bleu clair : grands boucliers','Orange : explosif','B / Y : menu']);
function refresh(){LV.forEach((l,i)=>{const lk=i+1>SAVE.unlocked;lT[i].userData.enabled=!lk;drawTile(lT[i],lk?`${i+1}. ?`:`${i+1}. ${l.name}`,lk?'verrouillé':SAVE.best[i]?`${SAVE.best[i]} pts`:'à faire',{locked:lk,bs:38,on:!!SAVE.best[i],c:'#4dffb5'});});}
function menu(){state='menu';hud.visible=false;for(const b of balls){room.remove(b.m);room.remove(b.tr);}balls=[];placeAtHead(room);openMenu();refresh();}
/* physique */
function shieldPose(h){const s=h.shield;s.updateMatrixWorld(true);const c=room.worldToLocal(s.getWorldPosition(new V3()));const n=new V3(0,0,1).applyQuaternion(s.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(room.quaternion.clone().invert());return{c,n};}
let deskPrev=new V3(),deskVel=new V3();
function step(b,dt){
  const p=b.m.position,v=b.v,r=.09;p.addScaledVector(v,dt);
  if(p.x<-W+r){p.x=-W+r;v.x=Math.abs(v.x);tick();}if(p.x>W-r){p.x=W-r;v.x=-Math.abs(v.x);tick();}
  if(p.y<Y0+r){p.y=Y0+r;v.y=Math.abs(v.y);tick();}if(p.y>Y1-r){p.y=Y1-r;v.y=-Math.abs(v.y);tick();}
  if(p.z<ZF+r){p.z=ZF+r;v.z=Math.abs(v.z);tick();}
  for(const k of bricks){if(!k.alive)continue;const m=k.m.position;const hx=.22,hy=.13,hz=.15;
    const cx=clamp(p.x,m.x-hx,m.x+hx),cy=clamp(p.y,m.y-hy,m.y+hy),cz=clamp(p.z,m.z-hz,m.z+hz);const dx=p.x-cx,dy=p.y-cy,dz=p.z-cz;
    if(dx*dx+dy*dy+dz*dz<r*r){const ox=hx+r-Math.abs(p.x-m.x),oy=hy+r-Math.abs(p.y-m.y),oz=hz+r-Math.abs(p.z-m.z);
      if(oz<=ox&&oz<=oy){v.z=Math.sign(p.z-m.z)*Math.abs(v.z);p.z+=Math.sign(p.z-m.z)*oz;}else if(ox<=oy){v.x=Math.sign(p.x-m.x)*Math.abs(v.x);p.x+=Math.sign(p.x-m.x)*ox;}else{v.y=Math.sign(p.y-m.y)*Math.abs(v.y);p.y+=Math.sign(p.y-m.y)*oy;}
      hitBrick(k,b);break;}}
}
function tick(){sTone(300,280,.03,.06,'triangle');}
function paddle(b){
  if(b.cool>0)return;
  for(const h of hands){const{c,n}=shieldPose(h);const R=(bigT>0?.28:.17)+.09;const p=b.m.position;const d=p.clone().sub(c);const along=d.dot(n);const lat=d.clone().addScaledVector(n,-along).length();
    if(Math.abs(along)<.12&&lat<R){
      const hv=(h.vr?h.vel.clone():deskVel.clone()).applyQuaternion(room.quaternion.clone().invert());
      const sp=clamp(b.v.length()*1.04+Math.max(0,-hv.z)*.35,4.5,15);
      const off=d.clone().addScaledVector(n,-along);let dir=new V3(off.x*4+hv.x*.25,off.y*4+hv.y*.25,-1).normalize();if(dir.z>-.45){dir.z=-.45;dir.normalize();}
      b.v.copy(dir).multiplyScalar(sp);b.held=false;b.cool=.2;combo=0;
      sNoise(.06,3000,1,.5);sTone(220,180,.08,.3,'sine');buzz(h,.8,50);const s=h.shield.userData.d;s.material.opacity=.9;setTimeout(()=>s.material.opacity=.35,90);return;}}
}
K.hooks={menu,uiActive:()=>state==='menu',
  update(dt){
    for(const f of fx){f.t+=dt;f.m.position.addScaledVector(f.v,dt);f.v.y-=5*dt;f.m.material.opacity=Math.max(0,1-f.t*1.5);if(f.t>.7){room.remove(f.m);f.dead=true;}}fx=fx.filter(f=>!f.dead);
    for(const m of pops){if(!m.visible)continue;m.userData.t-=dt;m.position.y+=dt*.3;m.material.opacity=Math.min(1,m.userData.t/.3);if(m.userData.t<=0)m.visible=false;}
    if(mode==='desk'){mv.set(mouseX,mouseY);ray.setFromCamera(mv,camera);const pl=new THREE.Plane(new V3(0,0,1),.7);const t=new V3();if(ray.ray.intersectPlane(pl,t)){dS.position.lerp(t,Math.min(1,dt*30));}dS.rotation.set(0,0,0);
      deskVel.copy(dS.position).sub(deskPrev).divideScalar(dt);deskPrev.copy(dS.position);}
    const sc=bigT>0?1.65:1;for(const s of[...shields,dS])s.scale.setScalar(sc);
    if(state!=='play')return;
    bigT=Math.max(0,bigT-dt);
    for(const k of bricks)if(k.alive&&LV[lv].moving){k.m.position.x=k.x0+Math.sin(clock.elapsedTime*.8+k.ph)*.6;}
    for(const b of balls){b.cool=Math.max(0,b.cool-dt);
      if(b.held){b.m.position.y+=Math.sin(clock.elapsedTime*3)*.002;paddle(b);continue;}
      const n=4;for(let i=0;i<n;i++)step(b,dt/n);paddle(b);
      b.hist.unshift(b.m.position.clone());if(b.hist.length>12)b.hist.pop();const a=b.tr.geometry.attributes.position.array;for(let i=0;i<12;i++){const q=b.hist[Math.min(i,b.hist.length-1)];a.set([q.x,q.y,q.z],i*3);}b.tr.geometry.attributes.position.needsUpdate=true;
      if(b.m.position.z>ZB){b.dead=true;room.remove(b.m);room.remove(b.tr);}}
    balls=balls.filter(b=>!b.dead);
    if(!balls.length){lives--;combo=0;sTone(300,120,.4,.3,'sawtooth');buzzAll(.8,150);if(lives<=0){endLv(false);return;}serve();}
    if(!bricks.some(b=>b.alive)){endLv(true);return;}
    hudT-=dt;if(hudT<=0){drawHud();hudT=.1;}
  }};
let hudT=0;
startKit();
window.__g={start,get state(){return state},get bricks(){return bricks.filter(b=>b.alive).length},get lives(){return lives},get balls(){return balls},
  auto:()=>{const b=balls[0];if(!b)return;const p=room.localToWorld(b.m.position.clone());const sc=p.clone().project(camera);if(b.held||b.v.z>0&&b.m.position.z>-1.2){mouseX=sc.x;mouseY=sc.y;}}};
