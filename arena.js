// Сцена: модель из Blender (arena.glb) + то, что меняется на лету: кресла, экраны, игроки, город
const T=THREE;T.ColorManagement.legacyMode=false;
const V=(x,y,z)=>new T.Vector3(x,y,z);
for(const B of BLOCKS){B.c=V(B.c.x,B.c.y,B.c.z);B.n=V(B.n.x,B.n.y,B.n.z)}
// ---- Материалы и помощники
const tex=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
const lam=(color,o={})=>new T.MeshLambertMaterial({color,side:2,...o}),bas=(color,o={})=>new T.MeshBasicMaterial({color,side:2,...o});
const FONT="800 %px 'Sofia Sans Extra Condensed',Impact,sans-serif",font=n=>FONT.replace('%',n);
function strip(pa,pb,m,g,um=1){ // лента между двумя линиями точек [x,y,z]
  const v=[],uv=[],ix=[];let l=0;pa.forEach((a,i)=>{const b=pb[i];if(i)l+=Math.hypot(a[0]-pa[i-1][0],a[2]-pa[i-1][2]);v.push(...a,...b);uv.push(l*um,0,l*um,1);if(i){const k=i*2;ix.push(k-2,k,k-1,k,k+1,k-1)}});
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.setIndex(ix);q.computeVertexNormals();const o=new T.Mesh(q,m);g.add(o);return o}
const line=(U,d,y)=>U.map(u=>{const p=P(u===8?7.99999:u,d);return[p.x,y,p.z]});
const RING=us(0,8);const band=(d1,y1,d2,y2,m,g,U=RING,um=1)=>strip(line(U,d1,y1),line(U,d2,y2),m,g,um);
const mesh=(g,m,x,y,z,p)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const box=(w,h,d,m,x,y,z,p)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const O=new T.Object3D();
function inst(geo,m,list,g){const o=new T.InstancedMesh(geo,m,list.length);list.forEach((a,i)=>{O.position.set(a[0],a[1],a[2]);O.rotation.set(0,a[3]||0,0);O.scale.set(a[4]||1,a[5]||1,a[6]||1);O.updateMatrix();o.setMatrixAt(i,O.matrix)});o.frustumCulled=false;g.add(o);return o}
const glowTex=tex(64,64,(c)=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.25,'#ffffff90');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)});
function glows(pts,color,size,g){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));const o=new T.Points(q,new T.PointsMaterial({color,size,map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));g.add(o);return o}

const scene=new T.Scene();scene.fog=new T.FogExp2('#7f8fc4',.0016);
const hall=new T.Group(),city=new T.Group(),lid=new T.Group(),ceil=new T.Group();scene.add(hall,city,lid,ceil);
const hemi=new T.HemisphereLight('#dfe8ff','#7d88a8',.95),sun=new T.DirectionalLight('#fff0e6',.55);sun.position.set(60,90,70);scene.add(hemi,sun);


