// New character showcase: plays once when a batch of characters arrives, and again from the news button on Home.
// For the next batch: change BATCH. Each act names a scene in SCENE below (sand, bloom, snow, rain). Legendaries use their own intro from legend.js, so list them last.
import { HEAD, WHO, intro, load as warm } from './legend.js?v=6b1e1959'
import { card } from './roster.js?v=6b1e1959'
import { RC } from './ui.js?v=6b1e1959'
export const BATCH = { id: 'skypiea', small: 'New characters', title: 'Skypiea', acts: [
  { k: 'sogeking1', scene: 'sky', c: '#ffd34a', role: 'King of the snipers', say: 'From Sniper Island, far away in your heart!' },
  { k: 'luffy2' },
  { k: 'enel1', then: 'amaru1' }] }
// entrances from earlier batches
const PAST = [
  { k: 'crocodile1', scene: 'sand', c: '#ffc64a', role: 'Warlord of the desert', say: 'Everything dries up in the end. Even kingdoms.' },
  { k: 'vivi1', scene: 'rain', c: '#8fe3ff', role: 'Princess of Alabasta', say: 'This country is alive. I will not let it fall.' },
  { k: 'chopper1', scene: 'snow', c: '#ff9ccb', role: 'Doctor of the Straw Hats', say: 'Calling me a great doctor won\'t make me happy! ...Say it again.' },
  { k: 'robin1', scene: 'bloom', c: '#c89bff', role: 'The assassin', say: 'Hold still. It will only be one small sound.' }]
