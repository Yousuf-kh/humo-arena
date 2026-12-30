// Интерфейс и сценарий: снаружи → арена → трибуна → блок → место, VIP-ложи, корзина, день и ночь
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('canvas-container'),rend=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});FX.init(rend);
let dpr=Math.min(devicePixelRatio,2);const cam=new T.PerspectiveCamera(45,1,.08,3000),look=V(0,0,0);
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' сум';
const TR={A:.5,D:2.5,C:4.5,B:6.5};
// st: out снаружи, home арена, trib трибуна, block блок, seat вид с места, vip ложа, chairs кресла ложи, chair вид с кресла
const S={st:'out',tr:null,b:null,seat:null,l:0,ch:null,tab:0,evening:true},cart=new Map();
let mode='orbit',fly=null,open=0,openTo=0,hover=null,yaw=0,pitch=0,lim=null,labels=[],vt=0,vp=0,prevSt='out',vel=V(0,0,0),lastP=V(0,0,0),exp=1;

// ---- камера
const asp=()=>innerWidth/innerHeight,port=()=>innerWidth<=700;
function fit(t,dir,w,h,f=45){const v=Math.tan(f*Math.PI/360),d=Math.max(w/2/(v*asp()),h/2/v);return{p:t.clone().addScaledVector(dir.clone().normalize(),d),t,f}}
// Перелёт: сначала строится весь маршрут, он сглаживается, и только потом камера по нему едет
const S5=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(t*(t*6-15)+10)},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),NK=140;
const inBowl=p=>Math.hypot(p.x,p.z)<64&&p.y<27,polar=(a,r,y)=>V(Math.cos(a)*r,y,Math.sin(a)*r);
function orbitTo(a,b,out){const ra=Math.hypot(a.x,a.z),rb=Math.hypot(b.x,b.z);let A=Math.atan2(a.z,a.x),B=Math.atan2(b.z,b.x);if(ra<5)A=B;if(rb<5)B=A;const d=wrap(B-A);for(let i=1;i<=40;i++){const t=i/40;out.push(polar(A+d*t,ra+(rb-ra)*t,a.y+(b.y-a.y)*t))}}
function route(p0,p1,from,to){const pts=[p0.clone()],lodge=x=>x==='vip',over=l=>LODGES[l].w(0,3.4,15);if(vel.length()>.004)pts.push(p0.clone().addScaledVector(vel,260));
 const direct=from===to&&(!['seat','chair'].includes(to)||p0.distanceTo(p1)<5)||['block-seat','seat-block','chairs-chair','chair-chairs','trib-block','block-trib','vip-chairs'].includes(from+'-'+to);
 if(direct){const a=pts[pts.length-1],up=from==='vip'&&to==='vip'?0:Math.min(3,a.distanceTo(p1)*.07);for(let i=1;i<=40;i++){const t=i/40,p=a.clone().lerp(p1,t);p.y+=Math.sin(t*Math.PI)*up;pts.push(p)}return{pts,direct}}
 const stops=[];if(lodge(from))stops.push(over(prevL));const a=stops[stops.length-1]||pts[pts.length-1],end=lodge(to)?over(S.l):p1;
 if(inBowl(a)!==inBowl(end)){const o=inBowl(a)?end:a,i=inBowl(a)?a:end,ao=Math.atan2(o.z,o.x),ai=Math.atan2(i.z,i.x);stops.push(polar(ao+wrap(ai-ao)*.6,Math.min(40,Math.hypot(o.x,o.z)*.6+Math.hypot(i.x,i.z)*.25),Math.max(46,Math.min(74,o.y))))}
 else if(!lodge(from)&&!lodge(to)&&inBowl(a)){const m=a.clone().add(end).multiplyScalar(.5);m.x*=.5;m.z*=.42;m.y=Math.max(a.y,end.y)+4;stops.push(m)}
 if(lodge(to))stops.push(end);stops.push(p1);for(const s of stops)orbitTo(pts[pts.length-1],s,pts);return{pts,direct}}
