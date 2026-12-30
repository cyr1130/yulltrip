import * as THREE from '../lib/three.module.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* ---------- 등장 ---------- */
/* 섹션이 화면에 들어오면 두 번째 섹션처럼: 제목 윗줄이 단어씩 → 아랫줄 → 그림 → 설명 */
/* 글자는 단어마다 흐릿한 상태에서 또렷해지며 나타남 (블러 어피어) */
const up=(e,d)=>{e.classList.add('w');e.style.setProperty('--d',d.toFixed(2)+'s')};
const blurSub=(p,d)=>{p.removeAttribute('data-r');let i=0;const gap=.24/Math.max(1,p.textContent.trim().split(/\s+/).length);/* 글이 길어도 .24초 안에 모두 시작 */[...p.childNodes].forEach(n=>{if(n.nodeType!==3)return;const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(t=>{if(!t.trim())return f.append(t);const b=document.createElement('span');b.textContent=t;up(b,d+i++*gap);f.append(b)});n.replaceWith(f)})};
blurSub($('.skip .sub'),.85);
$$('.app>section:not(.hero):not(.skip)').forEach(s=>{const h=$('.big',s);let k=0;
 if(h){h.removeAttribute('data-r');
  const split=n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(t=>{if(!t.trim())return f.append(t);const b=document.createElement('span');b.textContent=t;up(b,k++*.11);f.append(b)});n.replaceWith(f)}else if(!n.classList.contains('g'))[...n.childNodes].forEach(split)};
  split(h);const g=$('.g',h);if(g)up(g,k*.11)}
 const faq=s.matches('.faq'),t=faq?.3:h?k*.11+.12:0;$$('[data-r]',s).forEach((e,i)=>{const d=t+i*(faq?.1:h?.28:.11);if(e.matches('.sub'))blurSub(e,d);else e.style.setProperty('--d',d.toFixed(2)+'s')})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);$$('.big,.sub,[data-r]',e.target).forEach(x=>x.classList.add('in'))}),{threshold:.3});
$$('.app>section:not(.hero):not(.skip)').forEach(s=>io.observe(s));
const seq=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seq.disconnect();e.target.closest('[data-seq]').classList.add('play')}}),{rootMargin:'0px 0px -14% 0px'});
seq.observe($('.trio'));

/* 노출 지면: 부채꼴로 놓인 카드. 끌어서 넘기고, 가만히 두면 가끔 한 장씩만 */
{const belt=$('.belt'),track=$('.track');[...track.children].forEach(c=>{const d=c.cloneNode(true);d.setAttribute('aria-hidden','true');track.append(d)});
const F=$$('figure',track),n=F.length,STEP=14.4,GAP=212;let at=0,to=0,raf=0,drag=null,seen=false,busy=0;$$('img',track).forEach(i=>i.draggable=false);
const put=()=>F.forEach((f,i)=>{let d=((i-at)%n+n)%n;if(d>n/2)d-=n;const m=Math.abs(d);f.style.transform=`rotate(${(d*STEP).toFixed(4)}deg)`;f.style.opacity=clamp(4.2-m);f.style.visibility=m>4.2?'hidden':'';f.style.setProperty('--c',clamp(1-m*2.2).toFixed(3))});
/* 자동·키보드·손을 뗀 뒤: 지금 속도에서 이어받아 서서히 빨라졌다 서서히 멎는 5차 곡선 / 끄는 중: 손을 부드럽게 따라옴 */
let vel=0,last=0,tw=null;
const run=t=>{const dt=Math.min(.05,last?(t-last)/1000:.016);last=t;const p=at;
if(tw){tw.t+=dt;const u=Math.min(1,tw.t/tw.d),u3=u*u*u;at=tw.a+(tw.b-tw.a)*u3*(10-15*u+6*u*u)+tw.v*tw.d*(u-u3*(6-8*u+3*u*u));if(u===1){at=to;tw=null}}else at+=(to-at)*(1-Math.exp(-dt*18));
vel=dt?(at-p)/dt:0;put();
if(!tw&&!drag&&Math.abs(to-at)<.0006){at=to;vel=0;last=0;raf=0;put();return}raf=requestAnimationFrame(run)},
go=(v,d=1.1)=>{to=v;if(reduce){at=to;put();return}tw=drag?null:{a:at,b:to,v:Math.max(-6,Math.min(6,raf?vel:0)),t:0,d};if(!raf){last=0;raf=requestAnimationFrame(run)}};
belt.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,a:to=at,t:performance.now()};belt.setPointerCapture(e.pointerId);belt.classList.add('grab')});
belt.addEventListener('pointermove',e=>{if(drag)go(drag.a-(e.clientX-drag.x)/GAP)});
const up=e=>{if(!drag)return;const dx=e.clientX-drag.x,fast=performance.now()-drag.t<260&&Math.abs(dx)>24;const a=drag.a;drag=null;go(fast?a-Math.sign(dx)*Math.max(1,Math.round(Math.abs(dx)/GAP)):Math.round(to));busy=performance.now();belt.classList.remove('grab')};
belt.addEventListener('pointerup',up);belt.addEventListener('pointercancel',()=>{if(drag){drag=null;go(Math.round(to));belt.classList.remove('grab')}});
belt.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1}[e.key];if(k){e.preventDefault();busy=performance.now();go(Math.round(to)+k)}});
new IntersectionObserver(e=>seen=e[0].isIntersecting,{threshold:.5}).observe(belt);
if(!reduce)setInterval(()=>{if(seen&&!drag&&performance.now()-busy>3500)go(Math.round(to)+1,1.2)},2600);put()}

