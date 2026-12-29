import * as THREE from '../lib/three.module.js';
import {RoomEnvironment} from '../lib/RoomEnvironment.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* ---------- 등장 ---------- */
/* 섹션이 화면에 들어오면 두 번째 섹션처럼: 제목 윗줄이 단어씩 → 아랫줄 → 그림 → 설명 */
$$('.app>section:not(.hero):not(.skip)').forEach(s=>{const h=$('.big',s);let k=0;
 if(h){h.removeAttribute('data-r');const up=(e,d)=>{e.classList.add('w');e.style.setProperty('--d',d.toFixed(2)+'s')};
  const split=n=>{if(n.nodeType===3){const f=document.createDocumentFragment();n.data.split(/(\s+)/).forEach(t=>{if(!t.trim())return f.append(t);const b=document.createElement('span');b.textContent=t;up(b,k++*.14);f.append(b)});n.replaceWith(f)}else if(!n.classList.contains('g'))[...n.childNodes].forEach(split)};
  split(h);const g=$('.g',h);if(g)up(g,k*.14)}
 const t=h?k*.14+.2:0;$$('[data-r]',s).forEach((e,i)=>e.style.setProperty('--d',(t+i*(h?.4:.13)).toFixed(2)+'s'))});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);$$('.big,[data-r]',e.target).forEach(x=>x.classList.add('in'))}),{threshold:.3});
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
if(!reduce)setInterval(()=>{if(seen&&!drag&&performance.now()-busy>5000)go(Math.round(to)+1,1.9)},4800);put()}

$('.slab').innerHTML=Array.from({length:14},(_,i)=>`<i style="transform:translateZ(${-(i+1)*1.6}px);background:${i>11?'#1a1822':'#55506a'}"></i>`).join('');