function relax(a,n){for(let k=0;k<n;k++){let pv=a[0];for(let i=1;i<a.length-1;i++){const c=a[i];if(c.isVector3){const o=c.clone();c.multiplyScalar(2).add(pv).add(a[i+1]).multiplyScalar(.25);pv=o}else{a[i]=(pv+2*c+a[i+1])/4;pv=c}}}}
function even(pts,n){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));const T_=L[L.length-1]||1e-6,o=[];let k=1;for(let i=0;i<=n;i++){const d=T_*i/n;while(k<L.length-1&&L[k]<d)k++;o.push(pts[k-1].clone().lerp(pts[k],Math.max(0,Math.min(1,(d-L[k-1])/(L[k]-L[k-1]||1)))))}return[o,T_]}
function go(c,m,l,ms){const p0=cam.position.clone(),{pts,direct}=route(p0,c.p,prevSt,S.st);let[P_]=even(pts,NK);relax(P_,260);let len;[P_,len]=even(P_,NK);
 const f=look.clone().sub(p0).normalize(),g=c.t.clone().sub(c.p).normalize(),y0=Math.atan2(f.x,f.z),q0=Math.asin(f.y),y1=Math.atan2(g.x,g.z),q1=Math.asin(g.y),Y=[],X=[],G=V(0,5,0),yg=[],xg=[];let last=y0;
 for(const p of P_){const d=G.clone().sub(p).normalize(),a=last+wrap(Math.atan2(d.x,d.z)-last);last=a;yg.push(a);xg.push(Math.asin(d.y))}
 const plain=direct||P_.some(p=>Math.hypot(p.x,p.z)<15&&p.y<45)||[p0,c.p].every(inBowl)||Math.abs(yg[NK]+wrap(y1-yg[NK])-y0)>Math.abs(wrap(y1-y0))+.4,yE=plain?y0+wrap(y1-y0):yg[NK]+wrap(y1-yg[NK]);for(let i=0;i<=NK;i++){const t=i/NK;if(plain){const w=t;Y.push(y0+(yE-y0)*w);X.push(q0+(q1-q0)*w)}else{const b=S5((t-.45)/.55),a=(1-S5(t/.5))*(1-b),w=1-a-b;Y.push(y0*a+yg[i]*w+yE*b);X.push(q0*a+xg[i]*w+q1*b)}}relax(Y,120);relax(X,120);
 let turn_=0;for(let i=1;i<=NK;i++)turn_=Math.max(turn_,Math.abs(Y[i]-Y[i-1])*(Math.sin(i/NK*Math.PI)**1.3));const T_=still?1:ms||Math.max(1300,Math.min(5200,Math.max(Math.min(4300,1050+len*8.5),turn_*NK*1.88/2.5*1000))),tan=P_[1].clone().sub(P_[0]).normalize();
 fly={P:P_,Y,X,t:c.t.clone(),end:c.p.clone(),f0:cam.fov,f:c.f,s:performance.now(),ms:T_,v:Math.max(0,Math.min(1.9,vel.dot(tan)*T_/Math.max(len,1))),early:direct};mode=m;lim=l;vt=vp=0;return T_}
function pose(){const n=port();switch(S.st){
 case'out':return fit(V(n?2:-22,n?14:12,20),V(.1,.24,1),n?150:226,96,36);
 case'home':return fit(V(n?0:-10,4,n?6:2),V(0,1,.8),n?134:180,n?100:108,40);
 case'trib':{const p=P(TR[S.tr],13),q=S.tr==='A'||S.tr==='C';return fit(V(p.x,8,p.z),V(-p.nx*.75,.66,-p.nz*.75),n?(q?84:76):(q?92:86),36)}
 case'block':{const B=S.b,t=B.c.clone();t.y-=n?(B.tier===2?4:2.4):(B.tier===2?1.2:.8);return fit(t,B.n.clone().multiplyScalar(.74).setY(.62),B.w+(n?.5:9),B.tier===2?17.5:14)}
 case'seat':{const e=eye(S.seat);return{p:e,t:V(e.x*.12,2.2,e.z*.12),f:n?78:62}}
 case'vip':{const v=LODGES[S.l].views[S.tab];return{p:v[1],t:v[2],f:n?76:58}}
 case'chairs':{const L=LODGES[S.l],t=L.w(0,n?-.4:.3,-1.6);return fit(t,L.w(0,1.5,3).sub(L.w(0,0,0)),n?10.4:12.5,5)}
 case'chair':{const e=eyeC(S.ch);return{p:e,t:V(e.x*.2,2,0),f:n?78:62}}}}
const eye=s=>V(s.x,s.y+1.2,s.z),eyeC=c=>c.w.clone().setY(c.w.y+.75),LIM={out:[9,.9],home:[9,.45],trib:[.45,.28],block:[.5,.25],chairs:[.35,.15]};
const inside=()=>['seat','vip','chairs','chair'].includes(S.st),isVip=()=>['vip','chairs','chair'].includes(S.st);

// ---- выбранное место в одном виде для панели, корзины и билета
const mk1=s=>({key:'s'+s.i,o:s,head:`Блок ${s.b.name}`,tier:`${s.b.tier===2?'Нижний ярус':'Верхний ярус'} • Трибуна ${s.b.tr}`,level:s.b.tier===2?1:2,row:s.row,num:s.num,dist:Math.round(Math.hypot(s.x,s.y,s.z)),price:s.b.price,vip:false,eye:()=>eye(s),jump:()=>set('seat',{b:s.b,tr:s.b.tr,seat:s,ch:null})});
const mk2=c=>{const L=LODGES[c.l];return{key:`c${c.l}-${c.row}-${c.num}`,o:c,head:L.name,tier:`VIP-ложа • Трибуна ${L.tr}`,level:'VIP',row:c.row,num:c.num,dist:Math.round(c.w.length()),price:L.price,vip:true,eye:()=>eyeC(c),jump:()=>set('chair',{l:c.l,ch:c,b:null,tr:null,seat:null})}};
const sel=()=>S.ch?mk2(S.ch):S.seat?mk1(S.seat):null;

