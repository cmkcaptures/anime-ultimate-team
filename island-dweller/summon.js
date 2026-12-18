// The recruit scene: a light wakes up under a night sea, changes colour as the luck gets better, then tears the sky open.
// prep() gets it ready while the shop is open, play(box, level) runs it once. level: 0 Common, 1 Rare, 2 Epic, 3 Legendary, 4 Supreme
import { HEAD } from './legend.js?v=6b247c08'
const END = 2.5, SCENE = HEAD + `
uniform float lv;
float bolt(vec2 p,float x,float s){float n=(fb3(vec2(p.y*2.6+s*7.,s))-.5)*.7+(vn(vec2(p.y*15.,s*3.))-.5)*.13;return abs(p.x-x-n);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/R.y*2.;float W=R.x/R.y,hit=1.42,a=max(0.,T-hit),on=step(hit,T);
 p+=vec2(h1(vec2(floor(T*45.),1.))-.5,h1(vec2(floor(T*45.),2.))-.5)*(.012*S(.6,hit,T)*step(T,hit)+.09*exp(-a*3.2)*on);p.y-=.12*S(.0,.8,a)*on;
 // the colour climbs: blue, then violet, then gold, then everything
 vec3 k=mix(vec3(.55,.8,1.),vec3(.12,.6,1.),step(.5,lv));float u1=step(1.5,lv)*S(.5,.6,T),u2=step(2.5,lv)*S(.94,1.04,T);k=mix(k,vec3(.68,.24,1.),u1);k=mix(k,vec3(1.,.7,.12),u2);float an0=p.x*.45-length(p+vec2(0.,.5))*.3;k=mix(k,.6+.4*cos(6.28*(vec3(0.,.33,.67)+an0+T*.6)),step(3.5,lv)*S(1.2,1.3,T));
 float pop=exp(-max(T-.52,0.)*9.)*step(.52,T)*step(1.5,lv)+exp(-max(T-.96,0.)*9.)*step(.96,T)*step(2.5,lv);
 float h=-.12,g=S(.05,1.35,T),e=ez(a*2.8);
 // sky
 float cl=fbm(vec2(p.x*.8+T*.06,p.y*1.6)),cd=fb3(vec2(p.x*.8+T*.06+.1,p.y*1.6-.17));vec3 c=mix(vec3(.05,.12,.3),vec3(.008,.015,.06),S(-.2,1.1,p.y));vec2 st=p*24.,si=floor(st);c+=step(.955,h1(si))*S(.13,.0,length(fract(st)-.5))*S(.0,.5,p.y)*.8;
 float open=S(.0,1.,length((p-vec2(0.,.75))*vec2(.7,1.5))-e*1.15+.35*(cl-.5));c=mix(c,mix(vec3(.02,.04,.12),vec3(.2,.28,.5),cl)+k*S(-.02,.2,cl-cd)*(.08+.5*g+.8*e),S(.38,.66,cl)*mix(1.,open,on));
 c+=k*exp(-length((p-vec2(0.,.8))*vec2(.6,1.2))*2.)*e*1.1;
 // sea
 float y=h-p.y;if(y>0.){float d=1./(y+.1);vec2 w=vec2(p.x*d*.9,d*2.4);float n=fbm(w+vec2(T*.25,T*.7)),n2=fb3(w*2.3-vec2(T*.5,0.));vec3 s=mix(vec3(.005,.03,.09),vec3(.04,.16,.3),n);s+=vec3(.5,.7,.9)*S(.62,.78,n2)*.16;
  vec2 q=vec2(p.x*.62,(p.y+.55)*1.7);float r=length(q)+.12*(n-.5);s+=k*(exp(-r*(5.4-3.3*g))*g*1.5+exp(-r*(9.-4.*g))*g*g*1.4+pop*exp(-r*1.6)*1.3);float ca=S(.12,.0,abs(n2-.52));s+=k*ca*exp(-r*2.2)*g*1.1;
  for(int i=0;i<3;i++){float f=fract(T*.95+float(i)*.333);s+=k*S(.035,.0,abs(r-f*1.25))*(1.-f)*g*.75;}
  s+=k*e*exp(-abs(p.x)*1.5)*.9;c=mix(c,s,S(.0,.012,y));c+=k*exp(-y*16.)*(.12+.3*g+e);}
 // two beats before it breaks: a ring runs over the water each time the colour changes
 for(int i=0;i<2;i++){float b=float(i)<.5?.52:.96;float q=T-b;if(q<0.||lv<1.5+float(i))continue;float r=length(vec2(p.x*.62,(p.y+.55)*1.7));c+=mix(k,vec3(1.),.4)*exp(-abs(r-q*2.6)*16.)*exp(-q*4.5)*1.4;}
 // light leaking upward
 float bx=abs(p.x)+.05*(fb3(vec2(p.y*4.-T*9.,2.))-.5);c+=k*S(.22*g,.0,bx)*S(-.6,.1,p.y+.55)*exp(-max(p.y+.3,0.)*(3.4-1.6*g))*g*.5*(1.-on);
 // the pillar
 if(on>.5){float pw=.34*e*(1.+.07*sin(T*48.)),top=step(-.62,p.y),ex=abs(p.x)+.07*(fbm(vec2(p.y*3.-T*15.,3.))-.5)-.1*S(.2,1.1,p.y)*S(.0,1.,p.y);
  c+=k*exp(-max(ex-pw,0.)*3.6)*e*top*1.15;c=mix(c,mix(k,vec3(1.),.28),S(pw,pw*.5,ex)*top);c=mix(c,vec3(1.),S(pw*.66,pw*.18,ex)*top);float sk=vn(vec2(p.x*30.,p.y*1.3-T*17.));c+=k*max(sk-.5,0.)*S(pw*1.1,pw*.4,ex)*top;c*=1.-.35*max(.5-sk,0.)*S(pw*1.1,pw*.4,ex)*top;
  // water thrown up around it
  float sp=fbm(vec2(p.x*6.5,p.y*1.5-T*3.)),cr=(.85*e-a*.6)*pow(1.-S(.0,.95,abs(abs(p.x)-.3*e)),1.5)+.75*(sp-.5)*S(1.,.25,abs(p.x));float wv=S(.0,.06,cr-(p.y+.5))*S(-.74,-.5,p.y+.06*(sp-.5));c=mix(c,mix(k*.75,vec3(.93,.98,1.),S(.35,.75,sp)),wv*.88);
  for(int i=0;i<3;i++){float z=float(i);vec2 gd=vec2(p.x*(4.+z*2.5)-sign(p.x)*a*(2.+z),p.y*(3.+z*2.)-a*(5.-z)+a*a*3.);vec2 id=floor(gd),f=fract(gd)-.5-(vec2(h1(id),h1(id+4.))-.5)*.6;c+=mix(k,vec3(1.),.6)*S(.1,.0,length(f*vec2(1.5,.8)))*step(.66,h1(id+z*9.))*exp(-a*1.6)*S(1.8,.3,abs(p.x));}
  // Legendary and up: a will strong enough to crack the air
  if(lv>2.5)for(int i=0;i<4;i++){float z=float(i),s=floor(T*13.+z*.25),x=(h1(vec2(s,z))-.5)*W*1.7;float b=bolt(p,x,s+z*5.),o2=step(.35,h1(vec2(s,z+7.)))*S(-.5,.0,p.y);c+=k*S(.07,.0,b)*o2*.9;c=mix(c,vec3(.02,.0,.03),S(.02,.008,b)*o2);}}
 c+=vec3(1.)*exp(-a*13.)*on*1.1;c=mix(c,mix(k,vec3(1.),.55),S(2.12,${END.toFixed(2)},T));c*=1.-.2*dot(p*.5,p*.5)*(1.-e);c+=(h1(gl_FragCoord.xy+fract(T)*91.)-.5)*.02;o=vec4(clamp(c,0.,1.)*S(.0,.16,T),1.);}`
