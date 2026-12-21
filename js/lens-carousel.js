/* ==========================================================================
   FIREDEV — Carrusel de portafolio con lente de vidrio líquido
   Three.js · cámara ortográfica · 2 pasadas:
     1) la tira plana de portadas se dibuja en un WebGLRenderTarget con margen
        de .44 × ancho/alto del viewport en cada lado;
     2) un quad a pantalla completa muestrea ese render target a través de una
        lente elíptica inclinada (refracción + dispersión RGB en el borde).
   ========================================================================== */
import * as THREE from "./vendor/three.module.min.js";

const PAD = 0.44;                 // margen del render target (× viewport)
const ASPECT = 1.509;             // proporción de las portadas
const MAX_DPR = 1.75;
const MAX_TARGET_PX = 6.0e6;      // tope de píxeles del render target con margen

const cardVert = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const cardFrag = /* glsl */`
uniform sampler2D map;
uniform float uHasMap, uImgAspect, uRadius, uAlpha;
uniform vec2 uSize;
varying vec2 vUv;
void main(){
  float ca = uSize.x / uSize.y;
  vec2 s = ca > uImgAspect ? vec2(1.0, uImgAspect / ca) : vec2(ca / uImgAspect, 1.0);
  vec2 tuv = (vUv - 0.5) * s + 0.5;
  vec4 c = uHasMap > 0.5 ? texture2D(map, tuv) : vec4(0.012, 0.013, 0.018, 1.0);
  vec2 p = (vUv - 0.5) * uSize;
  vec2 q = abs(p) - (uSize * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = 1.0 - smoothstep(-0.75, 0.75, d);
  gl_FragColor = vec4(c.rgb, a * uAlpha);
  #include <colorspace_fragment>
}`;

const postVert = /* glsl */`
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const postFrag = /* glsl */`
uniform sampler2D tMap;
uniform vec2 uRes;     // viewport (px CSS)
uniform vec2 uPad;     // margen (px CSS)
uniform float uMix;    // 0 → sin lente, 1 → lente completa
varying vec2 vUv;

vec3 samp(vec2 uv){
  vec2 t = (uv * uRes + uPad) / (uRes + 2.0 * uPad);
  return texture2D(tMap, t).rgb;
}

