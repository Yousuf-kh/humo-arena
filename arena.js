// Сцена: модель из Blender + материалы, отражения, кресла, экраны, город
const T=THREE;T.ColorManagement.legacyMode=false;
const V=(x,y,z)=>new T.Vector3(x,y,z);
for(const B of BLOCKS){B.c=V(B.c.x,B.c.y,B.c.z);B.n=V(B.n.x,B.n.y,B.n.z)}
// ---- Материалы и помощники
const tex=(w,h,f,rx,ry)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry)}return t};
// Внутри зала свет не зависит от солнца: только карта окружения, снятая в самом зале
const hallM=[],cityM=[],IBL=T.ShaderChunk.lights_fragment_begin.replace(/NUM_(POINT|SPOT|DIR|RECT_AREA|HEMI)_LIGHTS > 0/g,'0 > 1');
const iblOnly=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',IBL)};hallM.push(m);return m};
// Блеск по реальному материалу: 1 = полностью матовый, 0 = зеркало
const ROUGH={roof:.74,plastic:.92,leather:.8,fabric:1,paint:.85,concrete:.97,parquet:.68,stone:.6,glass:.05};
const lam=(color,o={})=>iblOnly(new T.MeshStandardMaterial({color,side:2,roughness:ROUGH.paint,metalness:0,...o})),bas=(color,o={})=>new T.MeshBasicMaterial({color,side:2,...o});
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
const sun=new T.DirectionalLight('#fff1dc',2.4);sun.position.set(428,719,547);scene.add(sun); // тот же угол, что у солнца в Blender
const hdr=(m,k)=>{m.color.multiplyScalar(k);return m}; // светящиеся поверхности ярче белого: от них появляется ореол


