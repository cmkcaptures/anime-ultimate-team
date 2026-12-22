// SEVEN STARS ANNIVERSARY · PART 1 — cinematic trailer.
// One WebGL2 quad (2.5D art, ripples, god rays, shatter) + one 2D canvas (particles, titles) + a synthesized score.
// Everything is a pure function of time, so any frame can be rendered on its own (createFilm(...).draw(seconds)).
// To swap the art: change url + face / eye / depth points below (0..1 across the picture).
// e = how wide the left / right picture edges melt away; flip mirrors the picture
const ART = {
  sign: { url: 'atg/S7_goku_ui_anni_alt.webp', eye: [.265, .445], face: [.23, .48], d: [.36, .5, .4, .4], e: [.012, .3] },
  mui: { url: 'atg/S7_goku_mui_anni_alt.webp', eye: [.17, .355], face: [.2, .37], d: [.42, .45, .36, .4], e: [.012, .3] },
  veg: { url: 'atg/S7_vegeta_ssbe_my_alt.webp', flip: true, eye: [.69, .762], face: [.69, .76], d: [.6, .7, .36, .32], e: [.3, .012] },
  bel: { url: 'atg/S7_belmod.webp', eye: [.485, .18], face: [.485, .2], d: [.5, .4, .28, .36], e: [.2, .2] },
}
// scene starts, in seconds. 150 bpm: one beat = 0.4s
const S = { water: 0, eyeG: 3.6, eyeV: 6.4, judge: 9.2, bel: 11.2, sign: 13.2, veg: 17.2, cuts: 21.2, still: 25.2, crack: 27.6, mui: 28.8, end: 36, over: 44 }
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t
const eo = t => 1 - Math.pow(1 - t, 4), io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, ei = t => t * t * t, bk = t => 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)
const rs = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }
const TEAL = [.28, .95, 1], SILV = [.82, .88, 1], VIO = [.62, .42, 1], BLUE = [.2, .55, 1], RED = [1, .12, .2], GOLD = [1, .78, .3]
const css = (c, a = 1) => `rgba(${c.map(v => Math.round(v * 255)).join(',')},${a})`

const VS = `#version 300 es
in vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0.,1.);}`
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform vec2 R;uniform float T,P;const float mode=__M__.;uniform sampler2D A,B;
uniform vec4 a0,a1,aD,b0,b1,bD;uniform vec4 aS,bS;uniform vec3 cA,cB;
uniform vec4 f1,f2,f3,f4;uniform vec4 rip[3];
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
mat2 ro(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 p,vec4 k,vec4 m,vec4 d,vec2 s){p=ro(k.w)*(p-m.xy);vec2 u=k.xy+vec2(p.x*s.y/s.x,-p.y)/(2.*k.z);vec2 e=(u-d.xy)/d.zw;return u+m.zw*(exp(-dot(e,e))-.35);}
vec3 bl(sampler2D t,vec2 u,float l){vec3 c=vec3(0);float r=exp2(l)/float(textureSize(t,0).y);float j=h1(gl_FragCoord.xy)*6.283;for(int i=0;i<8;i++){float a=float(i)*2.4+j;c+=textureLod(t,u+vec2(cos(a),sin(a))*r*sqrt((float(i)+.5)/8.)*1.6,l-1.).rgb;}return c/8.;}
// one piece of art: sharp middle melting into its own blurred light
vec3 lay(sampler2D t,vec2 p,vec4 k,vec4 m,vec4 d,vec4 S,vec3 c){vec2 s=S.xy;
  vec2 u=U(p,k,m,d,s);float ab=f1.x*(.3+dot(p,p));vec2 du=vec2(ab*s.y/s.x,0.)/(2.*k.z);
  vec3 C=vec3(texture(t,u+du).r,texture(t,u).g,texture(t,u-du).b);
  // light sharpening keeps close-ups crisp
  vec2 px=1./s;vec3 n4=(texture(t,u+vec2(px.x,0)).rgb+texture(t,u-vec2(px.x,0)).rgb+texture(t,u+vec2(0,px.y)).rgb+texture(t,u-vec2(0,px.y)).rgb)*.25;C+=(C-n4)*.55;
  float M=smoothstep(0.,S.z,u.x)*smoothstep(1.,1.-S.w,u.x)*smoothstep(0.,.05,u.y)*smoothstep(1.,.93,u.y);
  vec2 ub=(u-.5)*vec2(.42,.6)+.5;vec3 G=bl(t,ub,6.);float gl=dot(G,vec3(.3,.5,.2));
  G=mix(G,c*gl*1.2,.45)*.42*(.65+.7*fbm(p*1.3+vec2(T*.12,-T*.2)));
  vec3 X=mix(G,max(C,0.),M);
  vec3 b3=bl(t,u,4.),b5=bl(t,u,6.);X*=.93;X+=(max(b3-.62,0.)*.55+max(b5-.5,0.)*.5)*f3.z*mix(.5,1.,M);
  if(f3.x>0.){float L=dot(C,vec3(.3,.6,.1));float ed=length(C-b3);vec3 sil=c*(pow(ed,1.6)*1.5*M+gl*.10)+c*pow(max(L-.72,0.)*3.,2.)*.25*M;X=mix(X,sil,f3.x);}
  return X;}
vec3 rays(sampler2D t,vec2 p,vec4 k,vec4 m,vec4 d,vec4 S,vec3 c){vec2 s=S.xy;vec2 q=f2.yz,dl=(p-q)/18.;vec3 r=vec3(0);float w=1.;p-=dl*h1(gl_FragCoord.xy+T);for(int i=0;i<16;i++){p-=dl*.8;vec3 g=textureLod(t,U(p,k,m,d,s),4.5).rgb;r+=max(g-.68,0.)*w;w*=.92;}return r*c*.24;}
float bolt(vec2 p,float s,float t){float k=floor(t*14.)+s*9.;float x=(fbm(vec2(p.y*2.2+k*3.1,k))-.5)*1.3+(fbm(vec2(p.y*9.+k,k*2.))-.5)*.22;float d=abs(p.x-x);return .006/(d+.004)*step(.45,h1(vec2(k,s)));}
vec3 vor(vec2 p){vec2 n=floor(p),f=fract(p),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h2(n+g)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(n+mg,e);}
vec2 fw(vec2 p,vec2 im){vec2 d=p-im;float l=length(d)+1e-4;return d/l*pow(l,.62)*3.3+7.3;}
vec2 iw(vec2 w,vec2 im){vec2 d=(w-7.3)/3.3;float l=length(d)+1e-4;return im+d/l*pow(l,1./.62);}
vec3 water(vec2 p){
  float hz=.30;vec3 c;vec3 deep=vec3(.006,.012,.03);
  float mo=exp(-dot((p-vec2(0,hz+.12))*vec2(1.,1.5),(p-vec2(0,hz+.12))*vec2(1.,1.5))*3.2);
  vec3 sky=deep+vec3(.10,.17,.32)*mo*(.5+.5*fbm(p*2.+T*.05))*f3.y;
  if(p.y>hz){vec2 g=floor(p*70.);float st=step(.988,h1(g))*h1(g+3.)*smoothstep(.42,.08,length(fract(p*70.)-.5));sky+=st*.55*(.5+.5*sin(T*2.+h1(g)*20.))*smoothstep(hz,hz+.4,p.y);c=sky;}
  else{float z=.34/(hz-p.y+.012);vec2 w=vec2(p.x*z,z);float hgt=0.;vec2 gr=vec2(0);
    for(int i=0;i<3;i++){vec4 r=rip[i];if(r.w<=0.)continue;vec2 dv=w-r.xy;float l=length(dv)+1e-3;float fr=r.z*1.05;float en=smoothstep(fr+.02,fr-.06,l)*exp(-max(fr-l,0.)*1.7)*exp(-r.z*.38)*r.w;float ph=(l-fr)*34.;gr+=dv/l*cos(ph)*en;hgt+=sin(ph)*en;}
    gr+=(vec2(fbm(w*3.+T*.25),fbm(w*3.-T*.2+9.))-.5)*.07;
    vec2 rp=vec2(p.x+gr.x*.35,2.*hz-p.y+gr.y*.5);float m2=exp(-dot((rp-vec2(0,hz+.12))*vec2(1.1,.95),(rp-vec2(0,hz+.12))*vec2(1.1,.95))*3.);
    c=deep*.8+vec3(.16,.27,.5)*m2*f3.y;float sp=pow(max(0.,gr.y*.85-gr.x*clamp(p.x*2.,-1.,1.)*.4),3.);c+=vec3(.62,.86,1.)*sp*2.4*exp(-z*.25);c+=vec3(.75,.9,1.)*pow(max(hgt,0.),6.)*.5;}
  c+=vec3(.25,.42,.7)*exp(-abs(p.y-hz)*46.)*exp(-p.x*p.x*.8)*.45*f3.y;return c;}
