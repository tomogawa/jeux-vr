/* ===== MAGE DES RUNES : dessine des symboles dans l'air pour lancer des sorts ===== */
K.accent='#b58cff';K.deskLook=false;K.deskPitch=-.15;K.tile='rgba(34,24,62,.95)';K.panel='rgba(20,14,40,.93)';K.onInk='#140a2a';
const SKY=new THREE.Color(0x120b26),FOG=new THREE.Fog(0x120b26,14,46);
scene.add(new THREE.HemisphereLight(0xb9a8ff,0x2a1c40,1.5));
const sun=new THREE.DirectionalLight(0xffe2c0,1.1);sun.position.set(3,7,4);scene.add(sun);
const SAVE=loadSave('runes.v1',{unlocked:1,stars:{},best:{},endless:0});
const save=()=>storeSave('runes.v1',SAVE);
const u1=new V3(),u2=new V3(),u3=new V3(),u4=new V3(),u5=new V3(),q1=new THREE.Quaternion(),col1=new THREE.Color();

/* --- les runes --- */
const RUNES={
  feu:{name:'Feu',c:0xff7a2a,css:'#ff8a3a',closed:true,pts:[[0,1],[1,-.9],[-1,-.9]]},
  eclair:{name:'Éclair',c:0xffe14a,css:'#ffe14a',pts:[[-1,1],[1,1],[-1,-1],[1,-1]]},
  bouclier:{name:'Bouclier',c:0x4ac8ff,css:'#4ac8ff',closed:true,pts:Array.from({length:32},(_,i)=>[Math.sin(i/32*Math.PI*2),Math.cos(i/32*Math.PI*2)])},
  glace:{name:'Glace',c:0xa8ecff,css:'#c4f3ff',pts:[[-1,1],[0,-1],[1,1]]},
  vent:{name:'Vent',c:0x6dffa8,css:'#6dffa8',pts:[[-1,0],[1,0]]},
  meteore:{name:'Météore',c:0xff4ac8,css:'#ff6ad4',closed:true,pts:[0,2,4,1,3].map(i=>[Math.sin(i*72*DEG),Math.cos(i*72*DEG)])},
};
const RN=Object.keys(RUNES),NP=48;
/* reconnaissance : on compare le tracé, ramené à une taille fixe, à chaque modèle dans les deux sens et depuis plusieurs départs */
function resample(p,n,closed){
  const s=closed?[...p,p[0]]:p;let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);
  const step=L/(closed?n:n-1),out=[[s[0][0],s[0][1]]];let acc=0;
  for(let i=1;i<s.length&&out.length<n;i++){const a=s[i-1],b=s[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<1e-9)continue;let w=step-acc;
    while(w<=d+1e-9&&out.length<n){out.push([a[0]+(b[0]-a[0])*w/d,a[1]+(b[1]-a[1])*w/d]);w+=step;}acc=d-(w-step);}
  while(out.length<n)out.push(s[s.length-1].slice());return out;
}
const bbox=p=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const[x,y]of p){a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);}return[a,b,c,d];};
function norm(p){const[a,b,c,d]=bbox(p),w=Math.max(b-a,1e-6)/2,h=Math.max(d-c,1e-6)/2;let mx=0,my=0;const o=p.map(([x,y])=>{x/=w;y/=h;mx+=x;my+=y;return[x,y];});mx/=p.length;my/=p.length;for(const q of o){q[0]-=mx;q[1]-=my;}return o;}
const TPLS=[];
for(const id of RN){if(id==='vent')continue;const r=RUNES[id];const base=resample(r.pts,NP,r.closed);
  for(const dir of[base,[...base].reverse()])for(let k=0;k<(r.closed?NP:1);k+=4)TPLS.push({id,p:norm([...dir.slice(k),...dir.slice(0,k)])});}
function recognise(raw,allowed){
  if(raw.length<4)return null;const[a,b,c,d]=bbox(raw),w=b-a,h=d-c,size=Math.max(w,h);if(size<.07)return{small:true};
  let L=0;for(let i=1;i<raw.length;i++)L+=Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);
  const e=raw[raw.length-1],s=raw[0],direct=Math.hypot(e[0]-s[0],e[1]-s[1])/L;
  if(direct>.88||(direct>.7&&Math.min(w,h)<size*.25)){const q=Math.abs(e[1]-s[1])/Math.max(size,1e-6);return q<.5&&allowed.includes('vent')?{id:'vent',q:clamp(1.15-q*1.4,0,1)}:null;}
  if(Math.min(w,h)<size*.2)return null;
  const base=resample(raw,NP);let best=null,bd=1e9;
  for(const ang of[-.2,0,.2]){const cs=Math.cos(ang),sn=Math.sin(ang),p=norm(base.map(([x,y])=>[x*cs-y*sn,x*sn+y*cs]));
    for(const t of TPLS){let sum=0;for(let i=0;i<NP&&sum<bd;i++)sum+=Math.hypot(p[i][0]-t.p[i][0],p[i][1]-t.p[i][1]);if(sum<bd){bd=sum;best=t.id;}}}
  bd/=NP;if(bd>.42||!allowed.includes(best))return null;
  return{id:best,q:clamp(1.2-bd*3,0,1)};
}
function drawGlyph(c,id,x,y,r,o={}){const R=RUNES[id];c.lineJoin=c.lineCap='round';c.beginPath();R.pts.forEach(([px,py],i)=>c[i?'lineTo':'moveTo'](x+px*r,y-py*r));if(R.closed)c.closePath();
  if(o.glow){c.strokeStyle='rgba(0,0,0,.65)';c.lineWidth=(o.w||8)*2;c.stroke();}c.strokeStyle=o.c||R.css;c.lineWidth=o.w||8;c.stroke();}

/* --- décor --- */
const arena=new THREE.Group();scene.add(arena);
const decor=new THREE.Group();arena.add(decor);
{const fl=new THREE.Mesh(new THREE.CircleGeometry(16,48),LM(0x3a2f58));fl.rotation.x=-Math.PI/2;decor.add(fl);
 for(const[r,w]of[[1.3,.05],[4,.04],[8,.05],[12,.06]]){const g=new THREE.Mesh(new THREE.RingGeometry(r,r+w,64),new THREE.MeshBasicMaterial({color:0x8a6ae0,transparent:true,opacity:.55}));g.rotation.x=-Math.PI/2;g.position.y=.01;decor.add(g);}
 const st=new THREE.InstancedMesh(BOX,LM(0x57497e),18),m4=new THREE.Matrix4(),r=seeded(41);
 for(let i=0;i<18;i++){const a=i*20,h=2.5+r()*2.8,p=polar(a,14.5,h/2-.1);q1.setFromEuler(new THREE.Euler((r()-.5)*.14,-a*DEG,(r()-.5)*.14));m4.compose(p,q1,new V3(1+r()*.6,h,.7));st.setMatrixAt(i,m4);}
 st.computeBoundingSphere();decor.add(st);
 const pos=[];for(let i=0;i<500;i++){const y=r()*.95+.05,a=r()*Math.PI*2,k=Math.sqrt(1-y*y);pos.push(Math.cos(a)*k*120,y*120,Math.sin(a)*k*120);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));decor.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xe6dcff,size:2,sizeAttenuation:false,fog:false})));
 const moon=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xffe9c8,fog:false}));moon.scale.setScalar(7);moon.position.set(-34,46,-90);decor.add(moon);}
