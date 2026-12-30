// Геометрия мест: общий источник для Blender и сайта. Единица = 1 метр, лёд в центре координат.
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
// ---- Контур льда со скруглениями. u от 0 до 8: чётные отрезки прямые, нечётные углы; d = отступ от борта
const HL=21.5,HW=4.5,R0=8.5,Q=Math.PI/2;
function P(u,d){u=((u%8)+8)%8;const s=Math.floor(u),t=u-s,R=R0+d;
  if(s===0)return{x:-HL+2*HL*t,z:HW+R,nx:0,nz:1};
  if(s===2)return{x:HL+R,z:HW-2*HW*t,nx:1,nz:0};
  if(s===4)return{x:HL-2*HL*t,z:-HW-R,nx:0,nz:-1};
  if(s===6)return{x:-HL-R,z:-HW+2*HW*t,nx:-1,nz:0};
  const a=Q*((3-s)/2-t),c=Math.cos(a),n=Math.sin(a),cx=s===1||s===3?HL:-HL,cz=s===1||s===7?HW:-HW;
  return{x:cx+R*c,z:cz+R*n,nx:c,nz:n}}
const segLen=(s,d)=>s%2?Q*(R0+d):s%4?2*HW:2*HL;
function walk(u,len,d){ // сдвиг вдоль ряда на len метров
  while(len>0){const s=Math.floor(u)%8,rest=(Math.floor(u)+1-u)*segLen(s,d);if(rest>len)return u+len/segLen(s,d);len-=rest;u=Math.floor(u)+1}return u}
function dist(a,b,d){let r=0;while(a<b-1e-9){const e=Math.min(b,Math.floor(a+1e-9)+1);r+=(e-a)*segLen(Math.floor(a+1e-9)%8,d);a=e}return r}
function us(a,b){const r=[];for(let s=Math.floor(a);s<b;s++){const n=s%2?14:1,lo=Math.max(a,s),hi=Math.min(b,s+1);for(let i=0;i<n;i++)r.push(lo+(hi-lo)*i/n)}r.push(b);return r}

// ---- Ряды
const ROWS=[];{let y=.9,d=3.2;for(let i=1;i<=18;i++){ROWS.push({tier:2,row:i,d,y,w:.85});d+=.85;y+=.27+i*.0145}
  y=13.5;d=18.4;for(let i=1;i<=10;i++){ROWS.push({tier:4,row:i,d,y,w:.88});d+=.88;y+=.5+i*.012}}
const LOW=ROWS.filter(r=>r.tier===2),UP=ROWS.filter(r=>r.tier===4),TOP=UP[9].y,LTOP=LOW[17].y;
const FLOORROWS=6; // первые ряды есть только на прямых трибунах

// ---- Блоки и кресла
const BLOCKS=[],SEATS=[];
{const cut=(n)=>{const e=[];for(let s=0;s<8;s++){const k=s%2?n:s%4?1:3;for(let i=0;i<k;i++)e.push(s+i/k)}e.push(8);return e};
 for(const[tier,n]of[[2,2],[4,3]]){const e=cut(n),rows=tier===2?LOW:UP,mid=rows[tier===2?9:5];
  for(let i=0;i<e.length-1;i++){const a=e[i],b=e[i+1],m=(a+b)/2,s=Math.floor(m),f=m-s;
   const tr=s%2===0?'ADCB'[s/2]:(tier===2?(f<.5):(s%4===1?f<.33:f<.66))?'ADCB'[(s-1)/2]:'ADCB'[((s+1)/2)%4];
   const long=tr==='A'||tr==='C',p=P(m,mid.d);
   const B={i:BLOCKS.length,name:String(tier*100+i+1),tier,tr,a,b,m,corner:s%2===1,price:tier===2?(long?120000:80000):(long?60000:40000),c:{x:p.x,y:mid.y,z:p.z},n:{x:-p.nx,y:0,z:-p.nz},rows:{},first:SEATS.length};BLOCKS.push(B);
   for(const r of rows){if(tier===2&&r.row<=FLOORROWS&&B.corner)continue;const d=r.d+r.w*.6,L=dist(a,b,d);
    const g=x=>vom(tier,x)&&inVom(tier,r.row)?2.3:.62,l=g(a),k=Math.floor((L-l-g(b))/.5),off=l+(L-l-g(b)-k*.5)/2+.25;B.rows[r.row]=[];
    let run=0,tk=false;for(let j=0;j<k;j++){if(run--<=0){tk=rnd()<.42;run=1+Math.floor(rnd()*5)}
     const q=P(walk(a,off+j*.5,d),d);B.rows[r.row].push(SEATS.length);
     SEATS.push({i:SEATS.length,x:q.x,y:r.y,z:q.z,r:Math.atan2(-q.nx,-q.nz),b:B,row:r.row,num:j+1,taken:tk})}}
   B.end=SEATS.length;B.w=dist(a,b,mid.d)}}}
function vom(tier,u){return tier===4||Math.abs(u%1)>1e-6||u%2===1}
function inVom(tier,row){return tier===4?row>=3&&row<=7:row>=10&&row<=14}


// ---- Лестницы и тоннели
const STEPS=[],VOMS=[];for(const B of BLOCKS){const rows=B.tier===2?LOW:UP,u=B.a,vv=vom(B.tier,u);
  for(const r of rows){if(B.tier===2&&r.row<=FLOORROWS&&(Math.floor(u)%2===1||u%1<1e-6))continue;const next=rows[r.row]?rows[r.row].y-r.y:.4;
   for(const o of vv&&inVom(B.tier,r.row)?[-1.8,1.8]:[0]){const q=P(u,r.d+r.w*.78);STEPS.push([q.x-q.nz*o,r.y+next*.25,q.z+q.nx*o,Math.atan2(-q.nx,-q.nz),next*.5])}}
  if(vv){const r=rows[B.tier===2?9:2],q=P(u,r.d+2.15);VOMS.push([q.x,r.y+1.35,q.z,Math.atan2(-q.nx,-q.nz)])}}
const LF=LTOP+1.75,GAP=13/43;
if(typeof module!=='undefined')module.exports={ROWS,LOW,UP,TOP,LTOP,LF,GAP,STEPS,VOMS,SEATS,BLOCKS,FLOORROWS};