// ================= ЛЁД, ЭКРАНЫ =================
{const D=LOW[17].d+.85;
 window.ledT=tex(2048,64,(c,w,h)=>{c.fillStyle='#ff5316';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*512;c.fillStyle='#ffb038';c.beginPath();c.moveTo(x+20,48);c.quadraticCurveTo(x+80,10,x+170,30);c.quadraticCurveTo(x+90,28,x+20,48);c.fill();c.fillStyle=i%2?'#fff':'#1a2a7a';c.font=font(54);c.textAlign='center';c.textBaseline='middle';c.fillText(['HUMO ARENA','ТАШКЕНТ','ХОККЕЙ','САМАРКАНД'][i],x+340,35)}},1,1);
 const RR=[...RING].reverse();strip(line(RR,D-.13,LF-1.02),line(RR,D-.13,LF-.04),hdr(bas('#fff',{map:ledT}),1.35),hall,.031);
 const wood=tex(1024,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffe2b0');g.addColorStop(.12,'#5a4238');g.addColorStop(1,'#17161f');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<12;i++){const x=i*85;c.fillStyle='#0c0d14';c.fillRect(x,0,5,h);if(i%3){c.fillStyle=['#e8a35c','#cf7f42','#8fa8d8'][i%3];c.globalAlpha=.55;c.fillRect(x+16,30,54,52);c.globalAlpha=1}c.fillStyle='#20222e';for(let k=0;k<3;k++)c.fillRect(x+14+k*22,88,15,30)}},1,1);
 for(const[p,q]of[[.5+GAP,4.5-GAP],[4.5+GAP,8],[0,.5-GAP]])band(22.9,LF,22.9,12.55,bas('#fff',{map:wood}),hall,us(p,q),.045);
 band(D-.02,LF,D-.02,LF+1.02,lam('#a9bccf',{transparent:true,opacity:.07,roughness:.05,depthWrite:false}),hall);band(D-.02,LF+1,D-.02,LF+1.06,lam('#e4e9f5'),hall);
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
 const scr=tex(1024,1024,(c,w,h)=>{c.fillStyle='rgb(0,96,0)';c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=`rgba(0,${rnd()<.5?60:150},0,.10)`;c.beginPath();c.ellipse(rnd()*w,rnd()*h,60+rnd()*160,30+rnd()*90,rnd()*3,0,7);c.fill()}for(let i=0;i<900;i++){c.strokeStyle=`rgba(0,${170+rnd()*85|0},0,${.15+rnd()*.4})`;c.lineWidth=.6+rnd()*1.2;c.beginPath();const a=rnd()*6.3;c.arc(rnd()*w,rnd()*h,20+rnd()*220,a,a+.25+rnd()*.8);c.stroke()}},1,1);scr.encoding=T.LinearEncoding;scr.repeat.set(3,1.3);
 const iceM=window.iceM=new T.MeshPhysicalMaterial({color:'#000',map:ice,emissive:'#fff',emissiveMap:ice,emissiveIntensity:.74,transparent:true,roughness:1,roughnessMap:scr,metalness:0,ior:1.31,clearcoat:1,clearcoatRoughness:.09,clearcoatRoughnessMap:scr,envMapIntensity:.75});hallM.push(iceM);
 iceM.onBeforeCompile=s=>{ // отражения привязаны к размерам зала, поэтому огни лежат на льду там, где они висят
  s.vertexShader='varying vec3 vWP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vWP;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>',IBL).replace('#include <envmap_physical_pars_fragment>',T.ShaderChunk.envmap_physical_pars_fragment.replace(/reflectVec = inverseTransformDirection\( reflectVec, viewMatrix \);/,'$&\n{vec3 a=(vec3(42.,24.3,25.)-vWP)/reflectVec,b=(vec3(-42.,-1.,-25.)-vWP)/reflectVec,m=max(a,b);reflectVec=normalize(vWP+reflectVec*min(min(m.x,m.y),m.z)-vec3(0.,7.,0.));}'))};
 const pl=mesh(new T.PlaneGeometry(60,26),iceM,0,.04,0,hall);pl.rotation.x=-Q;
 const ad=tex(2048,64,(c,w,h)=>{c.fillStyle='#fbfcff';c.fillRect(0,0,w,h);const A=[['HUMO ARENA','#1540b8'],['TOSHKENT','#e0402a'],['ХОККЕЙ','#1a2a5a'],['LED & MUZ','#0f7fae'],['O‘ZBEKISTON','#1540b8'],['16 ЯНВАРЯ','#e0402a'],['ТАШКЕНТ : САМАРКАНД','#1a2a5a'],['MUZ SAROYI','#0f7fae']];A.forEach(([t,k],i)=>{c.fillStyle=k;c.font=font(44);c.textAlign='center';c.textBaseline='middle';c.fillText(t,i*256+128,34,225)})},1,1);
 const R2=[...RING].reverse();strip(line(R2,0,.02),line(R2,0,1.1),bas('#fff',{map:ad}),hall,.02);strip(line(RING,.12,.02),line(RING,.12,1.1),bas('#fff',{map:ad}),hall,.02);
 band(-.01,.02,-.01,.2,bas('#ffc928'),hall);band(-.02,1.08,.14,1.14,bas('#1c4fd0'),hall);
 band(.06,1.1,.06,2.7,lam('#b9cadb',{transparent:true,opacity:.07,roughness:.04,depthWrite:false}),hall);
 const rail=lam('#d5dbf5'),gp=[];for(let s=0;s<dist(0,8,.06);s+=2.4){const p=P(walk(0,s,.06),.06);gp.push([p.x,1.9,p.z,Math.atan2(p.nx,p.nz)])}inst(new T.BoxGeometry(.05,1.6,.05),rail,gp,hall);
 for(const k of[-1,1]){const red=lam('#e0303a');for(const z of[-.92,.92])box(.1,1.22,.1,red,26*k,.61,z,hall);box(.1,.1,1.94,red,26*k,1.22,0,hall);const n=new T.LineSegments(new T.WireframeGeometry(new T.BoxGeometry(1,1.2,1.84,5,6,9)),new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.6}));n.position.set(26.5*k,.6,0);hall.add(n)}
 for(const x of[-8,8]){box(11,1.1,.12,lam('#1c44c9'),x,.55,14.4,hall);box(10.6,.4,.5,lam('#ff6a1f'),x,.45,15.2,hall)}
 // медиакуб
 window.poster=(c,w,h)=>{c.fillStyle='#0d2fae';c.fillRect(0,0,w,h);c.fillStyle='#ff6a1f';for(let i=0;i<3;i++){c.beginPath();c.moveTo(0,h*(.2+i*.16));c.lineTo(w*(.2-i*.04),h*(.26+i*.15));c.lineTo(w*(.17-i*.04),h*(.35+i*.15));c.lineTo(0,h*(.31+i*.16));c.fill()}c.fillStyle='#3d7bff';for(let i=0;i<3;i++){c.beginPath();c.moveTo(w,h*(.2+i*.16));c.lineTo(w*(.8+i*.04),h*(.26+i*.15));c.lineTo(w*(.83+i*.04),h*(.35+i*.15));c.lineTo(w,h*(.31+i*.16));c.fill()}
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=font(h*.09);c.fillText('СУББОТА, 16 ЯНВАРЯ',w/2,h*.1);c.font=font(h*.25);c.fillText('ТАШКЕНТ',w/2,h*.31,w*.62);c.fillText('САМАРКАНД',w/2,h*.55,w*.62);c.fillStyle='#ff6a1f';c.fillRect(0,h*.74,w,h*.26);c.fillStyle='#fff';c.font=font(h*.2);c.fillText('19:00',w/2,h*.885)};
 window.postT=tex(768,480,poster);const pm=hdr(bas('#fff',{map:postT}),1.45),nm=bas('#fff',{map:tex(512,96,(c,w,h)=>{c.fillStyle='#ff6a1f';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font=font(80);c.textAlign='center';c.textBaseline='middle';c.fillText('HUMO ARENA',w/2,h/2+5)})});

 window.cube=new T.Group();hall.add(cube);const rr=(w,h)=>{const s=new T.Shape(),r=1.1,x=w/2;s.moveTo(-x+r,-x);s.lineTo(x-r,-x);s.quadraticCurveTo(x,-x,x,-x+r);s.lineTo(x,x-r);s.quadraticCurveTo(x,x,x-r,x);s.lineTo(-x+r,x);s.quadraticCurveTo(-x,x,-x,x-r);s.lineTo(-x,-x+r);s.quadraticCurveTo(-x,-x,-x+r,-x);return new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3,curveSegments:8}).rotateX(-Q)};
 const bl=lam('#1b43d6');mesh(rr(7.4,.9),bl,0,2.5,0,cube);mesh(rr(6.1,5.3),lam('#15193a'),0,-2.75,0,cube);mesh(rr(6.4,.5),bl,0,-3.3,0,cube);mesh(rr(4.4,.8),lam('#0f1124'),0,-4.4,0,cube);
 for(let i=0;i<4;i++){const y=i*Q,s=Math.sin(y),c=Math.cos(y);for(const[w,h,m,py,r]of[[5.2,3.9,pm,.45,3.2],[5.2,1,nm,-2.05,3.2]]){const o=mesh(new T.PlaneGeometry(w,h),m,s*r,py,c*r,cube);o.rotation.y=y}for(const e of[-1,1]){const o=box(.45,5.2,.14,bl,s*3.16+c*e*2.86,-.1,c*3.16-s*e*2.86,cube);o.rotation.y=y}}
 cube.position.y=17.5}