/* portails */
const PA=[-46,-23,0,23,46];
const ringG=new THREE.TorusGeometry(1,.05,8,32),discG=new THREE.CircleGeometry(1,32);
const portals=PA.map(a=>{const g=new THREE.Group();g.add(new THREE.Mesh(ringG,new THREE.MeshBasicMaterial({color:0xb58cff})));const d=new THREE.Mesh(discG,new THREE.MeshBasicMaterial({color:0x2a1060,transparent:true,opacity:.75,side:THREE.DoubleSide}));g.add(d);g.userData={a,glow:0};arena.add(g);return g;});

/* --- grands lots d'objets : segments lumineux, particules, projectiles --- */
const _m=new THREE.Matrix4(),_s=new V3();
function pool(geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,col1.set(0xffffff));m.count=0;arena.add(m);return m;}
const NS=520,segM=pool(BOX,ADD(0xffffff),NS),segs=Array.from({length:NS},()=>({a:new V3(),b:new V3(),c:0,r:.01,t:0,life:1,hold:null}));let segI=0;
function seg(a,b,c,r,life,hold=null){const s=segs[segI];segI=(segI+1)%NS;s.a.copy(a);s.b.copy(b);s.c=c;s.r=r;s.t=s.life=life;s.hold=hold;}
const NF=420,fxM=pool(new THREE.OctahedronGeometry(1),ADD(0xffffff),NF),parts=Array.from({length:NF},()=>({p:new V3(),v:new V3(),c:0,r:.03,t:0,life:1,g:0}));let fxI=0;
function burst(p,c,n,sp=3,r=.05,life=.6,g=3){for(let i=0;i<n;i++){const f=parts[fxI];fxI=(fxI+1)%NF;f.p.copy(p);f.v.set(rand(-1,1),rand(-.6,1.2),rand(-1,1)).multiplyScalar(sp*rand(.4,1));f.c=c;f.r=r*rand(.5,1.2);f.t=f.life=life*rand(.6,1.1);f.g=g;}}
const NB=90,shM=pool(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xffffff}),NB),shots=Array.from({length:NB},()=>({on:false,p:new V3(),o:new V3(),v:new V3(),el:'',foe:false,dmg:1,r:.1,t:0,c:0,from:null,tgt:null,delay:0,hit:null}));
function shoot(p,v,o){const s=shots.find(x=>!x.on);if(!s)return null;s.on=true;s.p.copy(p);s.o.copy(p);s.v.copy(v);s.t=0;s.foe=false;s.from=null;s.tgt=null;s.delay=0;Object.assign(s,o);return s;}
function drawPools(dt){
  let n=0;for(const s of segs){if(s.t<=0)continue;if(!s.hold)s.t-=dt;if(s.t<=0)continue;const k=s.t/s.life;
    u1.subVectors(s.b,s.a);const L=Math.max(u1.length(),1e-3);q1.setFromUnitVectors(UP,u1.divideScalar(L));u2.addVectors(s.a,s.b).multiplyScalar(.5);_m.compose(u2,q1,_s.set(s.r,L+s.r*.6,s.r));segM.setMatrixAt(n,_m);segM.setColorAt(n,col1.set(s.c).multiplyScalar(k));n++;}
  segM.count=n;segM.instanceMatrix.needsUpdate=true;segM.instanceColor.needsUpdate=true;
  n=0;q1.identity();for(const f of parts){if(f.t<=0)continue;f.t-=dt;if(f.t<=0)continue;f.v.y-=f.g*dt;f.p.addScaledVector(f.v,dt);if(f.p.y<.02){f.p.y=.02;f.v.y*=-.4;}const k=f.t/f.life;_m.compose(f.p,q1,_s.setScalar(f.r*(.4+k*.6)));fxM.setMatrixAt(n,_m);fxM.setColorAt(n,col1.set(f.c).multiplyScalar(k));n++;}
  fxM.count=n;fxM.instanceMatrix.needsUpdate=true;fxM.instanceColor.needsUpdate=true;
  n=0;for(const s of shots){if(!s.on||s.delay>0)continue;_m.compose(s.p,q1,_s.setScalar(s.r*(1+Math.sin(s.t*30)*.12)));shM.setMatrixAt(n,_m);shM.setColorAt(n,col1.set(s.c));n++;}
  shM.count=n;shM.instanceMatrix.needsUpdate=true;shM.instanceColor.needsUpdate=true;
}
function bolt(a,b,c){let prev=a.clone();const n=7;for(let i=1;i<=n;i++){const p=a.clone().lerp(b,i/n);if(i<n)p.add(new V3(rand(-.18,.18),rand(-.18,.18),rand(-.18,.18)));seg(prev,p,c,.035,.32);prev=p;}}
function ringFx(p,r,c,life=.5,w=.05){for(let i=0;i<20;i++){const a=i*18*DEG,b=(i+1)*18*DEG;seg(new V3(p.x+Math.sin(a)*r,p.y,p.z+Math.cos(a)*r),new V3(p.x+Math.sin(b)*r,p.y,p.z+Math.cos(b)*r),c,w,life);}}

/* --- ennemis --- */
const TYPES={
  ombre:{name:'Ombre',hp:3,sp:1.05,cy:1.0,r:.42,weak:'feu',pts:100},
  nuee:{name:'Nuée',hp:1,sp:1.9,cy:1.2,r:.24,weak:'vent',pts:50},
  golem:{name:'Golem',hp:11,sp:.55,cy:1.15,r:.68,weak:'eclair',pts:300},
  braise:{name:'Braise',hp:4,sp:1.4,cy:2.0,r:.36,weak:'glace',pts:180,range:6.5,every:5},
  sorcier:{name:'Sorcier',hp:7,sp:1.2,cy:1.25,r:.42,weak:'bouclier',pts:250,range:8,every:4.2},
  boss:{name:'Gardien',hp:36,sp:.7,cy:1.9,r:1.0,weak:'',pts:2000,range:8.5,every:5},
};
const M={dark:LM(0x5a3f94),robe:LM(0x2f6f9a),stone:LM(0x9a8c78),ember:new THREE.MeshBasicMaterial({color:0xff6a2a}),bug:LM(0x3fae74),gold:LM(0xd8a83a),boss:LM(0x8a2f5a),
  eye:new THREE.MeshBasicMaterial({color:0xfff2a8}),eyeR:new THREE.MeshBasicMaterial({color:0xff4a4a}),ice:LM(0xbfefff),white:new THREE.MeshBasicMaterial({color:0xffffff})};
