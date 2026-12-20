// SSR cinematics on the GPU: comic-panel intros and full-screen Ultimates.
// One WebGL2 canvas renders the whole shot: the card art is inked (edge lines), halftoned and posterised into
// comic panels, with each hero's quirk drawn procedurally around them. HTML only carries the lettering.
// Add an SSR: give them an entry in WHO (face = where their face sits in the art, 0..1; fx = quirk style).
import { sfx, shake, pace } from './fx.js'

export const WHO = {
  deku:     { fx: 0, c1: '#2fd15a', c2: '#d8ffe4', face: [.47, .26], snd: 'SMASH!!', kick: 'ONE FOR ALL · 100%' },
  todoroki: { fx: 1, c1: '#7ac8ff', c2: '#ff6a1a', face: [.4, .2], snd: 'KRRAAK!', kick: 'HALF-COLD HALF-HOT' },
  bakugo:   { fx: 2, c1: '#ff8a1a', c2: '#fff0a0', face: [.6, .27], snd: 'BOOM!!', kick: 'EXPLOSION' },
  endeavor: { fx: 3, c1: '#ff5a10', c2: '#ffd040', face: [.5, .3], snd: 'FWOOSH!', kick: 'THE NUMBER ONE' },
  allmight: { fx: 5, c1: '#ffd60a', c2: '#4aa8ff', face: [.5, .25], snd: 'SMAAASH!!', kick: 'THE SYMBOL OF PEACE' },
  tokoyami: { fx: 6, c1: '#8a4cff', c2: '#e0c8ff', face: [.52, .27], snd: 'SHRIEK!!', kick: 'DARK SHADOW' },
  dabi:     { fx: 7, c1: '#3ab4ff', c2: '#e8faff', face: [.44, .3], snd: 'WHOOM!!', kick: 'BLUEFLAME' },
  hawks:    { fx: 4, c1: '#ff3a2a', c2: '#ffd0a0', face: [.62, .2], snd: 'SHHK!', kick: 'WING HERO' } }
export const has = k => k in WHO
export const dbg = { t: null } // design aid: dbg.t = 1.2 freezes every shot at that second