$('.slab').innerHTML=Array.from({length:14},(_,i)=>`<i style="transform:translateZ(${-(i+1)*1.6}px);background:${i>11?'#1a1822':'#55506a'}"></i>`).join('');

/* ---------- 3D ---------- */
function start3D(){
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputColorSpace=THREE.SRGBColorSpace;
const cam=new THREE.PerspectiveCamera(28,1,.1,50);
const U={t:{value:0}};
/* 한 파일 버전은 영상이 글자로 들어 있어 파일 꼴로 바꿔 재생 */
const blobURL=v=>{if(v.src.startsWith('data:')){const [h,d]=v.src.split(','),s=atob(d);v.src=URL.createObjectURL(new Blob([Uint8Array.from(s,x=>x.charCodeAt(0))],{type:h.slice(5,h.indexOf(';'))}))}};
/* 미리 렌더링한 투명 영상: 위쪽 절반은 색, 아래쪽 절반은 투명도 (만드는 법은 3d-assets/blender/build-airless.py) */
const clip=(id,cv)=>{const v=$(id),cx=cv.getContext('2d'),c={v,on:false};v.muted=true;v.playsInline=true;
const still=new Image;if(cv!==$('#c-hero'))still.onload=()=>{if(!c.on)cx.drawImage(still,0,0,cv.width,cv.height)};still.src=v.getAttribute('poster');if(reduce)return c;
const tx=new THREE.VideoTexture(v);tx.generateMipmaps=false;tx.minFilter=tx.magFilter=THREE.LinearFilter;const sc=new THREE.Scene,m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({blending:THREE.NoBlending,depthTest:false,uniforms:{m:{value:tx}},
vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:'varying vec2 u;uniform sampler2D m;void main(){float y=clamp(u.y,.002,.998)*.5;float a=smoothstep(.02,.98,texture2D(m,vec2(u.x,y)).r);gl_FragColor=vec4(min(texture2D(m,vec2(u.x,y+.5)).rgb,vec3(a)),a);}'}));m.frustumCulled=false;sc.add(m);
c.play=()=>v.play().catch(()=>{});c.draw=()=>{if(v.readyState<2||v.currentTime===0&&!c.on)return;if(!c.on){c.on=true;const s=cv.parentNode.querySelector('img');if(s&&cv===$('#c-hero'))s.hidden=true}const w=cv.width;R.setSize(w,w,false);R.render(sc,cam);cx.clearRect(0,0,w,w);cx.drawImage(R.domElement,0,0)};
blobURL(v);
addEventListener('pointerdown',()=>{if(vis.get(cv)&&v.paused)c.play()});return c};
const endC=$('#c-end');
/* 모집·선정·후기 아이콘: 블렌더 영상 하나에 세 개가 가로로 들어 있음(위 색, 아래 투명도). 회색에서 아래부터 보라가 차오름(fill 0→1)
   만드는 법은 3d-assets/blender/build-icons.py, 3d-assets/motion/mix-icons.py */
