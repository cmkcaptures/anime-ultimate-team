// Legendary moments: an intro the first time they show up, and their own Ultimate. One WebGL canvas, only alive while a scene plays.
// To add a Legendary: give them an entry in WHO and, if they need new scenery, another scene in the shader.
export const WHO = { mihawk1: { first: 'Dracule', name: 'MIHAWK', line: 'Greatest swordsman in the world', tag: 'Warlord of the Sea', ult: ['World\'s', 'Strongest Slash'] } }
const V = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const G = `#version 300 es
precision highp float;out vec4 o;uniform vec2 R;uniform float T;uniform sampler2D A,B;uniform float asp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float hi(ivec2 p){uvec2 q=uvec2(p)*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;return float(n>>8)/16777215.;}
float vn(vec2 p){vec2 b=floor(p),f=p-b;ivec2 i=ivec2(b);f=f*f*(3.-2.*f);return mix(mix(hi(i),hi(i+ivec2(1,0)),f.x),mix(hi(i+ivec2(0,1)),hi(i+1),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float fb3(vec2 p){float v=0.,a=.55;for(int i=0;i<3;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float ez(float x){x=clamp(x,0.,1.);return 1.-pow(1.-x,4.);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
vec2 uvA(vec2 p,vec2 c,float s){vec2 q=(p-c)/s;return vec2(q.x/asp+.5,.5-q.y);}
vec4 cut(vec2 u,float l){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(A,u,l);}
float flame(vec2 p,float k){p.x+=(vn(vec2(p.y*9.-T*5.,k))-.5)*.05*S(.0,.16,p.y);float w=.036*S(-.03,.03,p.y)*pow(max(0.,1.-p.y/.19),.8);return S(w,w*.25,abs(p.x))*step(-.03,p.y)*step(p.y,.19);}
float hz=-.2;
vec3 moonsky(vec2 p){vec3 c=mix(vec3(.004,.022,.032),vec3(.03,.2,.19),exp(-max(p.y-hz,0.)*1.7));vec2 m=vec2(0.,.3);float d=length(p-m);
 float disc=S(.62,.607,d);c+=vec3(.12,.5,.38)*exp(-max(d-.6,0.)*3.2)*.75;c=mix(c,vec3(.8,1.,.84)*(.62+.5*fb3(p*4.+7.)),disc);
 float cl=fb3(vec2(p.x*1.1+T*.05,p.y*3.4))*1.06;c=mix(c,vec3(.008,.05,.058)+vec3(.1,.3,.24)*pow(cl,3.),S(.46,.72,cl)*.88);return c;}
vec3 night(vec2 p){float z=1.-.2*S(0.,1.5,T);p*=z;p.y+=.1*S(0.,1.5,T);vec3 c;
 if(p.y>hz)c=moonsky(p);else{float y=hz-p.y,d=1./(y+.03);vec2 w=vec2(p.x*d,d*1.5);float n=fb3(w*vec2(1.1,.8)+vec2(0.,T*1.1)),n2=fb3(w*vec2(3.,2.2)-vec2(T*.6,0.));
  c=mix(vec3(.003,.02,.028),vec3(.02,.13,.13),n*n*1.6);float g=exp(-pow((p.x+(n-.5)*.28)/(.22+y*.5),2.));c+=vec3(.62,1.,.76)*g*S(.5,.72,n*.55+n2*.5)*1.25;
  for(int i=0;i<2;i++){float s=i==0?-1.:1.;c+=vec3(.12,.95,.45)*exp(-pow((p.x-s*.46+(n-.5)*.12)/.06,2.))*S(.42,.75,n2)*exp(-y*3.)*.9;}}
 // coffin boat, candles
 vec2 q=p-vec2(0.,hz-.05);q.y-=sin(T*1.7)*.008;float hull=S(.004,-.004,max(abs(q.x)-(.52+q.y*1.1),abs(q.y+.0)-.062));float lip=S(.003,-.003,max(abs(q.x)-.6,abs(q.y-.062)-.01));c=mix(c,vec3(.004,.012,.014),hull);c=mix(c,vec3(.07,.2,.16),lip);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 f=q-vec2(s*.46,.075);float k=S(.004,-.004,max(abs(f.x)-.018,abs(f.y-.055)-.055));c=mix(c,vec3(.1,.22,.18),k);vec2 g=f-vec2(0.,.135);float li=S(0.,.3,T-.12-float(i)*.16);float fl=abs(g.x)<.1&&abs(g.y-.1)<.16?flame(g/(.6+.6*li),float(i)*7.)*li:0.;c+=vec3(.15,1.,.5)*exp(-length(g-vec2(0.,.05))*7.)*.75*li*(.85+.15*vn(vec2(T*11.,s)));c=mix(c,mix(vec3(.2,1.,.5),vec3(.95,1.,.9),S(.09,.0,g.y)),fl);}
 // him, against the moon
 float hs=1.12;vec2 hc=vec2(.0,hz+.43);vec2 u=uvA(p,hc,hs);float wv=.018*sin(u.y*9.-T*4.)*S(.4,1.,u.y);float ck=S(.0,.012,u.x-(.1-.2*S(.5,1.,u.y)+wv))*S(.0,.012,(.87+.3*pow(S(.36,.95,u.y),.8)+wv)-u.x)*S(.395,.41,u.y+.16*pow(abs(u.x-.5),1.5)*-1.);float a=max(cut(u,0.).a*S(.97,.9,u.x),ck)*step(hz+.005,p.y);float e=cut(u,0.).a*S(.9,.8,u.x)-cut(u+vec2(.0,-.012),2.).a;vec3 body=vec3(.003,.012,.016)+cut(u,1.).rgb*.07*vec3(.5,1.2,1.)+vec3(.5,1.,.75)*max(e,0.)*.75;c=mix(c,body,a);
 float ey=S(.72,.95,T),fl2=exp(-pow((T-1.08)*7.,2.));for(int i=0;i<2;i++){vec2 eu=i==0?vec2(.437,.2):vec2(.519,.209);vec2 ep=vec2((eu.x-.5)*asp,.5-eu.y)*hs+hc;vec2 d=p-ep;c+=vec3(1.,.72,.1)*ey*(exp(-length(d*vec2(1.,2.1))*95.)*2.6+exp(-length(d)*17.)*.42*(1.+fl2*1.6)+exp(-abs(d.y)*330.)*exp(-abs(d.x)*(6.-fl2*3.5))*(.3+fl2*1.1));}
 if(p.y<.15){float fog=fb3(vec2(p.x*1.4-T*.22,p.y*2.6+T*.04));c=mix(c,vec3(.05,.22,.2),S(.4,.8,fog)*S(.15,-.75,p.y)*.65);}
 return c*S(-.02,.35,T);}
vec3 day(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=mix(vec2(W*.52,-.42),vec2(.02,.12),tall);float hs=mix(2.5,1.75,tall);
 float sy=p.y*.5+.5;vec3 c=mix(vec3(.1,.72,.78),vec3(.0,.2,.5),S(.0,1.,sy));float cl=fbm(vec2(p.x*1.3-t*.1,p.y*1.9+4.)),cd=fb3(vec2(p.x*1.3-t*.1+.12,p.y*1.9+4.2));float cm=S(.47,.62,cl);c=mix(c,mix(vec3(.45,.78,.86),vec3(1.),S(-.05,.16,cl-cd+.05)),cm*.92);
 float wl=-.62+.05*sin(p.x*5.+t*3.)+.16*(fb3(vec2(p.x*3.+t*.8,2.))-.5);vec3 wc=mix(vec3(.0,.2,.32),vec3(.05,.62,.66),fb3(vec2(p.x*4.+t,p.y*13.)));wc=mix(wc,vec3(1.),S(.05,.0,abs(p.y-wl))*.9);c=mix(c,wc,S(wl+.012,wl-.012,p.y));
 vec2 d=p-hc-vec2(0.,.45);float an=atan(d.y,d.x),r=length(d);float ray=pow(vn(vec2(an*17.,t*1.4)),2.)*.8+pow(vn(vec2(an*43.+9.,t*2.2)),4.);c+=vec3(.85,1.,.95)*ray*S(.3,1.6,r)*.42;
 c=mix(c,vec3(.004,.05,.055),mix(S(W*.2,-W*.62,p.x+p.y*.25),S(.0,-.7,p.y),tall)*.9);
 // sea spray
 for(int i=0;i<3;i++){float k=float(i);vec2 g=vec2(p.x*(3.+k*3.)+p.y*1.5+t*(3.-k*.5),p.y*(5.+k*4.)-p.x*2.-t*(1.6+k*.4));vec2 id=floor(g);vec2 f=fract(g)-.5-(vec2(h1(id+k),h1(id+9.+k))-.5)*.7;float z=h1(id+3.*k);c+=vec3(.8,1.,.95)*S(.09*z,.0,length(f))*step(.84,z)*.5;}
 // the black blade's arc behind him
 float gro=ez(t*2.4);vec2 q=p-hc-vec2(-.55,.25);float ra=length(q*vec2(1.,1.12)),aa=atan(q.x*.36-q.y*-.93,q.x*.93-q.y*.36);aa=abs(mod(atan(q.y,q.x)-1.9+3.14159,6.28318)-3.14159);float span=S(2.2,.5,aa+3.*(1.-gro));float th=.17*span;float ed=1.22-ra;float arc=S(0.,.012,ed)*S(th,th*.1,ed)*span;c+=vec3(.15,1.,.6)*exp(-abs(ed-.03)*9.)*span*.6;c=mix(c,vec3(.86,1.,.92),arc);
 float sl=.75*exp(-t*8.5);vec2 cc=hc+vec2(sl+.03*t*(1.-tall)*-1.,-.015*t);vec2 u=uvA(p,cc,hs*(1.+.025*t));
 float sh=cut(u+vec2(.035,-.02),4.5).a;c*=1.-.5*sh;float au=cut(u,5.6).a;float lick=fbm(vec2(p.x*4.5,p.y*3.-t*3.4));c+=vec3(.05,.85,.42)*S(.12,.9,au*(.55+lick*.9))*.6;
 vec4 m=cut(u,0.);float rim=max(0.,m.a-cut(u+vec2(-.011,-.006),2.2).a);vec3 b=m.rgb/max(m.a,.01);b=(b-.5)*1.1+.5;b+=vec3(.7,1.,.85)*rim*.55;
 float gl=S(.06,.0,abs(dot(u-vec2(.5,.74),normalize(vec2(1.,.8)))+.9-t*1.15));b+=gl*.5*vec3(.8,1.,.9);c=mix(c,b,m.a);
 vec2 s=u-vec2(.415,.865);s.x*=asp;float tw=exp(-pow((t-.5)*3.6,2.));c+=vec3(.9,1.,.95)*tw*(exp(-abs(s.x)*130.)*exp(-abs(s.y)*5.)+exp(-abs(s.y)*130.)*exp(-abs(s.x)*5.)+exp(-length(s)*16.)*.8);
 return c+exp(-t*9.)*.9;}
// the Ultimate: sea and sky cut in two
vec3 sea(vec2 p,float t){float hh=.1+.02*sin(t*3.);p+=vec2(h1(vec2(floor(t*40.),1.))-.5,h1(vec2(floor(t*40.),2.))-.5)*.035*exp(-t*2.);float fr=ez(t*1.35);float W=R.x/R.y;vec3 c;
 float sky=S(.55,.95,t);
 if(p.y>hh){float y=p.y-hh;float cl=fbm(vec2(p.x*.9/(y+.28)+T*.2,1.1/(y+.16)));c=mix(vec3(.012,.07,.085),vec3(.2,.42,.4),pow(cl,1.6)*1.3);float gw=(.015+y*.34)*sky*(1.+.35*(fb3(vec2(y*6.,T))-.5));float g=S(gw,gw*.45,abs(p.x));vec3 li=mix(vec3(.75,1.,.86),vec3(.22,.75,.72),y*.9);c=mix(c,li,g);c+=vec3(.4,1.,.7)*exp(-abs(abs(p.x)-gw)*14.)*sky*.45;c+=vec3(.25,.8,.55)*exp(-y*5.)*(.15+sky*.6);}
 else{float y=hh-p.y,d=1./(y+.02);float cam=T*2.6;vec2 w=vec2(p.x*d,d);float n=fbm(w*vec2(1.,.75)+vec2(0.,cam)),n2=fb3(w*3.2+vec2(0.,cam*1.6));c=mix(vec3(.004,.04,.055),vec3(.05,.3,.3),n*n*1.9);c+=vec3(.7,1.,.9)*S(.62,.8,n*.6+n2*.45)*.35;c+=vec3(.3,.9,.65)*exp(-y*9.)*(.2+sky*.6);
  float fy=mix(1.2,.0,fr);float op=S(fy-.02,fy+.18,y);float gw=y*(.46*op)*(1.+.16*(fb3(vec2(d*2.+cam,3.))-.5));float ax=abs(p.x);
  if(ax<gw){float k=ax/gw;float wl=S(.42,1.,k);float st=fb3(vec2(d*4.+cam*1.6,k*3.));c=mix(vec3(.0,.012,.02),vec3(.03,.36,.33)*(.5+st),wl);c+=vec3(.6,1.,.85)*pow(k,14.)*1.3;c+=vec3(.3,1.,.6)*exp(-k*7.)*.35*(1.-fr);}
  float fo=exp(-abs(ax-gw)*(7.+d*1.2))*op;c=mix(c,vec3(.93,1.,.97),clamp(fo*(.5+n2*1.1),0.,1.));
  float sp=fbm(vec2(p.x*7.,p.y*4.-T*5.));c=mix(c,vec3(.9,1.,.96),S(.55,.85,sp+.28*exp(-abs(ax-gw)*9.)-.12)*op*exp(-max(ax-gw,0.)*6.)*.8);}
 // the flying slash
 float fy=mix(1.05,.02,fr),sc=.16+fy*1.6,yy=hh-fy*.9;vec2 q=(p-vec2(0.,yy+sc*.35))/sc;q=mat2(.9,.44,-.44,.9)*q;float ra=length(q-vec2(0.,-1.3)),ed=1.95-ra;float tp=S(1.55,.1,abs(q.x))*step(-.75,q.y);float vis=S(1.,.85,t);float cr=S(0.,.02,ed)*S(.3*tp,.0,ed)*tp*vis;c+=vec3(.12,1.,.55)*exp(-abs(ed-.06)*5.5)*tp*vis*.95;c=mix(c,vec3(.95,1.,.97),cr);
 c+=vec3(.2,1.,.55)*exp(-abs(p.x)*20.)*S(1.4,.2,t)*.35;return c+S(.98,1.18,t)*1.6+exp(-t*8.)*1.4;}
vec4 pose(vec2 p,float t){float W=R.x/R.y,tall=step(W,.85);vec2 hc=vec2(mix(W-.78,0.,tall)-.05*t,-.04+tall*.1);float hs=mix(2.4,1.8,tall)*(1.+.06*t);vec2 u=uvA(p,hc+vec2(.5*exp(-t*11.),0.),hs);vec3 c=vec3(.0,.018,.02);
 float f=fbm(vec2(p.x*2.6,p.y*2.-t*2.6));c+=vec3(.01,.3,.17)*f*f*S(1.2,-.9,p.y);float st=pow(vn(vec2(p.y*38.,floor(t*24.)*3.+.5+p.x*.2)),7.);c+=vec3(.3,1.,.65)*st*.5;
 float au=cut(u,5.8).a;c+=vec3(.04,.9,.42)*au*(.35+f)*.75;vec4 m=cut(u,0.);vec3 b=m.rgb/max(m.a,.01);float l=dot(b,vec3(.3,.59,.11));b=mix(vec3(l)*vec3(.3,.75,.6),b,.5)*.75;b+=vec3(.4,1.,.7)*max(0.,m.a-cut(u+vec2(.012,-.004),2.2).a)*1.2;
 float sw=-.15+t*1.9;b+=vec3(.85,1.,.92)*exp(-abs(u.y+(u.x-.5)*.0-(1.05-sw))*26.)*S(.1,.05,abs(u.x-.41))*S(.4,.5,u.y)*1.5;c=mix(c,b,m.a);
 vec2 s=u-vec2(.415,.865);s.x*=asp;float tw=S(.28,.5,t)*(1.+1.6*S(.45,.62,t));c+=vec3(.85,1.,.92)*tw*(exp(-abs(s.x)*90.)*exp(-abs(s.y)*3.)+exp(-abs(s.y)*110.)*exp(-abs(s.x)*2.4)+exp(-length(s)*11.)*.6);return vec4(c,S(0.,.12,t));}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;vec2 n=normalize(vec2(.46,.89)),tg=vec2(n.y,-n.x);float sd=dot(p,n),al=dot(p,tg);vec4 c=vec4(0.,0.,0.,1.);
#if ACT==0
 // night, then 1.3 one slash, then 1.62 the picture falls apart
 float a=1.3,b=1.62,t=max(T-b,0.),g=T<b?0.:2.6*pow(t/.62,2.2)+.012*S(0.,.05,t),s=sign(sd);
 if(T<b||abs(sd)>=g){c.rgb=night(p-(n*s*g+tg*s*g*.35));if(T>=b){c.rgb=c.rgb*.5+vec3(.75,1.,.88)*exp(-(abs(sd)-g)*24.);}else if(T>=a){float k=(T-a)/.09,L=R.x/R.y+1.2;c.rgb=c.rgb*.16+step(al,-L+2.*L*k)*(vec3(1.)*S(.012,.0,abs(sd))+vec3(.2,1.,.6)*exp(-abs(sd)*16.)*.85)*(.55+.45*exp(-(T-a)*6.));}}
 else c.rgb=day(p,t);
#elif ACT==1
 c.rgb=day(p,T-1.62);
#elif ACT==2
 if(T<.62)c=pose(p,T);else{float k=(T-.62)/.08,W=R.x/R.y;c.rgb=(vec3(S(.007,.0,abs(p.y)))+vec3(.1,1.,.5)*exp(-abs(p.y)*28.)*.6)*S(W*k*1.3,W*k*1.3-.25,abs(p.x));}
#else
 c.rgb=sea(p,T-.84);
#endif
 c.rgb*=1.-.22*dot(p*.55,p*.55);c.rgb+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.03;c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb*c.a,c.a);}`
