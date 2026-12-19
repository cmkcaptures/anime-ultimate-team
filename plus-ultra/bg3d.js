// Home-screen 3D: a hero city at night. Dark towers, lit windows, orange and blue signs, searchlights, slow drifting camera
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'

export function city(host) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'low-power' })
  r.setPixelRatio(Math.min(1.5, devicePixelRatio)); r.setClearColor(0x07070f)
  host.append(r.domElement); r.domElement.className = 'city'
  const sc = new THREE.Scene(); sc.fog = new THREE.FogExp2(0x0b0a1c, .018)
  const cam = new THREE.PerspectiveCamera(50, 1, .1, 400); cam.position.set(0, 14, 60)

  // sky: dark navy into a warm orange horizon
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: {}, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(1.,.42,.12),vec3(.16,.08,.28),smoothstep(-.02,.22,h));c=mix(c,vec3(.02,.02,.07),smoothstep(.2,.7,h));gl_FragColor=vec4(c,1.);}' }))
  sc.add(sky)

  // window texture, drawn once
  const wt = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#0b0b16'; g.fillRect(0, 0, 64, 128); for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) { const v = Math.random(); g.fillStyle = v > .78 ? '#ffd27a' : v > .7 ? '#7ab8ff' : v > .66 ? '#ff8a4a' : '#141428'; g.fillRect(x, y, 4, 5) } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t })()

  // towers: one instanced mesh, the texture repeats with height
  const N = 260, box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0)
  const mat = new THREE.MeshBasicMaterial({ map: wt, color: 0xffffff })
  mat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_INSTANCING\nvMapUv = vMapUv * vec2(instanceMatrix[0][0] * .12, instanceMatrix[1][1] * .06);\n#endif') }
  const tw = new THREE.InstancedMesh(box, mat, N), m4 = new THREE.Matrix4()
  for (let i = 0; i < N; i++) { const lane = i % 2 ? 1 : -1, x = lane * (8 + Math.random() * 70), z = -Math.random() * 220 + 20, w = 4 + Math.random() * 7, h = 8 + Math.pow(Math.random(), 2) * 60 * (1 + Math.abs(x) / 60); m4.makeScale(w, h, w).setPosition(x, 0, z); tw.setMatrixAt(i, m4) }
  sc.add(tw)

  // the street: a dark glossy road with light streaks
  const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: 0x0a0914 })); road.rotation.x = -Math.PI / 2; sc.add(road)
  const streaks = new THREE.Group(); for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.25, 6 + Math.random() * 6), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xff6a1a : 0x3a8bff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set((Math.random() - .5) * 10, .05, -Math.random() * 200 + 30); s.userData.v = 20 + Math.random() * 30; streaks.add(s) } sc.add(streaks)

  // neon signs on the towers
  const signs = []; for (let i = 0; i < 26; i++) { const col = [0xff6a1a, 0x2a7bff, 0xffd60a, 0xe8202a][i % 4], s = new THREE.Mesh(new THREE.PlaneGeometry(2 + Math.random() * 4, .6 + Math.random() * 1.4), new THREE.MeshBasicMaterial({ color: col, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); const lane = i % 2 ? 1 : -1; s.position.set(lane * (7.6 + Math.random() * 3), 6 + Math.random() * 20, -Math.random() * 180 + 10); s.rotation.y = -lane * Math.PI / 2; s.userData.f = Math.random() * 10; sc.add(s); signs.push(s) }

  // searchlights sweeping the clouds
  const beams = [0xffe0a0, 0x9fc8ff, 0xffb070].map((c, i) => { const g = new THREE.ConeGeometry(4, 120, 20, 1, true); g.translate(0, -60, 0); g.rotateX(Math.PI); const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); b.position.set((i - 1) * 40, 0, -110 - i * 20); sc.add(b); return b })


  // moon with a soft glow, drifting clouds, and a hero streak that crosses the sky now and then
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,230,190,.5)'); gr.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })()
  const moon = new THREE.Mesh(new THREE.CircleGeometry(7, 40), new THREE.MeshBasicMaterial({ color: 0xfff0d8, fog: false })); moon.position.set(-60, 70, -240); sc.add(moon)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd9a8, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); halo.scale.set(70, 70, 1); halo.position.copy(moon.position); sc.add(halo)
  const cloudTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const x = 30 + Math.random() * 196, y = 40 + Math.random() * 24, rr = 14 + Math.random() * 22, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 96) } return new THREE.CanvasTexture(c) })()
  const clouds = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: i % 2 ? 0xff9a6a : 0x6a6ab8, transparent: true, opacity: .35, depthWrite: false, fog: false })); m.scale.set(90, 30, 1); m.position.set((Math.random() - .5) * 360, 48 + Math.random() * 40, -200 - Math.random() * 60); m.userData.v = 1 + Math.random() * 2; sc.add(m); return m })
  const hero = new THREE.Group(); const hs = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0x7dffb0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); hs.scale.set(6, 6, 1); hero.add(hs)
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(60, 1.2), new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); trail.position.x = -30; hero.add(trail); hero.visible = false; sc.add(hero)

  // dust in the air
  const dp = new Float32Array(900 * 3); for (let i = 0; i < 900; i++) { dp[i * 3] = (Math.random() - .5) * 140; dp[i * 3 + 1] = Math.random() * 60; dp[i * 3 + 2] = -Math.random() * 200 + 40 }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3))
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffc88a, size: .35, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); sc.add(dust)

  let mx = 0, my = 0, raf, t0 = performance.now()
  const mv = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix() }
  const loop = now => { raf = requestAnimationFrame(loop); if (document.hidden || document.querySelector(".fight, .h2, .rc, .st2, .ag, .sty, .cs")) return; const t = (now - t0) / 1000, dt = Math.min(.05, t - (loop.t || t)); loop.t = t
    if (!calm) { cam.position.x += ((Math.sin(t * .07) * 6 + mx * 8) - cam.position.x) * .03; cam.position.y += ((13 + Math.sin(t * .11) * 2 - my * 5) - cam.position.y) * .03; const k = Math.min(1, t / 2.6), e = 1 - Math.pow(1 - k, 3); cam.position.z = 60 + Math.sin(t * .05) * 6 - (1 - e) * -90; cam.position.y += (1 - e) * 30 * .03
      clouds.forEach(c => { c.position.x += c.userData.v * dt; if (c.position.x > 200) c.position.x = -200 })
      const hp = (t % 14) / 3; hero.visible = hp < 1; if (hero.visible) { hero.position.set(-140 + hp * 280, 60 + Math.sin(hp * 3) * 6, -180); hero.rotation.z = Math.cos(hp * 3) * .06 }
      halo.material.opacity = .6 + Math.sin(t * .8) * .1
      streaks.children.forEach(s => { s.position.z += s.userData.v * dt; if (s.position.z > 50) s.position.z = -150 })
      beams.forEach((b, i) => { b.rotation.z = Math.sin(t * .3 + i * 2) * .5; b.rotation.x = -.3 + Math.cos(t * .23 + i) * .15 })
      signs.forEach(s => s.material.opacity = .7 + .3 * Math.sin(t * 3 + s.userData.f) * (Math.sin(t * 7 + s.userData.f * 3) > .97 ? 0 : 1))
      dust.rotation.y = t * .01 }
    cam.lookAt(mx * 6, 10 - my * 3, -60); r.render(sc, cam) }
  fit(); addEventListener('resize', fit); addEventListener('pointermove', mv); raf = requestAnimationFrame(loop)
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); removeEventListener('pointermove', mv); r.dispose(); r.domElement.remove() }
}