const CONE=new THREE.ConeGeometry(1,1,10),OCT=new THREE.OctahedronGeometry(1),DOD=new THREE.DodecahedronGeometry(1);
function part(g,geo,mat,sx,sy,sz,x,y,z,rx=0,rz=0){const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.userData.base=mat;g.add(m);return m;}
const BUILD={
  ombre(g){part(g,CONE,M.dark,.42,1.35,.42,0,.78,0);part(g,SPH,M.dark,.24,.26,.24,0,1.42,0);for(const s of[-1,1]){part(g,SPH,M.eye,.045,.06,.04,s*.09,1.45,.21);part(g,CONE,M.dark,.09,.7,.09,s*.42,1.05,.18,1.2,s*.5);}},
  nuee(g){part(g,OCT,M.bug,.2,.16,.26,0,1.2,0);for(const s of[-1,1]){part(g,OCT,M.eye,.26,.02,.1,s*.26,1.26,0,0,s*.4);part(g,SPH,M.eyeR,.035,.035,.035,s*.07,1.23,.2);}},
  golem(g){part(g,DOD,M.stone,.62,.68,.5,0,1.25,0);part(g,DOD,M.stone,.27,.27,.27,0,2.0,.08);for(const s of[-1,1]){part(g,DOD,M.stone,.26,.55,.26,s*.8,1.0,.12);part(g,BOX,M.stone,.36,.65,.4,s*.32,.33,0);part(g,SPH,M.eyeR,.05,.05,.04,s*.1,2.03,.32);}},
  braise(g){part(g,DOD,M.ember,.26,.26,.26,0,2.0,0);for(let i=0;i<4;i++){const a=i*90*DEG;part(g,CONE,M.ember,.1,.45,.1,Math.sin(a)*.3,2.1,Math.cos(a)*.3,Math.cos(a)*.7,-Math.sin(a)*.7);}for(const s of[-1,1])part(g,SPH,M.eye,.05,.07,.04,s*.1,2.03,.24);},
  sorcier(g){part(g,CONE,M.robe,.45,1.4,.4,0,.75,0);part(g,SPH,M.robe,.2,.22,.2,0,1.5,0);part(g,CONE,M.gold,.32,.55,.32,0,1.85,0);part(g,CYL,M.gold,.025,1.7,.025,.5,.95,.15);part(g,OCT,M.eye,.12,.16,.12,.5,1.9,.15);for(const s of[-1,1])part(g,SPH,M.eye,.035,.05,.03,s*.08,1.52,.18);},
  boss(g){part(g,CONE,M.boss,1.05,2.6,.9,0,1.4,0);part(g,DOD,M.gold,.75,.4,.6,0,2.35,0);part(g,DOD,M.boss,.4,.45,.4,0,2.95,.05);for(const s of[-1,1]){part(g,CONE,M.gold,.12,.7,.12,s*.32,3.4,0,0,-s*.4);part(g,SPH,M.eyeR,.075,.05,.05,s*.15,3.0,.4);part(g,DOD,M.gold,.26,.26,.26,s*1.25,1.7,.4);part(g,CYL,M.boss,.12,1.0,.12,s*1.0,2.0,.2,.4,s*.7);}},
};
/* étiquette de faiblesse, une texture par rune partagée entre tous les ennemis */
const glyphMat={};for(const id of RN){const cv=document.createElement('canvas');cv.width=cv.height=128;drawGlyph(cv.getContext('2d'),id,64,64,40,{w:11,glow:true});const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;glyphMat[id]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false});}
const PL=new THREE.PlaneGeometry(1,1),hpBg=new THREE.MeshBasicMaterial({color:0x1a1030}),hpFg=new THREE.MeshBasicMaterial({color:0xff5a7a});
const foes=[],freeFoes={};let F=1,FS=1; /* F : échelle des distances, FS : taille des ennemis (réduits en mode salon) */
function spawn(type,a,near){
  const T=TYPES[type];let e=(freeFoes[type]||(freeFoes[type]=[])).pop();
  if(!e){e={type,T,g:new THREE.Group(),b:new THREE.Group(),p:new V3(),push:new V3(),c:new V3(),mats:null};BUILD[type](e.b);e.g.add(e.b);
    e.tag=new THREE.Mesh(PL,glyphMat[T.weak||'feu']);e.tag.visible=!!T.weak;e.tag.position.y=T.cy*2+.25;if(type==='braise')e.tag.position.y=2.75;if(type==='nuee')e.tag.position.y=1.75;e.tag.scale.setScalar(type==='nuee'?.32:.5);e.g.add(e.tag);
    e.bar=new THREE.Group();const bg=new THREE.Mesh(PL,hpBg);bg.scale.set(.74,.09,1);e.fg=new THREE.Mesh(PL,hpFg);e.fg.position.z=.005;e.bar.add(bg,e.fg);e.bar.position.y=e.tag.position.y-.36;e.g.add(e.bar);}
  arena.add(e.g);e.g.scale.setScalar(FS);const R=near||11*F;e.p.copy(polar(a+rand(-4,4),R));e.a=a;e.hp=e.max=T.hp*(type==='boss'?lv.bossHp||1:1);e.dead=false;e.frozen=0;e.flash=0;e.push.set(0,0,0);e.t=rand(0,9);e.wind=0;e.cd=rand(1.8,3.4);e.move=rand(1,3);e.side=Math.random()<.5?-1:1;e.popT=0;e.bar.visible=false;
  e.seal=null;if(type==='boss'){e.sealN=lv.seal||3;newSeal(e);e.open=0;e.call=6;}
  setMat(e,null);foes.push(e);const po=portals.reduce((b,x)=>Math.abs(x.userData.a-a)<Math.abs(b.userData.a-a)?x:b);if(!near)po.userData.glow=1;return e;
}
function setMat(e,m){if(e.mats===m)return;e.mats=m;for(const c of e.b.children)c.material=m||c.userData.base;}
function retire(e){arena.remove(e.g);freeFoes[e.type].push(e);const i=foes.indexOf(e);if(i>=0)foes.splice(i,1);}
function centre(e){return e.c.set(e.p.x,e.T.cy*FS,e.p.z);}
function newSeal(e){const al=known().filter(x=>x!=='meteore'||Math.random()<.4);e.seal=[];while(e.seal.length<e.sealN){const x=pick(al);if(x!==e.seal[e.seal.length-1])e.seal.push(x);}e.si=0;drawSeal(e);}
const sealL=label(1.8,.5,512);sealL.visible=false;arena.add(sealL);
function drawSeal(e){sealL.userData.draw((c,W,H)=>{c.fillStyle='rgba(20,10,36,.8)';rr(c,0,0,W,H,30);e.seal.forEach((id,i)=>{const x=W/2+(i-(e.seal.length-1)/2)*105;c.globalAlpha=i<e.si?.2:1;drawGlyph(c,id,x,H/2,34,{w:9});c.globalAlpha=1;if(i===e.si){c.fillStyle='#fff';c.beginPath();c.arc(x,H-13,6,0,7);c.fill();}});});}
function hurt(e,dmg,el,pow=1){
  if(e.dead)return;const c=centre(e);
  if(e.seal&&e.open<=0){
    if(el===e.seal[e.si]){e.si++;e.sealT=.3;burst(c,RUNES[el].c,20,4);sTone(500+e.si*160,700+e.si*160,.25,.25,'triangle');drawSeal(e);
      if(e.si>=e.seal.length){e.open=7;popup('SCEAU BRISÉ',c,'#ffd76a');sNoise(.5,900,1,.6);buzzAll(1,140);}}
    else if(e.popT<=0&&!(e.sealT>0)){e.popT=.8;popup('SCELLÉ',c,'#b9a8d8');sTone(180,140,.15,.2,'square');}
    return;}
  const weak=e.T.weak===el;dmg*=pow*(weak?2:1)*(e.frozen>0&&el!=='glace'?1.5:1);e.hp-=dmg;e.flash=.1;if(weak&&e.popT<=0&&e.hp>0){e.popT=.7;popup('FAIBLESSE',c,RUNES[el].css);}
  if(e.hp<=0){e.dead=true;combo=comboT>0?combo+1:1;comboT=4;const g=Math.round(e.T.pts*(1+Math.min(combo-1,9)*.1));score+=g;boardDirty=true;
    burst(c,RUNES[el]?RUNES[el].c:0xffffff,e.type==='boss'?90:16,e.type==='boss'?7:3.5,e.type==='boss'?.12:.06,.8);sNoise(.25,700,.8,.35);sTone(300,90,.25,.2,'triangle');if(combo>=3&&combo%3===0)popup(`SÉRIE ×${combo}`,c,'#ffd76a');}
}
function near(p,r,fn){for(const e of foes)if(!e.dead&&centre(e).distanceTo(p)<r+e.T.r*FS)fn(e);}
/* cible la plus proche de l'axe visé (visée assistée) */
function aimed(o,d,maxA){let best=null,ba=maxA;for(const e of foes){if(e.dead)continue;u5.copy(centre(e)).sub(o);const an=Math.max(0,u5.angleTo(d)-Math.atan2(e.T.r*FS,u5.length()));if(an<ba){ba=an;best=e;}}return best;}