let G
function boot() { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null; const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x }, p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, SCENE), par = gl.getExtension('KHR_parallel_shader_compile')
  gl.attachShader(p, sh(gl.VERTEX_SHADER, `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const g = { cv, gl, ok: false, bad: false }; cv.addEventListener('webglcontextlost', () => { g.bad = true; if (G === g) G = null })
  g.ready = (async () => { while (par && !g.bad && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 40)); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(f) || 'link'); gl.useProgram(p); const U = Object.fromEntries(['R', 'T', 'lv'].map(n => [n, gl.getUniformLocation(p, n)])); g.draw = (t, l) => { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.T, t); gl.uniform1f(U.lv, l); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    // time one small frame so the size suits this device
    cv.width = 480; cv.height = 270; const px = new Uint8Array(4); for (let i = 0; i < 2; i++) { const a = performance.now(); g.draw(1.8, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); g.cost = (performance.now() - a) / 129600 } g.ok = true })().catch(e => { console.warn('summon', e.message); g.bad = true }); return g }
export const prep = () => { G ||= boot(); return G?.ready }
export const drop = () => { if (G) { G.gl.getExtension('WEBGL_lose_context')?.loseContext(); G = null } }
// resolves when the light fills the screen, or at once if this device can't draw it. Set stop.now to leave early
export async function play(box, level, stop) { prep(); const g = G; if (!g) return; await Promise.race([g.ready, new Promise(r => setTimeout(r, 1500))]); if (!g.ok || stop.now) return; box.prepend(g.cv); let q = Math.max(.4, Math.min(devicePixelRatio || 1, 1.5, 1500 / Math.max(innerWidth, innerHeight), Math.sqrt(9 / (g.cost || 1e-9) / (innerWidth * innerHeight)))), slow = 0
  await new Promise(done => { let t0 = 0, last = 0; const safe = setTimeout(done, END * 1000 + 2500), tick = now => { t0 ||= now; if (last && now - last > 32 && ++slow === 6) q *= .7; last = now; const t = (now - t0) / 1000; if (t >= END || stop.now || g.bad) { clearTimeout(safe); return done() } const w = Math.round(innerWidth * q), h = Math.round(innerHeight * q); if (g.cv.width !== w || g.cv.height !== h) { g.cv.width = w; g.cv.height = h } g.draw(t, level); requestAnimationFrame(tick) }; requestAnimationFrame(tick) }); g.cv.remove() }
export async function peek(t, l, w, h) { await prep(); G.cv.width = w; G.cv.height = h; G.draw(t, l); const d = document.createElement('canvas'); d.width = w; d.height = h; d.getContext('2d').drawImage(G.cv, 0, 0); return d }