/* ---------- 3D ---------- */
const FLY='M54.655 30.5506V30.4676C55.291 30.2642 59.3725 28.8803 62.3982 25.8546C68.3124 19.9399 68.3124 10.3509 62.3982 4.43646C56.4832 -1.47798 46.894 -1.47798 40.9803 4.43646C37.7096 7.79189 35.8719 11.8587 35.8719 17.0953V43.9231C35.8719 49.1597 37.7096 53.2263 40.9803 56.5819C46.8943 62.4961 56.4832 62.4961 62.3982 56.5819C68.3124 50.6672 68.3124 41.078 62.3982 35.1638C59.3725 32.1378 55.291 30.7536 54.655 30.5506ZM4.43564 4.43646C-1.47855 10.3509 -1.47855 19.9401 4.43564 25.8546C7.46136 28.8803 11.5426 30.2642 12.1788 30.4676V30.5506C11.5426 30.7536 7.46136 32.1378 4.43564 35.1638C-1.47855 41.078 -1.47855 50.6672 4.43564 56.5819C10.3503 62.4961 19.9396 62.4961 25.8533 56.5819C29.1239 53.2263 30.9617 49.1597 30.9617 43.9231V17.0953C30.9617 11.8587 29.1239 7.79189 25.8533 4.43646C19.9396 -1.47798 10.3503 -1.47798 4.43564 4.43646Z';
function flyShapes(d=FLY){const out=[];let s,c=[0,0];for(const [,k,a] of d.matchAll(/([MVHCLZ])([^MVHCLZ]*)/g)){const n=(a.match(/-?\d*\.?\d+/g)||[]).map(Number);const X=v=>(v-33.4)/33.4,Y=v=>(30.5-v)/33.4;
if(k=='M'){s=new THREE.Shape;out.push(s);s.moveTo(X(n[0]),Y(n[1]));c=n}else if(k=='V'){c=[c[0],n[0]];s.lineTo(X(c[0]),Y(c[1]))}else if(k=='H'){c=[n[0],c[1]];s.lineTo(X(c[0]),Y(c[1]))}else if(k=='C')for(let i=0;i<n.length;i+=6){s.bezierCurveTo(X(n[i]),Y(n[i+1]),X(n[i+2]),Y(n[i+3]),X(n[i+4]),Y(n[i+5]));c=[n[i+4],n[i+5]]}}return out}
function start3D(){
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.outputColorSpace=THREE.SRGBColorSpace;
const cam=new THREE.PerspectiveCamera(28,1,.1,50);
/* 정지 물체 (카드, 동전) */
const pm=new THREE.PMREMGenerator(R),env=pm.fromScene(new RoomEnvironment(),.03).texture;
const ext=(sh,d,b=.07)=>{const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:8,curveSegments:32});g.center();return g};
const still=(build,w,h,rot,opt={})=>{const s=new THREE.Scene;s.environment=env;s.environmentIntensity=opt.env??.28;const g=build();g.rotation.set(...rot);if(opt.pos)g.position.set(...opt.pos);s.add(g);
const k=new THREE.SpotLight(0xffffff,opt.key??90,0,.6,.7);k.position.set(3,4.5,4);s.add(k);const b=new THREE.PointLight(opt.rim??0x9a6bff,40);b.position.set(-3,-1,2);s.add(b);
R.setSize(w,h,false);cam.aspect=w/h;cam.position.set(0,0,opt.z??6.4);cam.lookAt(0,0,0);cam.updateProjectionMatrix();R.setClearColor(0,0);R.toneMapping=THREE.ACESFilmicToneMapping;R.render(s,cam);const u=R.domElement.toDataURL('image/png');R.toneMapping=THREE.NoToneMapping;return u};
const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,metalness:.35,roughness:.24,clearcoat:1,clearcoatRoughness:.12,...o});
const rr=(w,h,r)=>{const s=new THREE.Shape,x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
const coin=()=>{const g=new THREE.Group,m=mat(0x3a3350,{metalness:.8,roughness:.38});const s=new THREE.Shape;s.absarc(0,0,1.5,0,Math.PI*2);const o=new THREE.Mesh(ext(s,.2,.08),m);g.add(o);const r=new THREE.Mesh(new THREE.TorusGeometry(1.36,.07,20,90),m);r.position.z=.2;g.add(r);const f=new THREE.Mesh(ext(flyShapes(),.1,.04),mat(0x4b3f70,{metalness:.7,roughness:.35}));f.scale.setScalar(.82);f.position.z=.24;g.add(f);return g};
$('.c1').src=still(coin,460,460,[.2,.75,.25],{key:60,env:.2,z:7.6});$('.c2').src=still(coin,640,640,[-.15,-.6,-.3],{key:60,env:.2,z:7.6});

/* 움직이는 병: 어두운 몸체 + 무지갯빛 테두리 */
const U={t:{value:0},a:{value:1},v:{value:0}};
const rim=(o={})=>new THREE.ShaderMaterial({transparent:true,uniforms:{...U,a:{value:1},base:{value:o.base??.05},pw:{value:o.pw??2.2},v:{value:o.v??0}},
vertexShader:`varying vec3 n,p,w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);p=normalize(-m.xyz);w=m.xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec3 n,p,w;uniform float t,a,base,pw,v;
vec3 pal(float x){float k=.5+.5*cos(6.2831*x),j=.5+.5*cos(6.2831*x+2.4);return mix(mix(vec3(1.,.42,.78),vec3(.3,.8,.95),k),vec3(.45,.25,1.),j*.55);}
void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(p))),pw);float an=atan(N.y,N.x);
float s=.5+.5*cos(an-t*1.15);float s2=.5+.5*cos(an-t*1.15+2.6);
vec3 c=mix(vec3(.36,.2,1.),pal(an/6.2831+t*.09),.55*(1.-v));
vec3 violet=mix(vec3(.38,.16,1.),vec3(.45,.75,1.),s2);c=mix(c,violet,v);
float L=pow(max(dot(N,normalize(vec3(cos(t*1.15),.75*sin(t*1.15)+.25,.55))),0.),3.);
vec3 o=c*(f*(.45+1.7*s+.9*s2*s2)+L*.62)+vec3(.035,.025,.07)*(base*12.)*(.4+N.y*.5+.3);
o+=vec3(1.)*pow(max(dot(N,normalize(vec3(cos(t*1.15)*.7,.6,.7))),0.),46.)*.45;
gl_FragColor=vec4(pow(o,vec3(.78)),a);}`});
function bottle(v){const g=new THREE.Group,ms=[];const M=o=>{const m=rim({...o,v});ms.push(m);return m};
const prof=(pts)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),80);
const round=(r,h,c,y=0)=>{const a=[[0,y]];for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;a.push([r-c+Math.sin(t)*c,y+c-Math.cos(t)*c])}for(let i=0;i<=10;i++){const t=i/10*Math.PI/2;a.push([r-c+Math.cos(t)*c,y+h-c+Math.sin(t)*c])}a.push([0,y+h]);return a};
g.add(new THREE.Mesh(prof(round(.56,1.25,.17,-1.05)),M()));
g.add(new THREE.Mesh(prof(round(.25,.16,.03,.2)),M()));
g.add(new THREE.Mesh(prof(round(.31,.34,.05,.32)),M({pw:1.6})));
g.add(new THREE.Mesh(prof(round(.2,.42,.17,.62)),M()));
/* 병 로고: 둥근 면을 따라 감은 도톰한 양각 */
const lm=M({pw:1.1,base:.32});flyShapes(SHARP).forEach((s,i)=>{const q=puff(s,i?-1:1),o=q.attributes.position;for(let n=0;n<o.count;n++){const A=o.getX(n)*.23/.56,r=.562+o.getZ(n)*.07;o.setXYZ(n,Math.sin(A)*r,o.getY(n)*.23-.43,Math.cos(A)*r)}q.computeVertexNormals();g.add(new THREE.Mesh(q,lm))});
g.userData.ms=ms;return g}
const S1=new THREE.Scene,flip=new THREE.Group;
/* 3D 로고: 날개 사이 파인 곳을 한 점으로 모아 뾰족하게, 재질은 병과 같은 것 */
const SHARP=FLY.replace('M54.655 30.5506V30.4676C55.291 30.2642 59.3725 28.8803','M54.2 30.51C56.4 29.86 59.3725 28.8803').replace('C59.3725 32.1378 55.291 30.7536 54.655 30.5506Z','C59.3725 32.1378 56.4 31.16 54.2 30.51Z').replace('C7.46136 28.8803 11.5426 30.2642 12.1788 30.4676V30.5506C11.5426 30.7536 7.46136 32.1378','C7.46136 28.8803 10.43 29.86 12.63 30.51C10.43 31.16 7.46136 32.1378');
/* 외곽선에서 안쪽으로 갈수록 매끈하게 부푸는 면. 외곽선(파인 점 포함)은 그대로 살아 있음 */
function puff(shape,sx){const B=shape.getSpacedPoints(560).slice(0,-1),n=B.length,C=new THREE.Vector2(sx*.33,0),K=44,pos=[],idx=[];
const h=(x,y)=>{let I=0;for(let i=0;i<n;i++){const a=B[i],b=B[(i+1)%n],ex=b.x-a.x,ey=b.y-a.y,l=Math.hypot(ex,ey);if(l<1e-9)continue;const ax=a.x-x,ay=a.y-y,bx=b.x-x,by=b.y-y,d=(ax*ey-ay*ex)/l;if(Math.abs(d)<1e-7)continue;I+=((bx*ex+by*ey)/l/Math.hypot(bx,by)-(ax*ex+ay*ey)/l/Math.hypot(ax,ay))/d}return .74*Math.sqrt(2/Math.max(Math.abs(I),1e-6))};
const zc=h(C.x,C.y);pos.push(C.x,C.y,zc,C.x,C.y,-zc);const at=(k,i,f)=>k===K?2+(K-1)*n*2+i%n:2+((k-1)*n+i%n)*2+f;
for(let k=1;k<K;k++){const s=Math.sin(k/K*Math.PI/2);for(let i=0;i<n;i++){const x=C.x+(B[i].x-C.x)*s,y=C.y+(B[i].y-C.y)*s,z=h(x,y);pos.push(x,y,z,x,y,-z)}}
for(const b of B)pos.push(b.x,b.y,0);
const ccw=THREE.ShapeUtils.area(B)>0;const tri=(a,b,c,f)=>{(f===0)===ccw?idx.push(a,b,c):idx.push(a,c,b)};
for(let f=0;f<2;f++)for(let i=0;i<n;i++){tri(f,at(1,i,f),at(1,i+1,f),f);for(let k=1;k<K;k++){tri(at(k,i,f),at(k+1,i,f),at(k+1,i+1,f),f);tri(at(k,i,f),at(k+1,i+1,f),at(k,i+1,f),f)}}
const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
const fm=rim({pw:1.5,base:.07}),fly=new THREE.Group;flyShapes(SHARP).forEach((s,i)=>{const m=new THREE.Mesh(puff(s,i?-1:1),fm);m.renderOrder=2+i;if(!i)m.onBeforeRender=()=>R.clearDepth();fly.add(m)});fly.scale.setScalar(1.02);
flip.add(fly);const b1=bottle(0);b1.position.y=.04;S1.add(flip,b1);
/* 마지막 장면: 계속 도는 3D 로고 */
const S5=new THREE.Scene,spin=new THREE.Group,endC=$('#c-end'),e2=endC.getContext('2d');fly.children.forEach(m=>spin.add(new THREE.Mesh(m.geometry,rim({pw:1.5,base:.07}))));spin.scale.setScalar(1.12);S5.add(spin);
const S2=new THREE.Scene,b2=bottle(1);b2.scale.setScalar(1.12);b2.position.y=.05;S2.add(b2);
const halo=new THREE.Mesh(new THREE.PlaneGeometry(5,5),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:`varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec2 u;uniform float t;void main(){vec2 q=u-vec2(0.,-.02);float r=length(q);float an=atan(q.y,q.x);float up=smoothstep(-.1,1.,sin(an));float e=0.;for(int i=0;i<3;i++){float R=.42+float(i)*.075+.012*sin(t*1.4-float(i)*.9);e+=smoothstep(R,R-.05,r)*.14;}float sw=.6+.4*sin(an*1.-t*1.1);gl_FragColor=vec4(mix(vec3(.32,.14,1.),vec3(.35,.62,1.),.5+.5*sin(t*.7)),e*up*sw);}`}));halo.position.z=-1.2;S2.add(halo);
/* 모집·선정·후기 아이콘: 유광 캔디. 색 없는 회색에서 아래부터 보라가 차오름(fill 0→1) */
const softEnv=(()=>{const sc=new THREE.Scene;sc.background=new THREE.Color(0x2a1f55);for(const [c,i,x,y,z,w,h] of [[0xffffff,5,-2,6,4,8,4],[0xb79bff,3,-6,0,3,4,6],[0x86a8ff,3,6,0,3,4,6],[0xffffff,1.2,0,0,8,6,4]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);sc.add(m)}return pm.fromScene(sc,.025).texture})();
const candy=(o,c0,f)=>{const m=new THREE.MeshPhysicalMaterial({roughness:.2,clearcoat:1,clearcoatRoughness:.06,...o});m.onBeforeCompile=h=>{h.uniforms.fill=f;h.uniforms.t=U.t;h.uniforms.c0={value:new THREE.Color(c0)};
h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 op;').replace('#include <begin_vertex>','#include <begin_vertex>\nop=position;');
h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 op;uniform float fill,t;uniform vec3 c0;')
.replace('#include <color_fragment>','#include <color_fragment>\nfloat ed=-1.75+fill*3.5+.09*sin(op.x*3.2+t*3.)+.05*sin(op.x*6.-t*4.);float on=1.-smoothstep(ed-.1,ed+.1,op.y);diffuseColor.rgb=mix(c0,diffuseColor.rgb,on);')
.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.55,.32,1.)*exp(-pow((op.y-ed)/.16,2.))*.9*smoothstep(0.,.06,fill)*(1.-smoothstep(.9,1.,fill));')};return m};
const icon={
bubble(m,d){const g=new THREE.Group,s=new THREE.Shape,x=1.16,y=.82,q=.56;s.moveTo(-.12,-y);s.lineTo(x-q,-y);s.absarc(x-q,-y+q,q,-Math.PI/2,0);s.lineTo(x,y-q);s.absarc(x-q,y-q,q,0,Math.PI/2);s.lineTo(-x+q,y);s.absarc(-x+q,y-q,q,Math.PI/2,Math.PI);s.lineTo(-x,-y+q);s.absarc(-x+q,-y+q,q,Math.PI,Math.PI*1.36);s.quadraticCurveTo(-.78,-1.02,-.9,-1.2);s.quadraticCurveTo(-.42,-1.12,-.12,-y);
const b=puff(s,0);b.scale(1,1,.62);b.computeBoundingBox();const z=b.boundingBox.max.z;g.add(new THREE.Mesh(b,m));for(let i=-1;i<2;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.15,32,24),d);o.position.set(i*.5,0,z*(i?.9:1));g.add(o)}return g},
check(m,d){const g=new THREE.Group,s=new THREE.Shape;for(let i=0;i<240;i++){const a=i/240*Math.PI*2,r=1.12+.075*Math.cos(a*10);s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
const b=puff(s,0);b.scale(1,1,.5);b.computeBoundingBox();const z=b.boundingBox.max.z;g.add(new THREE.Mesh(b,m));
const P=[[-.44,.0],[-.12,-.33],[.48,.33]].map(p=>new THREE.Vector3(...p,z*(1-.35*Math.hypot(...p)**2)+.05));for(let i=0;i<2;i++)g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(P[i],P[i+1]),20,.115,20),d));P.forEach(p=>{const o=new THREE.Mesh(new THREE.SphereGeometry(.115,24,18),d);o.position.copy(p);g.add(o)});return g},
star(m){const s=new THREE.Shape,pt=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.7:1.32;pt.push([Math.cos(a)*r,Math.sin(a)*r])}const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];pt.forEach((p,i)=>{const k=i%2?.2:.34,a=L(p,pt[(i+9)%10],k),b=L(p,pt[(i+1)%10],k);s[i?'lineTo':'moveTo'](...a);s.quadraticCurveTo(...p,...b)});s.closePath();const b=puff(s,0);b.scale(1,1,.72);return new THREE.Mesh(b,m)}};
const pose={bubble:[.22,-.42,.14],check:[-.2,.42,-.1],star:[.2,-.36,-.16]},trio=$('.trio');
const tiles=$$('.tile').map((e,i)=>{const cv=document.createElement('canvas');cv.width=280;cv.height=420;e.append(cv);const k=e.dataset.obj,s=new THREE.Scene,f={value:0},g=icon[k](candy({color:0x7434ff,sheen:.5,sheenColor:new THREE.Color(0xc9a6ff)},0x2a2733,f),candy({color:0xffffff},0x4a4656,f));s.environment=softEnv;s.environmentIntensity=.75;const l=new THREE.DirectionalLight(0xffffff,2.2);l.position.set(-2,4,5);const l2=new THREE.DirectionalLight(0x5f7dff,1.6);l2.position.set(4,-3,1);s.add(g,l,l2);return{s,g,f,p:pose[k],i,cx:cv.getContext('2d')}});
/* 카드가 보이면 하나씩 차례로 색이 참. 완전히 벗어났다 돌아오면 다시 */
let paintAt=reduce?-99:null,want=reduce;if(!reduce)new IntersectionObserver(e=>{const r=e[0].intersectionRatio;if(r>.55)want=true;else if(r===0){want=false;paintAt=null}},{threshold:[0,.55]}).observe(trio);
const drawTiles=T=>{if(want&&paintAt===null)paintAt=T+.95;for(const o of tiles){const x=paintAt===null?0:clamp((T-paintAt-o.i*.32)/.65);o.f.value=x*x*(3-2*x)}
R.toneMapping=THREE.ACESFilmicToneMapping;R.setSize(280,420,false);cam.aspect=2/3;cam.updateProjectionMatrix();cam.position.set(0,0,10.7);for(const o of tiles){o.g.rotation.set(o.p[0]+Math.sin(T*.9+o.i)*.08,o.p[1]+Math.sin(T*.8+o.i*1.4)*.3,o.p[2]);R.render(o.s,cam);o.cx.clearRect(0,0,280,420);o.cx.drawImage(R.domElement,0,0)}R.toneMapping=THREE.NoToneMapping;cam.aspect=1;cam.updateProjectionMatrix()};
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
const hero=$('#c-hero'),bust=$('#c-bust'),h2=hero.getContext('2d'),u2=bust.getContext('2d'),scr=$('.orb');
const vis=new Map([[wave,true],[hero,true],[bust,false],[trio,false],[endC,false],[foot,false]]);const vo=new IntersectionObserver(e=>e.forEach(x=>vis.set(x.target,x.isIntersecting)),{rootMargin:'60px'});vo.observe(hero);vo.observe(wave);vo.observe(bust);vo.observe(trio);vo.observe(endC);vo.observe(foot);
cam.aspect=1;cam.lookAt(0,0,0);cam.updateProjectionMatrix();
const paint=(sc,cv,cx,z)=>{const w=cv.width;R.setSize(w,w,false);cam.position.set(0,0,z);R.render(sc,cam);cx.clearRect(0,0,w,w);cx.drawImage(R.domElement,0,0)};
const D=7.2;
/* 스크롤 진행도 0→1, 살짝 늦게 따라와 부드럽게 */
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
 if(vis.get(hero)){const p=T%D,k=p<2.7?0:p<3.9?ease((p-2.7)/1.2):p<6.2?1:1-ease((p-6.2)/(D-6.2));const back=p>6;
 const bo=clamp((.56-k)/.2);b1.visible=bo>.01;b1.userData.ms.forEach(m=>m.uniforms.a.value=bo);b1.rotation.set(.08,T*Math.PI*2/D-1.18+k*Math.PI*2*(back?-1:1),-.1+Math.sin(T*.9)*.06);b1.scale.setScalar(1.24*(1-.22*clamp(k*2)));
 fm.uniforms.a.value=clamp((k-.36)/.2);fly.scale.setScalar(1.1*(.72+.28*clamp((k-.36)/.64)));fly.rotation.set(Math.sin(T*1.1)*.14,Math.sin(T*1.5)*.42,0);fly.visible=k>.36;flip.rotation.y=k*Math.PI*2*(back?-1:1);
 scr.style.setProperty('--glow',(clamp(k*2-1)*(.7+.3*Math.sin(T*2.4))).toFixed(3));paint(S1,hero,h2,6.35)}
 if(vis.get(foot)){const s=WU.s.value,a=WU.q.value,b=WU.bk.value;WU.s.value=FS;WU.q.value=0;WU.bk.value=0;WU.fill.value=1;R.setSize(foot.width,foot.height,false);R.render(S3,cam);f2.drawImage(R.domElement,0,0);WU.s.value=s;WU.q.value=a;WU.bk.value=b;WU.fill.value=0}
 if(vis.get(trio))drawTiles(T);
 if(vis.get(endC)){spin.rotation.set(Math.sin(T*.8)*.1,T*1.25,0);paint(S5,endC,e2,6.35)}
 if(vis.get(bust)){b2.rotation.set(.06,T*.55,Math.sin(T*.7)*.05);const r=bust.getBoundingClientRect();bust.style.setProperty('--o',clamp((innerHeight-r.top)/(r.height*1.15)).toFixed(3));paint(S2,bust,u2,6.8)}}