/* --- niveaux : chaque vague = liste [type, nombre] --- */
const LV=[
  {name:'L\'étincelle',neu:'feu',w:[[['ombre',3]],[['ombre',4]],[['ombre',6]]]},
  {name:'Colère du ciel',neu:'eclair',w:[[['ombre',4]],[['golem',1],['ombre',2]],[['golem',2],['ombre',3]]]},
  {name:'Le rempart',neu:'bouclier',w:[[['sorcier',1]],[['sorcier',1],['ombre',3]],[['sorcier',2],['golem',1]]]},
  {name:'Souffle d\'hiver',neu:'glace',w:[[['braise',2]],[['braise',2],['ombre',4]],[['braise',3],['sorcier',1]]]},
  {name:'Les cinq portes',w:[[['ombre',6]],[['golem',2],['braise',2]],[['sorcier',2],['ombre',4]],[['golem',2],['braise',2],['sorcier',1]]]},
  {name:'Gardien de cendre',boss:true,bossHp:1,seal:2,w:[[['ombre',4],['braise',1]],[['boss',1]]]},
  {name:'Bourrasque',neu:'vent',w:[[['nuee',5]],[['nuee',7],['ombre',2]],[['nuee',9],['golem',1]]]},
  {name:'Pluie d\'étoiles',neu:'meteore',w:[[['ombre',8]],[['golem',3],['ombre',3]],[['nuee',7],['golem',2],['braise',1]]]},
  {name:'L\'essaim',w:[[['nuee',10]],[['braise',3],['ombre',2]],[['nuee',8],['braise',2]],[['nuee',12],['sorcier',2]]]},
  {name:'La muraille',w:[[['golem',3]],[['golem',3],['sorcier',2]],[['golem',4],['braise',3]],[['golem',5],['ombre',5]]]},
  {name:'Nuit des mages',w:[[['sorcier',3]],[['sorcier',3],['nuee',6]],[['sorcier',4],['braise',2]],[['sorcier',4],['golem',2],['ombre',5]]]},
  {name:'L\'Archonte',boss:true,bossHp:1.8,seal:3,w:[[['golem',2],['sorcier',2]],[['nuee',8],['braise',3]],[['boss',1]]]},
];
function endlessWave(k){if(k%6===5)return[['boss',1],['ombre',2+Math.floor(k/6)]];const cost={ombre:1,nuee:.6,golem:2.6,braise:1.8,sorcier:2.2},ts=pick([['ombre','golem','braise'],['nuee','sorcier','ombre'],['golem','sorcier','nuee'],['braise','nuee','ombre','sorcier']]);let b=4+k*1.3;const o={};while(b>0){const t=pick(ts);o[t]=(o[t]||0)+1;b-=cost[t];}return Object.entries(o);}
let state='menu',li=0,lv=LV[0],endless=false,wi=0,queue=[],spawnT=0,hearts=5,lost=0,score=0,combo=0,comboT=0,flash=0,pauseT=0,boardDirty=true,practice=false,prevState='play',endT=0;
function known(){if(practice||endless)return RN;return RN.filter(id=>{const i=LV.findIndex(l=>l.neu===id);return i<=li;});}

/* --- mains : baguettes, tracé, sorts --- */
const wandG=new THREE.CylinderGeometry(.008,.014,.26,8);wandG.rotateX(-Math.PI/2);wandG.translate(0,0,-.08);
for(const h of vrHands){h.ctrl.add(new THREE.Mesh(wandG,LM(0x9a6a3a)));}
for(const h of[...vrHands,deskHand]){
  h.tip=new V3();h.dir=new V3();h.stroke=[];h.drawing=false;h.spell=null;h.pow=1;h.age=0;h.shield=0;h.token={};
  h.orb=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xffffff}));h.orb.position.z=h.vr?-.22:0;h.orb.scale.setScalar(.014);h.ctrl.add(h.orb);
  h.halo=new THREE.Mesh(SPH,ADD(0xffffff,.35));h.orb.add(h.halo);h.halo.scale.setScalar(1.9);
  h.aimL=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V3(),new V3(0,0,-7)]),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.3}));h.ctrl.add(h.aimL);h.aimL.visible=false;
}
const shieldG=new THREE.CircleGeometry(.4,32),shieldR=new THREE.TorusGeometry(.4,.014,8,40);
const shields=[...vrHands,deskHand].map(h=>{const g=new THREE.Group();g.add(new THREE.Mesh(shieldG,new THREE.MeshBasicMaterial({color:0x4ac8ff,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false})),new THREE.Mesh(shieldR,new THREE.MeshBasicMaterial({color:0x4ac8ff})));g.visible=false;arena.add(g);h.sh=g;return g;});
function release(h){for(const s of segs)if(s.hold===h.token){s.hold=null;s.life=.45;s.t=.45;}h.stroke.length=0;h.drawing=false;}
function setSpell(h,id,pow=1){h.spell=id;h.pow=pow;h.age=0;h.orb.scale.setScalar(id?.045:.014);h.orb.material.color.set(id?RUNES[id].c:0xffffff);h.halo.material.color.copy(h.orb.material.color);h.aimL.visible=!!id&&h.vr;}
function resetHands(){for(const h of[...vrHands,deskHand]){release(h);setSpell(h,null);h.shield=0;h.sh.visible=false;}}
const playing=()=>state==='play'||state==='learn';
function press(h,down){
  if(!playing())return;
  if(down){if(h.spell){cast(h);return;}h.drawing=true;h.stroke.length=0;sTone(300,420,.1,.06);}
  else if(h.drawing)finish(h);
}
function finish(h){
  const raw=flat(h.stroke);const r=recognise(raw,known());release(h);
  if(!r){sTone(200,120,.2,.15,'square');buzz(h,.2,60);popup('?',h.tip,'#b9a8d8');return;}
  if(r.small)return;gotRune(h,r);
}
function gotRune(h,r){
  if(state==='learn'&&r.id!==lv.neu){popup(`${RUNES[r.id].name} : suis le modèle`,h.tip,RUNES[r.id].css);return;}
  const R=RUNES[r.id],pow=1+r.q*.5;sTone(440,880,.2,.2,'triangle');sTone(660,1320,.25,.12,'triangle',.07);buzz(h,.7,70);burst(h.tip,R.c,8,1,.02,.4,0);
  popup(r.q>.8?`${R.name} parfait`:R.name,h.tip,R.css);
  if(r.id==='bouclier'){h.shield=5+r.q*2;h.sh.visible=true;sNoise(.3,600,1,.3);if(state==='learn')learned();}else setSpell(h,r.id,pow);
}
/* tracé 3D -> plan face au joueur */
function flat(st){if(st.length<4)return[];const c=u1.set(0,0,0);for(const p of st)c.add(p);c.divideScalar(st.length);
  const n=u2.copy(c).sub(headL).normalize(),rt=u3.crossVectors(n,UP).normalize(),up=u4.crossVectors(rt,n);return st.map(p=>{u5.subVectors(p,c);return[u5.dot(rt),u5.dot(up)];});}