// ---- Кресла: лёгкая модель для всей чаши и подробная для выбранного блока
function join(gs){const o=new T.BufferGeometry();gs=gs.map(g=>g.index?g.toNonIndexed():g);for(const k of['position','normal']){const n=gs.reduce((a,g)=>a+g.attributes[k].array.length,0),A=new Float32Array(n);let i=0;for(const g of gs){A.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}o.setAttribute(k,new T.BufferAttribute(A,3))}return o}
const bx=(w,h,d,x,y,z,rx=0)=>{const g=new T.BoxGeometry(w,h,d);if(rx)g.rotateX(rx);return g.translate(x,y,z)};
const rbox=(w,h,d,r,x,y,z,rx=0)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.015,bevelThickness:.02,bevelSegments:2,curveSegments:4}).translate(0,0,-d/2);if(rx)g.rotateX(rx);return g.translate(x,y,z)};
const loG=join([bx(.45,.07,.42,0,.43,.02),bx(.45,.46,.06,0,.68,-.21,-.15)]);
const hiG=join([rbox(.45,.42,.05,.08,0,.44,.03,-Q+.08),rbox(.45,.46,.045,.09,0,.7,-.22,-.16),bx(.05,.42,.3,0,.21,-.05),bx(.3,.04,.05,0,.3,-.18)]);
const seatM=iblOnly(new T.MeshStandardMaterial({color:'#fff',roughness:ROUGH.plastic})),lo=new T.InstancedMesh(loG,seatM,SEATS.length),hi=new T.InstancedMesh(hiG,seatM,700);
const seatMat=s=>{O.position.set(s.x,s.y,s.z);O.rotation.set(0,s.r,0);O.scale.set(1,1,1);O.updateMatrix();return O.matrix};
SEATS.forEach((s,i)=>{lo.setMatrixAt(i,seatMat(s));lo.setColorAt(i,new T.Color('#1d3f96'))});for(let i=0;i<700;i++)hi.setColorAt(i,new T.Color('#fff'));hi.count=0;lo.frustumCulled=hi.frustumCulled=false;hall.add(lo,hi);