window.__draw=draw;
if(reduce){vis.set(bust,true);vis.set(trio,true);vis.set(endC,true);vis.set(foot,true);draw(.2);return}
const t0=performance.now();(function f(t){draw((t-t0)/1000);requestAnimationFrame(f)})(t0)}
try{start3D()}catch(e){console.warn('3D를 표시할 수 없어요',e)}

/* ---------- 스크롤 ---------- */
const fl=$('.float'),hc=$('.hero .cta'),price=$('#price'),end=$('#end'),c1=$('.c1'),c2=$('.c2'),chev=$('.chev');
function onS(){const H=innerHeight,p=price.getBoundingClientRect();fl.classList.toggle('on',$('.rise').getBoundingClientRect().bottom<H*.5&&p.top>H*.72);
if(!reduce){const k=(p.top+p.height/2-H/2)/H;c1.style.transform=`translateY(${k*-26}px) rotate(${k*24}deg)`;c2.style.transform=`translateY(${k*14}px) rotate(${k*-20}deg)`}
document.body.style.setProperty('--amb',clamp(1-scrollY/700,.22))}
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
const copy=async(s,m)=>{try{await navigator.clipboard.writeText(s);toast(m)}catch{toast('복사하지 못했어요, 직접 선택해 복사해 주세요')}};
$('#copy').addEventListener('click',()=>copy(text,'신청 내용을 복사했어요'));
/* 가이드: assets/guide.pdf를 넣고 build.py를 돌리면 data-guide에 주소가 채워짐 */
document.querySelectorAll('[data-guide]').forEach(b=>b.addEventListener('click',()=>{const u=b.dataset.guide;if(!u)return toast('가이드를 준비하고 있어요');const a=document.createElement('a');a.href=u;a.download='바비톡_체험단_가이드.pdf';document.body.append(a);a.click();a.remove()}));