// ---- цвета кресел
const K=c=>new T.Color(c),C={base:K('#1d3f96'),free:K('#3a72f2'),occ:K('#cbd5e1'),vip:K('#eab308'),sel:K('#f97316'),cart:K('#10b981'),hov:K('#fb7185'),blk:K('#f43f5e'),dim:K('#1e293b'),off:K('#33364f')};
let hiB=null;
function paint(){const st=S.st,blk=st==='block'||st==='seat'?S.b:null,hb=hover&&hover.b;
 const col=s=>{if(s===S.seat)return C.sel;if(cart.has('s'+s.i))return C.cart;if(hb===s.b&&(st==='home'||st==='trib'))return s.taken&&st==='trib'?C.occ:C.blk;
  if(st==='trib')return s.b.tr!==S.tr?C.dim:s.taken?C.occ:C.free;if(blk&&s.b===blk)return hover&&hover.s===s&&!s.taken?C.hov:s.taken?C.occ:C.free;return st==='block'?C.dim:C.base};
 for(const s of SEATS)lo.setColorAt(s.i,col(s));lo.instanceColor.needsUpdate=true;
 if(hiB!==blk){O.scale.set(0,0,0);O.updateMatrix();const z=O.matrix.clone();if(hiB)for(let i=hiB.first;i<hiB.end;i++)lo.setMatrixAt(i,seatMat(SEATS[i]));hi.count=0;if(blk){for(let i=blk.first;i<blk.end;i++){hi.setMatrixAt(i-blk.first,seatMat(SEATS[i]));lo.setMatrixAt(i,z)}hi.count=blk.end-blk.first}hi.instanceMatrix.needsUpdate=lo.instanceMatrix.needsUpdate=true;hiB=blk}
 if(blk){for(let i=blk.first;i<blk.end;i++)hi.setColorAt(i-blk.first,col(SEATS[i]));hi.instanceColor.needsUpdate=true}
 for(const L of LODGES){L.ch.forEach((c,i)=>L.cm.setColorAt(i,S.ch===c?C.sel:cart.has(mk2(c).key)?C.cart:st==='vip'?C.off:c.taken?C.occ:hover&&hover.c===c?C.hov:C.vip));L.cm.instanceColor.needsUpdate=true}}

// ---- переходы
let prevL=0;
function set(st,o={}){FX.freeze(420);prevSt=S.st;prevL=S.l;Object.assign(S,{st},o);hover=null;tipEl.classList.add('hidden');if(!isVip())S.ch=null;openTo=st==='out'?0:1;go(pose(),['seat','vip','chair'].includes(st)?'look':'orbit',LIM[st]);paint();ui()}
const goExterior=()=>set('out',{tr:null,b:null,seat:null,ch:null});
const goOverview=()=>set('home',{tr:null,b:null,seat:null,ch:null});
const focusTribune=t=>{set('trib',{tr:t,b:null,seat:null});toast(`Выделена вся Трибуна ${t} — выбери блок`)};
const focusBlock=(b,say)=>{set('block',{b,tr:b.tr,seat:null});if(say)toast(`Выбран блок ${b.name} — теперь выбери место`)};
const goVip=(l,tab=0)=>set('vip',{l,tab,b:null,seat:null,ch:null,tr:null});
const defB=()=>S.b||BLOCKS.find(b=>b.tr==='C'&&b.tier===2&&!b.corner);