// ================= ГОРОД =================
const egg=(a,o)=>{const f=(x,z)=>{const u=(x+28)/96,w=57*(1-.22*Math.max(0,-u)**1.5);return Math.abs(u)**2.4+Math.abs(z/w)**2.4<1};let l=0,h=200;for(let i=0;i<24;i++){const m=(l+h)/2;f(-6+Math.cos(a)*m,Math.sin(a)*m)?l=m:h=m}return[-6+Math.cos(a)*(l+o),Math.sin(a)*(l+o)]};
const ROAD=[[-330,168],[-150,150],[20,146],[160,160],[330,190]],roadZ=x=>{for(let i=1;i<ROAD.length;i++)if(x<=ROAD[i][0]){const a=ROAD[i-1],b=ROAD[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return 190};
const TREES=[],CARS=[];
{const far=tex(512,512,(c,w)=>{c.fillStyle='#7b7f86';c.fillRect(0,0,w,w);c.fillStyle='#64784f';for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.fillRect(i*128+18,j*128+18,98,98);},12,12);
 const dayM=window.dayM=[],farN=tex(512,512,(c,w)=>{c.fillStyle='#0a0d15';c.fillRect(0,0,w,w);c.fillStyle='#070c0a';for(let i=0;i<4;i++)for(let j=0;j<4;j++)c.fillRect(i*128+18,j*128+18,98,98);c.fillStyle='#ffc27a';for(let i=0;i<w;i+=32)for(let j=0;j<4;j++){c.fillRect(i,j*128+7,2,2);c.fillRect(j*128+7,i,2,2)}},12,12);
 const fm=bas('#fff',{map:far});dayM.push([fm,farN,far]);mesh(new T.PlaneGeometry(3000,3000),fm,0,-.6,0,city).rotation.x=-Q;
 const pz=mesh(new T.PlaneGeometry(600,600),bas('#fff',{map:window.plazaT}),-20,-.05,0,city);pz.rotation.x=-Q;
 const facade=(nx,ny,b)=>tex(nx*32,ny*32,(c,w,h)=>{c.fillStyle=b;c.fillRect(0,0,w,h);for(let j=0;j<ny;j++){c.fillStyle='#0000001c';c.fillRect(0,j*32,w,3);for(let i=0;i<nx;i++){c.fillStyle=['#3d4c5e','#4b5d72','#33414f'][(i*7+j*13)%3];c.fillRect(i*32+7,j*32+8,18,19);c.fillStyle='#ffffff40';c.fillRect(i*32+7,j*32+8,18,2);c.fillStyle='#00000030';c.fillRect(i*32+7,j*32+27,18,2)}}});
 const lit=(nx,ny)=>tex(nx*32,ny*32,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(rnd()>.34)continue;c.fillStyle=['#ffc873','#ffdca0','#ffb45c','#dfe8ff'][Math.floor(rnd()*3.4)];c.globalAlpha=.35+rnd()*.65;c.fillRect(i*32+7,j*32+8,18,19);c.globalAlpha=1}});
 for(const[nx,ny,w,h,d,b,roof,n]of[[12,5,38,15,13,'#a7a6b4','#8a5a58',210],[8,7,24,24,16,'#b3b0b8','#707a94',150],[7,13,20,42,18,'#9aa4bd','#6d7a9c',46]]){const L=[];let g=0;while(L.length<n&&g++<9000){const x=(Math.floor(rnd()*30)-15)*46+rnd()*8,z=(Math.floor(rnd()*30)-15)*46+rnd()*8;if(Math.abs(x+20)<195&&z>-150&&z<215||z>150&&z<440&&Math.abs(x)<210||Math.hypot(x,z)>700||Math.abs(x+212)<30||Math.abs(x-182)<30||Math.abs(z-roadZ(x))<34)continue;const s=.8+rnd()*.5;L.push([x,h*s/2-.5,z,rnd()<.5?0:Q,1,s,1])}const m=new T.MeshStandardMaterial({map:facade(nx,ny,{'#a7a6b4':'#b9ae9c','#b3b0b8':'#c4baa8','#9aa4bd':'#a3adb8'}[b]),emissiveMap:lit(nx,ny),emissive:'#fff',roughness:.8}),r=new T.MeshStandardMaterial({color:{'#8a5a58':'#7d4a3f'}[roof]||'#7c8088',roughness:.9});cityM.push(m,r);window.litM=(window.litM||[]).concat(m);inst(new T.BoxGeometry(w,h,d),[m,m,r,r,m,m],L,city)}
 dayM.push([pz.material,pz.material.map,window.plazaD]);
 window.skyM=mesh(new T.SphereGeometry(1500,24,24),bas('#fff',{map:window.skyN,fog:false,side:1}),0,0,0,scene);dayM.push([skyM.material,window.skyN,window.skyD]);
 for(let i=0;i<900&&TREES.length<340;i++){const a=rnd()*6.283,o=54+rnd()*130,p=egg(a,o);if(p[1]>60&&p[1]<131&&p[0]>-135&&p[0]<118||Math.abs(p[1]-roadZ(p[0]))<20||Math.abs(p[0]+210)<15||Math.abs(p[0]-181)<15||Math.abs(p[1]+145)<15||Math.abs(p[0]+158)<18&&Math.abs(p[1]+30)<46||Math.abs(p[0]-140)<48&&Math.abs(p[1]+95)<20)continue;const s=.9+rnd()*.9;TREES.push([p[0],0,p[1],rnd()*6,s,s,s])}
 for(let x=-190;x<180;x+=9){const s=1+rnd()*.4;TREES.push([x,0,roadZ(x)-19,rnd()*6,s,s,s])}for(let x=-104;x<100;x+=15)TREES.push([x,0,124,rnd()*6,.85,.85,.85]);
 for(let i=0;i<22;i++)CARS.push({x:-320+rnd()*640,d:i%2?1:-1,l:i%4<2?3.5:10,v:9+rnd()*6});
 // синяя вывеска на стене, буквы повторяют изгиб фасада
 const at=x=>{let b=null;for(let t=.02;t<3.12;t+=.002){const e=egg(t,0);if(!b||Math.abs(e[0]-x)<Math.abs(b[0]-x))b=e}return b};
 const sm=x=>{const t=Math.max(0,Math.min(1,(x+125)/135));return 15.5+8.5*t*t*(3-2*t)},row=t=>[...Array(25)].map((_,i)=>{const e=at(-68+36*i/24),k=.915+.085*Math.sin(t*Q)**.85,H=sm(e[0])-14.2;return[-6+(e[0]+6)*k,11.6+H*t,e[1]*k+.22]});
 const sm_=window.signM=bas('#fff',{transparent:true,map:tex(1024,170,(c,w,h)=>{c.font=font(175);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#1450e0';c.shadowColor='#6fa0ff';c.shadowBlur=12;c.fillText('HUMO ARENA',w/2,h/2+8,980)})});
 for(let j=0;j<8;j++){const A=row(.12+.8*j/8),B=row(.12+.8*(j+1)/8);let L=0;for(let i=1;i<25;i++)L+=Math.hypot(A[i][0]-A[i-1][0],A[i][2]-A[i-1][2]);const o=strip(A,B,sm_,city,1/L),u=o.geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,(j+u.getY(i))/8)}}

// ================= ПРИЁМ МОДЕЛИ ИЗ BLENDER =================
let arenaM=[];const dayG=[],nightO=[];let glassM=null,treeM=null,shellMs=[];let petals=[],petalM=[],cars=null,headL=null;
const shellU=(()=>{const W=1024,H=512,PX=64,PY=128,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},[c1,g1]=mk(),[c2,g2]=mk(),[c3,g3]=mk(),A=g1.createImageData(W,H),N=g2.createImageData(W,H),M=g3.createImageData(W,H);
 const r=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=x/PX|0,j=y/PY|0,u=x%PX,v=y%PY,p=(y*W+x)*4,seam=u<4?-.8:u<9?.8:0,lap=v<3?1:0;
  const wx=Math.sin(u/PX*6.283+r(i,j,1)*6)*.05+(r(i,j,2)-.5)*.11+Math.sin(v/PY*12.57+r(i,j,3)*6)*.02,wy=Math.sin(v/PY*6.283+r(i,j,4)*6)*.045+(r(i,j,5)-.5)*.07;
  N.data[p]=128+127*Math.max(-1,Math.min(1,seam+wx));N.data[p+1]=128+127*(wy+(lap?.45:0));N.data[p+2]=seam?170:255;
  const t=.80+(r(i,j,6)-.5)*.035-(seam<0?.26:0)-(lap?.14:0)+(r(x>>1,y>>5,8)-.5)*.02,q=Math.max(0,Math.min(1,t))*255;A.data[p]=q*.985;A.data[p+1]=q*.995;A.data[p+2]=q;
  const ro=ROUGH.roof+(r(i,j,7)-.5)*.05+(r(x>>2,y>>6,9)-.5)*.03;M.data[p+1]=ro*255;M.data[p+2]=(seam<0?.7:.97)*255;A.data[p+3]=N.data[p+3]=M.data[p+3]=255}
 g1.putImageData(A,0,0);g2.putImageData(N,0,0);g3.putImageData(M,0,0);
 const f=(c,s)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/16,1/4);t.anisotropy=16;if(s)t.encoding=T.sRGBEncoding;return t};return{m:f(c1,1),n:f(c2),r:f(c3)}})();