const trio=$('.trio'),tv=$('#v-trio');tv.muted=true;tv.playsInline=true;blobURL(tv);
const TU={m:{value:null},i:{value:0},fill:{value:0},t:U.t},T0=new THREE.Texture(new Image),T1=new THREE.VideoTexture(tv);for(const x of [T0,T1]){x.generateMipmaps=false;x.minFilter=x.magFilter=THREE.LinearFilter}
T0.image.onload=()=>{T0.needsUpdate=true;TU.m.value=TU.m.value||T0;if(reduce)drawTiles(.2)};
const TS=new THREE.Scene,tq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({blending:THREE.NoBlending,depthTest:false,uniforms:TU,
vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`varying vec2 u;uniform sampler2D m;uniform float i,fill,t;
void main(){float X=(i+clamp(u.x,.004,.996))/3.,Y=clamp(u.y,.004,.996)*.5;float a=smoothstep(.02,.98,texture2D(m,vec2(X,Y)).r);vec3 c=min(texture2D(m,vec2(X,Y+.5)).rgb,vec3(a));
float x=(u.x-.5)*3.17,y=(u.y-.5)*3.17,ed=-1.75+fill*3.5+.09*sin(x*3.2+t*3.)+.05*sin(x*6.-t*4.),on=fill>.999?1.:1.-smoothstep(ed-.12,ed+.12,y);
float l=dot(c,vec3(.3,.5,.2))/max(a,.01);vec3 g=mix(vec3(.12,.11,.165),vec3(.31,.295,.38),smoothstep(.2,.68,l));g=mix(g,vec3(.47,.455,.54),smoothstep(.68,.85,l));
c=mix(g*a,c,on)+a*vec3(.55,.36,1.)*exp(-pow((y-ed)/.2,2.))*.4*smoothstep(0.,.06,fill)*(1.-smoothstep(.9,1.,fill));gl_FragColor=vec4(min(c,vec3(a)),a);}`}));tq.frustumCulled=false;TS.add(tq);
/* 코인 두 개: 영상 하나에 가로로 나란히. 천천히 원을 그리며 기움 (3d-assets/motion/mix-coins.py) */
const cv0=$('#v-coin'),coinS=$('#price'),coins=$$('.coin').map((e,i)=>({i,img:e.querySelector('img'),cx:e.querySelector('canvas').getContext('2d')}));cv0.muted=true;cv0.playsInline=true;blobURL(cv0);
const CT=new THREE.VideoTexture(cv0);CT.generateMipmaps=false;CT.minFilter=CT.magFilter=THREE.LinearFilter;const CU={m:{value:CT},i:{value:0}},CS=new THREE.Scene,cq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({blending:THREE.NoBlending,depthTest:false,uniforms:CU,
vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float i;void main(){float X=(i+clamp(u.x,.004,.996))/2.,Y=clamp(u.y,.004,.996)*.5;float a=smoothstep(.02,.98,texture2D(m,vec2(X,Y)).r);gl_FragColor=vec4(min(texture2D(m,vec2(X,Y+.5)).rgb,vec3(a)),a);}'}));cq.frustumCulled=false;CS.add(cq);
const drawCoins=()=>{if(reduce||cv0.readyState<2||cv0.currentTime===0)return;R.setSize(440,440,false);for(const o of coins){CU.i.value=o.i;R.render(CS,cam);o.cx.clearRect(0,0,440,440);o.cx.drawImage(R.domElement,0,0);o.img.hidden=true}};
const tiles=$$('.tile').map((e,i)=>{const cv=document.createElement('canvas');cv.width=280;cv.height=420;e.append(cv);return{f:{value:0},i,cx:cv.getContext('2d')}});
/* 카드가 보이면 하나씩 차례로 색이 참. 완전히 벗어났다 돌아오면 다시 */
let paintAt=reduce?-99:null,want=reduce;if(!reduce)new IntersectionObserver(e=>{const r=e[0].intersectionRatio;if(r>.55)want=true;else if(r===0){want=false;paintAt=null}},{threshold:[0,.55]}).observe(trio);
const drawTiles=T=>{if(want&&paintAt===null)paintAt=T+.95;for(const o of tiles){const x=paintAt===null?0:clamp((T-paintAt-o.i*.32)/.65);o.f.value=x*x*(3-2*x)}
if(!reduce&&tv.readyState>1&&tv.currentTime>0)TU.m.value=T1;if(!TU.m.value)return;R.setSize(250,250,false);for(const o of tiles){TU.i.value=o.i;TU.fill.value=o.f.value;R.render(TS,cam);o.cx.clearRect(0,0,280,420);o.cx.drawImage(R.domElement,15,85)}};T0.image.src=tv.getAttribute('poster');
/* 첫 화면 빛: 둥근 행성 빛 (좌표는 화면 px) */
const wave=$('#c-wave'),w2=wave.getContext('2d'),WU={t:U.t,s:{value:new THREE.Vector2(390,840)},q:{value:0},bk:{value:0},seen:{value:1},fill:{value:0}};
const S3=new THREE.Scene,quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,uniforms:WU,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`varying vec2 u;uniform float t;uniform vec2 s;uniform float q,bk,seen,fill;
float g(float x,float w){return exp(-x*x/(w*w));}
vec3 ramp(float r){vec3 c=mix(vec3(0.),vec3(.024,.012,.1),smoothstep(.4,.53,r));c=mix(c,vec3(.094,.04,.32),smoothstep(.5,.68,r));c=mix(c,vec3(.23,.115,.65),smoothstep(.64,.8,r));c=mix(c,vec3(.48,.35,.9),smoothstep(.77,.9,r));c=mix(c,vec3(.72,.53,1.),smoothstep(.87,.935,r));c=mix(c,vec3(.6,.45,1.),smoothstep(.935,.985,r));return c;}
void main(){vec2 p=vec2((u.x-.5)*s.x,0.);float C=max(560.,s.x*.62);float y=(1.-u.y)*s.y;p.y=y-738.+C-190.*smoothstep(0.,.75,q)*(1.-bk);float r=1.-(C-length(p))*.78/560.;float a=atan(p.x,p.y);
/* 둥근 띠는 그대로, 숨 쉬듯 아주 조금만 넓어졌다 좁아짐 */
float R=r+.012*sin(t*.8)*smoothstep(1.,.6,r);R=mix(R,.925-.9*log(1.+exp((.925-R)/.05))*.05/.9,fill);vec3 c=ramp(R);
/* 빛이 띠를 따라 천천히 좌우로 옮겨 감 */
float side=.5+.5*sin(a*1.5-.55*sin(t*.42)+.5);c*=mix(vec3(.66,.58,.84),vec3(1.12),side);
/* 안에서 바깥으로 흐릿하게 스며 나가는 빛 */
float hit=0.;for(int i=0;i<2;i++){float f=fract(t/5.+float(i)*.5);float k=mix(.56,1.04,f*f*(3.-2.*f)*.6+f*.4);float x=r-k;float am=sin(3.14159*f);am*=am;
c+=mix(vec3(.5,.3,1.),vec3(.8,.62,1.),f)*g(x,x<0.?.15:.075+.3*fill)*am*.3*(1.-.65*fill);hit+=am*g(k-1.,.1);}
/* 살짝 흐린 가장자리와 바깥으로 새는 빛 */
float inside=1.-smoothstep(.85,1.11,r)*(1.-fill);inside*=inside*.35+.65;float o=max(r-.985,0.);
c=c*inside*mix(vec3(.62,.42,1.),vec3(1.),inside)+vec3(.42,.24,.98)*exp(-o*15.)*(.2+.12*hit)*(1.-inside)*mix(.6,1.1,side);
c*=smoothstep(160.,446.,y)*(1.-smoothstep(780.,840.,y))*mix(1.-smoothstep(.12,.75,q),seen,bk);
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.;gl_FragColor=vec4(max(c,0.),1.);}`}));quad.frustumCulled=false;S3.add(quad);document.documentElement.classList.add('gl');
/* 마지막 장면 끝: 첫 화면과 같은 빛, 바깥쪽도 어두워지지 않고 끝까지 채움(fill) */
const foot=$('#c-foot'),f2=foot.getContext('2d'),FS=new THREE.Vector2(390,745);
const sizeW=()=>{{const w=foot.clientWidth||390,h=745,z=Math.min(1,1000/w);FS.set(w,h);foot.width=Math.round(w*z);foot.height=Math.round(h*z)}const w=wave.clientWidth||390;const h=wave.clientHeight||840,z=Math.min(1,1000/w);WU.s.value.set(w,h);wave.width=Math.round(w*z);wave.height=Math.round(h*z)};sizeW();addEventListener('resize',sizeW);
const hero=$('#c-hero'),scr=$('.orb');
const serum=clip('#v-hero',hero),mark=clip('#v-end',endC);const vis=new Map([[wave,true],[hero,true],[trio,false],[coinS,false],[endC,false],[foot,false]]);const vo=new IntersectionObserver(e=>e.forEach(x=>{vis.set(x.target,x.isIntersecting);const c=x.target===hero?serum:x.target===endC?mark:x.target===trio&&!reduce?{v:tv,play:()=>tv.play().catch(()=>{})}:x.target===coinS&&!reduce?{v:cv0,play:()=>cv0.play().catch(()=>{})}:0;if(c&&c.play)x.isIntersecting?c.play():c.v.pause()}),{rootMargin:'60px'});vo.observe(hero);vo.observe(wave);vo.observe(trio);vo.observe(coinS);vo.observe(endC);vo.observe(foot);
cam.aspect=1;cam.lookAt(0,0,0);cam.updateProjectionMatrix();
/* 스크롤 진행도 0→1, 살짝 늦게 따라와 부드럽게 */
/* 첫 화면 영상이 준비된 뒤에 아래쪽 영상을 받아 둠 */
let later=()=>{later=()=>{};for(const v of [tv,cv0,mark.v])v.preload='auto'};if(!reduce){serum.v.addEventListener('playing',()=>later(),{once:true});setTimeout(()=>later(),5000)}
const rise=$('.rise'),hin=$('.hin'),heroS=$('#hero');let q=0,qT=-1;
const goal=()=>{const r=rise.getBoundingClientRect(),h=heroS.offsetHeight;return clamp((-r.top-Math.max(0,h-innerHeight))/Math.max(1,r.height-h))};
/* 빛이 가라앉으며 흐려지는 모션은 내려갈 때만. 위로 올리면(back) 첫 화면이 다시 떠오르고, 맨 위에 닿으면 다시 준비 */
let blank=false,peak=0,back=false,bk=0;const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function follow(T){const g=goal(),first=qT<0,dt=first?1:Math.min(.1,Math.max(0,T-qT));qT=T;
 if(!back){peak=Math.max(peak,g);if(g<peak-.05)back=true}
 if(back&&g<.03){back=false;peak=q=g;bk=0}
 q=first?peak:q+(peak-q)*(1-Math.exp(-dt*9));if(Math.abs(peak-q)<.0004)q=peak;
 bk+=((back?1:0)-bk)*(1-Math.exp(-dt*8));
 const seen=1-ss(.3,.72,g),o=clamp((q-.04)/.6),e=o*(1-bk);WU.q.value=q;WU.bk.value=bk;WU.seen.value=seen;
 const op=(1-ss(0,1,o))*(1-bk)+seen*bk;hin.style.filter=e>.01&&op>.01?`blur(${(e*16).toFixed(1)}px)`:'';hin.style.opacity=op>.999?'':op.toFixed(3);hin.style.transform=e>.001?`scale(${1-.05*e})`:'';hin.style.visibility=op<.01?'hidden':''}