let gl, cv, par, cost = [0, 0, 0, 0], P = [], tex = {}, ready = {}
const img = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s })
function boot() { if (gl) return gl; cv = document.createElement('canvas'); cv.className = 'lg-cv'; gl = cv.getContext('webgl2', { alpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) return null
  // four small programs built side by side, so the page never freezes while they compile
  par = gl.getExtension('KHR_parallel_shader_compile'); const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }, vs = sh(gl.VERTEX_SHADER, V); P = [0, 1, 2, 3].map(n => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, G.replace('precision', `#define ACT ${n}\nprecision`)); gl.attachShader(p, vs); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, f } })
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  cv.addEventListener('webglcontextlost', () => { gl = null; ready = {}; tex = {} }); return gl }
async function built() { for (const x of P) { if (x.U) continue; while (par && gl && !gl.getProgramParameter(x.p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 40)); if (!gl) throw Error('context lost'); if (!gl.getProgramParameter(x.p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(x.f) || gl.getProgramInfoLog(x.p)); gl.useProgram(x.p); x.U = Object.fromEntries(['R', 'T', 'A', 'B', 'asp'].map(n => [n, gl.getUniformLocation(x.p, n)])); gl.uniform1i(x.U.A, 0); gl.uniform1i(x.U.B, 1) } }
function up(i, pre) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t }
export const has = k => k in WHO
// warm everything up early so the first frame never stutters
export const load = k => ready[k] ||= (async () => { if (!boot()) throw Error('no webgl'); const [a, b] = await Promise.all([img(`cards/f_${k}.webp?v=6b1c9d12`), img(`art/${k}.webp?v=6b1c9d12`)]); tex[k] = { a: up(a, true), b: up(b, false), asp: a.width / a.height }; await built(); cv.width = 32; cv.height = 18; for (const [m, t] of [[0, .5], [0, 2.6], [1, .3], [1, 1.3]]) draw(k, m, t); const px = new Uint8Array(4), ms = (m, t) => { draw(k, m, t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const a = performance.now(); draw(k, m, t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - a }; cv.width = 640; cv.height = 360; for (const [n, m, t] of [[0, 0, 1], [1, 0, 2.8], [2, 1, .4], [3, 1, 1.2]]) cost[n] = ms(m, t) / 230400 })().catch(e => { console.warn('legend', e.message); delete ready[k]; throw e })
const act = (m, t) => m ? t < .84 ? 2 : 3 : t < 2.3 ? 0 : 1
function draw(k, m, t) { const x = tex[k], { p, U } = P[act(m, t)]; gl.useProgram(p); gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, x.b); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.asp, x.asp); gl.drawArrays(gl.TRIANGLES, 0, 3) }
// plays one scene in a full screen box; cues are [time, class] switched on as it runs. Tap or any key skips.
function play(k, m, end, html, cues, speed) { return new Promise(done => { const o = document.createElement('button'); o.className = 'lg'; o.setAttribute('aria-label', 'Skip'); o.innerHTML = html; o.prepend(cv); document.body.append(o); document.body.classList.add('lg-on'); o.style.setProperty('--sp', 1 / speed); const dpr = Math.min(devicePixelRatio || 1, 2), area = innerWidth * innerHeight, best = [0, 1, 2, 3].map(n => Math.max(.4, Math.min(dpr, 1600 / Math.max(innerWidth, innerHeight), Math.sqrt(9 / (cost[n] || 1e-9) / area)))); let drop = 1, q = 1, raf, slow = 0, last = 0, t0 = 0
  const size = t => { q = best[act(m, t)] * drop; const w = Math.round(innerWidth * q), h = Math.round(innerHeight * q); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h } }, stop = full => { cancelAnimationFrame(raf); clearTimeout(safe); removeEventListener('keydown', key, true); document.body.classList.remove('lg-on'); done({ o, full }) }, key = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); stop(false) } }, safe = setTimeout(() => stop(false), end / speed * 1000 + 4000)
  const tick = now => { if (!gl) return stop(false); t0 ||= now; const dt = now - (last || now); last = now; if (dt > 30 && ++slow > 8 && drop === 1) drop = .75; const t = (now - t0) / 1000 * speed; if (t >= end) return stop(true); size(t); draw(k, m, t); cues.forEach(c => { if (!c.on && t >= c[0]) { c.on = 1; o.classList.add(c[1]) } }); raf = requestAnimationFrame(tick) }
  o.onclick = e => { e.stopPropagation(); stop(false) }; addEventListener('keydown', key, true); size(0); raf = requestAnimationFrame(tick) }) }