vec3 judge(vec2 p){
  float w=p.x*9.+sin(p.y*1.4+1.)*.7+fbm(p*vec2(1.5,.6)+T*.05)*2.2;float f=.5+.5*sin(w)+.18*sin(w*2.7);
  vec3 c=vec3(.42,.012,.03)*(.05+pow(max(f,0.),2.4)*.62);c*=.55+.45*smoothstep(-1.2,.6,p.y);
  float op=smoothstep(.0,1.,P)*.5;float gap=smoothstep(op+.22,op-.12,abs(p.x)+.05*sin(p.y*5.+T));c=mix(c,vec3(.004,.001,.004),gap);
  float cone=smoothstep(.20,.0,abs(p.x)-(1.15-p.y)*.30)*smoothstep(-1.,1.1,p.y);c+=vec3(.9,.55,.5)*cone*.10*(.7+.5*fbm(p*3.-T*.15))*f3.y;
  // the grin: two slit eyes and a crescent smile that opens
  vec2 q=(p-vec2(0,.06))*vec2(1.,1.)/(.62+.05*P);float bob=sin(T*1.3)*.012;q.y-=bob;float s=smoothstep(.16,.45,P);
  float op2=smoothstep(.08,.30,P)*(1.-.92*exp(-pow((P-.62)*22.,2.)));
  vec2 e=vec2(abs(q.x)-.25,q.y-.17);e=ro(.40)*e;float hw=.125,ex=clamp(1.-pow(abs(e.x)/hw,2.),0.,1.);float up=.030*op2*ex,lo=-.012*ex;float ey=max(max(e.y-up,lo-e.y),(abs(e.x)-hw)*.6);
  float iris=smoothstep(.020,.012,length(vec2(e.x+.01,e.y-.006)*vec2(1.6,1.)));
  float x=(q.x+.03)/.36,cu=-.215+.085*x*x+.045*x,th=.0085*pow(max(0.,1.-x*x),.6)*(1.+.7*x);float ax=smoothstep(1.,.86,abs(x))*step(abs(q.x+.03),.36*s);float mo=abs(q.y-cu)-th;
  float gE=smoothstep(.006,-.004,ey)*step(.02,op2),gM=smoothstep(.006,-.003,mo)*ax;
  c=mix(c,mix(vec3(1.,.80,.42),vec3(.35,.02,.02),iris*.85),gE);c=mix(c,vec3(1.,.62,.45),gM*.9);
  c+=vec3(1.,.20,.08)*(exp(-max(ey,0.)*16.)*.30*op2+exp(-max(mo,0.)*20.)*.13*s*smoothstep(1.25,.7,abs(x)));
  return c;}
vec3 ending(vec2 p){
  float r=length(p*vec2(.8,1.));vec2 q=p*1.3;float n=fbm(q+fbm(q*1.6+T*.04)*1.6-T*.03),n2=fbm(q*1.8-n+T*.05);
  vec3 c=mix(vec3(.010,.012,.04),vec3(.10,.20,.42),pow(n,2.2)*1.5);c+=vec3(.42,.22,.75)*pow(n2,3.6)*1.3;c+=vec3(.2,.75,.85)*pow(n*n2,3.)*4.;
  float a=atan(p.y,p.x);vec2 dn=vec2(cos(a),sin(a));float ry=pow(.5+.5*fbm(dn*4.+T*.07),5.)+.7*pow(fbm(dn*11.-T*.1+4.),4.);c+=vec3(.55,.8,1.)*ry*exp(-r*1.5)*2.2*f3.y;c+=vec3(.7,.9,1.)*exp(-r*r*7.)*.42*f3.y;
  for(int i=0;i<3;i++){vec4 k=rip[i];if(k.w<=0.)continue;float d=length((p-k.xy)*vec2(.7,1.6))-k.z;c+=vec3(.5,.85,1.)*(exp(-abs(d)*46.)*.55+exp(-abs(d+.07)*60.)*.22)*k.w;}
  vec2 g=floor(p*90.);c+=step(.986,h1(g))*h1(g+2.)*smoothstep(.42,.08,length(fract(p*90.)-.5))*.8*(.5+.5*sin(T*1.7+h1(g)*30.));return c*(1.-.35*smoothstep(.5,1.7,r));}