function draw(T){U.t.value=T;if(!reduce)follow(T);if(vis.get(wave)&&!(blank&&q>=1&&!back)){blank=q>=1&&!back;R.setSize(wave.width,wave.height,false);R.render(S3,cam);w2.drawImage(R.domElement,0,0)}
 if(vis.get(hero)&&serum.draw){serum.draw();const p=(serum.v.currentTime/(serum.v.duration||7.2)*7.2+40/30)%7.2;/* 영상은 40번째 장면(정지 이미지와 같은 장면)부터 시작 */scr.style.setProperty('--glow',(ss(3.25,3.8,p)*(1-ss(6.3,6.75,p))*(.7+.3*Math.sin(T*2.4))).toFixed(3))}
 if(vis.get(foot)){const s=WU.s.value,a=WU.q.value,b=WU.bk.value;WU.s.value=FS;WU.q.value=0;WU.bk.value=0;WU.fill.value=1;R.setSize(foot.width,foot.height,false);R.render(S3,cam);f2.drawImage(R.domElement,0,0);WU.s.value=s;WU.q.value=a;WU.bk.value=b;WU.fill.value=0}
 if(vis.get(trio))drawTiles(T);if(vis.get(coinS))drawCoins();
 if(vis.get(endC)&&mark.draw)mark.draw()}