// ---- панели (разметка и классы из проекта автора)
const show=(id,on,d)=>{const e=$(id);e.classList.toggle('hidden',!on);if(d)e.classList.toggle(d,on)};
const TAB='mode-btn rounded-xl px-2 py-1.5 sm:px-2.5 transition ';
function ui(){const st=S.st,cur=st==='out'?'exterior':st==='block'||st==='chairs'?'sector':st==='seat'||st==='chair'?'seat':'overview';
 document.querySelectorAll('.mode-btn').forEach(b=>{const on=b.dataset.mode===cur;b.className=TAB+(on?'bg-blue-600 text-white shadow':'text-slate-300 hover:text-white');b.setAttribute('aria-pressed',on)});
 const cr=[['Снаружи',goExterior]];if(st!=='out')cr.push(['Арена',goOverview]);if(S.tr)cr.push(['Трибуна '+S.tr,()=>focusTribune(S.tr)]);if(S.b)cr.push(['Блок '+S.b.name,()=>focusBlock(S.b)]);if(isVip())cr.push([LODGES[S.l].name,()=>goVip(S.l,0)]);
 const bc=$('breadcrumbs');bc.replaceChildren();cr.forEach(([t,f],i)=>{if(i){const s=document.createElement('span');s.className='text-slate-500';s.textContent='/';bc.append(s)}const b=document.createElement('button');b.className='hover:text-white transition '+(i===cr.length-1?'text-white font-bold':'');b.textContent=t;b.onclick=f;bc.append(b)});
 const s=sel();show('exterior-panel',st==='out');show('event-panel',!s&&['home','trib','block'].includes(st));show('vip-panel',st==='vip'||st==='chairs'&&!s);show('seat-nav-panel',!!s);show('overview-right',!s&&st!=='out'&&st!=='vip','flex');show('legend',['trib','block','chairs'].includes(st),'flex');show('quick-sectors',['home','trib'].includes(st));if(!s){show('ticket-card',false);details(false)}
 if(isVip()&&!s){const L=LODGES[S.l],fr=L.ch.filter(c=>!c.taken).length;$('vip-sub').textContent=`VIP-зона • Трибуна ${L.tr}, вход ${L.ent}`;$('vip-name').textContent=L.name;$('vip-price').textContent=`${fmt(L.price)} за кресло • свободно ${fr} из ${L.ch.length}`;
  $('vip-tabs').replaceChildren(...L.views.map((v,i)=>{const b=document.createElement('button'),on=st==='vip'&&S.tab===i;b.className='rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition '+(on?'bg-blue-600 text-white shadow':'bg-slate-800/80 text-slate-300 hover:text-white');b.setAttribute('aria-pressed',on);b.textContent=v[0];b.onclick=()=>goVip(S.l,i);return b}))
  $('btn-vip-chairs').classList.toggle('hidden',st==='chairs')}
 if(s){const t=(id,v)=>$(id).textContent=v,occ=s.o.taken,inC=cart.has(s.key);t('seat-heading',`${s.head} • Р${s.row} М${s.num}`);t('seat-distance',`• ${s.dist} м`);t('card-sector',s.head);t('card-tier',s.tier);t('card-level',s.level);t('card-row',s.row);t('card-seat',s.num);t('card-price',fmt(s.price));t('card-dist-pill',`${s.dist} м до центра льда`);
  const pill='rounded-full px-2 py-0.5 text-[10px] font-bold ',dot='h-2 w-2 shrink-0 rounded-full ',btn='flex-1 sm:flex-none flex items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition whitespace-nowrap ';
  const[a,b,c,d,e]=occ?['Занято','bg-slate-700/80 text-slate-300','bg-slate-300','bg-slate-700 text-slate-400 cursor-not-allowed','Занято']:inC?['В корзине','bg-emerald-500/20 text-emerald-300','bg-emerald-400','bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95','Убрать']:s.vip?['VIP свободно','bg-amber-500/20 text-amber-300','bg-amber-400','bg-orange-500 hover:bg-orange-400 text-white shadow-md shadow-orange-500/25 active:scale-95','В корзину']:['Свободно','bg-emerald-500/20 text-emerald-300','bg-emerald-400','bg-orange-500 hover:bg-orange-400 text-white shadow-md shadow-orange-500/25 active:scale-95','В корзину'];
  t('card-status',a);$('card-status').className=pill+b;$('dock-status-dot').className=dot+c;$('btn-add-cart').className=btn+d;$('btn-add-cart').disabled=occ;t('btn-cart-label',e);
  const v=st==='seat'||st==='chair';t('btn-fpv-label',v?(s.vip?'К креслам':'К блоку'):'Вид с места');$('seat-arrows-group').classList.toggle('hidden',v)}
 $('cart-badge').textContent=cart.size;marks()}
function details(on){show('ticket-card',on);$('details-icon').style.transform=on?'rotate(180deg)':'';$('details-label').textContent=on?'Скрыть':'Детали'}
function toast(m,k='info'){const t=document.createElement('div');t.className='toast-enter rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white shadow-2xl '+({success:'bg-emerald-600',warn:'bg-amber-600'}[k]||'bg-slate-900/90');t.textContent=m;t.setAttribute('role','status');$('toast-container').replaceChildren(t);setTimeout(()=>{t.style.transition='opacity .25s';t.style.opacity=0;setTimeout(()=>t.remove(),260)},2300)}
function step(dr,ds){if(S.ch){const L=LODGES[S.l],c=L.ch.find(c=>c.row===S.ch.row+dr&&c.num===S.ch.num+ds)||(dr&&L.ch.filter(c=>c.row===S.ch.row+dr).pop());if(c){S.ch=c;paint();ui()}return}
 const s=S.seat;if(!s)return;const R=s.b.rows[s.row+dr];if(!R)return;let n;if(ds){n=SEATS[R[R.indexOf(s.i)+ds]]}else n=R.map(i=>SEATS[i]).reduce((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)<=Math.hypot(b.x-s.x,b.z-s.z)?a:b);if(n){S.seat=n;paint();ui()}}
const toView=()=>{const v=S.st==='seat'||S.st==='chair';if(S.ch)set(v?'chairs':'chair',v?{ch:null}:{});else if(S.seat)v?focusBlock(S.b):set('seat')};