const V = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`
const F = `#version 300 es
precision highp float;out vec4 o;
uniform vec2 R;uniform float T,asp,M,FX;uniform vec3 C1,C2;uniform vec2 FC;uniform sampler2D A;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 b=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(b),h1(b+vec2(1,0)),f.x),mix(h1(b+vec2(0,1)),h1(b+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
float ez(float x){x=clamp(x,0.,1.);return 1.-pow(1.-x,4.);}
float S(float a,float b,float x){return smoothstep(a,b,x);}
float W;
vec2 uvAt(vec2 p,vec2 c,float s,vec2 f){return f+vec2((p.x-c.x)/(s*asp),-(p.y-c.y)/s);}
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float inside(vec2 u){return step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);}
float soft(vec2 u){return S(0.,.18,u.x)*S(1.,.82,u.x)*S(0.,.2,u.y)*S(1.,.9,u.y);}
// the comic treatment: posterise, ink lines from edges, halftone dots in the shadows
vec3 ink(vec2 u,vec2 p,float k){
  vec3 c=textureLod(A,u,0.).rgb;float l=lum(c);float d=.0016;
  float e=abs(lum(textureLod(A,u+vec2(d,0),1.).rgb)-lum(textureLod(A,u-vec2(d,0),1.).rgb))+abs(lum(textureLod(A,u+vec2(0,d),1.).rgb)-lum(textureLod(A,u-vec2(0,d),1.).rgb));
  vec3 pc=floor(c*4.+.5)/4.;pc=mix(vec3(lum(pc)),pc,1.35);c=mix(c,pc,.55*k);
  vec2 g=mat2(.707,-.707,.707,.707)*p*R.y/6.5;float dd=length(fract(g)-.5);float r=sqrt(clamp(1.-l*1.55,0.,1.))*.62;
  c*=mix(1.,.18,S(r,r-.1,dd)*k*S(.62,.35,l));
  c=mix(c,vec3(.015,.01,.03),S(.12,.32,e)*k);return c;}
float speed(vec2 p,vec2 c,float t,float dens){vec2 d=p-c;float a=atan(d.y,d.x),r=length(d);float v=h1(vec2(floor(a*dens),floor(t*14.)));return step(.72,v)*S(.18,.7,r)*S(.0,.2,fract(a*dens));}
// each quirk, drawn around the hero. returns light to add
vec3 quirk(vec2 p,float t,float amt){vec3 c=vec3(0);
  if(FX<.5){ // One For All: jagged green lightning
    for(int i=0;i<6;i++){float fi=float(i);float x=(h1(vec2(fi,3.))-.5)*W*1.1+(fbm(vec2(p.y*5.,fi*7.+floor(t*14.)))-.5)*.5;float b=exp(-abs(p.x-x)*90.)*step(.35,h1(vec2(fi,floor(t*9.))));c+=C1*b*2.2+C2*exp(-abs(p.x-x)*400.)*b*2.;}
    c+=C1*.25*fbm(p*3.+t)*S(.6,0.,length(p));
  } else if(FX<1.5){ // ice left, fire right
    float side=S(-.05,.05,p.x);vec2 q=p*vec2(6.,9.);vec2 id=floor(q);float sh=step(.55,h1(id))*S(.5,.0,abs(fract(q.x+q.y*.4)-.5))*S(-.1,-.6,p.y+fract(id.x*.37)*.3-.25);
    c+=mix(C1*(.6+1.2*sh)*S(.2,-.6,p.x)*(.5+fbm(p*8.)),vec3(0),side);
    float fl=fbm(vec2(p.x*4.,p.y*3.-t*3.));c+=C2*pow(fl,2.)*2.4*S(-.1,.6,p.x)*S(.55,-.5,p.y);
    c+=vec3(1.)*exp(-abs(p.x)*60.)*.6;
  } else if(FX<2.5){ // explosions blooming everywhere
    for(int i=0;i<5;i++){float fi=float(i);float ph=fract(t*1.6+fi*.21);vec2 ce=vec2((h1(vec2(fi,floor(t*1.6+fi*.21)))-.5)*W,(h1(vec2(fi+4.,floor(t*1.6+fi*.21)))-.5)*.9);float r=length(p-ce);float ring=S(.03,0.,abs(r-ph*.45))*(1.-ph);float ball=S(ph*.35,0.,r)*(1.-ph)*(.6+fbm(p*9.-t*4.));c+=C1*ring*2.5+mix(C1,C2,ball)*ball*2.;}
  } else if(FX<3.5){ // hellflame rising
    float fl=fbm(vec2(p.x*3.,p.y*2.5-t*2.6))+.3*fbm(vec2(p.x*9.,p.y*7.-t*5.));float h=S(.65,-.55,p.y+fl*.35);c+=mix(C1,C2,pow(fl,2.))*h*2.;
  } else if(FX<4.5){ // red feathers slicing past
    for(int i=0;i<8;i++){float fi=float(i);vec2 q=p-vec2(fract(t*(1.2+h1(vec2(fi))*1.2)+h1(vec2(fi,2.)))*W*2.-W,(h1(vec2(fi,5.))-.5));q=mat2(.97,.25,-.25,.97)*q;float f=S(.012,0.,abs(q.y)-.02*S(.18,0.,abs(q.x)))*S(.2,.0,abs(q.x));c+=C1*f*2.+C2*f*S(.01,0.,abs(q.y))*.8;}
  } else if(FX<5.5){ // All Might: storm-force wind, gold and blue power crackle
    float a=atan(p.y,p.x),r=length(p);float sw=fbm(vec2(a*3.+r*4.-t*3.,r*6.-t*2.));c+=mix(C2,C1,sw)*pow(sw,3.)*2.2*S(1.2,.1,r);
    c+=C1*step(.8,h1(vec2(floor(a*50.),floor(t*16.))))*S(.25,.9,r)*.8;
  } else if(FX<6.5){ // Dark Shadow: writhing tendrils of shadow with violet rims, a pale eye in the dark
    for(int i=0;i<7;i++){float fi=float(i);float an=fi*.9+sin(t*.8+fi)*.4;vec2 d=vec2(cos(an),sin(an));float along=dot(p,d),side=dot(p,vec2(-d.y,d.x));
      float wv=side+sin(along*7.-t*4.+fi*2.)*.06*along;float w=.07*S(1.2,.0,along)*step(0.,along);float ten=S(w,w*.4,abs(wv));
      c+=C1*S(w*1.6,w,abs(wv))*step(0.,along)*1.4;c-=vec3(.6)*ten;}
    c+=C1*.35*pow(fbm(p*3.-t*.6),3.)*2.;
  } else { // Blueflame: cold blue fire licking up, white-hot cores
    float fl=fbm(vec2(p.x*3.5,p.y*2.6-t*3.2))+.35*fbm(vec2(p.x*10.,p.y*8.-t*6.));float h=S(.7,-.5,p.y+fl*.4);
    c+=mix(C1*.5,C2,pow(fl,3.)*1.2)*h*1.2;c+=C1*step(.988,h1(floor(p*80.)+floor(t*18.)))*2.;
  }
  return c*amt;}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*R)/R.y;W=R.x/R.y;float t=T;vec3 col=vec3(.012,.01,.025);
  if(M<.5){ // ===== INTRO =====
    col=mix(vec3(.01,.008,.02),C1*.12,S(.9,-.2,length(p-vec2(W*.2,0.))));
    // three comic panels slam in (diagonal gutters), each a different crop of the art
    float sk=p.x+p.y*.32;float open=ez((t-1.35)*3.2);
    vec3 pan=vec3(0);float any=0.;
    for(int i=0;i<3;i++){float fi=float(i);float t0=fi*.26;float k=ez((t-t0)*3.5);if(k<=0.)continue;
      float a=-W*.5+fi*W/3.,b=a+W/3.;float off=(1.-k)*(fi==1.?0.:(fi<1.?-1.:1.))*.6+ (fi-1.)*open*W*.7;float y0=(fi==1.?(1.-k)*1.2:0.);
      vec2 q=p-vec2(off,y0);float sq=q.x+q.y*.32;float inP=step(a+.012,sq)*step(sq,b-.012);if(inP<.5)continue;
      vec2 cen=vec2((a+b)*.5,0.);vec2 f=fi==0.?FC:fi==1.?FC+vec2(.05,.2):vec2(.5,.48);float sc=fi==0.?3.2:fi==1.?1.7:1.05;sc*=1.+.06*(t-t0);
      vec2 u=uvAt(q,cen,sc,f);vec3 bg=mix(C1*.35,C1,fi*.3)*(.4+.6*fbm(q*4.+fi))+quirk(q,t,.7);
      vec3 art=ink(u,p,1.);float m=inside(u);vec3 cc=mix(bg,art,m*.92);
      cc+=speed(q,cen,t,40.)*.25*C2;
      float edge=min(sq-a,b-sq);cc=mix(vec3(1),cc,S(.006,.014,edge));// white inner border
      pan=cc;any=1.;}
    // gutters are black; panels sit over the backdrop
    col=mix(col,pan,any*(1.-S(.85,1.,open)));
    // hero shot: panels split away, full figure with rim light
    float hs=S(1.4,1.6,t);if(hs>0.){vec2 cen=vec2(W*.2,-.06);float sc=1.3+.06*(t-1.4);vec2 u=uvAt(p,cen,sc,vec2(.5,.45));float m=inside(u)*soft(u);
      vec3 bg=C1*.08+quirk(p,t,.85)+speed(p,vec2(W*.18,.05),t,55.)*.18*C2;bg*=S(-W*.6,W*.1,p.x)*.9+.1;
      vec3 art=ink(u,p,.6);float rim=S(.0,.3,lum(textureLod(A,u,3.).rgb)-lum(textureLod(A,u+vec2(.012,-.008),3.).rgb));art+=C1*rim*1.4;
      float fr=S(.02,0.,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));vec3 h=mix(bg,art,m*(1.-fr*.0));
      h=mix(h,vec3(.01,.008,.02),S(W*.05,-W*.55,p.x)*.85);// dark side for lettering
      col=mix(col,h,hs);}
    col+=vec3(1.)*exp(-pow((t-1.45)*9.,2.))*.9;// flash on the cut
    col*=S(0.,.12,t);
  } else { // ===== ULTIMATE =====
    float hit=.95;float shk=t>hit&&t<hit+.5?(.012*(1.-(t-hit)*2.)):0.;p+=vec2(sin(t*90.),cos(t*77.))*shk;
    if(t<hit){ // charge: extreme close-up on the face, energy pulled in
      float z=2.8+t*.9;vec2 u=uvAt(p,vec2(0.,.02),z,FC);float m=inside(u);vec3 art=ink(u,p,1.);
      vec3 bg=C1*.15*fbm(p*3.-t);col=mix(bg,art,m);
      vec2 d=p;float a=atan(d.y,d.x),r=length(d);float pull=fract(r*3.+t*2.6);float ln=step(.8,h1(vec2(floor(a*70.),1.)))*S(.0,.08,pull)*S(.3,.08,pull)*S(.15,.5,r);col+=C1*ln*1.5;
      col=mix(col,vec3(0),step(.42,abs(p.y)));// letterbox
      col*=1.-.55*S(.3,.9,length(p*vec2(.8,1.2)));
      col+=C2*exp(-pow((t-hit)*14.,2.))*1.6;
    } else if(t<hit+.14){ // impact frame: black and white inverted silhouette
      vec2 u=uvAt(p,vec2(W*.05,0.),1.15,vec2(.5,.47));float m=inside(u);float l=lum(textureLod(A,u,1.).rgb);float s=step(.45,l)*m;
      float ray=speed(p,vec2(0.),t*3.,30.);col=vec3(mix(1.,0.,max(s,ray*.8)));
    } else { // the attack: full figure, quirk at full blast, shockwave, speed lines, lettering hits
      float tt=t-hit;vec2 cen=vec2(-W*.12,-.05);float sc=1.3+tt*.1;vec2 u=uvAt(p,cen,sc,vec2(.5,.45));float m=inside(u)*soft(u);
      float qa=FX>6.5?.45:1.;vec3 bg=C1*.12+quirk(p,t,1.6*qa);float r=length(p-cen*.3);float sw=S(.035,0.,abs(r-tt*1.4))*(1.-S(.3,1.2,tt));bg+=C2*sw*2.5*qa;
      bg+=speed(p,vec2(0.),t,70.)*.55*qa*C2;
      vec3 art=ink(u,p,.8);float rim=S(.0,.25,lum(textureLod(A,u,3.).rgb)-lum(textureLod(A,u+vec2(.014,-.01),3.).rgb));art+=C1*rim*1.8*qa;
      col=mix(bg,art,m*.95);
      col+=quirk(p,t,.55*qa*qa)*(1.-m*.5);// quirk spills over the hero too
      if(FX>2.5&&FX<3.5){ // Endeavor: Prominence Burn - a white-hot pillar erupts, heat haze, flame tornado
        float px=p.x-W*.22;float tw=fbm(vec2(px*6.+sin(p.y*4.-t*6.)*.6,p.y*3.-t*5.));
        float pil=S(.32+.12*tw,.0,abs(px+(tw-.5)*.18))*S(-.6,.2,p.y+ez(tt*3.)*1.2-1.)*ez(tt*4.);
        col+=mix(C1,vec3(1.,.95,.8),S(.15,.0,abs(px)))*pil*2.2*(1.-m*.8);
        float sw=fract(atan(p.y,px)*1.6/3.14159+t*1.8-length(p)*2.);col+=C2*S(.9,1.,sw)*S(.9,.1,length(p))*1.2*ez(tt*3.);
        col+=vec3(1.,.6,.2)*step(.985,h1(floor(p*90.)+floor(t*20.)))*2.;// embers
      }
      if(FX>5.5&&FX<6.5){ // Tokoyami: Black Ankh - a giant shadow claw tears down across the screen
        vec2 q=p-vec2(.1,.2);for(int i=0;i<3;i++){float fi=float(i);float x=q.x+fi*.16-.16+q.y*.35;float L=S(.0,.4,tt*2.-fi*.15);float cl=S(.035,.0,abs(x))*step(-L*1.6+.6,-q.y)*step(q.y,.6);col=mix(col,vec3(.02,0,.05),cl*.9);col+=C1*S(.06,.03,abs(x))*step(-L*1.6+.6,-q.y)*step(q.y,.6)*1.6;}
        float eye=S(.03,.0,length((p-vec2(-W*.32,.28))*vec2(1.,2.2))-.02)*ez(tt*3.);col+=vec3(1.,.95,1.)*eye*2.;
      }
      if(FX>6.5){ // Dabi: Prominence of Blue - a wall of blue fire sweeps the screen
        float wall=p.x-(-W+tt*W*2.6);float fl=fbm(vec2(p.y*4.,p.x*2.-t*4.));float f=S(.4,-.1,wall+fl*.3)*(1.-m*.7);col+=mix(C1*.8,C2,S(.0,-.3,wall+fl*.3))*f*.9;
        col+=C2*S(.03,.0,abs(wall+fl*.3))*1.2;
      }
      if(FX>4.5){ // All Might: United States of Smash - the punch blows the sky open
        vec2 q=p-vec2(W*.12,.05);float r=length(q),an=atan(q.y,q.x);
        for(int i=0;i<4;i++){float fi=float(i);float rr=tt*(1.2+fi*.55)-fi*.08;col+=mix(vec3(1.),fi<2.?C1:C2,fi*.25)*S(.05,0.,abs(r-rr))*exp(-tt*1.6)*2.6*step(0.,rr);}
        float cl=fbm(vec2(an*2.5,r*3.-tt*5.));float hole=S(tt*1.6,tt*1.6-.35,r);col=mix(col,vec3(.55,.8,1.)*(.7+.5*cl),hole*(1.-m)*.75*S(.3,.6,cl+.3));
        float up=step(.9,h1(vec2(floor(q.x*140.),floor(q.y*3.-tt*14.))))*S(.5,.1,abs(fract(q.x*140.)-.5));col+=vec3(.8,.9,1.)*up*S(.0,.5,tt)*.6*(1.-m);
        col+=vec3(1.)*S(.08,.0,abs(an-1.57*sign(an))*r)*exp(-tt*2.)*.0;
      }
      if(FX>3.5){ // Hawks: Fierce Wings - a storm of feathers converges, wing silhouettes, crossing slashes
        for(int i=0;i<22;i++){float fi=float(i);float sp=1.+h1(vec2(fi,7.))*2.;float a0=h1(vec2(fi,1.))*6.283;float r=mix(1.3,.05,fract(tt*sp*.6+h1(vec2(fi,3.))));
          vec2 c0=vec2(cos(a0),sin(a0))*r;vec2 q=p-c0;q=mat2(cos(a0),-sin(a0),sin(a0),cos(a0))*q;
          float f=S(.008,0.,abs(q.y)-.016*S(.11,0.,abs(q.x)))*S(.11,.0,abs(q.x));col+=C1*f*2.4+vec3(1.)*f*S(.006,0.,abs(q.y))*.8;}
        for(int s=0;s<2;s++){float sg=s==0?-1.:1.;vec2 q=p-vec2(sg*.32,.1);float wing=S(.03,0.,abs(length(q*vec2(1.,1.6))-.45-.05*sin(atan(q.y,q.x)*14.)))*step(0.,q.x*sg)*step(-.1,q.y);col+=C1*wing*1.3*ez(tt*3.);}
        for(int s=0;s<3;s++){float fs=float(s);float tk=tt-.12-fs*.14;if(tk>0.){float an=-.6+fs*.6;vec2 d=vec2(cos(an),sin(an));float dist=abs(dot(p,vec2(-d.y,d.x)));float L=S(1.5,.0,abs(dot(p,d))-tk*4.+1.5);col+=vec3(1.)*S(.012,.0,dist)*L*exp(-tk*3.)*3.+C1*S(.05,.0,dist)*L*exp(-tk*3.);}}
      }
      col+=vec3(1.)*exp(-tt*9.)*.8;
      col*=S(1.75,1.35,tt);
    }
  }
  col=col/(1.+col*.18);col=pow(max(col,0.),vec3(.95));
  o=vec4(col,1.);}`

let gl, cv, prog, U, tex = {}, ok = null
function boot() {
  if (ok === false) return null; if (gl) return gl
  cv = document.createElement('canvas'); cv.className = 'cg-cv'
  gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) { ok = false; return null }
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x }
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, V)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog)) } catch (e) { console.warn('cinegl', e.message); ok = false; gl = null; return null }
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  U = Object.fromEntries(['R', 'T', 'asp', 'M', 'FX', 'C1', 'C2', 'FC', 'A'].map(n => [n, gl.getUniformLocation(prog, n)])); gl.uniform1i(U.A, 0)
  cv.addEventListener('webglcontextlost', () => { gl = null; tex = {} }); ok = true; return gl }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
const img = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s })
async function texFor(k) { if (tex[k]) return tex[k]; const i = await img(`art/${k}.webp`); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  return tex[k] = { t, asp: i.width / i.height } }
// warm a hero's texture before their moment so the first frame never stalls
export const prep = k => { if (has(k) && boot()) return texFor(k).catch(() => { }) }

// plays one shot full screen. cues: [[time, class]] added to the overlay as it runs. click / key skips.
function run(k, mode, len, html, cues) { return new Promise(async done => {
  if (!boot() || !has(k)) return done(false)
  let T0; try { T0 = await texFor(k) } catch { return done(false) }
  const w = WHO[k], o = document.createElement('div'); o.className = `cg cg-${mode ? 'ult' : 'intro'} cg-${k}`; o.style.setProperty('--c1', w.c1); o.style.setProperty('--c2', w.c2)
  o.innerHTML = html; o.prepend(cv); document.body.append(o)
  const q = Math.min(1, 1500 / Math.max(innerWidth, innerHeight)) * Math.min(devicePixelRatio || 1, 1.5), sp = pace.v || 1
  cv.width = Math.round(innerWidth * q); cv.height = Math.round(innerHeight * q)
  gl.useProgram(prog); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T0.t)
  gl.uniform1f(U.asp, T0.asp); gl.uniform1f(U.M, mode); gl.uniform1f(U.FX, w.fx); gl.uniform3fv(U.C1, rgb(w.c1)); gl.uniform3fv(U.C2, rgb(w.c2)); gl.uniform2f(U.FC, ...w.face)
  let raf, t0 = 0, stopped = false
  const stop = full => { if (stopped) return; stopped = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); o.classList.add('out'); setTimeout(() => o.remove(), 200); done(full ? 'full' : 'skip') }
  const key = e => { e.preventDefault(); e.stopPropagation(); stop(false) }
  const tick = now => { t0 ||= now; const t = dbg.t ?? (now - t0) / 1000 * sp; if (t >= len) return stop(true)
    if (!gl) return stop(false); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.drawArrays(gl.TRIANGLES, 0, 3)
    for (const c of cues) if (!c.on && t >= c[0]) { c.on = 1; if (typeof c[1] === 'function') c[1](o); else o.classList.add(c[1]) }
    raf = requestAnimationFrame(tick) }
  o.onpointerdown = e => { e.stopPropagation(); stop(false) }; addEventListener('keydown', key, true); raf = requestAnimationFrame(tick)
  if (dbg.t == null) setTimeout(() => stop(true), len / sp * 1000 + 2500) }) }

const letters = t => `<span class="cg-lt" data-t="${t}">${t}</span>`
// comic-panel intro (~3.6s). returns false if it could not play (no WebGL), so the caller can fall back
export function intro(k, K, line, foe) { const w = WHO[k]
  return run(k, 0, 3.7, `<div class="cg-kick">${w.kick}</div>
    <div class="cg-name"><small>${foe ? 'OPPONENT' : K.hero}</small>${letters(K.name)}<p>\u201C${line || ''}\u201D</p></div>
    <div class="cg-sfx">${letters(w.snd)}</div><div class="cg-hint">CLICK TO SKIP</div>`,
    [[.05, () => sfx('whoosh')], [.3, () => sfx('hit', .6)], [.56, () => sfx('hit', .7)], [.7, 'q-kick'], [1.42, o => { o.classList.add('q-name'); sfx('ult'); shake(o, 1.3) }], [1.75, 'q-sfx'], [2.1, () => sfx('big', .6)]]) }
// full-screen Ultimate (~2.7s)
export function ult(k, K, moveName, foe) { const w = WHO[k]
  return run(k, 1, 2.75, `<div class="cg-ulttag">${foe ? 'OPPONENT ULTIMATE' : 'ULTIMATE'}</div>
    <div class="cg-move"><small>${K.name}</small>${letters(moveName)}</div><div class="cg-sfx big">${letters(w.snd)}</div>`,
    [[.02, () => sfx('charge')], [.25, 'q-tag'], [.95, o => { o.classList.add('q-hit'); sfx('big'); shake(o, 2) }], [1.15, 'q-move'], [1.3, 'q-sfx'], [1.32, () => sfx('ult')]]) }