function cast(h){
  const id=h.spell,pow=h.pow,o=h.tip.clone(),d=h.dir.clone(),R=RUNES[id];setSpell(h,null);buzz(h,1,90);
  if(id==='feu'){const t=aimed(o,d,.21);if(t)d.copy(centre(t)).sub(o).normalize();shoot(o,d.multiplyScalar(15),{el:'feu',dmg:3*pow,r:.13,c:R.c,tgt:t});sNoise(.4,500,.8,.5);sTone(240,90,.35,.2,'sawtooth');}
  if(id==='eclair'){const t=aimed(o,d,.35);sNoise(.3,3200,.7,.6);sTone(1600,120,.25,.22,'sawtooth');
    if(!t)bolt(o,o.clone().addScaledVector(d,9*F),R.c);
    else{const seen=[t];let from=centre(t).clone();bolt(o,from,R.c);hurt(t,3,'eclair',pow);burst(from,R.c,8);
      for(let k=0;k<3;k++){let b=null,bd=3.6*F+.6;for(const e of foes){if(e.dead||seen.includes(e))continue;const x=centre(e).distanceTo(from);if(x<bd){bd=x;b=e;}}if(!b)break;seen.push(b);const to=centre(b).clone();bolt(from,to,R.c);hurt(b,2,'eclair',pow);from=to;}}}
  if(id==='glace'){const t=aimed(o,d,.26);if(t)d.copy(centre(t)).sub(o).normalize();for(let i=0;i<5;i++)shoot(o,d.clone().applyAxisAngle(UP,(i-2)*.075).multiplyScalar(17),{el:'glace',dmg:1,r:.06,c:R.c,pow});sTone(1800,2600,.25,.15,'triangle');sNoise(.3,6000,1,.3,'highpass');}
  if(id==='vent'){sNoise(.7,700,.5,.8);for(let i=0;i<34;i++){const f=parts[fxI];fxI=(fxI+1)%NF;f.p.copy(o);f.v.copy(d).multiplyScalar(rand(7,15)).add(u1.set(rand(-2.6,2.6),rand(-1.5,2),rand(-2.6,2.6)));f.c=R.c;f.r=.045;f.t=f.life=.6;f.g=0;}
    for(const e of foes){if(e.dead)continue;u1.copy(centre(e)).sub(o);if(u1.angleTo(d)<.62||u1.length()<1.2){u1.y=0;u1.normalize();if(e.type!=='boss')e.push.copy(u1).multiplyScalar(9*F*(e.type==='golem'?.5:1));e.wind=0;hurt(e,1.2,'vent',pow);}}
    for(const s of shots)if(s.on&&s.foe&&u1.copy(s.p).sub(o).angleTo(d)<.7){s.on=false;burst(s.p,R.c,5,2,.03,.4);}}
  if(id==='meteore'){const t=aimed(o,d,.4),g=t?new V3(t.p.x,.1,t.p.z):o.clone().addScaledVector(d,d.y<-.05?Math.min(9*F,-o.y/d.y):7*F).setY(.1);
    for(let i=0;i<4;i++){const g2=i?g.clone().add(new V3(rand(-1.8,1.8)*F,0,rand(-1.8,1.8)*F)):g;const from=g2.clone().add(new V3(3*F,12*F+2,2*F));shoot(from,g2.clone().sub(from).multiplyScalar(1/.55),{el:'meteore',dmg:(i?2.5:7)*pow,r:i?.18:.42,c:R.c,delay:.15+i*.16});}
    ringFx(g,2.6*F,R.c,.8);sTone(900,100,.8,.25,'sawtooth');}
  if(state==='learn'&&id===lv.neu)learned();
}
function boom(s){const p=s.p,big=s.el==='meteore',r=(big?2.6:1.25)*F+.25;burst(p,RUNES[s.el].c,big?26:16,big?6:4,big?.1:.07);ringFx(u1.set(p.x,Math.max(.1,big?.1:p.y),p.z),r*.8,RUNES[s.el].c,.35);sNoise(big?.7:.35,big?160:320,.7,big?.9:.6,'lowpass');if(big)buzzAll(.5,80);
  const at=p.clone();near(at,r,e=>{if(e!==s.hit)hurt(e,s.dmg*.6,s.el);});}

/* --- affichages --- */
const pops=[0,1,2,3,4].map(()=>{const m=label(.9,.17,512);m.visible=false;arena.add(m);m.userData.t=0;return m;});let popI=0;
function popup(t,p,c){const m=pops[popI++%pops.length];m.userData.draw((x,W,H)=>{x.textAlign='center';x.textBaseline='middle';x.font=`800 ${H*.58}px ${FONT}`;x.lineWidth=9;x.strokeStyle='rgba(10,4,24,.85)';x.strokeText(t,W/2,H/2,W-20);x.fillStyle=c;x.fillText(t,W/2,H/2,W-20);});
  m.position.copy(p);m.position.y+=.22;m.scale.setScalar(clamp(p.distanceTo(headL)*.45,.35,2.6));m.visible=true;m.userData.t=1;}
const board=label(1.25,.42,1024);board.material.depthTest=true;arena.add(board);board.visible=false;
const plinth=box(1.32,.05,.5,LM(0x4a3a78),0,.9,-1.0,arena);
function drawBoard(){boardDirty=false;const kn=known();board.userData.draw((c,W,H)=>{c.fillStyle='rgba(20,12,42,.94)';rr(c,0,0,W,H,28);
  RN.forEach((id,i)=>{const x=W*(i+.5)/6,ok=kn.includes(id);c.globalAlpha=ok?1:.18;drawGlyph(c,id,x,100,46,{w:10,c:ok?null:'#8a80a8'});c.globalAlpha=1;c.textAlign='center';c.textBaseline='middle';c.font=`600 30px ${FONT}`;c.fillStyle=ok?'#f1ecff':'#6a6088';c.fillText(ok?RUNES[id].name:'?',x,192);});
  c.fillStyle='rgba(181,140,255,.35)';c.fillRect(30,226,W-60,3);c.font=`800 54px ${FONT}`;c.textAlign='left';
  if(practice){c.fillStyle='#fff';c.fillText('Entraînement',36,288);}else{c.fillStyle='#ff5a7a';c.fillText('♥'.repeat(Math.max(0,hearts)),36,288);c.fillStyle='rgba(255,255,255,.2)';c.fillText('♥'.repeat(Math.max(0,5-hearts)),36+c.measureText('♥'.repeat(Math.max(0,hearts))).width,288);
    c.textAlign='center';c.fillStyle='#d9ccff';c.font=`600 38px ${FONT}`;c.fillText(endless?`vague ${wi+1}`:`vague ${Math.min(wi+1,lv.w.length)} / ${lv.w.length}`,W*.55,288);c.textAlign='right';c.fillStyle='#ffd76a';c.font=`800 50px ${FONT}`;c.fillText(String(score),W-36,288);}});}
const ghost=label(.62,.62,512);arena.add(ghost);ghost.visible=false;const ghostDot=new THREE.Mesh(SPH,new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false}));ghostDot.scale.setScalar(.018);ghostDot.renderOrder=21;ghost.add(ghostDot);let ghostPath=[];
function showGhost(id){ghost.userData.draw((c,W,H)=>{c.globalAlpha=.6;drawGlyph(c,id,W/2,H/2,W*.36,{w:20});});const R=RUNES[id];ghostPath=resample(R.pts,NP,R.closed);ghost.position.set(0,headL.y-.12,-1.5);ghost.visible=true;}
const tint=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false}));tint.renderOrder=30;camera.add(tint);