// ---- корзина
function renderCart(){const box=$('cart-items');if(!cart.size){box.innerHTML='<div class="rounded-2xl bg-slate-800/60 p-6 text-center text-xs text-slate-400">Корзина пока пуста.</div>';$('cart-total').textContent='0 сум';return}
 let sum=0;box.innerHTML='';for(const[k,s]of cart){sum+=s.price;const d=document.createElement('div');d.className='flex items-center justify-between gap-2 rounded-2xl bg-slate-800/75 px-3.5 py-2.5 border border-slate-700/60';d.innerHTML=`<div class="min-w-0"><div class="text-xs font-bold text-white truncate">${s.head}, ряд ${s.row}, место ${s.num}</div><div class="text-[11px] text-slate-400">${s.tier} • ${fmt(s.price)}</div></div><div class="flex items-center gap-1"><button class="rounded-lg bg-slate-700 hover:bg-blue-600 px-2.5 py-2 text-[11px] font-semibold text-white">Вид</button><button aria-label="Убрать" class="rounded-lg bg-slate-700 hover:bg-rose-600 px-2.5 py-2 text-[11px] text-slate-300 hover:text-white">✕</button></div>`;const[a,b]=d.querySelectorAll('button');a.onclick=()=>{modal('cart-modal',0);s.jump()};b.onclick=()=>{cart.delete(k);renderCart();paint();ui()};box.append(d)}
 $('cart-total').textContent=fmt(sum)}
