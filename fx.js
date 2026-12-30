// Кадр: HDR-рендер, свечение только у ярких источников, ACES-тонмаппинг и мягкое растворение между сценами
const FX=(()=>{const T=THREE;let R,main,prev,q=[],mix=0,zoom=0,mixMs=1,lvl=2,half=T.HalfFloatType;
 const cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2)),sc=new T.Scene();quad.frustumCulled=false;sc.add(quad);
 const mat=(u,f)=>new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f});
 const U=x=>({value:x});
 const bright=mat({t:U(null),p:U(new T.Vector2())},`uniform sampler2D t;uniform vec2 p;vec3 s(vec2 o){return min(texture2D(t,v+o*p).rgb,vec3(6.));}
  void main(){vec3 c=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.9,l),1.);}`);
 const blur=mat({t:U(null),d:U(new T.Vector2())},`uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;
  c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`);
 const out=mat({t:U(null),a:U(null),b:U(null),o:U(null),e:U(1),g:U(0),m:U(0),n:U(0),z:U(0)},`uniform sampler2D t,a,b,o;uniform float e,g,m,n,z;
  vec3 fit(vec3 x){return(x*(x+.0245786)-.000090537)/(x*(.983729*x+.4329510)+.238081);}
  vec3 aces(vec3 c){c*=e/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*fit(c),0.,1.);}
  void main(){vec3 c=texture2D(t,v).rgb;c+=(texture2D(a,v).rgb*.55+texture2D(b,v).rgb*.75)*g;c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(.41667))-.055,step(.0031308,c));
  c+=(fract(sin(dot(gl_FragCoord.xy+n,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(mix(c,texture2D(o,(v-.5)*(1.-z)+.5).rgb,m),1.);}`);
 const pass=(m,rt)=>{quad.material=m;R.setRenderTarget(rt);R.render(sc,cam)};
 function init(r){R=r;R.autoClear=true;if(!R.capabilities.isWebGL2||!(R.extensions.has('EXT_color_buffer_float')||R.extensions.has('EXT_color_buffer_half_float')))half=T.UnsignedByteType}
 function size(w,h){[main,prev,...q].forEach(x=>x&&x.dispose());const o={type:half,depthBuffer:false};main=new T.WebGLRenderTarget(w,h,{type:half,samples:lvl>0&&R.capabilities.isWebGL2?4:0,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});prev=new T.WebGLRenderTarget(w,h,{depthBuffer:false});q=[4,4,10,10].map(k=>new T.WebGLRenderTarget(Math.max(2,w/k|0),Math.max(2,h/k|0),o));mix=0}
 function comp(rt,m){const u=out.uniforms;u.t.value=main.texture;u.a.value=q[0].texture;u.b.value=q[2].texture;u.o.value=prev.texture;u.g.value=lvl>1?1:0;u.m.value=m;u.z.value=zoom*(1-mix)*(1-mix*.4);pass(out,rt)}
 function draw(s,c,exp,m=mix){R.setRenderTarget(main);R.render(s,c);
  if(lvl>1){bright.uniforms.t.value=main.texture;bright.uniforms.p.value.set(1/main.width,1/main.height);pass(bright,q[0]);for(const[i,j,src]of[[0,1,0],[2,3,0]]){const A=q[i],B=q[j];blur.uniforms.t.value=q[src].texture;blur.uniforms.d.value.set(1/A.width,0);pass(blur,B);blur.uniforms.t.value=B.texture;blur.uniforms.d.value.set(0,1/A.height);pass(blur,A)}}
  out.uniforms.e.value=exp;out.uniforms.n.value=performance.now()%97;comp(null,m)}
 // запомнить текущий кадр: следующий проступит поверх него
 let spare=null;function freeze(ms,zm=0){if(!main)return;if(!spare||spare.width!==main.width||spare.height!==main.height){spare&&spare.dispose();spare=new T.WebGLRenderTarget(main.width,main.height,{depthBuffer:false})}comp(spare,ease(mix));[spare,prev]=[prev,spare];mix=1;mixMs=ms;zoom=zm;R.setRenderTarget(null)}
 const ease=x=>x*x*(3-2*x);
 return{init,size,freeze,draw:(s,c,e)=>draw(s,c,e,ease(mix)),shot:(s,c,e)=>draw(s,c,e,0),tick:dt=>{mix=Math.max(0,mix-dt/mixMs)},get mix(){return mix},get level(){return lvl},set level(x){lvl=x}}})();