/* --- déroulement --- */
const headL=new V3(0,1.6,0);
function clearAll(){while(foes.length)retire(foes[0]);for(const s of shots)s.on=false;for(const s of segs){s.t=0;s.hold=null;}for(const f of parts)f.t=0;queue=[];sealL.visible=false;ghost.visible=false;resetHands();}
function setup(){
  menuRoot.visible=false;panelRoot.visible=false;msg.visible=false;clearAll();placeAtHead(arena);headL.set(0,headW.y,0);F=salon?.42:1;FS=salon?.62:1;
  for(const p of portals){p.position.copy(polar(p.userData.a,11.6*F,1.25*FS));p.rotation.y=-p.userData.a*DEG;p.scale.setScalar(1.25*FS);}
  const y=clamp(headL.y-.62,.6,1.05);board.position.set(0,y,-.98);board.rotation.set(-.75,0,0);plinth.position.set(0,y-.2,-1.0);board.visible=true;plinth.visible=true;
  hearts=5;lost=0;score=0;combo=0;comboT=0;wi=0;flash=0;boardDirty=true;
}
function start(i,inf=false){endless=inf;practice=false;li=inf?LV.length-1:i;lv=inf?{name:'Nuit sans fin',seal:3,bossHp:1.2}:LV[i];setup();
  if(lv.neu&&!SAVE.stars[i]){state='learn';showGhost(lv.neu);const R=RUNES[lv.neu];showMsg([`Rune : ${R.name}`,lv.neu==='bouclier'?'Gâchette tenue : trace-la dans l\'air':'Gâchette tenue : trace-la, puis vise et tire'],4,{sizes:[90,42],cols:[R.css,'#fff']});}
  else{showMsg([lv.name,endless?'Tiens le plus longtemps possible':`Niveau ${i+1} / ${LV.length}`],2.2,{sizes:[100,46]});startWave(0);}
}
function train(){endless=false;practice=true;li=LV.length-1;lv=LV[li];setup();state='play';for(const[t,a]of[['ombre',-30],['golem',-10],['sorcier',12],['braise',32]])spawn(t,a,6*F);showMsg(['Entraînement','Essaie toutes les runes'],2.4,{sizes:[90,46]});}
function learned(){ghost.visible=false;popup('RUNE APPRISE',u1.set(0,headL.y+.1,-1.5),'#ffd76a');startWave(0);spawnT=2;}
function startWave(k){state='play';wi=k;const w=endless?endlessWave(k):lv.w[k];queue=[];for(const[t,n]of w)for(let i=0;i<n;i++)queue.push(t);for(let i=queue.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
  spawnT=k?1.4:2.2;boardDirty=true;if(k){sTone(330,440,.3,.15,'triangle');popup(queue.includes('boss')?'LE GARDIEN ARRIVE':`VAGUE ${k+1}`,u1.set(0,headL.y+.35,-3),'#d9ccff');}
  if(k&&hearts<5&&(!endless||k%2===0))hearts++;}
function wound(){if(practice||window.__god||!playing())return;hearts--;lost++;combo=0;flash=1;boardDirty=true;sTone(220,70,.4,.35,'sawtooth');buzzAll(1,220);if(hearts<=0)finishLevel(false);}
function finishLevel(win){
  state='over';resetHands();for(const s of shots)s.on=false;ghost.visible=false;endT=win?1.1:.6;
  if(endless){SAVE.endless=Math.max(SAVE.endless,wi);SAVE.best.inf=Math.max(SAVE.best.inf||0,score);}
  else if(win){const st=lost===0?3:lost<=2?2:1;SAVE.stars[li]=Math.max(SAVE.stars[li]||0,st);SAVE.best[li]=Math.max(SAVE.best[li]||0,score);SAVE.unlocked=Math.max(SAVE.unlocked,li+2);}
  save();over=win;if(win)[523,659,784,1047].forEach((f,i)=>sTone(f,f,.4,.2,'triangle',i*.11));else sTone(200,50,.9,.35,'sawtooth');
}
let over=false;
function showEnd(){while(foes.length)retire(foes[0]);sealL.visible=false;board.visible=false;plinth.visible=false;
  if(endless)showPanel(['LA NUIT T\'EMPORTE',`${wi} vague${wi>1?'s':''} repoussée${wi>1?'s':''} · ${score} points`,`record : ${SAVE.endless} vagues`],[['Rejouer',()=>start(0,true)],['Menu',toMenu]]);
  else if(over){const st=lost===0?3:lost<=2?2:1;showPanel([li===LV.length-1?'ARCHIMAGE !':'VICTOIRE','★'.repeat(st)+'☆'.repeat(3-st)+`  ${score} points`,li===LV.length-1?'Le mode infini t\'attend':LV[li+1].neu?`Nouvelle rune : ${RUNES[LV[li+1].neu].name}`:`Niveau ${li+2} débloqué`],[...(li<LV.length-1?[['Suivant',()=>start(li+1)]]:[['Infini',()=>start(0,true)]]),['Rejouer',()=>start(li)],['Menu',toMenu]],{cols:['#fff','#ffd76a','#d9ccff']});}
  else showPanel(['DÉFAITE',`vague ${wi+1} / ${lv.w.length} · ${score} points`,'Le signe au-dessus d\'un ennemi montre la rune qu\'il craint'],[['Rejouer',()=>start(li)],['Menu',toMenu]]);}

/* --- menu --- */
menuTitle('MAGE DES RUNES',2.45).userData.draw((c,W,H)=>{c.textAlign='center';c.textBaseline='middle';c.font=`800 104px ${FONT}`;c.fillStyle='#fff';c.fillText('MAGE DES RUNES',W/2,H/2,W-20);});
const lT=LV.map((l,i)=>tile(.56,.32,menuRoot,(i%4-1.5)*.61,2.0-Math.floor(i/4)*.36,-2.2,()=>start(i)));
const iT=tile(1.15,.28,menuRoot,-.61,.9,-2.2,()=>start(0,true)),tT=tile(1.15,.28,menuRoot,.61,.9,-2.2,train);
menuHelp('La magie',['Tiens la gâchette et trace','  une rune dans l\'air.','Relâche : le sort est prêt.','Vise, puis gâchette : tir !','Le signe au-dessus d\'un','  ennemi = sa faiblesse.','Le bouclier renvoie les tirs.','Une rune dans chaque main','  double ta puissance.','B / Y : pause']);
function refresh(){LV.forEach((l,i)=>{const lk=i+1>SAVE.unlocked,s=SAVE.stars[i]||0;lT[i].userData.enabled=!lk;drawTile(lT[i],lk?`${i+1}. ?`:l.name,lk?'verrouillé':s?'★'.repeat(s)+'☆'.repeat(3-s):l.boss?'gardien':l.neu?`rune : ${RUNES[l.neu].name}`:'à jouer',{locked:lk,on:s>0,bs:lk?60:Math.min(66,Math.floor(880/l.name.length))});});
  const eu=SAVE.unlocked>LV.length;iT.userData.enabled=eu;drawTile(iT,'Nuit sans fin',eu?`record : ${SAVE.endless} vagues`:'termine les 12 niveaux',{locked:!eu,bs:46});drawTile(tT,'Entraînement','toutes les runes, sans danger',{bs:46});}
function toMenu(){state='menu';clearAll();board.visible=false;plinth.visible=false;flash=0;placeAtHead(arena);for(const p of portals){p.position.copy(polar(p.userData.a,11.6*(salon?.42:1),1.25));p.rotation.y=-p.userData.a*DEG;}openMenu();refresh();}
function resume(){panelRoot.visible=false;state=prevState;}
function menu(){
  if(playing()){prevState=state;state='pause';for(const h of[...vrHands,deskHand])release(h);showPanel(['PAUSE',practice?'Entraînement':lv.name],[['Reprendre',resume],...(practice?[]:[['Recommencer',()=>start(li,endless)]]),['Menu',toMenu]]);}
  else if(state==='pause')resume();else toMenu();
}
function ambience(){scene.background=salon?null:SKY;scene.fog=salon?null:FOG;decor.visible=!salon;}
ambience();

/* --- musique : ostinato généré, plus dense quand il y a du monde --- */
let beat=0,nextT=0;
function music(){if(!ac||ac.state!=='running'||!playing())return;const now=ac.currentTime;if(nextT<now)nextT=now+.05;const sp=60/(foes.some(e=>e.type==='boss')?116:100)/2;
  while(nextT<now+.12){const d=nextT-now,b=beat%16,bar=Math.floor(beat/16)%4,root=[110,87.31,98,82.41][bar],busy=foes.length;
    if(b%8===0)sTone(95,42,.3,.55,'sine',d,musicBus);if(busy>2&&b%8===4)sNoise(.12,1800,.8,.18,'bandpass',d,musicBus);if(busy>5&&b%2===1)sNoise(.03,8000,1,.08,'highpass',d,musicBus);
    if(b%4===0||b%16===14)sTone(root,root,.35,.16,'triangle',d,musicBus);const n=[0,7,12,15,7,12,19,15][(beat+bar)%8];if(b%2===0||busy>3)sTone(root*2*2**(n/12),root*2*2**(n/12),.22,.055,'triangle',d,musicBus);
    beat++;nextT+=sp;}}

/* --- mise à jour --- */
function updHands(dt){
  if(mode==='desk'){const t=Math.tan(camera.fov*DEG/2);deskCtrl.position.set(mouseX*t*camera.aspect,mouseY*t,-1).normalize();u1.copy(deskCtrl.position);deskCtrl.quaternion.setFromUnitVectors(u2.set(0,0,-1),u1);deskCtrl.position.multiplyScalar(.7);deskCtrl.updateWorldMatrix(true,false);
    const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.KeyQ||keys.ArrowLeft?1:0);deskX+=(x*.6-deskX)*Math.min(1,dt*7);}
  for(const h of hands){
    h.ctrl.getWorldPosition(h.tip);h.ctrl.getWorldQuaternion(q1);h.dir.set(0,0,-1).applyQuaternion(q1);if(h.vr)h.tip.addScaledVector(h.dir,.22);arena.worldToLocal(h.tip);h.dir.applyQuaternion(invQ);
    h.orb.visible=mode!=='none'&&(playing()||state==='pause')&&(!h.vr||!!h.src);if(h.spell){h.age+=dt;h.halo.scale.setScalar(1.8+Math.sin(h.age*9)*.3);}
    if(h.drawing){if(h.vr&&!h.src){release(h);continue;}const st=h.stroke,l=st[st.length-1];
      if(!l)st.push(h.tip.clone());else if(l.distanceTo(h.tip)>.01&&st.length<230){const p=h.tip.clone();seg(l,p,0xd9c4ff,.009,.45,h.token);st.push(p);if(st.length%6===0)buzz(h,.12,12);}}
    if(h.shield>0){h.shield-=dt;h.sh.position.copy(h.tip).addScaledVector(h.dir,h.vr?.05:.25);u1.copy(h.sh.position).add(h.dir);arena.localToWorld(u1);h.sh.lookAt(u1);h.sh.children[0].material.opacity=h.shield<1?.08+.14*Math.abs(Math.sin(h.shield*12)):.22;if(h.shield<=0)h.sh.visible=false;}
  }
}
const invQ=new THREE.Quaternion(),tA=new V3(),tB=new V3();let deskX=0;
function enemyShot(e,sp,spread=0){centre(e);const o=u1.copy(e.c);if(e.type==='sorcier')o.y+=.6*FS;u2.set(headL.x,headL.y-.15,headL.z).sub(o).normalize();if(spread)u2.applyAxisAngle(UP,spread);shoot(o,u2.multiplyScalar(sp*(salon?.55:1)),{el:'tir',foe:true,dmg:1,r:.09,c:0xff4a6a,from:e});sTone(700,300,.2,.12,'square');}
function updFoes(dt){
  for(let i=foes.length-1;i>=0;i--){const e=foes[i],T=e.T;
    if(e.dead){if(practice)respawns.push({t:2,type:e.type,a:e.a});if(e.type==='boss')sealL.visible=false;retire(e);continue;}
    e.t+=dt;e.popT-=dt;e.sealT=(e.sealT||0)-dt;if(e.flash>0)e.flash-=dt;if(e.frozen>0)e.frozen-=dt;setMat(e,e.flash>0?M.white:e.frozen>0?M.ice:null);
    e.p.addScaledVector(e.push,dt);e.push.multiplyScalar(Math.max(0,1-dt*3.2));
    u1.set(headL.x-e.p.x,0,headL.z-e.p.z);const dist=u1.length();u1.divideScalar(dist||1);const act=e.frozen<=0&&e.push.lengthSq()<1;
    if(act&&!practice&&state==='play'){
      if(!T.range){ /* corps à corps */
        const stop=.95+T.r*FS*.5;if(dist>stop){e.wind=0;e.p.addScaledVector(u1,Math.min(T.sp*F*dt*(endless?1+wi*.02:1)*(1+li*.015),dist-stop+.001));if(e.type==='nuee'){e.p.x+=-u1.z*Math.sin(e.t*4)*1.8*F*dt;e.p.z+=u1.x*Math.sin(e.t*4)*1.8*F*dt;}}
        else{e.wind+=dt;if(e.wind>.85){e.wind=0;e.push.copy(u1).multiplyScalar(-7*F-2);wound();if(state!=='play')return;}}
      }else{const want=T.range*F;if(dist>want+.3)e.p.addScaledVector(u1,T.sp*1.7*F*dt);else{e.move-=dt;if(e.move<=0){e.move=rand(1.5,3);e.side*=-1;}const an=Math.atan2(e.p.x,-e.p.z);if(Math.abs(an)>.85)e.side=an>0?-1:1;e.p.x+=-u1.z*e.side*T.sp*F*dt;e.p.z+=u1.x*e.side*T.sp*F*dt;
          e.cd-=dt;if(e.cd<=0){e.cd=T.every*rand(.85,1.2)/(endless?1+wi*.02:1);if(e.type==='boss'){for(const s of[-.14,0,.14])enemyShot(e,4.2,s);}else enemyShot(e,e.type==='sorcier'?4.8:4.2);}}
        if(e.type==='boss'){if(e.hp<e.max*.6){e.call-=dt;if(e.call<=0&&foes.length<7){e.call=11;spawn('ombre',-46);spawn('ombre',46);}}}}
    }
    if(e.seal&&e.open>0){e.open-=dt;if(e.open<=0)newSeal(e);}
    for(let j=0;j<i;j++){const o=foes[j];if(o.dead)continue;const dx=e.p.x-o.p.x,dz=e.p.z-o.p.z,m=(T.r+o.T.r)*FS*.9,d2=dx*dx+dz*dz;if(d2<m*m&&d2>1e-6){const d=Math.sqrt(d2),k=(m-d)/d*.5*Math.min(1,dt*8);e.p.x+=dx*k;e.p.z+=dz*k;o.p.x-=dx*k;o.p.z-=dz*k;}}
    const R=Math.hypot(e.p.x,e.p.z),mx=12*F;if(R>mx){e.p.x*=mx/R;e.p.z*=mx/R;}
    e.g.position.set(e.p.x,0,e.p.z);e.g.rotation.y=Math.atan2(u1.x,u1.z);
    if(e.frozen<=0){e.b.position.y=e.type==='golem'?Math.abs(Math.sin(e.t*3))*.06:Math.sin(e.t*3)*.07;e.b.rotation.x=e.wind>0?-.5*Math.sin(Math.min(1,e.wind/.6)*Math.PI/2)+(e.wind>.7?.9:0):e.type==='ombre'?.12:0;}
    if(e.hp<e.max&&!(e.seal&&e.open<=0)){e.bar.visible=true;const k=clamp(e.hp/e.max,0,1);e.fg.scale.set(.7*k,.055,1);e.fg.position.x=-.35*(1-k);}
    if(e.seal){sealL.visible=e.open<=0;sealL.position.set(e.p.x,4.1*FS,e.p.z);sealL.scale.setScalar(FS*1.15);sealL.rotation.y=e.g.rotation.y;}
  }
}
let respawns=[];
function updShots(dt){
  tA.set(headL.x,headL.y-.25,headL.z);tB.set(headL.x,headL.y-.8,headL.z);
  for(const s of shots){if(!s.on)continue;if(s.delay>0){s.delay-=dt;continue;}s.t+=dt;s.o.copy(s.p);
    if(s.tgt&&!s.tgt.dead&&!s.foe){const sp=s.v.length();u1.copy(centre(s.tgt)).sub(s.p).normalize().multiplyScalar(sp);s.v.lerp(u1,Math.min(1,dt*6)).setLength(sp);}
    s.p.addScaledVector(s.v,dt);
    if(s.foe){
      let blocked=false;for(const h of hands){if(h.shield<=0)continue;u1.copy(h.sh.position);const n=u2.copy(h.dir),d0=u3.copy(s.o).sub(u1).dot(n),d1=u4.copy(s.p).sub(u1).dot(n);
        if(d0>=-.06&&d1<=.1){const k=clamp(d0/Math.max(d0-d1,1e-4),0,1);u5.copy(s.o).lerp(s.p,k);if(u5.distanceTo(u1)<.48){blocked=true;const e=s.from;s.foe=false;s.el='bouclier';s.dmg=4;s.c=RUNES.bouclier.c;s.t=0;s.p.copy(u5);
          if(e&&!e.dead&&foes.includes(e)){s.tgt=e;s.v.copy(centre(e)).sub(s.p).setLength(15);}else{s.tgt=null;s.v.copy(h.dir).multiplyScalar(15);}
          sTone(900,1500,.2,.25,'triangle');burst(s.p,s.c,8,2,.03,.4);buzz(h,1,110);break;}}}
      if(!blocked&&(segDist(s.o,s.p,headL,headL)<.2||segDist(s.o,s.p,tA,tB)<.23)){s.on=false;wound();if(state==='over')return;}
    }else if(s.el==='meteore'){if(s.p.y<=.15||s.t>1.5){s.p.y=.15;s.on=false;s.hit=null;boom(s);}else if(Math.random()<.6)burst(s.p,s.c,1,.5,.09,.5,0);continue;}
    else{let e=null;for(const x of foes){if(x.dead)continue;if(segDist(s.o,s.p,centre(x),x.c)<x.T.r*FS+s.r){e=x;break;}}
      if(s.el==='feu'&&Math.random()<.7)burst(s.p,s.c,1,.4,.06,.35,0);
      if(e||s.p.y<.05){s.on=false;s.hit=e;if(s.el==='feu'){if(e)hurt(e,s.dmg,'feu');boom(s);}else if(e){hurt(e,s.dmg,s.el,s.pow||1);if(s.el==='glace'&&e.type!=='boss')e.frozen=3;burst(s.p,s.c,6,2,.04,.4);}}}
    if(s.t>5||s.p.lengthSq()>700)s.on=false;
  }
}
Object.assign(K.hooks,{menu,uiActive:()=>state==='menu',
  enter(){ambience();state='menu';},exit(){salon=false;ambience();state='menu';},
  select:press,mouse(b,down){if(b===0)press(deskHand,down);},key(c,down){if(down&&c==='Escape'&&playing())menu();},
  button(h,k){if(k===4&&playing()&&h.spell){setSpell(h,null);sTone(300,200,.1,.1);}},
  update(dt){
    if(mode==='desk'){K.deskCam=true;camera.position.set(deskX,1.6,0);camera.rotation.set(K.deskPitch,0,0);}
    camera.getWorldPosition(headW);arena.updateMatrixWorld();if(playing())arena.worldToLocal(headL.copy(headW));invQ.copy(arena.quaternion).invert();
    updHands(dt);
    if(flash>0)flash=Math.max(0,flash-dt*2);tint.material.opacity=flash*.45;tint.visible=flash>0;
    for(const p of portals){const u=p.userData;u.glow=Math.max(0,u.glow-dt*1.2);p.children[1].material.color.setHex(0x2a1060).lerp(col1.set(0xd8b0ff),u.glow);p.children[0].rotation.z+=dt*(.4+u.glow*5);}
    for(const m of pops){if(!m.visible)continue;m.userData.t-=dt;m.position.y+=dt*.25;m.lookAt(headW);m.material.opacity=Math.min(1,m.userData.t/.3);if(m.userData.t<=0)m.visible=false;}
    if(state!=='pause'){
      if(playing()){comboT-=dt;if(comboT<=0)combo=0;updFoes(dt);if(playing())updShots(dt);}
      if(state==='learn'){const k=(clock.elapsedTime*.42%1)*(NP-1),p=ghostPath[Math.floor(k)];ghostDot.position.set(p[0]*.62*.36,p[1]*.62*.36,.01);}
      if(state==='play'){
        if(practice){for(const r of respawns){r.t-=dt;if(r.t<=0)spawn(r.type,r.a,6*F);}respawns=respawns.filter(r=>r.t>0);}
        else{if(queue.length){spawnT-=dt;if(spawnT<=0&&foes.length<14){const t=queue.pop();spawn(t,t==='boss'?0:pick(PA));spawnT=t==='nuee'?.45:Math.max(.7,1.7-(endless?wi*.05:li*.06));}}
          else if(!foes.length){if(!endless&&wi+1>=lv.w.length)finishLevel(true);else startWave(wi+1);}}
      }
      if(state==='over'&&endT>0){endT-=dt;if(endT<=0)showEnd();}
      drawPools(dt);
    }
    if(board.visible&&boardDirty)drawBoard();
    music();
  }});
startKit();
window.__g={castDesk(){cast(deskHand);},step(dt){K.hooks.update(dt);},hands:()=>hands,start,train,recognise,RUNES,LV,foes,shots,cast,get state(){return state},get hearts(){return hearts},get score(){return score},get wave(){return wi},get spell(){return deskHand.spell},get shield(){return deskHand.shield},
  give(id,h=hands[0]){gotRune(h,{id,q:1});},aim(e){const p=centre(e).clone();arena.localToWorld(p);p.project(camera);mouseX=p.x;mouseY=p.y;},SAVE,menu,portals,pools:()=>[segM.count,fxM.count,shM.count],info:()=>renderer.info};