function modal(id,on){show(id,on,'flex');if(on)$(id).querySelector('button').focus();else cv.focus()}
const word=n=>n%10===1&&n%100!==11?'место':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'места':'мест';
function checkout(){if(!cart.size)return toast('Сначала добавь хотя бы одно место','warn');const L=[...cart.values()],sum=L.reduce((a,s)=>a+s.price,0);for(const s of L)s.o.taken=true;cart.clear();modal('cart-modal',0);
 $('ticket-view').replaceChildren(snap(L[0].eye()));$('ticket-list').replaceChildren(...L.map(s=>{const d=document.createElement('div');d.textContent=`${s.head}, ряд ${s.row}, место ${s.num}`;return d}));$('ticket-sum').textContent=fmt(sum);
 const q=qrcode(0,'M');q.addData('DEMO / concept, not a valid ticket / '+L.map(s=>s.key).slice(0,12).join(' '));q.make();$('ticket-qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});paint();ui();modal('ticket-modal',1);toast(`Демо-бронь оформлена: ${L.length} ${word(L.length)}`,'success')}
function snap(p,w=640,h=300){const c=document.createElement('canvas');c.width=w;c.height=h;const W=cv.width,H=cv.height,cw=Math.min(W,H*w/h),ch=cw*h/w,k=new T.PerspectiveCamera(2*Math.atan(Math.tan(.4)*H/ch)*180/Math.PI,W/H,.08,3000);k.position.copy(p);k.lookAt(p.x*.12,2.5,p.z*.12);
 const L=[ceil,lid,city,hall],v=L.map(o=>o.visible),cy=cube.position.y,cs=cube.visible,fg=scene.fog.density;ceil.visible=hall.visible=cube.visible=true;lid.visible=city.visible=false;cube.position.y=17.5;scene.fog.density=0;FX.shot(scene,k,.95);c.getContext('2d').drawImage(cv,(W-cw)/2,(H-ch)/2,cw,ch,0,0,w,h);
 L.forEach((o,i)=>o.visible=v[i]);cube.position.y=cy;cube.visible=cs;scene.fog.density=fg;FX.shot(scene,cam,exp);return c}

// ---- день и ночь: новое время суток проступает сквозь старый кадр
function applyDayNight(ev){FX.freeze(still?1:1500);S.evening=ev;setDay(!ev);exp=expTo();$('daynight-label').textContent=ev?'Ночь':'День'}
const expTo=()=>ceil.visible?.95:S.evening?LIT.night.exp:LIT.day.exp;

// ---- кнопки
const on=(id,f)=>$(id).onclick=f;
on('btn-logo-reset',goExterior);on('btn-close-roof',goExterior);on('mode-exterior',goExterior);on('mode-overview',goOverview);on('btn-toggle-daynight',()=>applyDayNight(!S.evening));
on('mode-sector',()=>isVip()?set('chairs',{ch:null}):focusBlock(defB()));on('mode-seat',()=>{if(sel())return S.ch?set('chair'):set('seat');if(isVip())return set('chair',{ch:LODGES[S.l].ch.find(c=>!c.taken)||LODGES[S.l].ch[0]});const b=defB();set('seat',{b,tr:b.tr,seat:SEATS.slice(b.first,b.end).find(s=>s.row>8-b.tier&&!s.taken)||SEATS[b.first]})});
on('nav-left',()=>step(0,-1));on('nav-right',()=>step(0,1));on('nav-up',()=>step(1,0));on('nav-down',()=>step(-1,0));on('nav-center',goOverview);
on('btn-toggle-details',()=>details($('ticket-card').classList.contains('hidden')));on('btn-toggle-fpv',toView);
on('btn-add-cart',()=>{const s=sel();if(!s||s.o.taken)return;if(cart.delete(s.key))toast(`Убрано: ${s.head}, ряд ${s.row}, место ${s.num}`);else{cart.set(s.key,s);toast(`Добавлено: ${s.head}, ряд ${s.row}, место ${s.num}`,'success')}paint();ui()});
document.querySelectorAll('#quick-sectors button').forEach(b=>b.onclick=()=>b.dataset.vip?goVip(0):focusTribune(b.dataset.tribune));
on('btn-vip-chairs',()=>set('chairs',{ch:null}));on('btn-vip-other',()=>goVip(1-S.l,0));
on('btn-open-cart',()=>{renderCart();modal('cart-modal',1)});on('btn-close-cart',()=>modal('cart-modal',0));on('btn-clear-cart',()=>{cart.clear();renderCart();paint();ui()});on('btn-checkout',checkout);on('btn-close-ticket',()=>modal('ticket-modal',0));
for(const m of['cart-modal','ticket-modal'])$(m).onclick=e=>{if(e.target===$(m))modal(m,0)};
onkeydown=e=>{const op=['cart-modal','ticket-modal'].find(m=>!$(m).classList.contains('hidden'));if(e.key==='Escape'){if(op)modal(op,0);else if(S.st==='seat'||S.st==='chair')toView();else if(S.st==='chairs')goVip(S.l);else if(S.st==='home')goExterior();else if(S.st!=='out')goOverview();return}
 if(op||!sel())return;if(e.key.toLowerCase()==='v'||e.key.toLowerCase()==='м')return toView();if(S.st==='seat'||S.st==='chair')return;const k={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0]}[e.key];if(k){e.preventDefault();step(...k)}};

// ---- подписи поверх 3D
function marks(){const h=$('markers-layer');h.replaceChildren();labels=[];const add=(t,cls,dot,v,f,hv)=>{const b=document.createElement('button');b.className='marker-label rounded-full px-3 py-1.5 text-[11px] font-bold border '+cls;b.style.cssText='left:0;top:0;opacity:0;transition:opacity .45s';if(dot){const i=document.createElement('span');i.className='inline-block h-2 w-2 rounded-full mr-1.5 '+dot;b.append(i)}b.append(t);b.onclick=f;b.onpointerenter=e=>{if(e.pointerType==='mouse'&&hv){hover=hv;paint();tip(e)}};b.onpointerleave=()=>{if(hover&&hover===hv){hover=null;paint();tip()}};h.append(b);labels.push([b,v])},gl='glass text-white border-white/25 hover:bg-blue-600/90';
 if(S.st==='home'){for(const t in TR){const p=P(TR[t],24);add('Трибуна '+t,gl,'bg-blue-400',V(p.x,20,p.z),()=>focusTribune(t))}}
 if(S.st==='trib'){for(const B of BLOCKS)if(B.tr===S.tr)add(B.name,gl,'',B.c.clone().setY(B.c.y+.8),()=>focusBlock(B,1),{b:B});const i=LODGES.findIndex(l=>l.tr===S.tr);if(i>=0)add('VIP-ложа','bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300','',LODGES[i].w(9.5,1.5,0),()=>goVip(i))}}
const pv=V(0,0,0);function place(){for(const[b,v]of labels){pv.copy(v).project(cam);const x=(pv.x+1)/2*innerWidth,y=(1-pv.y)/2*innerHeight,w=b.offsetWidth/2+6,ok=!fly&&open>.7&&pv.z<1&&x>-20&&x<innerWidth+20&&y>56&&y<innerHeight-70;b.style.opacity=ok?1:0;b.style.pointerEvents=ok?'auto':'none';b.style.transform=`translate(${Math.max(w,Math.min(innerWidth-w,x))}px,${y}px) translate(-50%,-50%)`}}

// ---- попадание: снаружи по корпусу арены, внутри по ближайшему к лучу креслу
const ray=new T.Raycaster(),q1=V(0,0,0);
function hit(e){if(fly)return null;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);if(S.st==='out')return ray.intersectObjects(arenaM,false).length?{arena:1}:null;const r=ray.ray;let best=null,bt=1e9;
 const test=(x,y,z,rad,o)=>{q1.set(x,y,z).sub(r.origin);const t=q1.dot(r.direction);if(t<.3)return;const d=q1.lengthSq()-t*t;if(d<rad*rad&&t+d*2/rad<bt){bt=t+d*2/rad;best=o}};
 if(S.st==='chairs'){LODGES[S.l].ch.forEach(c=>test(c.w.x,c.w.y+.2,c.w.z,.55,{c}));return best}
 if(S.st==='block'){for(const s of SEATS)test(s.x,s.y+.6,s.z,.33,s);return best&&best.b===S.b?{s:best}:null}
 if(S.st==='home'||S.st==='trib'){for(const s of SEATS)test(s.x,s.y+.5,s.z,1.1,s);return best&&{b:best.b}}return null}