void main(){
  float as=R.x/R.y;vec2 p=v*vec2(as,1.);vec2 p0=p;
  if(f1.y>0.){float b=floor(p.y*18.+floor(T*26.)*7.);float g=step(1.-f1.y*.55,h1(vec2(b,floor(T*26.))));p.x+=g*(h1(vec2(b,3.))-.5)*.34*f1.y;}
  float hl=0.;if(mode<.5||mode>3.5){for(int i=0;i<3;i++){vec4 r=rip[i];if(r.w<=0.)continue;vec2 d=p-r.xy;float l=length(d)+1e-3;float k=(l-r.z)*13.;float e=exp(-k*k*.35)*r.w;p-=d/l*e*sin(k*2.2)*.055;hl+=exp(-k*k*3.)*r.w;}}
  vec3 c;
  if(mode<.5){c=lay(A,p,a0,a1,aD,aS,cA);if(f2.x>0.)c+=rays(A,p,a0,a1,aD,aS,cA)*f2.x;}
  else if(mode<1.5)c=water(p);
  else if(mode<2.5)c=judge(p);
  else if(mode<3.5)c=ending(p);
  else if(mode<4.5){float s=as>1.?p.x+p.y*.42-P:-p.y+p.x*.36-P;float g=.012/(abs(s)+.006);c=s<0.?lay(A,p,a0,a1,aD,aS,cA):lay(B,p,b0,b1,bD,bS,cB);c*=1.-.55*exp(-abs(s)*9.);c+=mix(cA,cB,step(0.,s))*g*.55+vec3(g*g*.35);}
  else{ // shatter A -> B
    vec2 im=f4.xy;vec3 k=vor(fw(p,im));vec2 ce=iw(k.xy+h2(k.xy),im);float di=length(ce-im);
    float cr=f4.z,q=clamp(P*1.75-di*.42-h1(k.xy)*.18,0.,1.);
    float line=smoothstep(.013,.002,k.z)*(.35+.65*h1(k.xy+5.))*smoothstep(cr*2.4+.02,cr*2.4-.25,length(p-im))*step(.001,cr);
    vec3 a;float keep=1.;
    if(q<=0.)a=lay(A,p+(h2(k.xy)-.5)*.035*cr,a0,a1,aD,aS,cA);
    else{float sc=1.-q*q*.98;vec2 r=ro((h1(k.xy+2.)-.5)*3.4*q*q)*(p-ce)/max(sc,.02);vec3 k2=vor(fw(ce+r,im));keep=step(length(k2.xy-k.xy),.1)*step(q,.985);a=lay(A,ce+r,a0,a1,aD,aS,cA)*(1.+q*1.6)+cA*smoothstep(.10,.0,k2.z)*q*.9;}
    vec3 b=P>0.?lay(B,p,b0,b1,bD,bS,cB):vec3(0);if(P>0.&&f2.x>0.)b+=rays(B,p,b0,b1,bD,bS,cB)*f2.x;
    c=mix(b,a,keep);if(q<=0.)c+=vec3(.75,.95,1.)*line*1.5+cB*exp(-k.z*30.)*.22*cr*smoothstep(cr*2.4+.02,cr*2.4-.25,length(p-im));}
  c+=mix(cA,vec3(1),.35)*hl*.5;
  if(f2.w>0.){float ed=smoothstep(.25,1.05,abs(v.x))+.6*smoothstep(.1,-1.,v.y);float n=fbm(vec2(p.x*2.6+fbm(p*2.+T)*.8,p.y*1.2-T*1.9));float n2=fbm(vec2(p.x*6.,p.y*2.2-T*3.4));c+=cA*pow(n,2.6)*(.5+n2)*ed*2.6*f2.w;}
  if(f4.w>0.){float b=bolt(p*ro(.25)-vec2(.75*as*.6,0.),1.,T)+bolt(p*ro(-.3)+vec2(.8*as*.6,0.),2.,T);c+=mix(cA,vec3(1),.5)*b*f4.w;}
  c*=1.-f1.w;c*=1.-.62*pow(length(v*vec2(.82,.9)),3.2)*.75;
  c=c*(1.+c*.12)/(1.+c*.34);c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.12);c=c*(1.+f1.z*2.2)+vec3(.80,.90,1.)*f1.z*f1.z*1.15;
  c+=(h1(gl_FragCoord.xy+fract(T*7.)*91.)-.5)*.045*f3.w;o=vec4(c,1.);}`

const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u })
export async function createFilm(glc, ovc, base = '') {
  const gl = glc.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2'); { const x = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); if (/swiftshader|llvmpipe|basic render|software/i.test(n)) throw new Error('software graphics') }
  if (!gl.getExtension('KHR_parallel_shader_compile')) throw new Error('no background compile') // Firefox: preparing the scenes would freeze the page for ~10s
  const g = ovc.getContext('2d')
  const imgs = {}; await Promise.all(Object.entries(ART).map(async ([k, a]) => { const i = await load(base + a.url); if (!a.flip) { imgs[k] = i; return } const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.scale(-1, 1); x.drawImage(i, -i.width, 0); imgs[k] = c }))
  try { await Promise.race([new Promise(r => setTimeout(r, 2500)), Promise.all(['italic 900 80px "Sofia Sans Extra Condensed"', '700 40px "Barlow Condensed"'].map(f => document.fonts.load(f, 'ULTRA 1')))]) } catch { }
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o }
  const PC = gl.getExtension('KHR_parallel_shader_compile'), prs = [1, 0, 2, 4, 5, 3].reduce((m, k) => { const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, FS.replace('__M__', k)); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); m[k] = { p, f, u: {}, ok: 0 }; return m }, {})
  let cur = null; const isUp = k => prs[k].ok || !PC || gl.getProgramParameter(prs[k].p, PC.COMPLETION_STATUS_KHR), use = k => { cur = prs[k]; if (!cur.ok) { if (!gl.getProgramParameter(cur.p, gl.LINK_STATUS)) throw new Error('scene ' + k + ' ' + gl.getShaderInfoLog(cur.f)); cur.ok = 1; gl.useProgram(cur.p); gl.uniform1i(u('A'), 0); gl.uniform1i(u('B'), 1) } else gl.useProgram(cur.p) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const u = n => cur.u[n] ??= gl.getUniformLocation(cur.p, n), tex = {}
  for (const k in imgs) { const t = tex[k] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgs[k]); gl.generateMipmap(gl.TEXTURE_2D); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, p, v) }
  // the first two scenes must be up before it starts; the rest get a few seconds more, then finish behind the opening shot
  const nap = () => new Promise(q => setTimeout(q, 40)), c0 = performance.now(); while (!(isUp(1) && isUp(0))) { if (performance.now() - c0 > 15000) throw new Error('graphics too slow'); await nap() } while (![2, 4, 5, 3].every(isUp) && performance.now() - c0 < 5000) await nap()
  let W = 1280, H = 720, tall = false
  const size = (w, h, q = 1) => { tall = h > w; const k = Math.min(1, 1600 / Math.max(w, h)) * q; glc.width = Math.round(w * k); glc.height = Math.round(h * k); const o = Math.min(1.5, 1920 / Math.max(w, h)); ovc.width = W = Math.round(w * Math.min(o, Math.max(1, Math.min(1.5, devicePixelRatio || 1)))); ovc.height = H = Math.round(h * ovc.width / w); spr.clear() }

  // ---- titles: cached sprites, revealed in slices ----
  const spr = new Map()
  const FT = s => `italic 900 ${s}px "Sofia Sans Extra Condensed", Anton, Impact, sans-serif`, FK = s => `700 ${s}px "Barlow Condensed", Inter, sans-serif`
  function sprite(txt, s, kind, col, sp = 0) {
    const key = [txt, s | 0, kind, col, sp].join('|'); if (spr.has(key)) return spr.get(key)
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = kind === 'k' ? FK(s) : FT(s); x.font = font
    const ch = [...txt], ws = ch.map(k => x.measureText(k).width + sp * s), tw = ws.reduce((a, b) => a + b, 0) - sp * s, pad = Math.ceil(s * .55)
    c.width = Math.ceil(tw + pad * 2 + s * .2); c.height = Math.ceil(s * 1.3 + pad * 2); x.font = font; x.textBaseline = 'middle'
    const put = (dx, dy) => { let X = pad + dx; ch.forEach((k, i) => { x.fillText(k, X, c.height / 2 + dy); X += ws[i] }) }
    if (kind === 'k') { x.shadowColor = 'rgba(0,0,0,.9)'; x.shadowBlur = s * .3; x.fillStyle = col; put(0, 0) }
    else {
      x.shadowColor = col; x.shadowBlur = s * .42; x.fillStyle = col; x.globalAlpha = .85; put(0, 0); x.globalAlpha = 1; x.shadowBlur = 0
      x.fillStyle = 'rgba(2,4,14,.92)'; x.shadowColor = 'rgba(0,0,8,.85)'; x.shadowBlur = s * .12; put(s * .012, s * .02); x.shadowBlur = 0
      const gr = x.createLinearGradient(0, c.height / 2 - s * .42, 0, c.height / 2 + s * .4); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.42, '#ffffff'); gr.addColorStop(1, col); x.fillStyle = gr; put(0, 0)
    }
    const o = { c, w: tw, pad }; spr.set(key, o); return o
  }
  // big title: slices rise out of a light edge, then a glint runs across
  function title(txt, x, y, s, col, t, t0, t1, al = 0) {
    if (t < t0 || t > t1) return; const maxW = W * (tall ? .9 : .62); let o = sprite(txt, s, 't', col, .005); if (o.w > maxW) { s *= maxW / o.w; o = sprite(txt, s, 't', col, .005) }
    const n = 22, out = seg(t, t1 - .3, t1), cw = o.c.width / n, X = x - o.pad - o.w * al, Y = y - o.c.height / 2
    if (t > t0 + n * .013 + .5) { g.globalAlpha = 1 - out; g.drawImage(o.c, X + out * s * .3, Y) } else for (let i = 0; i < n; i++) { const e = eo(seg(t, t0 + i * .013, t0 + i * .013 + .5)); if (e <= 0) continue; g.globalAlpha = Math.min(1, e * 1.6) * (1 - out); g.drawImage(o.c, i * cw, 0, cw + 1, o.c.height, X + i * cw + (1 - e) * s * .5 + out * s * .3, Y + (1 - e) * s * .22 * (i % 2 ? 1 : -1), cw + 1, o.c.height) }
    g.globalAlpha = 1
    const gl1 = seg(t, t0 + .45, t0 + 1.15); if (gl1 > 0 && gl1 < 1) { g.globalCompositeOperation = 'lighter'; const gx = X + o.c.width * gl1; for (let k = -3; k <= 3; k++) { const sx = o.c.width * gl1 + k * s * .06; if (sx < 0 || sx > o.c.width - s * .06) continue; g.globalAlpha = (1 - Math.abs(k) / 4) * .7; g.drawImage(o.c, sx, 0, s * .06, o.c.height, X + sx, Y, s * .06, o.c.height) } g.globalAlpha = .5 * Math.sin(Math.PI * gl1); streak(gx, y, s * 1.7, [1, 1, 1], s * .02); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1 }
  }
  // small spaced label
  function kick(txt, x, y, s, col, t, t0, t1, al = 0, sp = .34) { if (t < t0 || t > t1) return; const maxW = W * .88; let o = sprite(txt, s, 'k', col, sp); if (o.w > maxW) { s *= maxW / o.w; o = sprite(txt, s, 'k', col, sp) } const e = eo(seg(t, t0, t0 + .7)), a = seg(t, t0, t0 + .4) * (1 - seg(t, t1 - .3, t1)), k = 1.05 - .05 * e; g.globalAlpha = a; g.drawImage(o.c, x - (o.pad + o.w * al) * k, y - o.c.height / 2, o.c.width * k, o.c.height); g.globalAlpha = 1 }
  // whispered line: drifts apart slowly, soft focus in and out
  function line(txt, y, s, t, t0, t1, col = '#dfeaff') { if (t < t0 || t > t1) return; let o = sprite(txt, s, 'k', col, .16); const mw = W * .86; if (o.w > mw) { s *= mw / o.w; o = sprite(txt, s, 'k', col, .16) } const a = Math.min(seg(t, t0, t0 + .7), 1 - seg(t, t1 - .6, t1)), k = 1 + .045 * seg(t, t0, t1); g.globalAlpha = a * a * (3 - 2 * a); const w = o.c.width * k, h = o.c.height * k; g.drawImage(o.c, W / 2 - w / 2, y - h / 2, w, h); g.globalAlpha = 1 }
  const DOT = {}; const dot = c => { const k = c.join(); if (DOT[k]) return DOT[k]; const d = document.createElement('canvas'); d.width = d.height = 64; const x = d.getContext('2d'), r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.16, css(c, .85)); r.addColorStop(.45, css(c, .18)); r.addColorStop(1, css(c, 0)); x.fillStyle = r; x.fillRect(0, 0, 64, 64); return DOT[k] = d }
  function streak(x, y, len, c, th) { const r = g.createLinearGradient(x - len, 0, x + len, 0); r.addColorStop(0, css(c, 0)); r.addColorStop(.5, css(c, .9)); r.addColorStop(1, css(c, 0)); g.fillStyle = r; g.beginPath(); g.ellipse(x, y, len, th, 0, 0, 7); g.fill() }
  // particles, each one a closed-form path
  function motes(t, n, c, o = {}) {
    const { up = .12, sway = .03, s = 1, a = 1, seed = 0, c2 = c, burst = null } = o; g.globalCompositeOperation = 'lighter'; const M = Math.max(W, H)
    for (let i = 0; i < n; i++) { const r1 = rs(i + seed), r2 = rs(i * 3.1 + seed), r3 = rs(i * 7.7 + seed), dep = .3 + r3 * r3 * 1.7
      let x, y, al, z = s * dep * M * .0036
      if (burst != null) { const b = t - burst; if (b < 0) continue; const an = r1 * 6.283, sp = (.15 + r2 * .95) * (.12 + .88 * (1 - Math.exp(-b * 3.4))); x = W * .5 + Math.cos(an) * sp * M * .62; y = H * .5 + Math.sin(an) * sp * M * .42 + b * b * H * .02 * dep; al = Math.max(0, 1 - b / (1.2 + r3 * 2.2)) }
      else { const l = (r2 + t * up * dep) % 1; x = ((r1 + Math.sin(t * .7 + r3 * 20) * sway + 1) % 1) * W; y = H * (1.08 - l * 1.16); al = Math.sin(Math.PI * l) * (.55 + .45 * Math.sin(t * 5 + i)) }
      g.globalAlpha = cl(al * a); const d = dot(i % 3 ? c : c2), q = z * 3.2; g.drawImage(d, x - q / 2, y - q / 2, q, q) }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
  function speed(t, c, a, n = 26, cx = .5, cy = .5) { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; const k = Math.floor(t * 24); for (let i = 0; i < n; i++) { const an = rs(i + k * 1.7) * 6.283, r0 = .42 + rs(i * 2 + k) * .4, l = .15 + rs(i * 5 + k) * .5, M = Math.max(W, H) * .62, w = .0025 + rs(i * 9 + k) * .006; g.fillStyle = css(i % 4 ? c : [1, 1, 1], a * (.25 + rs(i + k) * .5)); g.beginPath(); g.moveTo(cx * W + Math.cos(an) * r0 * M, cy * H + Math.sin(an) * r0 * M); g.lineTo(cx * W + Math.cos(an - w) * (r0 + l) * M * 1.5, cy * H + Math.sin(an - w) * (r0 + l) * M * 1.5); g.lineTo(cx * W + Math.cos(an + w) * (r0 + l) * M * 1.5, cy * H + Math.sin(an + w) * (r0 + l) * M * 1.5); g.fill() } g.globalCompositeOperation = 'source-over' }
  // a four-point star with a halo (the seven stars)
  function star(x, y, r, a, c) { if (a <= 0) return; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.drawImage(dot(c), x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const an = -1.5708 + i * .62832, q = i % 2 ? r * .40 : r; i ? g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q) : g.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q) } g.closePath(); g.fill(); g.globalAlpha = a * .7; streak(x, y, r * 4.2, c, r * .06); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }

  // ---- uniforms with defaults ----
  const Z = { mode: 0, P: 0, A: 'sign', B: 'mui', a0: null, a1: [0, 0, 0, 0], b0: null, b1: [0, 0, 0, 0], cA: BLUE, cB: SILV, f1: [.004, 0, 0, 0], f2: [0, 0, 0, 0], f3: [0, 1, 1, 1], f4: [0, 0, 0, 0], rip: [] }
  function put(k) {
    k = { ...Z, ...k }; use(k.mode); const a = ART[k.A], b = ART[k.B]; gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(u('R'), glc.width, glc.height)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[k.A]); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[k.B])
    gl.uniform1f(u('T'), k.T); gl.uniform1f(u('P'), k.P)
    for (const n of ['a0', 'a1', 'b0', 'b1', 'f1', 'f2', 'f3', 'f4']) gl.uniform4fv(u(n), k[n] || [.5, .5, 1, 0])
    gl.uniform4fv(u('aD'), a.d); gl.uniform4fv(u('bD'), b.d); gl.uniform4f(u('aS'), imgs[k.A].width, imgs[k.A].height, ...a.e); gl.uniform4f(u('bS'), imgs[k.B].width, imgs[k.B].height, ...b.e)
    gl.uniform3fv(u('cA'), k.cA); gl.uniform3fv(u('cB'), k.cB); const r = new Float32Array(12); k.rip.slice(0, 3).forEach((q, i) => r.set(q, i * 4)); gl.uniform4fv(u('rip'), r); gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  for (const k of [1, 0, 2, 4, 5, 3]) if (isUp(+k)) { put({ T: 0, mode: k, P: .5, a0: [.5, .5, 1, 0], b0: [.5, .5, 1, 0] }); gl.flush(); await nap() } // one hidden draw each, so no scene hitches on its first frame
  const F = (p, z, rot = 0) => [p[0], p[1], z, rot], hit = (t, t0, d = .35) => t < t0 ? 0 : Math.pow(1 - seg(t, t0, t0 + d), 2)
  const shake = (t, a) => [(Math.sin(t * 91) + Math.sin(t * 57.3)) * .5 * a, (Math.cos(t * 83) + Math.sin(t * 71.9)) * .5 * a]

  function draw(t) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H)
    const V = tall, big = V ? W * .19 : H * .185, sm = V ? W * .036 : H * .030, md = V ? W * .062 : H * .056, bot = V ? H * .80 : H * .765
    let bars = V ? .07 : .105
    if (t < S.eyeG) { // a single drop
      const r = [[0, .85, t - 1.2, t > 1.2 ? 1 : 0], [.12, .95, t - 2.4, t > 2.4 ? .7 : 0]]
      put({ T: t, mode: 1, rip: r, f3: [0, .35 + .65 * seg(t, .3, 2.2), 1, 1], f1: [0, 0, 0, Math.max(1 - seg(t, 0, 1), ei(seg(t, 3.15, 3.6)))] })
      for (const h of [1.2, 2.4]) { const q = seg(t, h - .62, h); if (q > 0 && q < 1) { const y = H * mix(-.05, h > 2 ? .53 : .555, q * q), x = W * .5 + (h > 2 ? W * .012 : 0); g.globalCompositeOperation = 'lighter'; const L = g.createLinearGradient(0, y - H * .11, 0, y); L.addColorStop(0, 'rgba(160,220,255,0)'); L.addColorStop(1, 'rgba(230,245,255,.95)'); g.fillStyle = L; g.fillRect(x - 1.3, y - H * .11, 2.6, H * .11); g.drawImage(dot(TEAL), x - H * .02, y - H * .02, H * .04, H * .04); g.globalCompositeOperation = 'source-over' } }
      line('THERE IS A POWER YOU CAN’T CHASE', H * .775, md, t, 1.35, 3.55)
    } else if (t < S.judge) { // two pairs of eyes in the dark
      const G = t < S.eyeV, s0 = G ? S.eyeG : S.eyeV, e0 = G ? S.eyeV : S.judge, q = seg(t, s0, e0), op = eo(seg(t, s0, s0 + .55)) * (1 - ei(seg(t, e0 - .22, e0))), A = G ? 'sign' : 'veg', col = G ? TEAL : BLUE, bt = hit(t, s0 + .02, .3) + hit(t, s0 + .8, .3) * .5 + hit(t, s0 + 1.6, .3) * .5
      const z = (V ? 3.4 : 5.4) + q * .55 + bt * .1
      put({ T: t, A, a0: F(V && !G ? [.6, .762] : ART[A].eye, z * (G ? .86 : 1), G ? .20 + q * .02 : .02 - q * .03), a1: [mix(G ? -.16 : .16, 0, q), 0, mix(-.02, .02, q), .004], cA: col, f1: [.006 + bt * .02, 0, 0, .1], f2: [.7, G ? .9 : -.9, .5, 0], f3: [1 - eo(seg(t, s0 + .25, s0 + 1.15)) * .96, 1, .5, 1] })
      const hh = H * (V ? .105 : .215) * op, cy = H * .47; g.fillStyle = '#000'; g.fillRect(0, 0, W, cy - hh); g.fillRect(0, cy + hh, W, H)
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = op * .9; streak(W * mix(.2, .8, G ? q : 1 - q), cy - hh, W * .5, col, H * .0022); streak(W * mix(.8, .2, G ? q : 1 - q), cy + hh, W * .5, col, H * .0022); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
      motes(t, 26, col, { a: .5, seed: G ? 5 : 60, up: .09 }); line(G ? 'SOME LET GO.' : 'SOME REFUSE TO.', cy + H * (V ? .19 : .325), md, t, s0 + .5, e0 + .05); bars = 0
    } else if (t < S.bel) { // someone is enjoying this
      put({ T: t, mode: 2, P: seg(t, S.judge + .15, S.judge + 1.7), f3: [0, 1 + hit(t, S.judge, .8), 1, 1.2], f1: [0, seg(t, 11, 11.2) * .8, 0, 1 - seg(t, S.judge, S.judge + .4)] })
      motes(t, 34, [1, .5, .35], { up: .05, a: .5, seed: 200 }); line('AND ONE IS ENJOYING THE SHOW', H * .775, md, t, 9.55, 11.35, '#ffd9cc')
    } else if (t < S.sign) { // the curtain drops: Belmod
      const q = t - S.bel, im = Math.exp(-q * 7), sk = shake(t, .03 * im), col = [.85, .35, 1], e = eo(cl(q / 1.1)), x = V ? W / 2 : W * .065, al = V ? .5 : 0, y = V ? H * .76 : H * .52
      put({ T: t, A: 'bel', a0: F([mix(.485, V ? .5 : .5, e), mix(.19, V ? .37 : .262, e)], mix(V ? 3.2 : 4.2, V ? 1.34 : 2.02, e) + q * .04, .05 - .06 * e), a1: [(V ? 0 : .72 * e) + sk[0], (V ? .22 * e : 0) + sk[1], mix(.03, -.03, q / 2), 0], cA: col, f1: [.004 + im * .05, im > .3 ? .5 : 0, im * .9, t > 13.12 ? 1 : 0], f2: [.9, .5, .5, .6], f3: [0, 1, .85, 1], f4: [0, 0, 0, .2], rip: [[V ? 0 : .72, .3, q * 2.3, Math.max(0, .9 - q)]] })
      speed(t, col, .7 * Math.exp(-q * 2.2), 30); motes(t, 60, col, { up: .2, seed: 210, c2: [1, .5, .4] }); shade(true, V, seg(q, .05, .4)); kick('SUPER · GOD OF DESTRUCTION · UNIVERSE 11', x, y - big * .92, sm * 1.1, '#e9b8ff', t, S.bel + .3, 13.2, al, .16); title('BELMOD', x, y, big * 1.45, '#c46bff', t, S.bel + .15, 13.2, al)
    } else if (t < S.cuts) { // the two headliners
      const G = t < S.veg, s0 = G ? S.sign : S.veg, e0 = G ? S.veg : S.cuts, q = t - s0, A = G ? 'sign' : 'veg', col = G ? [.45, .6, 1] : [.12, .5, 1], sd = G ? -1 : 1, im = Math.exp(-q * 7), k2 = hit(t, s0 + 1.6, .4), sk = shake(t, .03 * im + .012 * k2)
      const z = mix(V ? 2.6 : 3.7, V ? 1.32 : G ? 2.02 : 1.9, eo(cl(q / 1.5))) + q * .035 + k2 * .06, fc = G ? [V ? .27 : .345, V ? .49 : .46] : [V ? .67 : .68, V ? .74 : .715]
      put({ T: t, A, a0: F(fc, z, sd * (-.03 + .02 * eo(cl(q / 1.5)))), a1: [(V ? 0 : sd * .76 * eo(cl(q / 1.2))) + sk[0], (V ? .18 : 0) + sk[1], sd * mix(.03, -.03, q / 4), mix(.012, -.012, q / 4)], cA: col, f1: [.004 + im * .05 + k2 * .02, im > .3 ? .5 : 0, im * .95 + k2 * .12, .06], f2: [1.05, sd * .7, G ? -.25 : .4, .55 + k2 * .5], f3: [0, 1, .85, 1], f4: [0, 0, 0, .35 + k2 * .5], rip: [[V ? 0 : sd * .7, G ? -.2 : .1, q * 2.3, im > .01 ? .9 * Math.max(0, 1 - q * 1.1) : 0]] })
      speed(t, col, .7 * Math.exp(-q * 2.2) + k2 * .4, 30, V ? .5 : .5 + sd * .2); motes(t, 60, col, { up: .3, a: .8, seed: G ? 300 : 400, c2: [1, 1, 1] }); motes(t, 50, col, { burst: s0, seed: 7, s: 1.3, c2: [1, 1, 1] })
      const x = V ? W / 2 : G ? W * .935 : W * .065, al = V ? .5 : G ? 1 : 0, y = V ? H * .76 : H * .52
      shade(!G, V, seg(t, s0 + .1, s0 + .6)); kick(G ? 'SUPREME · ULTRA INSTINCT -SIGN-' : 'MYTHIC · SUPER SAIYAN BLUE EVOLVED', x, y - big * .92, sm * 1.1, G ? '#9fd0ff' : '#7ff3ff', t, s0 + .45, e0 - .05, al, .2); title(G ? 'GOKU' : 'VEGETA', x, y, big * 1.45, G ? '#4fa8ff' : '#2fe0ff', t, s0 + .3, e0 - .05, al); kick(G ? 'THE BODY MOVES BEFORE THE MIND' : 'PRIDE NEVER KNEELS', x, y + big * .90, sm * 1.15, '#ffffff', t, s0 + .8, e0 - .05, al, .12)
    } else if (t < S.still) { // beat-cut storm, then face to face
      const q = t - S.cuts, C = [[0, 'sign', 'eye', 4.6], [.4, 'veg', 'eye', 4.4], [.8, 'sign', [.78, .36], 3], [1.2, 'veg', [.42, .34], 2.2], [1.6, 'sign', 'face', 3.4], [1.8, 'veg', 'face', 3.2], [2, 'sign', [.42, .72], 2.6], [2.2, 'veg', [.5, .52], 2.1]]
      if (q < 2.4) { let i = C.length - 1; while (q < C[i][0]) i--; const [c0, A, p, z] = C[i], k = q - c0, col = A === 'sign' ? [.35, .6, 1] : [.15, .8, 1], im = Math.exp(-k * 11), d = i % 2 ? 1 : -1, sk = shake(t, .035 * im)
        put({ T: t, A, a0: F(typeof p === 'string' ? ART[A][p] : p, (V ? .68 : 1) * z * (1 + .10 * im + k * .25), d * (.10 - k * .1)), a1: [d * (.10 - k * .5) + sk[0] + (V || typeof p !== 'string' ? 0 : A === 'sign' ? -.5 : .3), sk[1], d * .03, 0], cA: col, f1: [.008 + im * .06, im > .55 ? .8 : .12, im * .55, 0], f2: [.9, 0, 0, .7], f3: [0, 1, .8, 1.3], f4: [0, 0, 0, .8] }); speed(t, col, .85, 34)
      } else { const k = q - 2.4, w = eo(cl(k / .5)), im = Math.exp(-k * 7), p2 = ei(seg(k, .9, 1.6)), sk = shake(t, .03 * im + .035 * p2), x = V ? 0 : .78
        put({ T: t, mode: 4, P: Math.sin(t * 9) * .012 * (1 + p2 * 3), A: 'sign', B: 'veg', a0: F([V ? .24 : .27, .47], (V ? 1.75 : 2.4) + p2 * .5 + k * .1, .02), a1: [-x - (1 - w) * 1.6 + sk[0], (V ? .46 : 0) + sk[1], .02, 0], b0: F([V ? .67 : .69, V ? .71 : .67], (V ? 1.75 : 2.1) + p2 * .5 + k * .1, -.02), b1: [x + (V ? 0 : .1) + (1 - w) * 1.6 + sk[0], (V ? -.42 : 0) + sk[1], -.02, 0], cA: [.5, .6, 1], cB: [.1, .5, 1], f1: [.006 + im * .04 + p2 * .03, p2 * .7, Math.max(im * .7, ei(seg(k, 1.42, 1.6))), 0], f2: [0, 0, 0, .5 + p2], f3: [0, 1, .8, 1.2], f4: [0, 0, 0, .7 + p2 * 1.6] }); speed(t, [.6, .8, 1], .4 + p2 * .6, 30); motes(t, 70, [.4, .8, 1], { up: .5, seed: 500, c2: [1, 1, 1] }) }
    } else if (t < S.crack) { // silence
      const wh = 1 - seg(t, S.still, S.still + .5); put({ T: t, mode: 1, rip: [[0, .85, t - 26.4, t > 26.4 ? 1.1 : 0]], f3: [0, .55 * seg(t, S.still + .3, S.still + 1.3) + .4 * hit(t, 26.4, .8), 1, .7], f1: [0, 0, wh * wh * wh, .35 * (1 - seg(t, 26.4, 26.6)) + ei(seg(t, 27.3, 27.6))] })
      const q = seg(t, 25.8, 26.4); if (q > 0 && q < 1) { const y = H * mix(-.05, .555, q * q); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(220,240,255,.9)'; g.fillRect(W / 2 - 1.2, y - H * .09, 2.4, H * .09); g.drawImage(dot(SILV), W / 2 - H * .02, y - H * .02, H * .04, H * .04); g.globalCompositeOperation = 'source-over' }
      line('LET GO.', H * .775, md * 1.15, t, 26.45, 27.6, '#ffffff')
    } else if (t < S.end) { // the mirror breaks: Mastered
      const q = t - S.mui, cr = eo(seg(t, S.crack + .25, S.mui)), P = q > 0 ? cl(q / 1.35) : 0, im = q > 0 ? Math.exp(-q * 5) : 0, k2 = hit(t, 32, .5), k3 = hit(t, 30.4, .4), ck = hit(t, 27.95, .2) + hit(t, 28.25, .2) + hit(t, 28.5, .2), sk = shake(t, .03 * ck + .05 * im + .014 * (k2 + k3)), pull = io(seg(q, .2, 3.4))
      const zb = mix(V ? 3.0 : 4.2, V ? 1.14 : 2.1, pull) - q * .012 + (k2 + k3) * .04, fy = mix(ART.mui.eye[1], V ? .43 : .42, pull), mx = V ? 0 : -.85
      const o = { T: t, B: 'mui', b0: F([mix(ART.mui.eye[0] + (V ? .04 : .03), V ? .4 : .395, pull), fy], zb, mix(.05, .0, pull)), b1: [mx + sk[0], (V ? .14 * pull : 0) + sk[1], mix(-.03, .026, cl(q / 7)), mix(-.012, .014, cl(q / 7))], cB: [.72, .82, 1], f1: [.004 + im * .05 + ck * .02 + (k2 + k3) * .012, 0, im * 1 + (k2 + k3) * .16, q < 0 ? .35 * (1 - cr) : 0], f2: [q > 0 ? 1.1 : 0, mx, .3, q > 0 ? .55 + (k2 + k3) * .6 : 0], f3: [0, 1, .85, 1], rip: [[mx, .3, (t - 30.4) * 1.9, t > 30.4 ? Math.max(0, 1 - (t - 30.4) * .7) : 0], [mx, .3, (t - 32) * 1.9, t > 32 ? Math.max(0, 1 - (t - 32) * .7) : 0], [mx, 0, q * 2.6, q > 0 ? Math.max(0, 1 - q * .9) : 0]] }
      if (P < 1) put({ ...o, mode: 5, P, A: 'sign', a0: F(ART.sign.face, (V ? 2.0 : 2.9) + seg(t, S.crack, S.mui) * .35, .02), a1: [mx + sk[0], sk[1], .01, 0], cA: [.55, .8, 1], f4: [mx + .1, .1, cr, 0] })
      else put({ ...o, mode: 0, A: 'mui', a0: o.b0, a1: o.b1, cA: [.72, .82, 1], f4: [0, 0, 0, .3 + (k2 + k3) * .5] })
      if (q > 0) { speed(t, [.8, .9, 1], .9 * Math.exp(-q * 1.8) + (k2 + k3) * .4, 34, V ? .5 : .28); motes(t, 150, SILV, { burst: S.mui, seed: 11, s: 1.5, c2: VIO }); motes(t, 90, SILV, { up: .2, seed: 700, a: seg(q, .4, 1.4), c2: VIO, s: 1.1 }) }
      const x = V ? W / 2 : W * .935, al = V ? .5 : 1, y = V ? H * .745 : H * .47
      shade(false, V, seg(q, 1.4, 2.1)); kick('SUPREME', x, y - big * 1.02, sm * 1.35, '#cfe2ff', t, 30.9, 35.95, al, .9); title('MASTERED', x, y - big * .20, big * 1.12, '#a9bcff', t, 30.4, 35.95, al); title('ULTRA INSTINCT', x, y + big * .72, big * 1.12, '#a9bcff', t, 32, 35.95, al); kick('GOKU · TRANSFORMS MID-BATTLE', x, y + big * 1.46, sm * 1.05, '#ffffff', t, 32.6, 35.95, al, .14)
      const fo = ei(seg(t, 35.6, 36)); if (fo > 0) { g.fillStyle = `rgba(255,255,255,${fo})`; g.fillRect(0, 0, W, H) }
    } else { // seven stars
      const q = t - S.end, k = hit(t, 38, .6), rp = n => { const d = (q - n) % 5.4; return q < n ? [0, 0, 0, 0] : [0, .1, d * .55, Math.max(0, .8 - d * .22)] }
      put({ T: t, mode: 3, rip: [rp(0), rp(2), rp(3.8)], f3: [0, .55 + .45 * seg(q, 0, 2) + k * .9, 1, .8], f1: [0, 0, Math.pow(1 - seg(q, 0, .9), 2) + k * .22, 0] }); motes(t, 90, [.6, .85, 1], { up: .06, seed: 900, c2: GOLD })
      const cx = W / 2, sy = V ? H * .22 : H * .20, r = V ? W * .026 : H * .026, gap = V ? W * .105 : H * .125
      for (let i = 0; i < 7; i++) { const a = seg(q, .4 + i * .16, .52 + i * .16), e = bk(seg(q, .4 + i * .16, .75 + i * .16)), arc = Math.abs(i - 3); star(cx + (i - 3) * gap, sy + arc * arc * r * .22, r * (.4 + .6 * e) * (i === 3 ? 1.35 : 1) * (1 + .06 * Math.sin(t * 2 + i)), a, GOLD) }
      const ty = V ? H * .43 : H * .485; kick('SEVEN STARS', cx, ty - big * (V ? 1.05 : .98), sm * 1.4, '#ffe7b0', t, S.end + 1.5, 1e9, .5, 1); title('ANNIVERSARY', cx, ty, big * (V ? 1 : 1.5), '#5fe8ff', t, S.end + 2, 1e9, .5)
      const py = ty + big * (V ? .95 : 1.05), l = eo(seg(q, 2.7, 3.5)); g.globalAlpha = l; g.globalCompositeOperation = 'lighter'; for (const d of [-1, 1]) { const lw = (V ? W * .16 : W * .13) * l; streak(cx + d * (md * 2.6 + lw), py, lw, TEAL, H * .0016) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; title('PART 1', cx, py, md * 1.9, '#ffd98a', t, S.end + 2.6, 1e9, .5)
      const ny = py + md * (V ? 2.4 : 1.7); if (V) { kick('GOKU · ULTRA INSTINCT', cx, ny, sm * 1.1, '#eaf3ff', t, S.end + 3.3, 1e9, .5, .16); kick('VEGETA · BLUE EVOLVED', cx, ny + sm * 1.9, sm * 1.1, '#eaf3ff', t, S.end + 3.5, 1e9, .5, .16); kick('BELMOD', cx, ny + sm * 3.8, sm * 1.1, '#eaf3ff', t, S.end + 3.7, 1e9, .5, .16) } else kick('GOKU  ULTRA INSTINCT     ·     VEGETA  BLUE EVOLVED     ·     BELMOD', cx, ny, sm * 1.05, '#eaf3ff', t, S.end + 3.3, 1e9, .5, .12)
    }
    if (bars) { g.fillStyle = '#000'; const b = Math.ceil(H * bars * (t < .1 ? 1 : 1)); g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b) }
  }
  // darkens the text side so titles always read over bright art
  function shade(left, V, a) { const r = V ? g.createLinearGradient(0, H * .52, 0, H) : left ? g.createLinearGradient(0, 0, W * .62, 0) : g.createLinearGradient(W, 0, W * .38, 0); if (V) { r.addColorStop(0, 'rgba(2,4,16,0)'); r.addColorStop(.45, 'rgba(2,4,16,.72)'); r.addColorStop(1, 'rgba(2,4,16,.9)') } else { r.addColorStop(0, 'rgba(2,4,16,.78)'); r.addColorStop(.55, 'rgba(2,4,16,.42)'); r.addColorStop(1, 'rgba(2,4,16,0)') } g.globalAlpha = a; g.fillStyle = r; g.fillRect(0, 0, W, H); g.globalAlpha = 1 }
  return { draw, size, dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext() } }
}

// ================= THE SCORE (synthesized, D minor → D major, 150 bpm) =================
export function score(A, dest, t0, vol = 1) {
  const out = A.createGain(), cmp = A.createDynamicsCompressor(); cmp.threshold.value = -9; cmp.ratio.value = 8; cmp.attack.value = .003; cmp.release.value = .12; out.connect(cmp); { const m = A.createGain(); m.gain.value = .72 * vol; cmp.connect(m); m.connect(dest) }
  for (const [t, v] of [[0, .55], [9.2, .6], [13.2, 1.35], [21.2, 1.25], [25.3, .5], [27.6, .62], [28.8, 1.0], [36, .82]]) out.gain.setValueAtTime(v, t0 + t) // the ride: quiet, loud, silence, loudest
  const L = Math.floor(A.sampleRate * 3.4), ir = A.createBuffer(2, L, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let y = 0; for (let i = 0; i < L; i++) { const u = i / L; y += ((Math.random() * 2 - 1) - y) * (.75 - .55 * u); d[i] = y * Math.pow(1 - u, 3) } }
  const rv = A.createConvolver(); rv.buffer = ir; const rg = A.createGain(); rg.gain.value = .75; rv.connect(rg); rg.connect(out)
  const nb = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const N = n => 440 * Math.pow(2, (n - 69) / 12), T = t => Math.max(A.currentTime, t0 + t)
  const send = (w, pan = 0) => { const g = A.createGain(); let e = g; if (pan && A.createStereoPanner) { e = A.createStereoPanner(); e.pan.value = pan; g.connect(e) } e.connect(out); if (w) { const s = A.createGain(); s.gain.value = w; e.connect(s); s.connect(rv) } return g }
  const env = (g, t, a, v, d, r) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (r != null) { g.gain.setValueAtTime(v, Math.max(t + a, t + d - r)); g.gain.linearRampToValueAtTime(.0001, t + d) } else g.gain.exponentialRampToValueAtTime(.0001, t + a + d) }
  const osc = (ty, f, t, d, v, to, o = {}) => { t = T(t); const s = A.createOscillator(), g = A.createGain(); s.type = ty; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.gl || d)); if (o.dt) s.detune.value = o.dt; let e = s; if (o.lp) { const q = A.createBiquadFilter(); q.type = 'lowpass'; q.Q.value = o.q || .7; q.frequency.setValueAtTime(o.lp, t); if (o.lpt) q.frequency.exponentialRampToValueAtTime(o.lpt, t + d); s.connect(q); e = q } e.connect(g); g.connect(to); env(g, t, o.a || .006, v, d, o.r); s.start(t); s.stop(t + d + (o.a || 0) + .1) }
  const noi = (t, d, v, to, o = {}) => { t = T(t); const s = A.createBufferSource(), q = A.createBiquadFilter(), g = A.createGain(); s.buffer = nb; s.loop = true; q.type = o.ty || 'bandpass'; q.Q.value = o.q || .8; q.frequency.setValueAtTime(o.f || 1000, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); s.connect(q); q.connect(g); g.connect(to); env(g, t, o.a || .005, v, d, o.r); s.start(t, Math.random() * 2); s.stop(t + d + (o.a || 0) + .1) }
  const wet = send(.55), room = send(.22), far = send(1.1), dl = send(.5, -.45), dr = send(.5, .45)
  // instruments
  const choir = (ns, t, d, v, br = 1) => ns.forEach((n, i) => { for (const dt of [-9, 0, 8]) osc('sawtooth', N(n), t, d, v * .34, i % 2 ? dl : dr, { a: Math.min(.5, d * .3), r: Math.min(.7, d * .35), dt, lp: 900 * br, lpt: 1500 * br, q: 1.6 }) ; osc('sine', N(n) * 2, t, d, v * .12, far, { a: d * .3, r: d * .4 }) })
  const brass = (ns, t, d, v) => ns.forEach((n, i) => { for (const dt of [-6, 6]) osc('sawtooth', N(n), t, d, v * .5, i % 2 ? dl : dr, { a: .03, r: Math.min(.2, d * .4), dt, lp: 3200, lpt: 900, q: 1 }) })
  const pluck = (n, t, v, p) => { osc('sawtooth', N(n), t, .16, v, p ? dl : dr, { lp: 2600, lpt: 500 }); osc('triangle', N(n), t, .2, v * .8, room, {}) }
  const taiko = (t, v, hi) => { osc('sine', hi ? 130 : 88, t, hi ? .28 : .5, v, wet, { to: hi ? 60 : 38, gl: .22 }); noi(t, .09, v * .32, wet, { ty: 'lowpass', f: 900, to: 200 }) }
  const snare = (t, v) => { noi(t, .2, v * .55, wet, { f: 1700, q: .5 }); osc('triangle', 210, t, .12, v * .5, room, { to: 150 }) }
  const boom = (t, v) => { osc('sine', 74, t, 1.7, v * .75, wet, { to: 27, gl: 1.1 }); osc('triangle', 150, t, .4, v * .5, wet, { to: 40 }); noi(t, 1.3, v * .5, far, { ty: 'lowpass', f: 2600, to: 90 }); noi(t, .12, v * .35, wet, { ty: 'highpass', f: 2200 }) }
  const rise = (t, d, v) => { noi(t, d, v, wet, { f: 260, to: 5200, q: 1.4, a: d * .95, r: .04 }); for (const n of [38, 45, 50]) osc('sawtooth', N(n), t, d, v * .22, wet, { to: N(n + 12), a: d * .9, r: .04, lp: 500, lpt: 3600 }) }
  const bell = (n, t, v, d = 1.8) => { osc('sine', N(n), t, d, v, far); osc('sine', N(n) * 2.76, t, d * .4, v * .28, far); osc('sine', N(n) * 5.4, t, d * .15, v * .1, wet) }
  const plink = (t, v) => { osc('sine', 620, t, .09, v, far, { to: 1500, gl: .07 }); osc('sine', 1480, t + .07, 1.4, v * .5, far, {}); osc('sine', 2220, t + .075, .8, v * .18, far, {}) }
  const heart = (t, v) => { osc('sine', 62, t, .22, v, room, { to: 38 }); osc('sine', 56, t + .19, .26, v * .75, room, { to: 34 }) }
  // I. stillness
  for (const n of [26, 38]) osc('sine', N(n), 0, 13, .10, room, { a: 2.5, r: .4 }); osc('sawtooth', N(38), 0, 13, .05, wet, { a: 4, r: .3, lp: 160, lpt: 520, q: 3 }); osc('sawtooth', N(45), 3.6, 9.5, .035, wet, { a: 3, r: .3, lp: 180, lpt: 640, q: 3, dt: 7 })
  plink(1.2, .34); plink(2.4, .2); choir([62, 69], 2.2, 1.8, .035)
  for (let k = 0; k < 7; k++) heart(3.6 + k * .8, .5 + k * .035)
  choir([50, 57, 62, 65], 3.6, 2.9, .05); choir([50, 58, 62, 67], 6.4, 2.9, .06); noi(3.55, .5, .16, far, { f: 3200, to: 700, q: 1 }); noi(6.35, .5, .16, far, { f: 700, to: 3200, q: 1 })
  // II. the jester: a broken music box in three
  boom(9.2, .3);[[0, 74], [.27, 81], [.54, 77], [.8, 74], [1.07, 80], [1.34, 77], [1.6, 73], [1.87, 79], [2.14, 76], [2.4, 74], [2.67, 81], [2.94, 86]].forEach(([t, n], i) => { bell(n, 9.45 + t, .13, 1.1); osc('triangle', N(n) * 1.007, 9.45 + t, .5, .035, far) }); choir([50, 53, 56, 59], 9.3, 3.7, .055); noi(10.45, .7, .07, far, { f: 900, to: 300, q: 4 }); rise(10.6, .58, .3); boom(11.2, .6); choir([50, 56, 62, 68], 11.2, 1.9, .07, 1.5); rise(11.9, 1.28, .30)
  // III. war: Dm  Bb  C  A
  boom(13.2, .95); boom(17.2, .85); const PR = [[50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 64, 67], [45, 57, 61, 64]], BS = [26, 22, 24, 21]
  for (let b = 0; b < 5; b++) { const t = 13.2 + b * 1.6, c = PR[b % 4], bs = BS[b % 4] + 12; brass(c, t, 1.5, .055); choir(c.map(n => n + 12), t, 1.6, .04, 1.4); for (let i = 0; i < 8; i++) { osc('sawtooth', N(bs), t + i * .2, .17, .15, room, { lp: 700, lpt: 200 }); pluck(c[[0, 2, 3, 2, 1, 2, 3, 2][i]] + 12, t + i * .2, .05, i % 2) } for (const [o, v, h] of [[0, .75], [.4, .4, 1], [.6, .45, 1], [.8, .65], [1.2, .4, 1], [1.4, .5, 1]]) taiko(t + o, v, h); snare(t + .4, .3); snare(t + 1.2, .34) }
  [[13.2, 74, .75], [14, 77, .35], [14.4, 81, .38], [14.8, 82, .75], [15.6, 81, .38], [16, 77, .38], [16.4, 79, .7], [17.2, 81, .75], [18, 86, .75], [18.8, 84, .4], [19.2, 82, .4], [19.6, 81, .75], [20.4, 85, .75]].forEach(([t, n, d]) => { for (const dt of [-7, 7]) osc('sawtooth', N(n), t, d, .052, wet, { a: .03, r: .1, dt, lp: 2600, q: 1.2 }); osc('square', N(n - 12), t, d, .022, wet, { a: .03, r: .1, lp: 1500 }) })
  for (let i = 0; i < 4; i++) { const t = 21.2 + i * .4; taiko(t, .85); snare(t, .4); brass([50 + i, 57 + i, 62 + i], t, .3, .10); noi(t, .16, .22, wet, { f: 3000, to: 500 }) }
  for (let i = 0; i < 4; i++) { const t = 22.8 + i * .2; taiko(t, .7, i % 2); snare(t, .45); brass([54 + i, 61 + i, 66 + i], t, .16, .10) }
  boom(23.6, .8); choir([57, 61, 64, 69, 73], 23.6, 1.6, .09, 1.8); for (let i = 0; i < 16; i++) { taiko(23.6 + i * .1, .25 + i * .035, i % 2); if (i > 5) snare(23.6 + i * .1, .1 + i * .025) } rise(23.7, 1.5, .5)
  // IV. let go
  osc('sine', N(26), 25.6, 2.2, .1, room, { a: .8, r: .4 }); plink(26.4, .5); choir([62, 69], 26.5, 1.4, .03)
  for (const t of [27.95, 28.25, 28.5]) { noi(t, .1, .42, wet, { ty: 'highpass', f: 2600 }); noi(t + .02, .3, .14, far, { ty: 'highpass', f: 4200 }); osc('sine', 90, t, .3, .5, wet, { to: 40 }) } rise(27.7, 1.08, .42)
  // V. mastered: Bb  C  Dm  F, wide and slow
  boom(28.8, 1.1); for (let i = 0; i < 26; i++) bell(86 + Math.floor(Math.random() * 20), 28.82 + Math.random() * 1.1, .03 + Math.random() * .025, .9)
  const PM = [[46, 58, 65, 70, 74], [48, 60, 64, 67, 76], [50, 62, 65, 69, 77], [53, 60, 65, 69, 81]], BM = [22, 24, 26, 29]; PM.forEach((c, b) => { const t = 28.8 + b * 1.8 - (b > 1 ? .4 * 0 : 0); choir(c.map(n => n + (n < 60 ? 12 : 0)), t, 1.95, .075, 1.9); brass(c.slice(0, 4), t, 1.7, .06); osc('sawtooth', N(BM[b] + 12), t, 1.75, .16, room, { lp: 420, a: .03, r: .2 }); osc('sine', N(BM[b] + 12), t, 1.75, .2, room, { a: .02, r: .2 }); for (const [o, v, h] of [[0, .85], [.9, .6], [1.2, .4, 1], [1.5, .45, 1]]) taiko(t + o, v, h); snare(t + .9, .4); for (let i = 0; i < 6; i++) bell(c[[2, 3, 4, 3, 4, 2][i]] + 12, t + i * .3, .035, 1) })
  boom(30.4, .5); boom(32, .55);[[28.8, 77, .85], [29.7, 79, .4], [30.15, 81, .85], [31.05, 84, .5], [31.6, 86, 1.1], [32.8, 84, .4], [33.25, 81, .85], [34.2, 86, .5], [34.75, 88, .5], [35.2, 89, .8]].forEach(([t, n, d]) => { for (const dt of [-8, 8]) osc('sawtooth', N(n), t, d, .06, wet, { a: .05, r: .14, dt, lp: 3000, q: 1 }); osc('sawtooth', N(n - 12), t, d, .04, wet, { a: .05, r: .14, lp: 1800 }) }); rise(34.9, 1.08, .3)
  // VI. seven stars: D major
  boom(36, .7); choir([62, 66, 69, 74, 78], 36, 7.6, .07, 1.5); osc('sine', N(38), 36, 7.6, .2, room, { a: .1, r: 3 });[74, 76, 78, 81, 83, 86, 90].forEach((n, i) => bell(n, 36.4 + i * .16, .13, 2.4)); boom(38, .9); brass([50, 57, 62, 66, 69], 38, 2.6, .09); choir([74, 78, 81, 86], 38, 5.6, .045, 2);[[38.6, 93], [39.3, 90], [39.7, 98], [41, 86], [41.4, 90], [41.8, 93]].forEach(([t, n]) => bell(n, t, .06, 2.4))
  return { stop(f = .35) { try { out.gain.cancelScheduledValues(A.currentTime); out.gain.setValueAtTime(out.gain.value, A.currentTime); out.gain.linearRampToValueAtTime(0, A.currentTime + f) } catch { } }, out }
}
export const LENGTH = S.over
const TRACK = 'sfx/s7-anni1.m4a'

const CSS = `.an1{position:fixed;inset:0;z-index:100000;background:#000;opacity:0;transition:opacity .45s;overflow:hidden;touch-action:manipulation}.an1.in{opacity:1}.an1.out{opacity:0}.an1 canvas{position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:0}
.an1-skip{position:absolute;right:max(22px,env(safe-area-inset-right));bottom:2.6vh;z-index:3;background:none;border:0;color:rgba(230,240,255,.62);font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.28em;padding:10px;cursor:pointer}.an1-skip:hover{color:#fff}
.an1-btns{position:absolute;left:0;right:0;bottom:3.2vh;z-index:3;display:flex;gap:12px;justify-content:center;opacity:0;transform:translateY(10px);pointer-events:none;transition:.6s}.an1-btns.on{opacity:1;transform:none;pointer-events:auto}
.an1-vid{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}.an1-btns button{background:rgba(8,16,36,.72);border:1px solid rgba(110,230,255,.42);border-radius:3px;color:#eaf6ff;font:700 15px "Barlow Condensed",sans-serif;letter-spacing:.24em;padding:12px 26px;cursor:pointer}.an1-btns button:hover{background:rgba(60,190,230,.28)}.an1.load:after{content:'LOADING';position:absolute;inset:0;display:grid;place-items:center;color:#8fc6ff;font:700 13px "Barlow Condensed",sans-serif;letter-spacing:.5em;text-indent:.5em}@media(max-width:560px){.an1-btns{gap:8px;padding:0 14px}.an1-btns button{flex:1;padding:12px 0;letter-spacing:.14em;text-indent:.14em}}`
// opts: { sound: 0..1, onClose }
export async function playTrailer(go, opts = {}) {
  document.querySelector('.an1')?.remove(); if (!document.getElementById('an1-css')) { const s = document.createElement('style'); s.id = 'an1-css'; s.textContent = CSS; document.head.append(s) }
  const el = document.createElement('div'); el.className = 'an1'; el.innerHTML = '<canvas></canvas><canvas></canvas><button class="an1-skip">SKIP ▸▸</button><div class="an1-btns"><button data-g="summon">SUMMON</button><button data-g="replay">REPLAY</button><button data-g="close">CLOSE</button></div>'; document.body.append(el); void el.offsetWidth; el.classList.add('in', 'load')
  let AC = null, sc = null, track = null, raf = 0, dead = false, t0 = 0, q = 1, slow = 0, last = 0, film = null; const v = opts.sound ?? 1
  try { if (v > 0) { AC = new (window.AudioContext || window.webkitAudioContext)(); AC.resume() } } catch { AC = null } // made inside the tap, so phones allow it
  const close = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); sc?.stop(); el.classList.add('out'); removeEventListener('keydown', key); removeEventListener('resize', fit); document.removeEventListener('visibilitychange', vis); setTimeout(() => { el.remove(); film?.dispose(); AC?.close?.().catch?.(() => { }) }, 480); opts.onClose?.() }
  const key = e => { if (e.key === 'Escape') close() }, fit = () => film?.size(innerWidth, innerHeight, q), btns = el.querySelector('.an1-btns'), skip = el.querySelector('.an1-skip')
  let hid = 0; const vis = () => { if (document.hidden) { hid = performance.now(); AC?.suspend?.() } else if (hid) { t0 += performance.now() - hid; hid = 0; AC?.resume?.() } }
  addEventListener('keydown', key); el.querySelector('.an1-btns').onclick = e => { const k = e.target.dataset.g; if (k === 'replay') start(); else if (k === 'close') close(); else if (k) { close(); go?.(k) } }
  skip.onclick = () => { sc?.stop(.5); t0 = performance.now() - (S.end + 1.2) * 1000 }
  // no usable graphics: the same trailer as a plain video
  const video = () => { const m = document.createElement('video'); m.src = 'sfx/s7-anni1.mp4'; m.playsInline = true; m.volume = v; m.muted = !(v > 0); m.className = 'an1-vid'; el.querySelectorAll('canvas').forEach(c => c.remove()); el.prepend(m)
    const done = () => { btns.classList.add('on'); skip.style.display = 'none' }, go2 = () => m.play().catch(() => { m.muted = true; return m.play() }).catch(done); m.onplaying = () => el.classList.remove('load'); m.onended = done; m.onerror = close; skip.onclick = () => { m.pause(); m.style.opacity = 0; el.style.background = '#000 url(atg/S7_anni1_end.webp) center/contain no-repeat'; el.classList.remove('load'); done() } // a still of the end card: the video never has to seek
    m.ontimeupdate = () => { if (m.currentTime > S.end + 4) done() }
    start = () => { btns.classList.remove('on'); skip.style.display = ''; el.style.background = ''; m.style.opacity = 1; m.load(); go2() }; sc = { stop: () => m.pause() }; go2() }
  let start; const [a, b] = el.querySelectorAll('canvas'); const snd = AC ? fetch(TRACK).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && AC.decodeAudioData(b)).catch(() => null) : null
  try { film = await createFilm(a, b) } catch (e) { console.warn('trailer: playing the video version', e); if (dead) return; return video() } if (dead) { film.dispose(); return }
  if (snd) track = await Promise.race([snd, new Promise(r => setTimeout(() => r(null), 4000))]); if (dead) { film.dispose(); return }
  addEventListener('resize', fit); document.addEventListener('visibilitychange', vis)
  start = () => { sc?.stop(.1); btns.classList.remove('on'); skip.style.display = ''; t0 = performance.now() + 120; if (!AC) return; if (!track) { sc = score(AC, AC.destination, AC.currentTime + .12, v); return } const n = AC.createBufferSource(), g = AC.createGain(); n.buffer = track; g.gain.value = v; n.connect(g); g.connect(AC.destination); n.start(AC.currentTime + .12); sc = { stop(f = .35) { g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + f); n.stop(AC.currentTime + f + .05) } } }
  const tick = now => { if (dead) return; raf = requestAnimationFrame(tick); const t = Math.max(0, (now - t0) / 1000); const dt = now - last; last = now
    if (dt > 30 && dt < 400) { if (++slow > 10 && q > .5) { q -= .2; slow = 0; fit() } } else slow = Math.max(0, slow - .5) // weak GPU: drop the render size, never the timing
    film.draw(t); if (t > S.end + 4 && !btns.classList.contains('on')) { btns.classList.add('on'); skip.style.display = 'none' } }
  fit(); film.draw(0); el.classList.remove('load'); start(); raf = requestAnimationFrame(tick)
}