// ================= ЛЁД, ЭКРАНЫ =================
{const D=LOW[17].d+.85;
 window.ledT=tex(2048,64,(c,w,h)=>{c.fillStyle='#ff5316';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*512;c.fillStyle='#ffb038';c.beginPath();c.moveTo(x+20,48);c.quadraticCurveTo(x+80,10,x+170,30);c.quadraticCurveTo(x+90,28,x+20,48);c.fill();c.fillStyle=i%2?'#fff':'#1a2a7a';c.font=font(54);c.textAlign='center';c.textBaseline='middle';c.fillText(['HUMO ARENA','ТАШКЕНТ','ХОККЕЙ','САМАРКАНД'][i],x+340,35)}},1,1);
 const RR=[...RING].reverse();strip(line(RR,D-.13,LF-1.02),line(RR,D-.13,LF-.04),bas('#fff',{map:ledT}),hall,.031);
 const wood=tex(1024,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe2b0');g.addColorStop(.12,'#5a4238');g.addColorStop(1,'#17161f');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<12;i++){const x=i*85;c.fillStyle='#0c0d14';c.fillRect(x,0,5,h);if(i%3){c.fillStyle=['#e8a35c','#cf7f42','#8fa8d8'][i%3];c.globalAlpha=.55;c.fillRect(x+16,30,54,52);c.globalAlpha=1}c.fillStyle='#20222e';for(let k=0;k<3;k++)c.fillRect(x+14+k*22,88,15,30)}},1,1);
 for(const[p,q]of[[.5+GAP,4.5-GAP],[4.5+GAP,8],[0,.5-GAP]])band(22.9,LF,22.9,12.55,bas('#fff',{map:wood}),hall,us(p,q),.045);
 band(D-.02,LF,D-.02,LF+1.02,lam('#cfe0ff',{transparent:true,opacity:.16,depthWrite:false}),hall);band(D-.02,LF+1,D-.02,LF+1.06,lam('#e4e9f5'),hall);
 const sp=[];for(let s=0;s<dist(0,8,20);s+=2.6){const p=P(walk(0,s,20),20);sp.push([p.x,12.45,p.z])}glows(sp,'#ffd9a0',1,hall);
 // табло на стенах над верхним ярусом
 window.clkC=document.createElement('canvas');clkC.width=512;clkC.height=256;window.clkT=new T.CanvasTexture(clkC);clkT.encoding=T.sRGBEncoding;
 for(const u of[1.5,3.5,5.5,7.5]){const p=P(u,26.6),o=mesh(new T.PlaneGeometry(7,3.5),bas('#fff',{map:clkT}),p.x,21.6,p.z,hall);o.rotation.y=Math.atan2(-p.nx,-p.nz);const b=box(7.3,3.8,.15,lam('#20232c'),p.x+p.nx*.12,21.6,p.z+p.nz*.12,hall);b.rotation.y=o.rotation.y}
 // лёд
 const ice=tex(2048,888,(c,w,h)=>{const k=w/60,X=x=>(x+30)*k,Z=z=>(z+13)*k;const g=c.createRadialGradient(w/2,h/2,60,w/2,h/2,w*.6);g.addColorStop(0,'#fff');g.addColorStop(1,'#dfe8ff');c.beginPath();const r=8.5*k;c.moveTo(r,0);c.arcTo(w,0,w,h,r);c.arcTo(w,h,0,h,r);c.arcTo(0,h,0,0,r);c.arcTo(0,0,w,0,r);c.fillStyle=g;c.fill();c.clip();
  const bar=(x,q,l)=>{c.fillStyle=l;c.fillRect(X(x)-q/2,0,q,h)};bar(-8.6,12,'#1c44c9');bar(8.6,12,'#1c44c9');bar(-26,4,'#d8313b');bar(26,4,'#d8313b');c.fillStyle='#d8313b';for(let y=0;y<h;y+=34)c.fillRect(w/2-6,y,12,22);
  const o=(x,z,q,l,f,a=0,b=7)=>{c.beginPath();c.arc(X(x),Z(z),q*k,a,b);c.strokeStyle=c.fillStyle=l;c.lineWidth=4;f?c.fill():c.stroke()};o(0,0,4.5,'#1c44c9');for(const x of[-20,20])for(const z of[-7,7]){o(x,z,4.5,'#d8313b');o(x,z,.32,'#d8313b',1)}for(const x of[-7,7])for(const z of[-7,7])o(x,z,.32,'#d8313b',1);
  o(-26,0,1.8,'#9ed8f5',1,-Q,Q);o(26,0,1.8,'#9ed8f5',1,Q,3*Q);
  c.textAlign='center';c.textBaseline='middle';c.font=font(80);c.fillStyle='#fff';c.fillRect(w/2-140,h/2-42,280,84);c.fillStyle='#12349f';c.fillText('HUMO ARENA',w/2,h/2+4,270);c.fillStyle='#1c44c9aa';c.font=font(110);c.save();c.translate(X(-14.3),h/2);c.fillText('TOSHKENT',0,0,300);c.restore();c.fillText('ТАШКЕНТ',X(14.3),h/2,300);
  c.strokeStyle='#b8c8ee40';c.lineWidth=1.5;for(let i=0;i<260;i++){const x=rnd()*w,y=rnd()*h,a=rnd()*6;c.beginPath();c.arc(x,y,30+rnd()*120,a,a+.7);c.stroke()}});
 const pl=mesh(new T.PlaneGeometry(60,26),bas('#fff',{map:ice,transparent:true}),0,.04,0,hall);pl.rotation.x=-Q;
 const ad=tex(2048,64,(c,w,h)=>{c.fillStyle='#fbfcff';c.fillRect(0,0,w,h);const A=[['HUMO ARENA','#1540b8'],['TOSHKENT','#e0402a'],['ХОККЕЙ','#1a2a5a'],['LED & MUZ','#0f7fae'],['O‘ZBEKISTON','#1540b8'],['16 ЯНВАРЯ','#e0402a'],['ТАШКЕНТ : САМАРКАНД','#1a2a5a'],['MUZ SAROYI','#0f7fae']];A.forEach(([t,k],i)=>{c.fillStyle=k;c.font=font(44);c.textAlign='center';c.textBaseline='middle';c.fillText(t,i*256+128,34,225)})},1,1);
 const R2=[...RING].reverse();strip(line(R2,0,.02),line(R2,0,1.1),bas('#fff',{map:ad}),hall,.02);strip(line(RING,.12,.02),line(RING,.12,1.1),bas('#fff',{map:ad}),hall,.02);
 band(-.01,.02,-.01,.2,bas('#ffc928'),hall);band(-.02,1.08,.14,1.14,bas('#1c4fd0'),hall);
 band(.06,1.1,.06,2.7,lam('#e4eeff',{transparent:true,opacity:.13,depthWrite:false}),hall);
 const rail=lam('#d5dbf5'),gp=[];for(let s=0;s<dist(0,8,.06);s+=2.4){const p=P(walk(0,s,.06),.06);gp.push([p.x,1.9,p.z,Math.atan2(p.nx,p.nz)])}inst(new T.BoxGeometry(.05,1.6,.05),rail,gp,hall);
 for(const k of[-1,1]){const red=lam('#e0303a');for(const z of[-.92,.92])box(.1,1.22,.1,red,26*k,.61,z,hall);box(.1,.1,1.94,red,26*k,1.22,0,hall);const n=new T.LineSegments(new T.WireframeGeometry(new T.BoxGeometry(1,1.2,1.84,5,6,9)),new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.6}));n.position.set(26.5*k,.6,0);hall.add(n)}
 for(const x of[-8,8]){box(11,1.1,.12,lam('#1c44c9'),x,.55,14.4,hall);box(10.6,.4,.5,lam('#ff6a1f'),x,.45,15.2,hall)}
 // медиакуб
 window.poster=(c,w,h)=>{c.fillStyle='#0d2fae';c.fillRect(0,0,w,h);c.fillStyle='#ff6a1f';for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,h*(.2+i*.16));c.lineTo(w*(.2-i*.04),h*(.26+i*.15));c.lineTo(w*(.17-i*.04),h*(.35+i*.15));c.lineTo(0,h*(.31+i*.16));c.fill()}c.fillStyle='#3d7bff';for(let i=0;i<3;i++){c.beginPath();c.moveTo(w,h*(.2+i*.16));c.lineTo(w*(.8+i*.04),h*(.26+i*.15));c.lineTo(w*(.83+i*.04),h*(.35+i*.15));c.lineTo(w,h*(.31+i*.16));c.fill()}
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=font(h*.09);c.fillText('СУББОТА, 16 ЯНВАРЯ',w/2,h*.1);c.font=font(h*.25);c.fillText('ТАШКЕНТ',w/2,h*.31,w*.62);c.fillText('САМАРКАНД',w/2,h*.55,w*.62);c.fillStyle='#ff6a1f';c.fillRect(0,h*.74,w,h*.26);c.fillStyle='#fff';c.font=font(h*.2);c.fillText('19:00',w/2,h*.885)};
 window.postT=tex(768,480,poster);const pm=bas('#fff',{map:postT}),nm=bas('#fff',{map:tex(512,96,(c,w,h)=>{c.fillStyle='#ff6a1f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=font(80);c.textAlign='center';c.textBaseline='middle';c.fillText('HUMO ARENA',w/2,h/2+5)})});

 window.cube=new T.Group();hall.add(cube);const rr=(w,h)=>{const s=new T.Shape(),r=1.1,x=w/2;s.moveTo(-x+r,-x);s.lineTo(x-r,-x);s.quadraticCurveTo(x,-x,x,-x+r);s.lineTo(x,x-r);s.quadraticCurveTo(x,x,x-r,x);s.lineTo(-x+r,x);s.quadraticCurveTo(-x,x,-x,x-r);s.lineTo(-x,-x+r);s.quadraticCurveTo(-x,-x,-x+r,-x);return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3,curveSegments:8}).rotateX(-Q)};
 const bl=lam('#1b43d6',{emissive:'#0a1c70'});mesh(rr(7.4,.9),bl,0,2.5,0,cube);mesh(rr(6.1,5.3),lam('#15193a'),0,-2.75,0,cube);mesh(rr(6.4,.5),bl,0,-3.3,0,cube);mesh(rr(4.4,.8),lam('#0f1124'),0,-4.4,0,cube);
 for(let i=0;i<4;i++){const y=i*Q,s=Math.sin(y),c=Math.cos(y);for(const[w,h,m,py,r]of[[5.2,3.9,pm,.45,3.2],[5.2,1,nm,-2.05,3.2]]){const o=mesh(new T.PlaneGeometry(w,h),m,s*r,py,c*r,cube);o.rotation.y=y}for(const e of[-1,1]){const o=box(.45,5.2,.14,bl,s*3.16+c*e*2.86,-.1,c*3.16-s*e*2.86,cube);o.rotation.y=y}}
 cube.position.y=17.5}

// ---- Кресла: лёгкая модель для всей чаши и подробная для выбранного блока
function join(gs){const o=new T.BufferGeometry();gs=gs.map(g=>g.index?g.toNonIndexed():g);for(const k of['position','normal']){const n=gs.reduce((a,g)=>a+g.attributes[k].array.length,0),A=new Float32Array(n);let i=0;for(const g of gs){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(A,3))}return o}
const bx=(w,h,d,x,y,z,rx=0)=>{const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);return g.translate(x,y,z)};
const rbox=(w,h,d,r,x,y,z,rx=0)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.015,bevelThickness:.02,bevelSegments:2,curveSegments:4}).translate(0,0,-d/2);if(rx)g.rotateX(rx);return g.translate(x,y,z)};
const loG=join([bx(.45,.07,.42,0,.43,.02),bx(.45,.46,.06,0,.68,-.21,-.15)]);
const hiG=join([rbox(.45,.42,.05,.08,0,.44,.03,-Q+.08),rbox(.45,.46,.045,.09,0,.7,-.22,-.16),bx(.05,.42,.3,0,.21,-.05),bx(.3,.04,.05,0,.3,-.18)]);
const seatM=new T.MeshLambertMaterial({color:'#fff'}),lo=new T.InstancedMesh(loG,seatM,SEATS.length),hi=new T.InstancedMesh(hiG,seatM,700);
const seatMat=s=>{O.position.set(s.x,s.y,s.z);O.rotation.set(0,s.r,0);O.scale.set(1,1,1);O.updateMatrix();return O.matrix};
SEATS.forEach((s,i)=>{lo.setMatrixAt(i,seatMat(s));lo.setColorAt(i,new T.Color('#1d3f96'))});for(let i=0;i<700;i++)hi.setColorAt(i,new T.Color('#fff'));hi.count=0;lo.frustumCulled=hi.frustumCulled=false;hall.add(lo,hi);