const glowU={value:1},bakeU={value:1};
const tint=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=vec4(color.rgb*mix(vec3(1.),instanceColor.rgb,color.a),1.);')};return m};
function attach(gltf){const lut=new Uint16Array(256).map((_,i)=>{const c=i/255;return Math.round(65535*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4))}),N={};
 gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh)return;const c=o.geometry.attributes.color,s=c.isInterleavedBufferAttribute?null:c.array,A=new Uint16Array(c.count*4);for(let i=0;i<c.count;i++){for(let k=0;k<3;k++)A[i*4+k]=lut[s[i*4+k]];A[i*4+3]=s[i*4+3]*257}const E=new T.BufferAttribute(A,4,true);o.geometry.setAttribute('color',E);const dy=o.geometry.attributes._day;if(dy){const D=new Uint16Array(dy.count*4),r=dy.array;for(let i=0;i<dy.count;i++){for(let k=0;k<3;k++)D[i*4+k]=lut[r[i*4+k]];D[i*4+3]=65535}o.geometry.deleteAttribute('_day');dayG.push([o.geometry,E,new T.BufferAttribute(D,4,true)])}N[o.name]=o});
 const flat=()=>new T.MeshBasicMaterial({vertexColors:true}),opaque=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vColor.rgb;')};return m};
 // металл отражает настоящее небо и город; из Blender приходят затенение (альфа) и свет ночных ламп (цвет)
 const sh=(o={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,color:'#c4c9cd',metalness:.66,roughness:.88,map:shellU.m,normalMap:shellU.n,normalScale:new T.Vector2(.3,.3),roughnessMap:shellU.r,envMapIntensity:1.05,side:2,...o});m.onBeforeCompile=s=>{s.uniforms.uGlow=glowU;s.fragmentShader='uniform float uGlow;\n'+s.fragmentShader.replace('#include <color_fragment>','totalEmissiveRadiance+=vColor.rgb*uGlow;').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.3,1.,vColor.a);reflectedLight.indirectSpecular*=mix(.5,1.,vColor.a);')};shellMs.push(m);cityM.push(m);return m};
 // бетон и белые «крылья»: рассеянный свет запечён, блик от окружения живой
 const baked=(o={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:ROUGH.concrete,metalness:0,envMapIntensity:.6,...o});m.onBeforeCompile=s=>{s.uniforms.uBake=bakeU;s.fragmentShader='uniform float uBake;\n'+s.fragmentShader.replace('#include <color_fragment>','totalEmissiveRadiance+=vColor.rgb*uBake;diffuseColor.rgb=vec3(0.);').replace('#include <lights_fragment_begin>',IBL)};cityM.push(m);return m};
 const put=(n,m,g)=>{const o=N[n];o.material=m;g.add(o);return o};
 put('bowl',opaque(flat()),hall).material.color.setScalar(.74);put('ceil',opaque(flat()),ceil);put('ext',baked(),city);put('wall',sh(),city);put('roof',sh(),city);put('soffit',sh({metalness:.4}),city);put('louver',baked({roughness:ROUGH.roof}),city);
 const gt=tex(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffdca6');g.addColorStop(.5,'#c98f56');g.addColorStop(1,'#6d5a55');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#2b2f3a';c.fillRect(0,0,3,h);c.fillRect(0,0,w,3);c.fillStyle='#fff4d8';c.fillRect(14,18,10,4);c.fillRect(42,18,10,4)},1,1);
 const gm=new T.MeshPhysicalMaterial({color:'#6d7f8e',emissiveMap:gt,emissive:'#fff',metalness:.85,roughness:.06,side:2});cityM.push(gm);put('glass',gm,city);glassM=gm;
 petalM=[];for(let i=0;i<8;i++){const m=sh({transparent:true}),g=new T.Group();g.userData.a=(i+.5)/8*Math.PI*2;g.add(N['lid'+i]);N['lid'+i].material=m;lid.add(g);petals.push(g);petalM.push(m)}
 const many=(n,L,cols,g,mul,mo)=>{const o=new T.InstancedMesh(N[n].geometry,(m=>{cityM.push(m);return tint(m)})(new T.MeshStandardMaterial({vertexColors:true,color:mul,...mo})),L.length);o.frustumCulled=false;L.forEach((a,i)=>{O.position.set(a[0],a[1],a[2]);O.rotation.set(0,a[3]||0,0);O.scale.set(a[4]||1,a[5]||1,a[6]||1);O.updateMatrix();o.setMatrixAt(i,O.matrix);o.setColorAt(i,new T.Color(cols[i%cols.length]))});g.add(o);return o};
 treeM=many('tree',TREES,['#fff'],city,'#b9cfa0',{roughness:1}).material;
 cars=many('car',CARS.map(()=>[0,0,0]),['#e9ebf0','#2a2d36','#9aa0ab','#b03028','#24469a','#f2f2f2'],city,'#fff',{roughness:.22,metalness:.35});headL=glows(CARS.map(()=>[0,0,0]),'#ffedc0',5,city);
 glows(PTS.ceil,'#f2f5ff',1.7,ceil).material.opacity=.55;window.lampM=hdr(bas('#fff'),5);inst(new T.BoxGeometry(.46,.06,.46),lampM,PTS.ceil,ceil);
 nightO.push(headL,glows(PTS.post,'#ffd9a0',6,city),glows(PTS.mast.map(p=>[p[0],26.7,p[1]]),'#fff1d4',9,city));const u=glows(PTS.nose,'#ffcf98',7,city);u.material.opacity=.3;nightO.push(u);arenaM=['wall','roof','soffit','louver','glass',...[0,1,2,3,4,5,6,7].map(i=>'lid'+i)].map(n=>N[n])}