const tipEl=$('hover-tooltip');
function tip(e){const h=hover;let a='',b='';if(h&&e){if(h.arena){a='Humo Arena';b='Нажми, чтобы плавно открыть крышу'}else if(h.b){a=`Блок ${h.b.name} • Трибуна ${h.b.tr}`;b=`${fmt(h.b.price)} • Нажми, чтобы открыть блок`}else if(h.s){a=`Блок ${h.s.b.name}, ряд ${h.s.row}, место ${h.s.num}`;b=h.s.taken?'Место занято':`${fmt(h.s.b.price)} • Кликни`}else if(h.c){a=`Ряд ${h.c.row}, кресло ${h.c.num}`;b=h.c.taken?'Место занято':`VIP • ${fmt(LODGES[h.c.l].price)} • Кликни`}}
 tipEl.classList.toggle('hidden',!a);if(a){$('tt-title').textContent=a;$('tt-sub').textContent=b;const w=tipEl.offsetWidth/2+8;tipEl.style.left=Math.max(w,Math.min(innerWidth-w,e.clientX))+'px';tipEl.style.top=Math.max(64,e.clientY-14)+'px'}}
const same=(a,b)=>a===b||a&&b&&a.arena===b.arena&&a.b===b.b&&a.s===b.s&&a.c===b.c;
function act(h){if(!h)return;if(h.arena){goOverview();toast('Открываем Humo Arena…')}else if(h.b)focusBlock(h.b,1);else if(h.s){S.seat=h.s;paint();ui()}else if(h.c){S.ch=h.c;paint();ui()}}

// ---- жесты: один палец вращает, два приближают
const pts=new Map();let moved=0,pinch=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1)moved=0;else moved=99;pinch=0;vt=vp=0};
cv.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p){if(e.pointerType==='mouse'){const h=hit(e);if(!same(h,hover)){hover=h;paint()}cv.style.cursor=h?'pointer':'grab';tip(e)}return}
 const dx=Math.max(-75,Math.min(75,e.clientX-p.x)),dy=Math.max(-75,Math.min(75,e.clientY-p.y));p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(fly||moved<6)return;tipEl.classList.add('hidden');cv.style.cursor='grabbing';
 if(pts.size>1){const[a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoom(pinch/d);pinch=d;return}
 if(mode==='look'){vt=dx*.0034;vp=dy*.0032}else{vt=-dx*.0046;vp=-dy*.0036}spin()};
cv.onpointerup=cv.onpointercancel=e=>{const had=pts.delete(e.pointerId);cv.style.cursor='grab';if(had&&e.type==='pointerup'&&moved<8&&!pts.size)act(hit(e))};
cv.onpointerleave=()=>{if(!pts.size&&hover){hover=null;paint();tip()}};
cv.addEventListener('wheel',e=>{e.preventDefault();if(!fly)zoom(Math.exp(e.deltaY*.001))},{passive:false});
let base=null;const sph=new T.Spherical(),off=V(0,0,0);
function spin(){if(mode==='look'){yaw+=vt;pitch=Math.max(-1.1,Math.min(.8,pitch+vp));aim()}else turn(vt,vp)}
function turn(a,b){if(!base)return;off.copy(cam.position).sub(look);sph.setFromVector3(off);const w=x=>Math.atan2(Math.sin(x),Math.cos(x));sph.theta=base.theta+Math.max(-lim[0],Math.min(lim[0],w(sph.theta+a-base.theta)));sph.phi=Math.max(base.phi-lim[1],Math.min(Math.min(1.46,base.phi+lim[1]),sph.phi+b));cam.position.setFromSpherical(sph).add(look);cam.lookAt(look)}
function zoom(k){if(mode==='look'){cam.fov=Math.max(30,Math.min(85,cam.fov*k));cam.updateProjectionMatrix();return}off.copy(cam.position).sub(look);const l=Math.max(base.radius*.4,Math.min(base.radius*1.15,off.length()*k));cam.position.copy(look).addScaledVector(off.normalize(),l)}
function aim(){look.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(20).add(cam.position);cam.lookAt(look)}