// ================= ГОРОД =================
const egg=(a,o)=>{const f=(x,z)=>{const u=(x+28)/96,w=57*(1-.22*Math.max(0,-u)**1.5);return Math.abs(u)**2.4+Math.abs(z/w)**2.4<1};let l=0,h=200;for(let i=0;i<24;i++){const m=(l+h)/2;f(-6+Math.cos(a)*m,Math.sin(a)*m)?l=m:h=m}return[-6+Math.cos(a)*(l+o),Math.sin(a)*(l+o)]};
const ROAD=[[-330,168],[-150,150],[20,146],[160,160],[330,190]],roadZ=x=>{for(let i=1;i<ROAD.length;i++)if(x<=ROAD[i][0]){const a=ROAD[i-1],b=ROAD[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 190};
const TREES=[],CARS=[];
{const far=tex(512,512,(c,w)=>{c.fillStyle='#4a5a78';c.fillRect(0,0,w,w);c.fillStyle='#43604f';for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.fillRect(i*128+18,j*128+18,98,98);c.fillStyle='#ffd9a0';for(let i=0;i<w;i+=32)for(let j=0;j<4;j++){c.fillRect(i,j*128+7,3,3);c.fillRect(j*128+7,i,3,3)}},12,12);
 mesh(new T.PlaneGeometry(3000,3000),bas('#fff',{map:far}),0,-.6,0,city).rotation.x=-Q;
 const pz=mesh(new T.PlaneGeometry(600,600),bas('#fff',{map:window.plazaT}),-20,-.05,0,city);pz.rotation.x=-Q;
 const dayM=window.dayM=[];const win=(nx,ny,b,day)=>tex(nx*16,ny*16,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=day?1:rnd();c.fillStyle=day?((i*7+j*13)%5?'#5b7391':'#8aa3bf'):q<.42?['#ffe0a0','#ffc873','#fff0cc'][Math.floor(rnd()*3)]:'#465070';c.fillRect(i*16+4,j*16+4,8,9)}});
 for(const[nx,ny,w,h,d,b,roof,n]of[[12,5,38,15,13,'#a7a6b4','#8a5a58',210],[8,7,24,24,16,'#b3b0b8','#707a94',150],[7,13,20,42,18,'#9aa4bd','#6d7a9c',46]]){const L=[];let g=0;while(L.length<n&&g++<9000){const x=(Math.floor(rnd()*30)-15)*46+rnd()*8,z=(Math.floor(rnd()*30)-15)*46+rnd()*8;if(Math.abs(x+20)<195&&z>-150&&z<215||Math.hypot(x,z)>700||Math.abs(x+212)<30||Math.abs(x-182)<30||Math.abs(z-roadZ(x))<34)continue;const s=.8+rnd()*.5;L.push([x,h*s/2-.5,z,rnd()<.5?0:Q,1,s,1])}const m=bas('#fff',{map:win(nx,ny,b)}),r=bas(roof);dayM.push([m,m.map,win(nx,ny,{'#a7a6b4':'#e6e0d4','#b3b0b8':'#efe9de','#9aa4bd':'#cfd9e6'}[b],1)]);inst(new T.BoxGeometry(w,h,d),[m,m,r,r,m,m],L,city)}
 const sky=tex(16,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16306e');g.addColorStop(.3,'#3f6bb4');g.addColorStop(.44,'#93abd6');g.addColorStop(.485,'#f3c6a2');g.addColorStop(.5,'#f6b98a');g.addColorStop(.52,'#7f8fc4');g.addColorStop(1,'#7f8fc4');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const skyD=tex(16,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2f74cf');g.addColorStop(.3,'#6aa6e6');g.addColorStop(.47,'#c3dcf3');g.addColorStop(.5,'#dfeaf5');g.addColorStop(.52,'#bccfe3');g.addColorStop(1,'#bccfe3');c.fillStyle=g;c.fillRect(0,0,w,h)});dayM.push([pz.material,pz.material.map,window.plazaD]);
 window.skyM=mesh(new T.SphereGeometry(1500,24,24),bas('#fff',{map:sky,fog:false,side:1}),0,0,0,scene);dayM.push([skyM.material,sky,skyD]);
 for(let i=0;i<900&&TREES.length<340;i++){const a=rnd()*6.283,o=54+rnd()*130,p=egg(a,o);if(p[1]>60&&p[1]<131&&p[0]>-135&&p[0]<118||Math.abs(p[1]-roadZ(p[0]))<20||Math.abs(p[0]+210)<15||Math.abs(p[0]-181)<15||Math.abs(p[1]+145)<15||Math.abs(p[0]+158)<18&&Math.abs(p[1]+30)<46||Math.abs(p[0]-140)<48&&Math.abs(p[1]+95)<20)continue;const s=.9+rnd()*.9;TREES.push([p[0],0,p[1],rnd()*6,s,s,s])}
 for(let x=-190;x<180;x+=9){const s=1+rnd()*.4;TREES.push([x,0,roadZ(x)-19,rnd()*6,s,s,s])}for(let x=-104;x<100;x+=15)TREES.push([x,0,124,rnd()*6,.85,.85,.85]);
 for(let i=0;i<22;i++)CARS.push({x:-320+rnd()*640,d:i%2?1:-1,l:i%4<2?3.5:10,v:9+rnd()*6});
 // синяя вывеска на стене, буквы повторяют изгиб фасада
 const at=x=>{let b=null;for(let t=.02;t<3.12;t+=.002){const e=egg(t,0);if(!b||Math.abs(e[0]-x)<Math.abs(b[0]-x))b=e}return b};
 const sm=x=>{const t=Math.max(0,Math.min(1,(x+125)/135));return 15.5+8.5*t*t*(3-2*t)},row=t=>[...Array(25)].map((_,i)=>{const e=at(-68+36*i/24),k=.915+.085*Math.sin(t*Q)**.85,H=sm(e[0])-14.2;return[-6+(e[0]+6)*k,11.6+H*t,e[1]*k+.22]});
 const sm_=bas('#fff',{transparent:true,map:tex(1024,170,(c,w,h)=>{c.font=font(175);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1450e0';c.shadowColor='#6fa0ff';c.shadowBlur=12;c.fillText('HUMO ARENA',w/2,h/2+8,980)})});
 for(let j=0;j<8;j++){const A=row(.12+.8*j/8),B=row(.12+.8*(j+1)/8);let L=0;for(let i=1;i<25;i++)L+=Math.hypot(A[i][0]-A[i-1][0],A[i][2]-A[i-1][2]);const o=strip(A,B,sm_,city,1/L),u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(j+u.getY(i))/8)}}

// ================= ПРИЁМ МОДЕЛИ ИЗ BLENDER =================
let arenaM=[];const dayG=[],nightO=[];let glassM=null,treeM=null,shellMs=[];let petals=[],petalM=[],cars=null,headL=null;
let shellEnv=null;const shellU=(()=>{ // нормали и цвет фальцев металлической кровли
 const c=document.createElement('canvas');c.width=64;c.height=8;const g=c.getContext('2d');for(let x=0;x<64;x++){const n=x<5?-.75:x<10?.75:0;g.fillStyle=`rgb(${128+n*120|0},128,${n?190:255})`;g.fillRect(x,0,1,8)}const n=new T.CanvasTexture(c);n.wrapS=n.wrapT=1000;n.anisotropy=8;
 const m=tex(64,64,(c)=>{c.fillStyle='#fff';c.fillRect(0,0,64,64);c.fillStyle='#8d939e';c.fillRect(0,0,4,64);c.fillStyle='#d5d8de';c.fillRect(10,0,3,64);c.fillStyle='#c9ccd2';c.fillRect(0,0,64,2)},1,1);return{n,m}})();
const tint=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=vec4(color.rgb*mix(vec3(1.),instanceColor.rgb,color.a),1.);')};return m};
function attach(gltf,env){shellEnv=env;const lut=new Uint16Array(256).map((_,i)=>{const c=i/255;return Math.round(65535*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))}),N={};
 gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh)return;const c=o.geometry.attributes.color,s=c.isInterleavedBufferAttribute?null:c.array,A=new Uint16Array(c.count*4);for(let i=0;i<c.count;i++){for(let k=0;k<3;k++)A[i*4+k]=lut[s[i*4+k]];A[i*4+3]=s[i*4+3]?65535:0}const E=new T.BufferAttribute(A,4,true);o.geometry.setAttribute('color',E);const dy=o.geometry.attributes._day;if(dy){const D=new Uint16Array(dy.count*4),r=dy.array;for(let i=0;i<dy.count;i++){for(let k=0;k<3;k++)D[i*4+k]=lut[r[i*4+k]];D[i*4+3]=65535}o.geometry.deleteAttribute('_day');dayG.push([o.geometry,E,new T.BufferAttribute(D,4,true)])}N[o.name]=o});
 const flat=()=>new T.MeshBasicMaterial({vertexColors:true}),opaque=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;')};return m};
 const sh=(o={})=>(m=>{shellMs.push(m);return opaque(m)})(new T.MeshStandardMaterial({vertexColors:true,color:'#ffffff',metalness:.8,roughness:.34,envMap:env,envMapIntensity:1.15,normalMap:shellU.n,normalScale:new T.Vector2(.55,.55),map:shellU.m,side:2,...o}));
 const put=(n,m,g)=>{const o=N[n];o.material=m;g.add(o);return o};
 put('bowl',opaque(flat()),hall);put('ceil',opaque(flat()),ceil);put('ext',opaque(flat()),city);put('wall',sh(),city);put('roof',sh(),city);put('soffit',sh({metalness:.4}),city);put('louver',opaque(flat()),city);
 const gt=tex(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffdca6');g.addColorStop(.5,'#c98f56');g.addColorStop(1,'#6d5a55');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2b2f3a';c.fillRect(0,0,3,h);c.fillRect(0,0,w,3);c.fillStyle='#fff4d8';c.fillRect(14,18,10,4);c.fillRect(42,18,10,4)},1,1);
 const gm=new T.MeshStandardMaterial({map:gt,emissiveMap:gt,emissive:'#fff',emissiveIntensity:.75,metalness:.5,roughness:.08,envMap:env,envMapIntensity:.6,side:2});put('glass',gm,city);glassM=gm;
 petalM=[];for(let i=0;i<8;i++){const m=sh({transparent:true}),g=new T.Group();g.userData.a=(i+.5)/8*Math.PI*2;g.add(N['lid'+i]);N['lid'+i].material=m;lid.add(g);petals.push(g);petalM.push(m)}
 const many=(n,L,cols,g,mul='#fff')=>{const o=new T.InstancedMesh(N[n].geometry,tint(new T.MeshBasicMaterial({vertexColors:true,color:mul})),L.length);o.frustumCulled=false;L.forEach((a,i)=>{O.position.set(a[0],a[1],a[2]);O.rotation.set(0,a[3]||0,0);O.scale.set(a[4]||1,a[5]||1,a[6]||1);O.updateMatrix();o.setMatrixAt(i,O.matrix);o.setColorAt(i,new T.Color(cols[i%cols.length]))});g.add(o);return o};
 treeM=many('tree',TREES,['#fff'],city,'#9fb0b8').material;
 cars=many('car',CARS.map(()=>[0,0,0]),['#e9ebf0','#2a2d36','#9aa0ab','#b03028','#24469a','#f2f2f2'],city,'#c4cbe0');headL=glows(CARS.map(()=>[0,0,0]),'#ffedc0',5,city);
 glows(PTS.ceil,'#f2f5ff',2.6,ceil);inst(new T.BoxGeometry(.46,.06,.46),bas('#fff'),PTS.ceil,ceil);
 nightO.push(headL,glows(PTS.post,'#ffd9a0',6,city),glows(PTS.mast.map(p=>[p[0],26.7,p[1]]),'#fff1d4',16,city));const u=glows(PTS.nose,'#ffcf98',7,city);u.material.opacity=.3;nightO.push(u);arenaM=['wall','roof','soffit','louver','glass',...[0,1,2,3,4,5,6,7].map(i=>'lid'+i)].map(n=>N[n])}
function setDay(day,envE,envD){for(const[g,e,d]of dayG)g.setAttribute('color',day?d:e);for(const[m,e,d]of dayM){m.map=day?d:e}for(const o of nightO)o.visible=!day;for(const m of shellMs)m.envMap=day?envD:envE;glassM.envMap=day?envD:envE;glassM.emissiveIntensity=day?.06:.75;glassM.envMapIntensity=day?1.1:.6;glassM.color.set(day?'#5d7186':'#ffffff');treeM.color.set(day?'#e9f2dc':'#9fb0b8');cars.material.color.set(day?'#ffffff':'#c4cbe0');scene.fog.color.set(day?'#bccfe3':'#7f8fc4')}
function animate(t){if(cars&&city.visible){const h=headL.geometry.attributes.position;CARS.forEach((c,i)=>{const x=((c.x+c.d*c.v*t+320)%640+640)%640-320,z=roadZ(x)+c.l*(c.d>0?1:-1);O.position.set(x,0,z);O.rotation.set(0,c.d>0?Q-.05:-Q-.05,0);O.scale.set(1,1,1);O.updateMatrix();cars.setMatrixAt(i,O.matrix);h.setXYZ(i,x+c.d*2.6,.8,z)});cars.instanceMatrix.needsUpdate=h.needsUpdate=true}}
let clkS=-1;function clock(t){const s=Math.floor(t);if(s===clkS)return;clkS=s;const c=clkC.getContext('2d'),r=1200-s%1200;c.fillStyle='#fbfbff';c.fillRect(0,0,512,256);c.fillStyle='#d8262e';c.font=font(150);c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0'),256,105);c.fillStyle='#16307c';c.font=font(62);c.fillText('ТАШКЕНТ 2 : 1 САМАРКАНД',256,212,480);clkT.needsUpdate=true}
function makeEnv(rend,day){const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(100,32,32),new T.MeshBasicMaterial({map:tex(16,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,day?'#7fa8d8':'#8f9db8');g.addColorStop(.35,day?'#c3d3e6':'#b4bccb');g.addColorStop(.47,day?'#eef4fa':'#f0d9c6');g.addColorStop(.5,day?'#f4f6f8':'#f6c79c');g.addColorStop(.54,'#6d717c');g.addColorStop(1,'#565a64');c.fillStyle=g;c.fillRect(0,0,w,h)}),side:1})));const add=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};add(120,14,0,34,80,'#eaf1ff',2.2);add(120,8,0,60,30,'#ffffff',2.6);add(60,30,-80,14,10,day?'#ffffff':'#ffbd86',2);add(90,16,40,50,-70,'#dfe9ff',1.6);const p=new T.PMREMGenerator(rend),e=p.fromScene(s,.03).texture;p.dispose();return e}

