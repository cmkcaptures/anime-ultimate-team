// Supreme cards are the only cards that move. The frame is drawn once by bake.html; here the picture behind it burns, the light travels and the character breathes.
// One hidden WebGL2 canvas draws every Supreme card on screen. Cards off screen, hidden tabs and reduced motion cost nothing: the still card stays.
export const SUP = { luffy5: { at: [-.1, -.06, 1.12], over: 1105, fist: [.6, .6], ratio: 2310 / 1300, hot: [1, .9, .7], mid: [1, .3, .2], deep: [.3, .02, .04], ember: [1, .5, .3], jew: [1, .15, .1], warm: [1, .85, .7] }, luffy4: { at: [-.12, -.08, 1.16], over: 1105, fist: [.75, .2], ratio: 1841 / 1300, hot: [1, .92, .6], mid: [1, .45, .1], deep: [.32, .04, .02], ember: [1, .6, .2], jew: [1, .2, .05], warm: [1, .85, .66] }, ace2: { at: [-.2, -.19, 1.2], over: 1105, fist: [.17, .335], ratio: 1676 / 1186, hot: [1, .9, .62], mid: [1, .42, .08], deep: [.3, .03, .015], ember: [1, .55, .15], jew: [1, .16, .04], warm: [1, .83, .66] },
  whitebeard1: { at: [-.16, -.06, 1.24], over: 1105, fist: [.92, .3], ratio: 1575 / 1300, hot: [.93, .9, 1], mid: [.56, .4, 1], deep: [.1, .05, .34], ember: [.75, .7, 1], jew: [.5, .2, 1], warm: [.98, .95, 1.04], quake: 1 } }