// ---- кадр
function size(){rend.setPixelRatio(dpr);rend.setSize(innerWidth,innerHeight,false);FX.size(cv.width,cv.height);cam.aspect=asp();cam.updateProjectionMatrix()}
let lastW=innerWidth;onresize=()=>{size();if(!fly&&(mode==='orbit'||lastW!==innerWidth)){prevSt=S.st;go(pose(),mode,lim,400)}lastW=innerWidth};
let pt=0,slow=0,fr=0;const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt/k));
function showIn(on){if(ceil.visible===on)return;FX.freeze(on?750:600);ceil.visible=on}
function frame(now){const raw=now-pt,dt=Math.min(60,raw);pt=now;FX.tick(dt);
 if(++fr>60&&!window.NOADAPT&&!document.hidden&&!fly){slow=slow*.95+Math.min(raw,200)*.05;if(slow>30){if(dpr>1)dpr=Math.max(1,dpr-.35);else if(FX.level)FX.level--;else slow=0;if(slow){slow=16;fr=0;size()}}}
 if(fly){const F=fly,k=Math.min(1,Math.max(0,(now-F.s)/F.ms)),k3=k*k*k,e=Math.max(0,Math.min(1,F.v*(k-6*k3+8*k3*k-3*k3*k*k)+S5(k))),x=e*NK,i=Math.min(NK-1,x|0),r=x-i;
  cam.position.lerpVectors(F.P[i],F.P[i+1],r);yaw=F.Y[i]+(F.Y[i+1]-F.Y[i])*r;pitch=F.X[i]+(F.X[i+1]-F.X[i])*r;cam.fov=F.f0+(F.f-F.f0)*S5(k);cam.updateProjectionMatrix();aim();
  if(!inside()){if(k>.03)showIn(false)}else if(F.early?k>.12:(k>.5&&cam.position.y<25&&Math.hypot(cam.position.x,cam.position.z)<60)||k>.94)showIn(true);
  if(k===1){cam.position.copy(F.end);look.copy(F.t);cam.lookAt(look);fly=null;off.copy(cam.position).sub(look);base=new T.Spherical().setFromVector3(off);const d=look.clone().sub(cam.position).normalize();yaw=Math.atan2(d.x,d.z);pitch=Math.asin(d.y)}}
 else if(!pts.size&&!still&&(Math.abs(vt)>8e-5||Math.abs(vp)>8e-5)){spin();const f=.93**(dt/16.7);vt*=f;vp*=f}
 if(dt>0)vel.lerp(q1.copy(cam.position).sub(lastP).divideScalar(dt),.5);lastP.copy(cam.position);if(!fly)vel.set(0,0,0);
 open+=Math.sign(openTo-open)*Math.min(Math.abs(openTo-open),still?1:dt/2400);
 petals.forEach((g,i)=>{const k=Math.max(0,Math.min(1,open*1.32-i*.045)),up=S5(k*1.35),e=S5((k-.12)/.88),a=g.userData.a;g.position.set(Math.cos(a)*e*46,up*6+e*5,Math.sin(a)*e*36)});petalM.forEach((m,i)=>{const k=Math.max(0,Math.min(1,open*1.32-i*.045));m.opacity=1-S5((k-.42)/.58);m.depthWrite=m.opacity>.6});
 lid.visible=open<.995&&!ceil.visible;city.visible=!ceil.visible;cube.position.y=damp(cube.position.y,S.st==='block'||S.st==='trib'?46:17.5,320,dt);cube.visible=cube.position.y<36;
 const sec=still?3:now/1000;if(!still)ledT.offset.x=-(now*.00002)%1;animate(sec);clock(sec);hall.visible=open>.02||ceil.visible;{const nr=ceil.visible?.1:S.st==='out'||S.st==='home'?3:Math.max(.3,Math.min(3,cam.position.y*.06)),fa=ceil.visible?500:3200;if(Math.abs(cam.near-nr)>.02||cam.far!==fa){cam.near=nr;cam.far=fa;cam.updateProjectionMatrix()}}exp=damp(exp,expTo(),350,dt);scene.fog.density=ceil.visible?0:(S.evening?LIT.night.den:LIT.day.den)/Math.max(170,cam.position.distanceTo(V(0,5,0)));FX.draw(scene,cam,exp);place()}
// ---- всё готовится до показа, чтобы первый перелёт не дёргался
function warm(){for(const[c,p]of[[true,V(20,14,20)],[false,V(60,70,190)]]){ceil.visible=c;hall.visible=true;city.visible=lid.visible=!c;hi.count=1;cam.position.copy(p);cam.lookAt(0,5,0);cam.updateMatrixWorld();FX.shot(scene,cam,1)}hi.count=0}
function start(){size();captureAll(rend);setDay(!S.evening);warm();const p=pose();cam.position.copy(p.p).add(V(46,34,42));look.copy(p.t);cam.lookAt(look);cam.fov=p.f;lastP.copy(cam.position);ceil.visible=false;exp=expTo();set('out');rend.setAnimationLoop(frame);$('load').style.opacity=0;$('load').style.pointerEvents='none';setTimeout(()=>$('load').remove(),850)}
window.lucide?.createIcons();
// ---- загрузка модели с честным прогрессом
(async()=>{try{const r=await fetch('model.js'),rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;$('lt').textContent=`Загружаем арену: ${(n/1048576).toFixed(1)} из ${(Math.max(SIZE,n)/1048576).toFixed(1)} МБ`}
 const txt=await new Blob(ch).text(),bin=atob(txt.slice(txt.indexOf('//@')+3).trim()),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);await Promise.all([plazaT,plazaD,skyN,skyD].map(t=>new Promise(r=>{const w=()=>t.image&&t.image.complete&&t.image.width?r():setTimeout(w,40);w();setTimeout(r,8000)})));await document.fonts?.load("800 40px 'Sofia Sans Extra Condensed'","Ташкент HUMO").catch(()=>{});new T.GLTFLoader().parse(u8.buffer,'',g=>{attach(g);for(const t of[ledT,postT])t.needsUpdate=true;start()},e=>{throw e})}catch(e){$('lt').textContent='Не получилось загрузить 3D-модель. Обновите страницу.';console.error(e)}})();