const soon = (k, ms = 3500) => Promise.race([load(k), new Promise((_, x) => setTimeout(() => x(Error('not ready')), ms))])
const halves = t => `<i>${t}</i><i aria-hidden="true">${t}</i>`
// to = where the card should land on screen { x, y, w } (centre x, top y), or nothing to just fade out
export async function intro(k, to, speed = 1) { await soon(k); const w = WHO[k], { o, full } = await play(k, 0, 4.3, `<div class="lg-t"><em>${w.first}</em><strong>${halves(w.name)}</strong><p>${w.line}</p><span>${w.tag}</span></div><b class="lg-don" aria-hidden="true">ドン!!</b>`, [[1.95, 'nm'], [2.25, 'ep'], [2.1, 'don']], speed)
  if (full && to) { const c = new Image(); c.src = `cards/${k}.webp?v=6b1c9d12`; c.className = 'lg-c'; c.alt = ''; await c.decode().catch(() => { }); document.body.append(c); const z = Math.min(innerHeight * .82 / 1.42, innerWidth * .8), x = innerWidth / 2 - z / 2, y = innerHeight * .08; c.style.width = z + 'px'; o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 / speed, fill: 'forwards', easing: 'ease-in' })
    await c.animate([{ transform: `translate(${x}px,${y}px) scale(1.25) rotate(-5deg)`, opacity: 0, filter: 'brightness(3)' }, { transform: `translate(${x}px,${y}px) scale(1) rotate(0)`, opacity: 1, filter: 'brightness(1.1)', offset: .42 }, { transform: `translate(${to.x - z / 2}px,${to.y + to.w * .71 - z * .71}px) scale(${to.w / z})`, opacity: 1, filter: 'brightness(1)' }], { duration: 720 / speed, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }).finished.catch(() => { }); c.remove() }
  else await o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 300 : 120, fill: 'forwards' }).finished.catch(() => { }); o.remove() }