// ---- два настоящих времени суток
const LIT={night:{fog:'#0a0f1c',den:.34,exp:1.05,sun:0},day:{fog:'#bdd0e4',den:.13,exp:.85,sun:1.7}};let envD=null,envN=null;
function setDay(day){for(const[g,e,d]of dayG)g.setAttribute('color',day?d:e);for(const[m,e,d]of dayM)m.map=day?d:e;for(const o of nightO)o.visible=!day;
 const L=day?LIT.day:LIT.night;sun.intensity=L.sun;scene.fog.color.set(L.fog);glowU.value=day?0:.85;bakeU.value=day?.78:1;dayM.find(d=>d[2]===window.plazaD)[0].color.setScalar(day?.74:1);for(const m of cityM)m.envMap=day?envD:envN;for(const m of litM)m.emissiveIntensity=day?0:1.25;glassM.emissiveIntensity=day?.05:1.15;skyM.material.color.setScalar(day?.98:1);signM.color.setScalar(day?1:2.2)}
// Снимок окружения с точки в самой сцене: то, что реально вокруг, попадает в отражения
function capture(rend,p,size,hide,extra,floor){const old=hide.map(o=>o.visible),den=scene.fog.density;scene.fog.density=0;hide.forEach(o=>o.visible=false);const g=new T.Group();for(const[w,h,x,y,z,c,k]of extra){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:2,fog:false}));m.position.set(p.x+x,p.y+y,p.z+z);m.lookAt(p);g.add(m)}if(floor){const m=new T.Mesh(new T.PlaneGeometry(250,170),new T.MeshBasicMaterial({color:new T.Color(floor[0]).multiplyScalar(floor[1]),fog:false}));m.rotation.x=-Q;m.position.set(-15,13,20);g.add(m)}scene.add(g);
 const rt=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType}),cc=new T.CubeCamera(.2,3000,rt);cc.position.copy(p);scene.add(cc);cc.updateMatrixWorld(true);cc.update(rend,scene);scene.remove(cc,g);const pm=new T.PMREMGenerator(rend),e=pm.fromCubemap(rt.texture).texture;pm.dispose();rt.dispose();hide.forEach((o,i)=>o.visible=old[i]);scene.fog.density=den;return e}
function captureAll(rend){const shell=arenaM.filter(o=>o.name!=='glass'),v=[hall.visible,ceil.visible,city.visible,lid.visible],P0=V(-10,46,25);
 hall.visible=ceil.visible=false;city.visible=true;
 setDay(true);envD=capture(rend,P0,512,[...shell,lid],[],['#c2bcb0',.62]);setDay(false);
 // ночью форму металла рисуют длинные полосы прожекторов и холодный свет сверху
 envN=capture(rend,P0,512,[...shell,lid],[[210,3.2,-10,62,95,'#cfe0ff',2.6],[150,2.2,20,95,40,'#dbe8ff',1.7],[120,3,-60,40,-110,'#ffd2a0',1.3],[8,60,150,30,20,'#a9c6ff',1]],['#a06a3a',.22]);
 hall.visible=ceil.visible=true;city.visible=lid.visible=false;const e=capture(rend,V(0,7,0),512,[],[]);for(const m of hallM){m.envMap=e;m.envMapIntensity*=2;m.needsUpdate=true}
 [hall.visible,ceil.visible,city.visible,lid.visible]=v}