void main(){
  float asp = uRes.x / uRes.y;
  vec2 p = vUv - 0.5;
  p.x *= asp;

  // rotación horaria de 65°
  float an = radians(65.0);
  float cs = cos(an), sn = sin(an);
  vec2 q = vec2(p.x * cs + p.y * sn, -p.x * sn + p.y * cs);

  vec2 hs = vec2(0.565, 1.0) * max(1.0, asp / (1440.0 / 1028.0));
  vec2 n = q / hs;
  float d = length(n);

  float infl = 1.0 - smoothstep(0.93, 1.0, d);
  float rim  = smoothstep(0.578, 1.0, d);

  float r = length(p);
  vec2 dir = r > 1e-5 ? p / r : vec2(1.0, 0.0);
  vec2 tang = vec2(-dir.y, dir.x);
  float az = atan(n.y, n.x);
  float w = 0.55 * sin(2.0 * az) + 0.25 * sin(az);

  vec2 off = tang * w * rim * infl * 0.6 * min(r, 0.7825) * uMix;
  vec2 offUv = vec2(off.x / asp, off.y);
  vec2 uv = vUv + offUv;

  float disp = smoothstep(0.55, 1.0, d) * infl * uMix;
  vec3 col;
  if (disp < 0.002) {
    col = samp(uv);
  } else {
    vec2 spread = offUv * (11.0 * 0.004) / max(length(offUv), 1e-4) * disp;
    vec3 acc = vec3(0.0), wsum = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float t = float(i) / 11.0;
      vec3 wt = vec3(
        exp(-pow((t - 0.0) / 0.38, 2.0)),
        exp(-pow((t - 0.5) / 0.38, 2.0)),
        exp(-pow((t - 1.0) / 0.38, 2.0))
      );
      acc  += samp(uv + spread * (t - 0.5)) * wt;
      wsum += wt;
    }
    col = acc / wsum;
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const frameK = (k, f) => 1 - Math.pow(1 - k, f);        // suavizado normalizado a 60 fps
const mod = (a, n) => ((a % n) + n) % n;

/**
 * @param {HTMLElement} root   contenedor con un <canvas>
 * @param {{nombre:string,categoria:string,url:string,portada:string}[]} items
 * @param {{bg?:string,onChange?:(i:number)=>void,onFallback?:()=>void}} opts
 */
export function createLensCarousel(root, items, opts = {}) {
  const canvas = root.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = items.length;
  const COPIES = 3;
  const COUNT = N * COPIES;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  } catch (e) {
    opts.onFallback?.();
    return null;
  }
  const isGL2 = renderer.capabilities.isWebGL2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(new THREE.Color(opts.bg || "#050507"), 1);

  /* ---------- escena 1: tira plana ---------- */
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const geo = new THREE.PlaneGeometry(1, 1);
  const textures = [];
  const loader = new THREE.TextureLoader();

  const baseMat = new THREE.ShaderMaterial({
    vertexShader: cardVert, fragmentShader: cardFrag, transparent: true, depthTest: false, depthWrite: false,
    uniforms: { map: { value: null }, uHasMap: { value: 0 }, uImgAspect: { value: ASPECT }, uRadius: { value: 4 }, uAlpha: { value: 1 }, uSize: { value: new THREE.Vector2(1, 1) } }
  });

  const meshes = [];
  for (let i = 0; i < COUNT; i++) {
    const mat = baseMat.clone();
    mat.uniforms.uSize.value = new THREE.Vector2(1, 1);
    const m = new THREE.Mesh(geo, mat);
    m.userData.item = i % N;
    scene.add(m);
    meshes.push(m);
  }

  items.forEach((it, k) => {
    const tex = loader.load(it.portada, t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      t.needsUpdate = true;
      const a = t.image.width / t.image.height;
      meshes.forEach(m => {
        if (m.userData.item === k) { m.material.uniforms.map.value = t; m.material.uniforms.uHasMap.value = 1; m.material.uniforms.uImgAspect.value = a; }
      });
      dirty = true;
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    textures.push(tex);
  });

  /* ---------- escena 2: lente ---------- */
  const rt = new THREE.WebGLRenderTarget(2, 2, {
    type: isGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    depthBuffer: false, stencilBuffer: false
  });
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    vertexShader: postVert, fragmentShader: postFrag, depthTest: false, depthWrite: false,
    uniforms: { tMap: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uPad: { value: new THREE.Vector2(0, 0) }, uMix: { value: reduce ? 1 : 0 } }
  });
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  postScene.add(new THREE.Mesh(quadGeo, postMat));

  /* ---------- estado ---------- */
  let W = 1, H = 1, padX = 0, padY = 0, cardW = 300, cardH = 200, gap = 14, step = 314, L = 1;
  let target = 0, cur = 0, prevCur = 0, vel = 0, shrink = 0;
  let dragging = false, pointerId = null, lastX = 0, downX = 0, downY = 0, downT = 0, dragVel = 0;
  let hovered = false, focused = false, needsSnap = false;
  let lastInput = performance.now();
  let started = reduce, entryT = reduce ? 99 : -1;
  let visible = false, parentActive = true, running = false, raf = 0, lastT = 0, dirty = true;
  let activeIdx = -1;

  function resize() {
    const rect = root.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    const vw = window.innerWidth;
    const phone = vw <= 640;
    cardW = phone ? vw * 0.64 : Math.min(vw * 0.205, 470);
    gap = phone ? 10 : 14;
    cardH = cardW / ASPECT;
    step = cardW + gap;
    L = COUNT * step;
    padX = W * PAD; padY = H * PAD;

    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);

    const fullW = W + 2 * padX, fullH = H + 2 * padY;
    let rtScale = dpr;
    if (fullW * fullH * rtScale * rtScale > MAX_TARGET_PX) rtScale = Math.sqrt(MAX_TARGET_PX / (fullW * fullH));
    rt.setSize(Math.max(2, Math.round(fullW * rtScale)), Math.max(2, Math.round(fullH * rtScale)));

    cam.left = -fullW / 2; cam.right = fullW / 2; cam.top = fullH / 2; cam.bottom = -fullH / 2;
    cam.updateProjectionMatrix();
    postMat.uniforms.uRes.value.set(W, H);
    postMat.uniforms.uPad.value.set(padX, padY);
    meshes.forEach(m => m.material.uniforms.uSize.value.set(cardW, cardH));
    dirty = true;
    if (!running) renderFrame(performance.now() / 1000);
  }

  const snap = v => Math.round(v / step) * step;
  const xOf = i => mod(i * step - cur + L / 2, L) - L / 2;

  function layout(time) {
    const s = 1 - shrink;
    const t = entryT < 0 ? 0 : time - entryT;
    for (let i = 0; i < COUNT; i++) {
      const m = meshes[i];
      const x = xOf(i);
      let rise = 1, grow = 1;
      if (!reduce && t < 1.6) {
        const delay = clamp((x + W / 2) / W, 0, 1) * 0.35;
        rise = easeOut(clamp((t - delay) / 0.8, 0, 1));
        grow = 0.55 + 0.45 * easeInOut(clamp((t - 0.75) / 0.6, 0, 1));
      }
      m.position.set(x, -(1 - rise) * H * 0.55, 0);
      m.scale.set(cardW * s, cardH * s * grow, 1);
      m.material.uniforms.uSize.value.set(cardW * s, cardH * s * grow);
      m.material.uniforms.uAlpha.value = rise;
    }
    if (!reduce) postMat.uniforms.uMix.value = entryT < 0 ? 0 : easeInOut(clamp((t - 1.1) / 0.8, 0, 1));
  }

  function renderFrame(time) {
    layout(time);
    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    dirty = false;
  }

  function notify() {
    const idx = mod(Math.round(cur / step), N);
    if (idx !== activeIdx) { activeIdx = idx; opts.onChange?.(idx); }
  }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    const f = dt * 60;              // fotogramas a 60 Hz
    const time = now / 1000;

    if (!dragging && !reduce) {
      if (Math.abs(vel) > 0.05) {   // inercia tras soltar
        target += vel * f;
        vel *= Math.pow(0.865, f);
        lastInput = now;
      } else vel = 0;
    }
    if (needsSnap && !dragging && vel === 0 && now - lastInput > 120) {
      target = snap(target);
      needsSnap = false;
    }
    if (!reduce && !dragging && !hovered && !focused && !needsSnap && now - lastInput > 1800) {
      target += 0.48 * f;           // deriva suave en reposo
    }

    prevCur = cur;
    cur = reduce ? target : cur + (target - cur) * frameK(0.09, f);
    const speed = f > 0 ? Math.abs(cur - prevCur) / f : 0;
    if (!reduce) {
      const want = clamp(speed / 60, 0, 1) * 0.07;
      shrink += (want - shrink) * frameK(want > shrink ? 0.25 : 0.06, f);
    }

    renderFrame(time);
    notify();
  }

  function updateRunning() {
    const should = visible && !document.hidden && parentActive;
    if (should && !running) {
      running = true;
      if (!started) { started = true; entryT = performance.now() / 1000; }
      lastT = performance.now();
      raf = requestAnimationFrame(tick);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  }

  /* ---------- entrada del usuario ---------- */
  const markInput = () => { lastInput = performance.now(); };

  function onDown(e) {
    if (e.button !== undefined && e.button !== 0) return;
    dragging = true; pointerId = e.pointerId;
    lastX = downX = e.clientX; downY = e.clientY; downT = performance.now();
    dragVel = 0; vel = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    markInput();
  }
  function onMove(e) {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    target -= dx;
    dragVel = dragVel * 0.6 + (-dx) * 0.4;
    if (reduce) cur = target;
    markInput();
  }
  function endDrag(e, cancelled) {
    if (!dragging || (e && e.pointerId !== pointerId)) return;
    dragging = false;
    try { canvas.releasePointerCapture(pointerId); } catch (_) {}
    pointerId = null;
    if (!cancelled && e) {
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved < 6 && performance.now() - downT < 450) { openAt(e.clientX, e.clientY); }
    }
    vel = reduce || cancelled ? 0 : dragVel;
    needsSnap = true;
    markInput();
  }
  const onUp = e => endDrag(e, false);
  const onCancel = e => endDrag(e, true);
  const onLost = () => { if (dragging) { dragging = false; pointerId = null; vel = 0; needsSnap = true; markInput(); } };

  function onWheel(e) {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    e.preventDefault();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1;
    target += d * unit;
    vel = 0;
    if (reduce) cur = target;
    needsSnap = true;
    markInput();
  }

  function go(delta) {
    target = snap(target) + delta * step;
    vel = 0; needsSnap = false;
    if (reduce) cur = target;
    markInput();
    if (!running) { renderFrame(performance.now() / 1000); notify(); }
  }
  function onKey(e) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    else if (e.key === "Home") { e.preventDefault(); target = Math.round(cur / (N * step)) * N * step; vel = 0; needsSnap = false; if (reduce) cur = target; markInput(); }
    else if (e.key === "Enter") { e.preventDefault(); const it = items[mod(Math.round(cur / step), N)]; openUrl(it.url); }
  }

  function openAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    const px = cx - r.left - W / 2;
    const py = cy - r.top - H / 2;
    const s = 1 - shrink;
    for (let i = 0; i < COUNT; i++) {
      const x = xOf(i);
      if (Math.abs(px - x) <= cardW * s / 2 && Math.abs(py) <= cardH * s / 2) { openUrl(items[i % N].url); return; }
    }
  }
  function openUrl(url) {
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    document.body.appendChild(a); a.click(); a.remove();
  }

  const onEnter = () => { hovered = true; };
  const onLeave = () => { hovered = false; markInput(); };
  const onFocus = () => { focused = true; };
  const onBlur = () => { focused = false; markInput(); };
  const onVis = () => updateRunning();
  function onMessage(e) {
    if (e.origin !== location.origin || e.source !== window.parent || !e.data || typeof e.data.active !== "boolean") return;
    parentActive = e.data.active;
    updateRunning();
  }
  function onContextLost(e) { e.preventDefault(); destroy(); opts.onFallback?.(); }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onCancel);
  canvas.addEventListener("lostpointercapture", onLost);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKey);
  canvas.addEventListener("pointerenter", onEnter);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("focus", onFocus);
  canvas.addEventListener("blur", onBlur);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", onVis);
  window.addEventListener("message", onMessage);

  const ro = new ResizeObserver(resize);
  ro.observe(root);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; updateRunning(); }, { threshold: 0.12 });
  io.observe(root);

  resize();
  notify();

  /* ---------- limpieza ---------- */
  let destroyed = false;
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    cancelAnimationFrame(raf);
    ro.disconnect(); io.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onCancel);
    canvas.removeEventListener("lostpointercapture", onLost);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("keydown", onKey);
    canvas.removeEventListener("pointerenter", onEnter);
    canvas.removeEventListener("pointerleave", onLeave);
    canvas.removeEventListener("focus", onFocus);
    canvas.removeEventListener("blur", onBlur);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("message", onMessage);
    meshes.forEach(m => { scene.remove(m); m.material.dispose(); });
    baseMat.dispose(); geo.dispose(); quadGeo.dispose(); postMat.dispose();
    textures.forEach(t => t.dispose());
    rt.dispose();
    renderer.dispose();
  }

  return { destroy, next: () => go(1), prev: () => go(-1) };
}