// everyone who has an entrance scene of their own, from every batch so far. When BATCH changes, keep the old acts here so the Theatre still has them
export const SOLO = [...BATCH.acts.filter(a => a.scene), ...PAST]
const SEEN = 'id_seen', A = 2.9, OPEN = 1.9
export const fresh = () => { try { return localStorage.getItem(SEEN) !== BATCH.id } catch { return false } }
const mark = () => { try { localStorage.setItem(SEEN, BATCH.id) } catch { } }
const COMMON = `
uniform vec3 C;
float petal(vec2 f,float a){float c=cos(a),s=sin(a);f=mat2(c,-s,s,c)*f;f.x*=1.+f.y*2.2;return S(.16,.11,length(f*vec2(1.7,1.)));}
vec4 petals(vec2 p,float t,float k,vec3 col){vec4 o=vec4(0.);for(int i=0;i<4;i++){float z=float(i),sz=5.6-z*1.15;vec2 g=vec2(p.x*sz+t*(1.1+z*.35)+.35*sin(p.y*2.+t+z*2.),p.y*sz+t*(1.3+z*.45));vec2 id=floor(g);float h=h1(id+z*7.);vec2 f=fract(g)-.5-(vec2(h1(id+3.),h1(id+8.))-.5)*.5;f.y/=.35+.65*abs(sin(t*2.2*h+h*30.));float a=petal(f,h*6.3+t*(h-.5)*3.)*step(1.-k,h1(id+z));vec3 c=mix(col,vec3(1.),.25+.5*h)*(.72+.1*z);o=mix(o,vec4(c,1.),a);}return o;}
// the character: shadow on the scene, soft glow behind, bright edge on the side of the light
vec3 chr(vec3 c,vec2 p,float t,vec2 hc,float hs,vec3 rim,float side,vec4 ed){vec2 cc=hc+vec2(side*(.9*exp(-t*8.)-.03*t),.008*sin(t*1.7));float z=hs*(1.+.022*t+.12*exp(-t*9.));vec2 u=uvA(p,cc,z);float em=S(0.,max(ed.x,.001),u.x)*S(0.,max(ed.y,.001),1.-u.x)*S(0.,max(ed.z,.001),u.y)*S(0.,max(ed.w,.001),1.-u.y);
 c*=1.-.5*cut(u+vec2(.03*side,-.025),4.6).a*em;float f=fbm(vec2(p.x*3.,p.y*2.-t*2.));c+=rim*S(.1,.9,cut(u,5.5).a*(.5+f*.8))*.4*em;vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.08+.5;b+=rim*max(0.,m.a-cut(u+vec2(.011*side,.004),2.3).a)*.75;b+=S(.06,.0,abs(dot(u-vec2(.5,.6),normalize(vec2(1.,.8)))+.85-t*1.15))*.4*rim;return mix(c,b,m.a*em);}
`
const SCENE = { sky: `
vec3 cum(vec3 c,vec2 p,vec2 q,float lo,float hi){float a=fbm(q),b=fb3(q+vec2(.11,.17));return mix(c,mix(vec3(.42,.62,.93),vec3(1.,.99,.95),S(-.07,.16,a-b+.03)),S(lo,hi,a));}
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(.55,.88,1.),vec3(.03,.3,.82),S(-.5,1.,p.y));vec2 so=vec2(mix(-W*.45,.3,tall),.75),d=p-so;float an=atan(d.y,d.x),ray=vn(vec2(an*10.+t*.2,1.))*.6+vn(vec2(an*25.-t*.3,4.))*.4;c+=vec3(1.,.9,.6)*S(.4,.9,ray)*exp(-length(d)*.7)*.8+vec3(1.,.95,.75)*exp(-length(d)*3.)*.9;
 c=cum(c,p,vec2(p.x*.8-t*.06,p.y*1.5+1.),.5,.62);
 // the giant beanstalk far away
 float bx=mix(W*.34,-.3,tall)+.06*sin(p.y*5.);float bs=S(.05,.04,abs(p.x-bx)-.012*sin(p.y*40.));c=mix(c,mix(vec3(.16,.5,.4),vec3(.42,.76,.5),S(.04,-.04,p.x-bx)),bs*.9);vec2 lf=vec2(p.x-bx,fract(p.y*2.6)-.5);float sd=mod(floor(p.y*2.6),2.)*2.-1.;c=mix(c,vec3(.45,.8,.45),S(.1,.08,length(vec2(lf.x-.15*sd,lf.y)*vec2(.7,1.1))));
 // seas of cloud, each one nearer
 for(int i=0;i<4;i++){float k=float(i),y=-.24-.2*k+.16*(fb3(vec2(p.x*(1.3-.15*k)+k*7.+t*(.05+.05*k),k))-.5)+.05*abs(sin(p.x*(4.-k*.6)+k*2.+t*.1));float e=y-p.y;vec3 w=mix(vec3(1.,1.,.98),vec3(.5,.68,.96),S(.0,.36,e+.22*(fb3(p*3.+k*3.+t*.05)-.4)));c=mix(c,w,S(-.004,.012,e));}return c;}
float bird(vec2 q,float t){q.y+=.06*(fb3(vec2(q.x*4.-t*9.,q.y*4.))-.5)*2.;float wy=.42*pow(abs(q.x),.8)*(.75+.35*sin(t*9.))-.06;float w=S(.17,.0,abs(q.y-wy)*(1.+1.2*abs(q.x)))*S(.95,.5,abs(q.x));float b=S(.2,.0,length(q*vec2(1.5,.75)));float tl=S(.12,.0,abs(q.x+.04*sin(q.y*9.+t*8.)))*S(-1.1,-.2,q.y)*step(q.y,0.);return max(max(w,b),tl*.8);}
vec3 fr(vec3 c,vec2 p,float t){float k=t/1.05;vec2 q=p-mix(vec2(-2.1,-.75),vec2(2.5,1.1),k);float a=-.95;q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;q/=.95;float n=fbm(q*3.+vec2(0.,t*5.));float f=bird(q,t)*(.65+.75*n)*step(k,1.5);c=mix(c,vec3(.95,.2,.03),S(.12,.35,f)*.9);c=mix(c,vec3(1.,.62,.1),S(.3,.6,f));c=mix(c,vec3(1.,.97,.7),S(.55,.95,f));
 for(int i=0;i<3;i++){float z=float(i);vec2 g=vec2(p.x*(3.+z*2.)-t*(.8+z*.3),p.y*(3.+z*2.)-t*(.6+z*.3)+.3*sin(p.x*3.+t*2.+z));vec2 id=floor(g),e=fract(g)-.5-(vec2(h1(id),h1(id+4.))-.5)*.7;c+=vec3(1.,.6,.2)*S(.05,.0,length(e))*step(.72,h1(id+9.))*S(2.6,.4,t);}
 float w=t/.5;c=mix(c,vec3(1.),S(.1,-.05,w-.35-.7*fbm(p*2.+t))*step(w,1.4));return c;}`,
storm: `
float bo(vec2 p,float x,float s){float n=(fb3(vec2(p.y*2.2+s*7.,s))-.5)*.75+(vn(vec2(p.y*13.,s*3.))-.5)*.12;return .005/(abs(p.x-x-n)+.0015);}
vec3 sc(vec2 p,float t,float W,float tall){float cl=fbm(vec2(p.x*.8+t*.1,p.y*1.5)),cd=fb3(vec2(p.x*.8+t*.1+.1,p.y*1.5+.18));vec3 c=mix(vec3(.03,.04,.16),vec3(.2,.2,.56),cl*1.2);c+=vec3(.4,.42,.95)*S(.0,.22,cl-cd+.04)*.55;vec2 o=p-vec2(0.,.72);float r=length(o*vec2(.8,1.));c+=vec3(.25,.65,1.)*exp(-r*1.5)*.85;
 for(int i=0;i<4;i++){float k=float(i);float b=bo(p,(k-1.5)*W*.52,k*3.+2.)*step(-.35,p.y);c+=vec3(.25,.75,1.)*min(b,1.2)+vec3(1.)*S(.7,2.2,b);}
 for(int i=0;i<4;i++){float k=float(i),y=-.28-.19*k+.14*(fb3(vec2(p.x*(1.3-.15*k)+k*7.+t*.1,k))-.5)+.04*abs(sin(p.x*(4.-k*.6)+k*2.));float e=y-p.y;vec3 w=mix(vec3(.7,.86,1.),vec3(.13,.17,.46),S(.0,.34,e+.2*(fb3(p*3.+k*3.)-.4)));c=mix(c,w,S(-.004,.012,e));}return c;}
vec3 fr(vec3 c,vec2 p,float t){return c;}`,
sand: `
float dune(float x,float k){return (fb3(vec2(x*.8+k*9.,k))-.5)*.5+.12*sin(x*1.3+k*4.);}
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(1.,.63,.2),vec3(.3,.07,.1),S(-.3,1.,p.y));vec2 so=vec2(mix(W*.42,.1,tall),.34);float sd=length(p-so);c+=vec3(1.,.6,.2)*exp(-max(sd-.5,0.)*2.2)*.7;c=mix(c,vec3(1.,.86,.5),S(.51,.5,sd));
 float far=S(.0,-.01,p.y+.16-.03*sin(p.x*2.));vec2 q=vec2(abs(fract(p.x*1.7+.2)-.5),p.y+.16);c=mix(c,vec3(.45,.16,.1),max(far,step(q.y,.2-.4*q.x)*step(.12,q.x*0.+h1(vec2(floor(p.x*1.7+.2),3.)))*.75));
 for(int i=0;i<3;i++){float k=float(i),y=-.26-.24*k+dune(p.x+t*(.05+.07*k),k)*.5;float d=y-p.y;vec3 s=mix(vec3(.93,.5,.17),vec3(.42,.12,.08),S(.0,.34,d+.12*(fb3(p*vec2(3.,9.)+k)-.4)))*(1.-.16*k);c=mix(c,s,S(-.004,.004,d));}
 vec2 d=p-so+vec2(-.08,.28);float r=length(d*vec2(1.,.82));float a=r*1.7-t*2.8;vec2 v=mat2(cos(a),-sin(a),sin(a),cos(a))*d;float n=fbm(v*vec2(3.,3.)),rg=exp(-pow((r-.85)/.34,2.));c=mix(c,mix(vec3(.5,.22,.1),vec3(1.,.86,.58),S(.3,.7,n)),S(.36,.66,n*rg+.12*rg)*.95);return c;}
vec3 fr(vec3 c,vec2 p,float t){for(int i=0;i<3;i++){float k=float(i);float n=fbm(vec2(p.x*(.8+k*.4)-t*(2.6+k),p.y*(3.4+k*1.6)+.5*sin(p.x*1.8+t*1.3+k*2.)));c=mix(c,mix(vec3(.78,.4,.15),vec3(1.,.82,.5),n),S(.56,.8,n+.16*S(.2,-1.,p.y))*.62);}float w=fbm(vec2(p.x*.9-t*3.,p.y*2.));float l=t/.5+.5*(w-.5);c=mix(c,mix(vec3(.72,.36,.13),vec3(1.,.8,.46),w),S(.06,-.1,l-.35-.3*(p.x*.2+.5)));return c;}`,
rain: `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(.62,.93,1.),vec3(.02,.27,.66),S(-.5,1.,p.y));vec2 so=vec2(mix(-W*.2,0.,tall),1.2);vec2 d=p-so;float an=atan(d.x,-d.y);float ray=vn(vec2(an*9.+t*.25,1.))*.6+vn(vec2(an*23.-t*.4,4.))*.4;
 float cl=fbm(vec2(p.x*.9-t*.12,p.y*1.7)),c2=fb3(vec2(p.x*.9-t*.12+.1,p.y*1.7+.16));c=mix(c,mix(vec3(.3,.5,.78),vec3(1.,.99,.95),S(-.08,.16,cl-c2+.04)),S(.42,.62,cl+.12*p.y)*.95);c+=vec3(1.,.9,.6)*S(.42,.9,ray)*exp(-length(d)*.55)*1.05;
 // the city
 float b=-1.;for(int i=0;i<3;i++){float k=float(i);float x=p.x*(1.5+k*.8)+k*3.1+t*.03;float id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k));float top=-.42-.09*k+h*.26;float dome=top+.17*sqrt(max(0.,1.-pow(f/(.26+.1*h),2.)));float s=max(S(.004,-.004,p.y-dome)*step(abs(f),.26+.1*h),S(.004,-.004,p.y-(top-.07)));s=max(s,S(.02,.008,abs(f-.36))*S(.004,-.004,p.y-top-.24)*step(.5,h));c=mix(c,mix(vec3(.98,.87,.66),vec3(.62,.6,.72),k*.12+.5*S(top,top-.6,p.y))*(.86+.2*S(-.1,-.3,f)),s);}
 return c;}
vec3 fr(vec3 c,vec2 p,float t){for(int i=0;i<4;i++){float z=float(i),s=9.+z*7.;vec2 g=vec2(p.x*s+p.y*s*.16,p.y*(1.1+z*.35)+t*(5.4-z*.6));vec2 id=floor(g),f=fract(g);float h=h1(id+z*11.);float l=S(.09,.0,abs(f.x-.5-(h-.5)*.6))*S(.0,.3,f.y)*S(.75,.3,f.y)*step(.45,h);c+=vec3(.75,.95,1.)*l*(.62-.12*z);}
 float y=-.72-p.y;if(y>0.){float d=1./(y+.12);vec2 w=vec2(p.x*d*1.2,d*2.2);vec3 wa=mix(vec3(.05,.38,.66),vec3(.75,.96,1.),fb3(w+vec2(0.,t)));for(int i=0;i<3;i++){vec2 g=w*(.7+float(i)*.5)+float(i)*5.;vec2 id=floor(g),f=fract(g)-.5;float ph=fract(t*1.5+h1(id));wa+=S(.05,.0,abs(length(f)-ph*.45))*(1.-ph)*.7;}c=mix(c,wa,S(.0,.05,y)*.9);}
 float w=t/.55;c=mix(c,vec3(.86,.97,1.),S(.12,.0,w-.5-.5*p.y*.6+.2*fb3(p*3.))*step(w,1.3));return c;}`,
snow: `
vec3 sc(vec2 p,float t,float W,float tall){vec3 c=mix(vec3(1.,.72,.84),vec3(.1,.12,.4),S(-.4,1.1,p.y));vec2 g=p*20.;vec2 id=floor(g);c+=step(.95,h1(id))*S(.12,.0,length(fract(g)-.5))*S(.3,1.,p.y);vec2 mo=vec2(mix(W*.12,-.2,tall),.55);c+=vec3(1.,.8,.9)*exp(-length(p-mo)*1.5)*.45;c=mix(c,vec3(1.,.97,.95),S(.205,.2,length(p-mo)));
 // the drum mountains
 for(int i=0;i<3;i++){float k=float(i),x=p.x*(1.05+k*.1)+k*1.7-.2+t*.02*(k+1.),id=floor(x),f=fract(x)-.5,h=h1(vec2(id,k+2.));float w=.17+.09*h,top=.46-.3*k+h*.3,y=p.y;float e=w*(1.+.35*S(top,top-1.1,y))+.015*(vn(vec2(y*16.,id))-.5);float s=S(.008,-.008,abs(f)-e)*S(.006,-.006,y-top-.02*sin(f*18.));vec3 m=mix(vec3(.42,.36,.6),vec3(.2,.17,.4),S(-.6,.6,f/w))*(1.1-.12*k);m=mix(m,vec3(1.,.95,1.),S(.1,.0,top-y-.05*vn(vec2(f*22.,id))));c=mix(c,mix(m,vec3(1.,.72,.84),.35-.15*k),s);}
 // the blossom that opened over the island
 vec2 q=p-vec2(mix(-W*.34,0.,tall),.3);float op=ez(t*1.1);float bl=fbm(p*2.6+vec2(t*.12,0.)),b2=fb3(p*2.6+vec2(t*.12+.16,.22));float m=S(.02,.2,op*.78-length(q*vec2(.72,1.15))*.86+(bl-.5)*.95);c=mix(c,mix(vec3(.86,.28,.55),vec3(1.,.86,.93),S(-.1,.16,bl-b2+.02)+.15*q.y),m);
 float y=-.66+.07*sin(p.x*1.7+1.)-p.y;c=mix(c,mix(vec3(1.,.93,.98),vec3(.62,.6,.9),S(0.,.5,y+.15*fb3(p*4.))),S(-.004,.01,y));return c;}
vec3 fr(vec3 c,vec2 p,float t){vec4 q=petals(p,t*.8,.34,vec3(1.,.5,.75));c=mix(c,q.rgb,q.a);for(int i=0;i<3;i++){float z=float(i);vec2 g=vec2(p.x*(5.+z*3.)+.4*sin(p.y*3.+t+z),p.y*(5.+z*3.)+t*(2.2+z*.3));vec2 id=floor(g),f=fract(g)-.5-(vec2(h1(id),h1(id+4.))-.5)*.7;c+=S(.07,.0,length(f))*.8*step(.55,h1(id+9.));}
 float w=t/.6;float n=fbm(p*2.2+t);c=mix(c,vec3(1.,.8,.9),S(.1,-.05,w-.35-.7*n)*step(w,1.4));return c;}`,
bloom: `
float flo(vec2 d,float n,float R,float a0){float r=length(d),a=atan(d.y,d.x)+a0;float k=abs(cos(a*n*.5));return R*(.42+.58*pow(k,.55))-r;}
vec3 sc(vec2 p,float t,float W,float tall){vec2 so=vec2(mix(-W*.36,.0,tall),.12);float r=length(p-so);vec3 c=mix(vec3(.34,.08,.5),vec3(.035,.008,.09),S(.1,2.2,r));float n=fbm(p*1.5+vec2(t*.1,-t*.06));c+=vec3(.5,.12,.6)*S(.45,.9,n)*.45;
 float op=ez(t*.95);for(int i=0;i<5;i++){float k=float(i);float R=(1.75-.31*k)*op*(.9+.1*ez(t*1.4-k*.12));vec2 d=p-so;float a0=k*.63+t*(.1+.02*k)*(mod(k,2.)*2.-1.);float f=flo(d,5.,R,a0);float a=atan(d.y,d.x)+a0,vein=pow(abs(sin(a*2.5)),14.);vec3 pc=mix(vec3(.5,.1,.62),vec3(1.,.66,.95),S(.6,.0,f/max(R,.01))*.85+.07*k);pc*=.7+.3*S(.0,.5,length(d)/max(R,.01));pc+=vec3(1.,.8,1.)*vein*.12;pc=mix(pc,vec3(1.,.85,1.),S(.03,.0,f)*.6);c*=1.-.45*S(-.2,.0,f)*S(.06,.0,f);c=mix(c,pc,S(.0,.012,f)*.96);}
 float g=length(p-so);c+=vec3(1.,.8,.4)*exp(-g*9./max(op,.1))*.8;return mix(c,vec3(.05,.01,.1),mix(S(W*.0,W*.95,p.x),S(-.1,-.8,p.y),tall)*.72);}
vec3 fr(vec3 c,vec2 p,float t){vec4 q=petals(p,t,.4,vec3(.95,.4,.85));c=mix(c,q.rgb,q.a);float w=t/.6;float f=flo(p,6.,3.9*w*w,t*1.5);c=mix(vec3(.1,.02,.16),c,S(-.02,.02,f)+step(1.,w));c+=vec3(1.,.6,1.)*exp(-abs(f)*14.)*step(w,1.);return c;}` }
// where each scene puts the character: wide screen [x from centre as a share of the width, y, size], tall screen [x, y, size], side they slide in from, how much each edge melts away [left, right, top, bottom]
const PUT = { sky: ['W*.4,-.1', 2.15, '.1,.12', 1.5, 1, '.06,.04,.0,.1'], storm: ['0.,0.', 1, '0.,0.', 1, 1, '.0,.0,.0,.0'], sand: ['W*.42,-.12', 2.9, '.05,.22', 2.1, 1, '.0,.04,.0,.0'], rain: ['-W*.42,-.2', 2.55, '.0,.16', 1.85, -1, '.0,.03,.0,.0'], snow: ['W*.48,-.3', 3.05, '.0,.2', 1.95, 1, '.1,.0,.0,.14'], bloom: ['-W*.5,-.06', 2.45, '-.02,.3', 1.5, -1, '.0,.16,.0,.12'] }
const build = (n, bare) => { const [a, za, b, zb, side, ed] = PUT[n]; return HEAD + COMMON + SCENE[n] + `
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;float W=R.x/R.y,tall=step(W,.85);vec3 c=sc(p,T,W,tall);${bare ? 'if(false)' : ''}c=chr(c,p,max(0.,T-.22),tall>.5?vec2(${b}):vec2(${a}),tall>.5?${zb.toFixed(2)}:${za.toFixed(2)},C,${side.toFixed(1)},vec4(${ed}));${bare ? '' : 'c=fr(c,p,T);'}c=mix(c,c*vec3(.2,.12,.2),${bare ? '0.*' : ''}mix(S(-.1,.9,p.x*${(-side).toFixed(1)}/W),0.,tall)*.5+tall*S(-.15,-.75,p.y)*.8);c*=1.-.16*dot(p*.5,p*.5);c+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;c+=C*S(${(A - .2).toFixed(2)},${A.toFixed(2)},T)*.9;o=vec4(clamp(c,0.,1.),1.);}` }
const img = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s })
async function studio(acts, bare) { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null; const par = gl.getExtension('KHR_parallel_shader_compile'), sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }, vs = sh(gl.VERTEX_SHADER, `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const X = acts.map(a => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, build(a.scene, bare)); gl.attachShader(p, vs); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, f, a } }), pics = await Promise.all(acts.map(a => img(`cards/f_${a.k}.webp?v=6b1e1959`)))
  for (const [i, x] of X.entries()) { while (par && !gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 30)); if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw Error(x.a.scene + ': ' + gl.getShaderInfoLog(x.f)); gl.useProgram(x.p); x.u = Object.fromEntries(['R', 'T', 'A', 'C', 'asp'].map(n => [n, gl.getUniformLocation(x.p, n)])); x.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pics[i]); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); x.asp = pics[i].width / pics[i].height; const h = parseInt(x.a.c.slice(1), 16); x.c = [h >> 16, h >> 8 & 255, h & 255].map(v => v / 255) }
  const draw = (i, t) => { const x = X[i]; gl.useProgram(x.p); gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, x.t); gl.uniform2f(x.u.R, cv.width, cv.height); gl.uniform1f(x.u.T, t); gl.uniform1f(x.u.asp, x.asp); gl.uniform3f(x.u.C, ...x.c); gl.uniform1i(x.u.A, 0); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  // first frames are the slow ones, so get them out of the way. Then time a small one to pick a size this machine can keep up with
  cv.width = 480; cv.height = 270; const px = new Uint8Array(4); let worst = 0; for (let i = 0; i < X.length; i++) for (let n = 0; n < 2; n++) { const a = performance.now(); draw(i, 1); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (n) worst = Math.max(worst, performance.now() - a) }
  let drop = 1; const size = () => { const q = Math.max(.35, Math.min(devicePixelRatio || 1, 1.5, 1500 / Math.max(innerWidth, innerHeight), Math.sqrt(9 * 129600 / (worst || .01) / (innerWidth * innerHeight)))) * drop, w = Math.round(innerWidth * q), h = Math.round(innerHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } }
  return { cv, draw, size, lower() { drop = .7 }, end() { gl.getExtension('WEBGL_lose_context')?.loseContext() } } }

const wait = ms => new Promise(r => setTimeout(r, ms))
let running = false
export async function showcase({ shop = () => { }, still = false, only } = {}) { if (running) return; running = true; const back = document.activeElement, o = document.createElement('div'), moving = only ? SOLO.filter(a => a.k === only) : BATCH.acts.filter(a => a.scene), stars = only ? [] : BATCH.acts.filter(a => WHO[a.k] && !a.scene).flatMap(a => a.then ? [a.k, a.then] : [a.k]); o.className = only ? 'sw solo' : 'sw'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', `${BATCH.small}: ${BATCH.title}`)
  o.innerHTML = `<div class="sw-v"></div><div class="sw-t"><small>${BATCH.small}</small><b>${[...BATCH.title].map((l, i) => `<i style="--i:${i}">${l}</i>`).join('')}</b></div><div class="sw-n"></div><button class="sw-skip">Skip</button>`; document.body.append(o); const $ = s => o.querySelector(s); let gone = false, next = null, raf
  const key = e => { if (e.key === 'Tab') { const b = [...o.querySelectorAll('button')]; e.preventDefault(); b[(b.indexOf(document.activeElement) + (e.shiftKey ? b.length - 1 : 1)) % b.length]?.focus() } if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); o.classList.contains('end') ? close() : skip() } }; addEventListener('keydown', key, true); $('.sw-skip').focus()
  const skip = () => { gone = true; next?.() }, close = () => { removeEventListener('keydown', key, true); o.style.pointerEvents = 'none'; o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 1 : 260, fill: 'forwards' }); setTimeout(() => o.remove(), still ? 0 : 280); running = false; if (back?.isConnected) back.focus?.() }
  $('.sw-skip').onclick = e => { e.stopPropagation(); skip() }; o.onclick = e => { if (!o.classList.contains('end') && !e.target.closest('button')) next?.() }
  if (!still) try { const t0 = performance.now(); for (const k of stars) warm(k).catch(() => { }); const st = await Promise.race([studio(moving), wait(9000)]); if (!st) throw Error('no studio')
    await Promise.race([wait(only ? 0 : Math.max(0, OPEN * 1000 - (performance.now() - t0))), new Promise(r => { next = r })]); $('.sw-v').append(st.cv); o.classList.add('run')
    for (const [i, a] of moving.entries()) { if (gone) break; const c = card(a.k), n = $('.sw-n'); n.className = 'sw-n ' + (PUT[a.scene][4] > 0 ? 'l' : 'r'); n.style.setProperty('--c', a.c); n.style.setProperty('--fit', Math.min(1, 6.4 / c.name.length)); n.innerHTML = `<em>${a.role}</em><strong>${c.name}</strong><p>${a.say}</p><span style="--r:${RC[c.rarity]}">${c.rarity}</span>`; let cut = false, t1 = 0, last = 0, slow = 0; await new Promise(done => { next = () => { cut = true; done() }; const tick = now => { if (cut) return; t1 ||= now; if (last && now - last > 34 && ++slow === 10) st.lower(); last = now; const t = (now - t1) / 1000; if (t >= A) return done(); st.size(); st.draw(i, t); raf = requestAnimationFrame(tick) }; raf = requestAnimationFrame(tick) }); cancelAnimationFrame(raf) }
    $('.sw-n').innerHTML = ''; st.end(); next = null; for (const k of stars) if (!gone) { o.classList.add('dark'); await intro(k).catch(() => { }) } } catch (e) { console.warn('showcase', e.message) }
  // the whole batch goes up on the board
  if (only) return close(); mark(); next = null; o.classList.add('end'); o.classList.remove('dark'); o.innerHTML = `<div class="sw-b"><h2><small>${BATCH.small}</small>${BATCH.title}</h2><div class="sw-p">${[...BATCH.acts].reverse().sort((a, b) => !!WHO[b.k] - !!WHO[a.k]).map((a, i) => `<figure style="--i:${i};--a:${[-2.2, 1.6, -1.2, 2.3, -1.7][i % 5]}deg"><img src="cards/${a.k}.webp?v=6b1e1959" alt="${card(a.k).name}, ${card(a.k).rarity}" draggable="false"></figure>`).join('')}</div><div class="sw-go"><button class="go" data-shop>Find them in the Shop</button><button class="sw-x" data-x>Close</button>${still ? '' : '<button class="sw-x" data-re>Watch again</button>'}</div></div>`
  if (still) o.classList.add('still'); o.querySelector('[data-shop]').focus(); o.onclick = e => { const b = e.target.closest('button'); if (!b) return; if ('shop' in b.dataset) { close(); shop() } else if ('x' in b.dataset) close(); else { removeEventListener('keydown', key, true); o.remove(); running = false; showcase({ shop, still }) } } }
// one frozen frame of one scene, for design checks. scene = its name
export async function peek(scene, t, w, h, bare) { const a = SOLO.find(a => a.scene === scene) || { k: 'enel1', scene, c: '#6fd8ff' }, s = await (peek[scene + !!bare] ||= studio([a], bare)); s.cv.width = w; s.cv.height = h; s.draw(0, t); const d = document.createElement('canvas'); d.width = w; d.height = h; d.getContext('2d').drawImage(s.cv, 0, 0); return d }