window.__draw=draw;
if(reduce){vis.set(trio,true);vis.set(endC,true);vis.set(foot,true);draw(.2);return}
const t0=performance.now();(function f(t){draw((t-t0)/1000);requestAnimationFrame(f)})(t0)}
try{start3D()}catch(e){console.warn('3D를 표시할 수 없어요',e)}

/* ---------- 스크롤 ---------- */
const fl=$('.float'),hc=$('.hero .cta'),price=$('#price'),end=$('#end'),c1=$('.c1'),c2=$('.c2'),chev=$('.chev');
function onS(){const H=innerHeight,p=price.getBoundingClientRect();fl.classList.toggle('on',$('.rise').getBoundingClientRect().bottom<H*.5&&end.getBoundingClientRect().top>H*.72);
if(!reduce){const k=(p.top+p.height/2-H/2)/H;c1.style.transform=`translateY(${k*-26}px) rotate(${k*8}deg)`;c2.style.transform=`translateY(${k*14}px) rotate(${k*-7}deg)`}}
addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);onS();

/* 가장 빠른 라이브: 4주 뒤 이후 첫 월요일 */

/* ---------- 신청서 ---------- */
const NAME={starter:'스타터 체험단',solo:'단독 체험단',emblem:'엠블럼 체험단'},CNT=['50명 이하','51~100명','100명 초과 (별도 협의)'];
const sheet=$('#sheet'),form=$('.panel'),err=$('.err');let last,text='',pick='';
const val=n=>form.elements[n].value;
/* 가격 화면에서 눌러 들어오면 어떤 상품인지 메일에만 적어 둠 */
function open(p){last=document.activeElement;pick=NAME[p]||'';$('.fill').hidden=false;$('.fill').style.display='';$('.ok').hidden=true;err.textContent='';sheet.inert=false;sheet.setAttribute('aria-hidden','false');sheet.classList.add('on');document.body.classList.add('lock');form.scrollTop=0;form.focus({preventScroll:true})}
function close(){sheet.classList.remove('on');sheet.inert=true;sheet.setAttribute('aria-hidden','true');document.body.classList.remove('lock');last?.focus({preventScroll:true})}
$$('[data-apply]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.apply)));$$('[data-close]').forEach(b=>b.addEventListener('click',close));
addEventListener('keydown',e=>{if(!sheet.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='Tab'){const f=$$('button,input',form).filter(x=>x.offsetParent);const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');err.textContent=''});
form.addEventListener('submit',e=>{e.preventDefault();const miss=$$('.f input',form).filter(i=>{const b=!i.value.trim();i.setAttribute('aria-invalid',b);return b});
if(miss.length){err.textContent='비어 있는 칸을 채워 주세요';miss[0].focus();return}
text=`안녕하세요. 바비톡 제품 체험단 상담을 신청합니다.\n\n${pick?`관심 상품: ${pick}\n`:''}인원: ${CNT[val('n')]}\n브랜드와 제품명: ${val('brand').trim()}\n담당자: ${val('who').trim()}\n연락처: ${val('tel').trim()}`;
$('.fill').style.display='none';$('.ok').hidden=false;form.scrollTop=0;
const m=document.createElement('a');m.href=`mailto:sales@babitalk.com?subject=${encodeURIComponent('[체험단 상담 신청] '+val('brand').trim())}&body=${encodeURIComponent(text)}`;document.body.append(m);m.click();m.remove()});
const toast=m=>{const t=$('.toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
/* 가이드: assets/guide.pdf를 넣고 build.py를 돌리면 data-guide에 주소가 채워짐 */
document.querySelectorAll('[data-guide]').forEach(b=>b.addEventListener('click',()=>{const u=b.dataset.guide;if(!u)return toast('가이드를 준비하고 있어요');const a=document.createElement('a');a.href=u;a.download='바비톡_체험단_가이드.pdf';document.body.append(a);a.click();a.remove()}));