const VS = `#version 300 es
in vec2 q;out vec2 v;void main(){v=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}`
const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D bg,art,mask,frm,nrm;uniform vec4 place;uniform vec2 m,fist;uniform float t,over,quake;uniform vec3 hot,mid,deep,ember,jew,warm;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float S(float a,float b,float x){return smoothstep(a,b,x);}
vec2 au(vec2 p){return (p-place.xy)/place.zw;}
// bright sparks that rise and drift, n per layer
vec3 sparks(vec2 p,float sc,float sp,float sd,float sz){vec2 q=p*sc;q.y+=t*sp;q.x+=sin(q.y*1.3+sd)*.35;vec2 i=floor(q),f=fract(q)-.5;float r=h1(i+sd);if(r<.62)return vec3(0.);vec2 c=(vec2(h1(i+sd+3.),h1(i+sd+7.))-.5)*.6;vec2 d=f-c;d.y*=.55;float k=length(d),tw=.55+.45*sin(t*(3.+r*6.)+r*40.);return mix(ember,vec3(1.,.95,.8),S(sz,0.,k))*(S(sz,sz*.2,k)*1.6+S(sz*4.5,0.,k)*.28)*tw;}
// cracks in the air that run out of his fist, hold, and heal
float crk(vec2 d,float g){float r=length(d),a=atan(d.y,d.x)/6.28318*11.;a+=(ns(vec2(r*6.,3.))-.5)*1.2*S(.04,.4,r);float id=mod(floor(a),11.),f=fract(a)-.5,q=r*cos(f*.57)*4.+h1(vec2(id,4.))*1.3,w=.0035+.006*S(.9,.0,r);return max(S(w,w*.15,(.5-abs(f))*r*.57),S(w*.8,w*.1,(.5-abs(fract(q)-.5))/4.)*step(.4,h1(vec2(id,floor(q)))))*S(g,g-.15,r+.15*h1(vec2(id,9.)));}
void main(){vec2 p=vec2(-.16,-.2)+v*vec2(1.32,1.76);vec4 f=texture(frm,v),n=texture(nrm,v);float mt=n.b*5.;vec2 nn=n.rg*2.-1.;
 bool inside=p.x>.03&&p.x<.97&&p.y>.03&&p.y<1.37;
 // 1. the fire behind: the drawing itself flows upward, in two overlapping passes so it never jumps
 vec2 u=au(p+m*.03);vec3 b=vec3(0.);float beat=pow(.5+.5*sin(t*1.7),3.);
 float ph=fract(t*.22),rg=length((u-fist)*vec2(1.,1.2));if(quake>.5)u+=normalize(u-fist+.001)*sin(rg*34.-t*9.)*.007*S(.0,.25,ph)*S(1.1,.2,rg);
 if(inside){vec2 wob=vec2(fb(u*5.+vec2(0.,t*.55))-.47,fb(u*5.+vec2(9.,t*.5))-.47);vec2 fl=vec2(wob.x*.14,.075+wob.y*.05);float k=.42,a1=fract(t*k),a2=fract(t*k+.5);
  vec3 c1=texture(bg,clamp(u+fl*(a1-.5)+wob*.012,.002,.998)).rgb,c2=texture(bg,clamp(u+fl*(a2-.5)+wob*.012,.002,.998)).rgb;b=mix(c1,c2,abs(a1-.5)*2.);
  float d=length((u-fist)*vec2(1.,1.35));float g=d+(fb(u*3.5-vec2(0.,-t*.35))-.5)*.34-.05*beat;vec3 heat=mix(hot*1.12,mid*1.1,S(.02,.42,g));heat=mix(heat,deep,S(.3,.95,g));
  b=pow(b,vec3(1.25))*heat*1.22;b+=hot*.5*S(.3,.0,d)*(.75+.4*beat);
  // rolling heat over the dark side so it never sits flat
  float ro=fb(vec2(u.x*4.,u.y*3.+t*.5)+fb(u*6.+vec2(0.,t*.3)));b+=mid*pow(ro,4.)*1.5*S(.2,.8,g)*S(.1,1.,u.y+.3);
  if(quake>.5){float g=ph*4.2,k=crk((u-fist)*vec2(1.,1.2),g)*S(1.,.62,ph);b=mix(b*(1.-.25*S(.3,.0,abs(rg-g))*0.),vec3(1.),k*.95);b+=mid*exp(-abs(rg-ph*2.6)*14.)*(1.-ph)*.9;}b+=sparks(p+m*.04,7.,1.3,1.,.07)*.8+sparks(p+m*.05,12.,1.9,5.,.07)*.6;}
 vec3 c=b;float al=inside?1.:0.;
 // 2. the frame, its light moving as the card tilts, molten metal running in its channel
 c=c*(1.-f.a)+f.rgb;al=max(al,f.a);
 if(mt>.5&&f.a>.9){float gold=S(.5,.0,abs(mt-1.)),ch=S(.5,.0,abs(mt-2.)),gm=S(.5,.0,abs(mt-4.)),lq=S(.5,.0,abs(mt-3.)),ob=S(.5,.0,abs(mt-5.));
  float per=min(p.x,1.-p.x)<min(p.y,1.4-p.y)?p.y:p.x;vec2 q=p*9.;float lv=fb(q+vec2(fb(q*.8+t*.25)*1.6,-t*.35));float vein=S(.075,.0,abs(lv-.48)),body=S(.36,.7,lv);
  vec3 lava=mix(deep*.45,mid,body*.75)+hot*vein*.9+mid*S(.2,.0,abs(lv-.48))*.45;c=mix(c,lava*(.8+.35*beat),ch*.94);
  float sw=S(.1,.0,abs(fract((p.x*.8+p.y*.62+nn.x*.1+nn.y*.08+m.x*.35+m.y*.2)*.72-t*.17)-.5));vec3 L=normalize(vec3(-.4+m.x*1.6,-.6+m.y*1.4,.8));float sp=pow(max(0.,dot(normalize(vec3(nn,1.-dot(nn,nn)*.5)),normalize(L+vec3(0.,0.,1.)))),28.);
  c+=gold*vec3(1.,.8,.42)*(sw*.62+sp*.3);c+=gold*mid*max(0.,-nn.x*.4+nn.y)*.22*(.6+.5*beat);c+=ob*(vec3(1.,.75,.5)*(sw*.3+sp*.35)+mid*max(0.,nn.y-nn.x*.4)*.35*(.6+.5*beat));c+=lq*vec3(1.,.55,.2)*sw*.16;c+=gm*(jew*.35*beat+vec3(1.)*sw*.3);}
 // 3. Ace, breathing, hair and all moving a little, in front of the frame on his free side
 vec2 w=au(p-m*.02);float hair=S(.5,.28,w.y)*S(.5,.6,w.x);w.x+=(sin(t*2.1+w.y*17.)*.0021+sin(t*3.3+w.y*31.)*.0009)*hair;w.y+=sin(t*1.5)*.0026*S(.95,.35,w.y);w.x+=sin(t*1.5+.6)*.0012*S(.9,.3,w.y);
 float ok=step(0.,w.x)*step(w.x,1.)*step(0.,w.y)*step(w.y,1.);float M=S(.28,.72,texture(mask,w).r)*ok*S(over+.004,over-.004,p.y);M*=1.-step(.5,mt)*step(.5,f.a)*S(.82,.86,p.x);if(quake>.5)M*=S(-.115,.03,p.x+.09*(fb(p*9.)-.5))*mix(1.,S(1.06,.84,p.y+.1*(fb(p*8.)-.5)),S(.05,-.01,p.x));
 vec2 ld=vec2(-.011,-.004);float shd=texture(mask,w+vec2(-.022,-.03),3.).r*ok*.6;c*=1.-shd*step(.5,mt)*S(over+.03,over-.03,p.y)*step(p.x,.86);
 if(M>0.){vec3 a=texture(art,w).rgb;float lum=dot(a,vec3(.3,.59,.11));float fw=S(.95,.1,length(w-fist));a=pow(a,vec3(1.12));a*=mix(vec3(1.),mix(warm,hot*1.1,fw),.75);float rim=1.-S(.25,.98,texture(mask,w+ld,2.2).r);float fk=.75+.25*ns(vec2(t*5.,w.y*4.));a+=mid*rim*.75*fk*S(.06,.3,lum)+hot*fw*.1*beat;
  float of=S(.25,.6,a.r-a.b)*S(.2,.5,a.g-a.b*1.05)*S(.55,.8,a.r);a+=mid*of*.16*beat;c=mix(c,a,M);al=max(al,M);}
 // 4. fire licking up the outside of the frame, and sparks in front of everything
 float ed=max(max(-p.x,p.x-1.),max(-p.y,p.y-1.4));float lick=fb(vec2(p.x*7.,p.y*5.+t*1.5)+fb(p*8.+vec2(0.,t))*.7);float fr=S(.1,-.01,ed+(1.-lick)*.14-.035)*(1.-al);vec3 fc=mix(deep*2.,mid,S(.1,.5,fr))+hot*S(.55,1.,fr)*.7;
 vec3 ov=sparks(p+m*.09,5.,1.1,11.,.06)*S(.16,-.02,ed)+sparks(p+m*.07,9.,1.6,17.,.06)*.7*S(.12,-.02,ed);ov*=mix(1.,.35,S(.28,.1,length((p-vec2(.6,.62))*vec2(1.,.9))));
 vec3 R=c*(al>f.a?1.:1.);float A=al;R=mix(fc*fr,R,A);A=max(A,fr*.85);R+=ov;A=clamp(max(A,max(ov.r,max(ov.g,ov.b))),0.,1.);
 o=vec4(min(R,vec3(A)),A);}`
let G, born, live = new Map(), raf = 0, cache = {}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// the foil is built in the background. Asking for the result before it is done would freeze the whole game, so wait for it
async function init() { const cv = document.createElement('canvas'), gl = cv.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) throw Error('no webgl2'); const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q) } gl.bindAttribLocation(p, 0, 'q'); const par = gl.getExtension('KHR_parallel_shader_compile'); gl.linkProgram(p); if (par) while (!gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) { if (gl.isContextLost()) throw Error('lost'); await new Promise(r => setTimeout(r, 120)) } if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); const u = {}; return { cv, gl, U: n => u[n] ??= gl.getUniformLocation(p, n) } }
const load = k => cache[k] ??= (async () => { G = await (born ??= init()); const { gl } = G, T = []; for (const s of [`art/b_${k}`, `art/${k}`, `cards/m_${k}`, `cards/x_${k}`, `cards/n_${k}`]) { const i = new Image(); i.src = s + '.webp?v=6b248126'; await i.decode(); const z = Math.min(1, 1100 / i.naturalWidth), pic = await createImageBitmap(i, { resizeWidth: Math.round(i.naturalWidth * z), resizeHeight: Math.round(i.naturalHeight * z), resizeQuality: 'high', premultiplyAlpha: s.includes('/x_') ? 'premultiply' : 'none' }); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, s.includes('/x_')); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic); pic.close(); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, s.includes('/n_') ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); T.push(t); await new Promise(r => setTimeout(r, 20)); } return T })().catch(e => { delete cache[k]; throw e })
// build the foil for one card ahead of time (nothing to do for other cards)
export const prep = async k => { if (!SUP[k] || still()) return; const c = document.createElement('canvas'); c.width = 320; c.height = 427; await draw(c, k) }
// draw one frame of card k into canvas el
export async function draw(el, k, time = 0, m = [0, 0]) { paint(el, k, await load(k), time, m) }
function paint(el, k, T, time, m) { const { gl, cv, U } = G, c = SUP[k], w = el.width, h = el.height; if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h) } gl.viewport(0, cv.height - h, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, cv.height - h, w, h); ['bg', 'art', 'mask', 'frm', 'nrm'].forEach((n, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, T[i]); gl.uniform1i(U(n), i) })
  gl.uniform4f(U('place'), c.at[0], c.at[1], c.at[2], c.at[2] * c.ratio); gl.uniform2f(U('m'), ...m); gl.uniform2f(U('fist'), ...c.fist); gl.uniform1f(U('t'), time); gl.uniform1f(U('over'), c.over / 1000); gl.uniform1f(U('quake'), c.quake || 0); for (const n of ['hot', 'mid', 'deep', 'ember', 'jew', 'warm']) gl.uniform3f(U(n), ...c[n]); gl.drawArrays(gl.TRIANGLES, 0, 3); const x = el.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(cv, 0, 0, w, h, 0, 0, w, h) }
let last = 0, beat = 0
// the moving card lies exactly over the still one, which stays underneath for size, clicks and anything that looks for it
const fitTo = s => { const { img, el } = s, w = img.offsetWidth, h = img.offsetHeight; if (!w) return false; Object.assign(el.style, { left: img.offsetLeft + 'px', top: img.offsetTop + 'px', width: w + 'px', height: h + 'px' }); const px = Math.max(120, Math.min(640, Math.round(w * Math.min(1.5, devicePixelRatio || 1)))); if (Math.abs(el.width - px) > 8) { el.width = px; el.height = Math.round(px * h / w) } return true }
function loop(now) { raf = live.size ? requestAnimationFrame(loop) : 0; if (now - last < 40 || document.body.classList.contains('lg-on')) return; last = now; const check = ++beat % 12 === 0; for (const [el, s] of live) { if (!s.img.isConnected || !el.isConnected) { el.remove(); live.delete(el); delete s.img.dataset.sup; continue } if (!s.on) continue; if (check && !fitTo(s)) continue; s.m = s.m.map((v, i) => v + (s.to[i] - v) * .14); paint(el, s.k, s.T, now / 1000, s.m) } }
export async function animate(img) { const k = /cards\/(?:s_)?([a-z]+\d)\.w/.exec(img.getAttribute('src') || '')?.[1]; if (!SUP[k] || img.dataset.sup || still()) return; img.dataset.sup = 1; let T; try { T = await load(k) } catch { return } if (!img.isConnected || img.offsetWidth < 90 || !img.offsetParent) return void delete img.dataset.sup
  const el = document.createElement('canvas'), s = { k, T, img, el, m: [0, 0], to: [0, 0], on: true }; el.className = 'sup'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:absolute;pointer-events:none;margin:0;max-width:none'; img.after(el); if (!fitTo(s)) return el.remove()
  new IntersectionObserver(e => { s.on = e[0].isIntersecting }).observe(el); img.addEventListener('pointermove', e => { const q = img.getBoundingClientRect(); s.to = [(e.clientX - q.left) / q.width - .5, (e.clientY - q.top) / q.height - .5] }); img.addEventListener('pointerleave', () => { s.to = [0, 0] }); paint(el, k, T, performance.now() / 1000, s.m); live.set(el, s); raf ||= requestAnimationFrame(loop); return el }
// every big Supreme card wakes up by itself, wherever the game puts one
const pick = Object.keys(SUP).map(k => `img[src*="cards/${k}.w"],img[src*="cards/s_${k}.w"]`).join(), wake = () => { due = 0; document.querySelectorAll(pick).forEach(i => { if (!i.dataset.sup && !i.matches('.lg-c')) { if (i.complete) animate(i); else i.addEventListener('load', () => animate(i), { once: true }) } }) }
let due = 0; if (!document.documentElement.dataset.nosup) new MutationObserver(() => { due ||= setTimeout(wake, 60) }).observe(document.documentElement, { childList: true, subtree: true })