function animate(t){if(cars&&city.visible){const h=headL.geometry.attributes.position;CARS.forEach((c,i)=>{const x=((c.x+c.d*c.v*t+320)%640+640)%640-320,z=roadZ(x)+c.l*(c.d>0?1:-1);O.position.set(x,0,z);O.rotation.set(0,c.d>0?Q-.05:-Q-.05,0);O.scale.set(1,1,1);O.updateMatrix();cars.setMatrixAt(i,O.matrix);h.setXYZ(i,x+c.d*2.6,.8,z)});cars.instanceMatrix.needsUpdate=h.needsUpdate=true}}
let clkS=-1;function clock(t){const s=Math.floor(t);if(s===clkS)return;clkS=s;const c=clkC.getContext('2d'),r=1200-s%1200;c.fillStyle='#fbfbff';c.fillRect(0,0,512,256);c.fillStyle='#d8262e';c.font=font(150);c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.floor(r/60)).padStart(2,'0')+':'+String(r%60).padStart(2,'0'),256,105);c.fillStyle='#16307c';c.font=font(62);c.fillText('ТАШКЕНТ 2 : 1 САМАРКАНД',256,212,480);clkT.needsUpdate=true}
// ================= VIP-ЛОЖИ =================
const LODGES=[];
const chairG=join([rbox(.62,.6,.14,.07,0,.5,.08,-Q),rbox(.62,.82,.13,.09,0,.95,-.27,-.14),rbox(.5,.2,.1,.05,0,1.24,-.24,-.14),bx(.5,.3,.45,0,.28,0),bx(.66,.05,.62,0,.05,0)]);
const armG=join([rbox(.1,.55,.05,.04,-.38,.72,.02,-Q),rbox(.1,.55,.05,.04,.38,.72,.02,-Q),bx(.07,.45,.4,-.38,.5,-.02),bx(.07,.45,.4,.38,.5,-.02)]);
{const wood=tex(512,512,(c,w)=>{c.fillStyle='#a8623c';c.fillRect(0,0,w,w);for(let i=0;i<8;i++){c.fillStyle=['#b56d44','#9c5936','#ab6640','#a05f3a'][i%4];c.fillRect(0,i*64,w,62);for(let k=0;k<14;k++){c.fillStyle='#6b382030';c.fillRect(rnd()*w,i*64+rnd()*60,80+rnd()*200,1.5)}c.fillStyle='#5a2f1c';c.fillRect((i*197)%w,i*64,2,62)}},4,1.4);
 const slat=tex(256,64,(c,w,h)=>{for(let x=0;x<w;x+=16){c.fillStyle='#b66f48';c.fillRect(x,0,11,h);c.fillStyle='#d28d62';c.fillRect(x,0,2,h);c.fillStyle='#5d3022';c.fillRect(x+11,0,5,h)}},12,1);
 const shelf=tex(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff6e0');g.addColorStop(1,'#ffd79a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let j=0;j<3;j++){for(let i=0;i<26;i++){c.fillStyle=['#5a2b20','#2d5a3c','#a8501f','#c9a23f','#7a2432'][Math.floor(rnd()*5)];const q=30+rnd()*18;c.fillRect(12+i*19,76+j*82-q,10,q);c.fillRect(15+i*19,66+j*82-q,4,12)}c.fillStyle='#4a2a22';c.fillRect(0,76+j*82,w,7)}});
 const cream=bas('#d9c8ba'),stone=lam('#f4ece4',{roughness:ROUGH.stone}),sofa=lam('#e6cdb8',{roughness:ROUGH.fabric}),ora=lam('#f07a30',{roughness:ROUGH.leather}),blk=lam('#2a2c44'),blu=lam('#2653dd',{emissive:'#10246b'});
 for(const[name,tr,side,ent]of[['Центральная ложа','C',-1,3],['Ложа «Восток»','A',1,1]]){const g=new T.Group();g.position.set(0,LF,side*(HW+R0+18.9));g.rotation.y=side<0?0:Math.PI;hall.add(g);
  box(26,.3,8.4,blk,0,-.17,-4.2,g);const fl=mesh(new T.PlaneGeometry(26,5.4),lam('#fff',{map:wood,roughness:ROUGH.parquet}),0,.0,-5.7,g);fl.rotation.x=-Q;const cp=mesh(new T.PlaneGeometry(26,3),bas('#30365f'),0,.0,-1.5,g);cp.rotation.x=-Q;
  mesh(new T.PlaneGeometry(26,3.2),bas('#fff',{map:slat}),0,1.6,-8.35,g);for(const x of[-13,13]){const w=mesh(new T.PlaneGeometry(8.4,3.2),cream,x,1.6,-4.2,g);w.rotation.y=Q}
  const ct=tex(512,170,(c,w,h)=>{const q=c.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e2d2cc');q.addColorStop(.55,'#f7ebe2');q.addColorStop(1,'#d9c5bd');c.fillStyle=q;c.fillRect(0,0,w,h);c.fillStyle='#fffdf5';c.fillRect(0,96,w,7)});const ce=mesh(new T.PlaneGeometry(26,8.4),bas('#fff',{map:ct}),0,2.95,-4.2,g);ce.rotation.x=Q;
  const sp=[];for(let x=-11.5;x<=11.5;x+=2.3)for(const z of[-1.2,-5,-7.4])sp.push([x,2.9,z]);glows(sp,'#ffe6bd',.4,g).material.opacity=.5;inst(new T.CylinderGeometry(.1,.1,.03,12),hdr(bas('#ffe9c8'),3),sp.map(p=>[p[0],2.93,p[2]]),g);
  const tv=mesh(new T.PlaneGeometry(3.3,2.06),bas('#fff',{map:postT}),-5,1.7,-8.28,g);box(3.5,2.25,.06,blk,-5,1.7,-8.33,g);
  // бар
  mesh(new T.PlaneGeometry(4.4,2),bas('#fff',{map:shelf}),3,1.75,-8.28,g);box(4.8,.95,.6,blk,3,.47,-8,g);box(4.9,.06,.7,stone,3,.97,-8,g);
  const cw=mesh(new T.BoxGeometry(11,1.02,.5),bas('#fff',{map:slat}),1.5,.51,-3.75,g);box(11.3,.08,.85,stone,1.5,1.07,-3.75,g);
  const st=[];for(let i=0;i<11;i++)st.push([-3.5+i,.78,-4.75]);inst(new T.BoxGeometry(.42,.12,.42),ora,st,g);inst(new T.BoxGeometry(.42,.34,.06),ora,st.map(p=>[p[0],1.02,-4.95]),g);const lgz=[];for(const p of st)for(const a of[-.17,.17])for(const b of[-.17,.17])lgz.push([p[0]+a,.37,p[2]+b]);inst(new T.BoxGeometry(.03,.74,.03),blk,lgz,g);
  // диваны, столики, растения
  const so=(x,z,ry)=>{const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry;g.add(s);const add=(q)=>s.add(new T.Mesh(q,sofa));add(rbox(2.3,.85,.28,.12,0,.36,0,-Q));add(rbox(2.3,.6,.2,.12,0,.68,-.42,-.12));add(rbox(.24,.85,.5,.08,-1.2,.42,0,-Q));add(rbox(.24,.85,.5,.08,1.2,.42,0,-Q));s.add(new T.Mesh(rbox(.45,.4,.12,.08,-.7,.72,-.18,-.3),blu));s.add(new T.Mesh(rbox(.42,.38,.12,.08,.75,.7,-.18,-.3),ora))};
  so(-9.6,-7.3,0);so(-11.8,-4.9,Q);so(9.8,-7.3,0);so(11.9,-4.9,-Q);
  for(const x of[-9.3,9.3]){mesh(new T.CylinderGeometry(.62,.62,.05,32),stone,x,.46,-5.2,g);mesh(new T.CylinderGeometry(.05,.05,.44,10),blk,x,.23,-5.2,g);mesh(new T.CylinderGeometry(.32,.32,.03,24),blk,x,.02,-5.2,g);mesh(new T.CylinderGeometry(.05,.06,.3,10),lam('#2f7a4c'),x-.1,.63,-5.1,g);for(const q of[.15,.32])mesh(new T.CylinderGeometry(.045,.03,.16,10),lam('#dfeeff',{transparent:true,opacity:.35,roughness:ROUGH.glass}),x+q,.57,-5.3,g);
   mesh(new T.CylinderGeometry(.25,.18,.5,14),stone,x*1.33,.25,-7.9,g);for(let i=0;i<9;i++){const l=mesh(new T.ConeGeometry(.09,1.3,4),lam('#3f8a5a',{emissive:'#123020'}),x*1.33,1,-7.9,g);l.rotation.set(Math.sin(i*.7)*.5,0,Math.cos(i*.7)*.5)}}
  // стекло и поручень
  box(26,.06,.08,lam('#e8ecff'),0,1,-.05,g);mesh(new T.PlaneGeometry(26,.9),lam('#8fa3b8',{transparent:true,opacity:.05,roughness:ROUGH.glass,depthWrite:false}),0,.5,-.05,g);inst(new T.BoxGeometry(.05,1,.05),lam('#e8ecff'),[...Array(11)].map((_,i)=>[-13+i*2.6,.5,-.05]),g);
  box(12,.32,1.35,lam('#3a4070'),0,.15,-2.5,g);
  const ch=[];for(let r=0;r<2;r++)for(let i=0;i<10-r;i++)ch.push({l:LODGES.length,row:r+1,num:i+1,x:(i-(9-r)/2)*1.02,y:r*.31,z:-1.15-r*1.3,taken:rnd()<.35});
  const cm=new T.InstancedMesh(chairG,iblOnly(new T.MeshStandardMaterial({color:'#fff',roughness:ROUGH.leather})),ch.length);ch.forEach((c,i)=>{O.position.set(c.x,c.y,c.z);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();cm.setMatrixAt(i,O.matrix);cm.setColorAt(i,new T.Color('#33364f'))});cm.frustumCulled=false;g.add(cm);inst(armG,lam('#8d5236',{emissive:'#2a1408'}),ch.map(c=>[c.x,c.y,c.z]),g);
  g.updateMatrixWorld(true);const w=(x,y,z)=>g.localToWorld(V(x,y,z));ch.forEach(c=>c.w=w(c.x,c.y+.6,c.z));
  LODGES.push({name,tr,ent,g,ch,cm,price:900000,w,views:[['У двери',w(-11.9,1.75,-7.4),w(4,.6,1)],['Диван',w(-8,1.35,-3.2),w(-4.6,1.35,-8.3)],['Бар',w(8.6,1.75,-5.5),w(-9,.9,-6.6)],['У стекла',w(0,1.65,-.35),V(0,1.5,0)]]})}}