export async function ult(k, speed = 1) { await soon(k); const w = WHO[k], { o, full } = await play(k, 1, 2, `<div class="lg-u"><em>${w.ult[0]}</em><strong>${halves(w.ult[1])}</strong></div>`, [[.08, 'nm'], [.62, 'off']], speed); o.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 160 : 80, fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove()) }
// cuts the fight itself in two along a line through (x, y), then lets it snap back together
export function slice(world, x, y, speed = 1) { const W = innerWidth, H = innerHeight, b = world.getBoundingClientRect(), a = -.48, dx = Math.cos(a), dy = Math.sin(a), L = W + H, nx = -dy, ny = dx, pt = (u, v) => `${x - b.left + dx * u + nx * v}px ${y - b.top + dy * u + ny * v}px`, ms = 900 / speed
  for (const s of [-1, 1]) { const c = world.cloneNode(true); c.removeAttribute('id'); c.classList.add('lg-half'); c.setAttribute('aria-hidden', 'true'); c.style.clipPath = `polygon(${pt(-L, 0)},${pt(L, 0)},${pt(L, s * L)},${pt(-L, s * L)})`; world.after(c); const m = H * .035, t = `translate(${nx * s * m + dx * s * m * 1.4}px,${ny * s * m + dy * s * m * 1.4}px)`; c.animate([{ transform: 'none' }, { transform: t, offset: .12, easing: 'ease-out' }, { transform: t, offset: .62, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: 'none' }], { duration: ms }).onfinish = () => c.remove() }
  world.style.visibility = 'hidden'; setTimeout(() => { world.style.visibility = '' }, ms - 30)
  const l = document.createElement('div'); l.className = 'lg-line'; l.style.cssText = `left:${x}px;top:${y}px;width:${L * 2}px;margin-left:${-L}px;transform:rotate(${a}rad)`; document.body.append(l); l.animate([{ clipPath: 'inset(-40px 100% -40px 0)', opacity: 1 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 1, offset: .14 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 1, offset: .6 }, { clipPath: 'inset(-40px 0 -40px 0)', opacity: 0 }], { duration: ms, fill: 'forwards' }).onfinish = () => l.remove(); return new Promise(r => setTimeout(r, ms * .8)) }
// for checking one frozen moment while designing: freeze('mihawk1', 0, 2.4)
export async function freeze(k, m, t) { await load(k); cv.width = innerWidth; cv.height = innerHeight; cv.style.cssText = 'position:fixed;inset:0;z-index:95'; document.body.append(cv); draw(k, m, t) }