// ================= VIP-ЛОЖИ =================
const LODGES=[];
const chairG=join([rbox(.62,.6,.14,.07,0,.5,.08,-Q),rbox(.62,.82,.13,.09,0,.95,-.27,-.14),rbox(.5,.2,.1,.05,0,1.24,-.24,-.14),bx(.5,.3,.45,0,.28,0),bx(.66,.05,.62,0,.05,0)]);
const armG=join([rbox(.1,.55,.05,.04,-.38,.72,.02,-Q),rbox(.1,.55,.05,.04,.38,.72,.02,-Q),bx(.07,.45,.4,-.38,.5,-.02),bx(.07,.45,.4,.38,.5,-.02)]);
{const wood=tex(512,512,(c,w)=>{c.fillStyle='#a8623c';c.fillRect(0,0,w,w);for(let i=0;i<8;i++){c.fillStyle=['#b56d44','#9c5936','#ab6640','#a05f3a'][i%4];c.fillRect(0,i*64,w,62);for(let k=0;k<14;k++){c.fillStyle='#6b382030';c.fillRect(rnd()*w,i*64+rnd()*60,80+rnd()*200,1.5)}c.fillStyle='#5a2f1c';c.fillRect((i*197)%w,i*64,2,62)}},4,1.4);
 const slat=tex(256,64,(c,w,h)=>{for(let x=0;x<w;x+=16){c.fillStyle='#b66f48';c.fillRect(x,0,11,h);c.fillStyle='#d28d62';c.fillRect(x,0,2,h);c.fillStyle='#5d3022';c.fillRect(x+11,0,5,h)}},12,1);
 const shelf=tex(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff6e0');g.addColorStop(1,'#ffd79a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let j=0;j<3;j++){for(let i=0;i<26;i++){c.fillStyle=['#5a2b20','#2d5a3c','#a8501f','#c9a23f','#7a2432'][Math.floor(rnd()*5)];const q=30+rnd()*18;c.fillRect(12+i*19,76+j*82-q,10,q);c.fillRect(15+i*19,66+j*82-q,4,12)}c.fillStyle='#4a2a22';c.fillRect(0,76+j*82,w,7)}});
 const cream=bas('#f3e6dc'),stone=bas('#fff7f0'),sofa=lam('#e6cdb8',{emissive:'#5a4636'}),ora=lam('#f07a30',{emissive:'#6b2a08'}),blk=lam('#2a2c44'),blu=lam('#2653dd',{emissive:'#10246b'});
 for(const[name,tr,side,ent]of[['Центральная ложа','C',-1,3],['Ложа «Восток»','A',1,1]]){const g=new T.Group();g.position.set(0,LF,side*(HW+R0+18.9));g.rotation.y=side<0?0:Math.PI;hall.add(g);
  box(26,.3,8.4,blk,0,-.17,-4.2,g);const fl=mesh(new T.PlaneGeometry(26,5.4),bas('#fff',{map:wood}),0,.0,-5.7,g);fl.rotation.x=-Q;const cp=mesh(new T.PlaneGeometry(26,3),bas('#30365f'),0,.0,-1.5,g);cp.rotation.x=-Q;
  mesh(new T.PlaneGeometry(26,3.2),bas('#fff',{map:slat}),0,1.6,-8.35,g);for(const x of[-13,13]){const w=mesh(new T.PlaneGeometry(8.4,3.2),cream,x,1.6,-4.2,g);w.rotation.y=Q}
  const ct=tex(512,170,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e2d2cc');q.addColorStop(.55,'#f7ebe2');q.addColorStop(1,'#d9c5bd');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#fffdf5';c.fillRect(0,96,w,7)});const ce=mesh(new T.PlaneGeometry(26,8.4),bas('#fff',{map:ct}),0,2.95,-4.2,g);ce.rotation.x=Q;
  const sp=[];for(let x=-11.5;x<=11.5;x+=2.3)for(const z of[-1.2,-5,-7.4])sp.push([x,2.9,z]);glows(sp,'#fff0d0',.55,g);inst(new T.CylinderGeometry(.1,.1,.03,12),bas('#fff'),sp.map(p=>[p[0],2.93,p[2]]),g);
  const tv=mesh(new T.PlaneGeometry(3.3,2.06),bas('#fff',{map:postT}),-5,1.7,-8.28,g);box(3.5,2.25,.06,blk,-5,1.7,-8.33,g);
  // бар
  mesh(new T.PlaneGeometry(4.4,2),bas('#fff',{map:shelf}),3,1.75,-8.28,g);box(4.8,.95,.6,blk,3,.47,-8,g);box(4.9,.06,.7,stone,3,.97,-8,g);
  const cw=mesh(new T.BoxGeometry(11,1.02,.5),bas('#fff',{map:slat}),1.5,.51,-3.75,g);box(11.3,.08,.85,stone,1.5,1.07,-3.75,g);
  const st=[];for(let i=0;i<11;i++)st.push([-3.5+i,.78,-4.75]);inst(new T.BoxGeometry(.42,.12,.42),ora,st,g);inst(new T.BoxGeometry(.42,.34,.06),ora,st.map(p=>[p[0],1.02,-4.95]),g);const lgz=[];for(const p of st)for(const a of[-.17,.17])for(const b of[-.17,.17])lgz.push([p[0]+a,.37,p[2]+b]);inst(new T.BoxGeometry(.03,.74,.03),blk,lgz,g);
  // диваны, столики, растения
  const so=(x,z,ry)=>{const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);const add=(q)=>s.add(new T.Mesh(q,sofa));add(rbox(2.3,.85,.28,.12,0,.36,0,-Q));add(rbox(2.3,.6,.2,.12,0,.68,-.42,-.12));add(rbox(.24,.85,.5,.08,-1.2,.42,0,-Q));add(rbox(.24,.85,.5,.08,1.2,.42,0,-Q));s.add(new T.Mesh(rbox(.45,.4,.12,.08,-.7,.72,-.18,-.3),blu));s.add(new T.Mesh(rbox(.42,.38,.12,.08,.75,.7,-.18,-.3),ora))};
  so(-9.6,-7.3,0);so(-11.8,-4.9,Q);so(9.8,-7.3,0);so(11.9,-4.9,-Q);
  for(const x of[-9.3,9.3]){mesh(new T.CylinderGeometry(.62,.62,.05,32),stone,x,.46,-5.2,g);mesh(new T.CylinderGeometry(.05,.05,.44,10),blk,x,.23,-5.2,g);mesh(new T.CylinderGeometry(.32,.32,.03,24),blk,x,.02,-5.2,g);mesh(new T.CylinderGeometry(.05,.06,.3,10),lam('#2f7a4c'),x-.1,.63,-5.1,g);for(const q of[.15,.32])mesh(new T.CylinderGeometry(.045,.03,.16,10),lam('#dfeeff',{transparent:true,opacity:.6}),x+q,.57,-5.3,g);
   mesh(new T.CylinderGeometry(.25,.18,.5,14),stone,x*1.33,.25,-7.9,g);for(let i=0;i<9;i++){const l=mesh(new T.ConeGeometry(.09,1.3,4),lam('#3f8a5a',{emissive:'#123020'}),x*1.33,1,-7.9,g);l.rotation.set(Math.sin(i*.7)*.5,0,Math.cos(i*.7)*.5)}}
  // стекло и поручень
  box(26,.06,.08,lam('#e8ecff'),0,1,-.05,g);mesh(new T.PlaneGeometry(26,.9),lam('#cfe0ff',{transparent:true,opacity:.12,depthWrite:false}),0,.5,-.05,g);inst(new T.BoxGeometry(.05,1,.05),lam('#e8ecff'),[...Array(11)].map((_,i)=>[-13+i*2.6,.5,-.05]),g);
  box(12,.32,1.35,lam('#3a4070'),0,.15,-2.5,g);
  const ch=[];for(let r=0;r<2;r++)for(let i=0;i<10-r;i++)ch.push({l:LODGES.length,row:r+1,num:i+1,x:(i-(9-r)/2)*1.02,y:r*.31,z:-1.15-r*1.3,taken:rnd()<.35});
  const cm=new T.InstancedMesh(chairG,new T.MeshLambertMaterial({color:'#fff',emissive:'#26283a'}),ch.length);ch.forEach((c,i)=>{O.position.set(c.x,c.y,c.z);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();cm.setMatrixAt(i,O.matrix);cm.setColorAt(i,new T.Color('#33364f'))});cm.frustumCulled=false;g.add(cm);inst(armG,lam('#8d5236',{emissive:'#2a1408'}),ch.map(c=>[c.x,c.y,c.z]),g);
  g.updateMatrixWorld(true);const w=(x,y,z)=>g.localToWorld(V(x,y,z));ch.forEach(c=>c.w=w(c.x,c.y+.6,c.z));
  LODGES.push({name,tr,ent,g,ch,cm,price:900000,w,views:[['У двери',w(-11.9,1.75,-7.4),w(4,.6,1)],['Диван',w(-8,1.35,-3.2),w(-4.6,1.35,-8.3)],['Бар',w(8.6,1.75,-5.5),w(-9,.9,-6.6)],['У стекла',w(0,1.65,-.35),V(0,1.5,0)]]})}}
