/* ==========================================================================
   FIREDEV — main.js  (JavaScript nativo; Three.js solo para el portafolio)
   ========================================================================== */
{
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const WSP = "51902617118";
const wa = text => `https://wa.me/${WSP}?text=${encodeURIComponent(text)}`;

$("#year").textContent = new Date().getFullYear();

/* ---------- marquees sin huecos: rellena el grupo y lo duplica ---------- */
function buildMarquee(track) {
  const box = track.parentElement, g = track.querySelector(".mq");
  if (!g.dataset.src) g.dataset.src = g.innerHTML;
  g.innerHTML = g.dataset.src;
  [...track.children].slice(1).forEach(n => n.remove());
  const need = box.clientWidth * 1.1;
  let guard = 0;
  while (g.scrollWidth < need && guard++ < 12) g.insertAdjacentHTML("beforeend", g.dataset.src);
  const copy = g.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  track.appendChild(copy);
  track.style.setProperty("--mq-dur", `${Math.max(18, g.scrollWidth / 60)}s`);
}
const marquees = $$("[data-marquee]");
marquees.forEach(buildMarquee);
let mqW = innerWidth;
addEventListener("resize", () => { if (Math.abs(innerWidth - mqW) > 40) { mqW = innerWidth; marquees.forEach(buildMarquee); } });
if (document.fonts?.ready) document.fonts.ready.then(() => marquees.forEach(buildMarquee));

/* ---------- aparición al hacer scroll ---------- */
const riseObs = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); riseObs.unobserve(en.target); } });
}, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
$$(".hero [data-rise]").forEach((el, i) => { el.style.setProperty("--d", `${0.1 + i * 0.09}s`); });
$$("[data-rise]").forEach(el => riseObs.observe(el));

/* ---------- navegación ---------- */
const nav = $("#nav"), burger = $("#burger"), menu = $("#menu");
let lastY = scrollY;
addEventListener("scroll", () => {
  const y = scrollY;
  nav.classList.toggle("hide", y > 400 && y > lastY + 4 && !menu.classList.contains("open"));
  if (y < lastY - 4 || y < 400) nav.classList.remove("hide");
  lastY = y;
}, { passive: true });
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
});
$$("a", menu).forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }));
const navLinks = $$("a", menu);
const secObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => secObs.observe(s));

/* ---------- cursor + brillo del vidrio líquido ---------- */
if (finePointer) {
  const cur = $(".cursor");
  let cx = -100, cy = -100, tx = -100, ty = -100;
  addEventListener("pointermove", e => {
    tx = e.clientX; ty = e.clientY; cur.classList.add("on");
    const big = e.target.closest?.(".lg, .lens__canvas, .serv__btn, .toggle__opt");
    cur.classList.toggle("big", !!big);
  }, { passive: true });
  document.addEventListener("pointerleave", () => cur.classList.remove("on"));
  (function loop() {
    cx += (tx - cx) * (reduce ? 1 : 0.22); cy += (ty - cy) * (reduce ? 1 : 0.22);
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(loop);
  })();
}
document.addEventListener("pointermove", e => {
  const b = e.target.closest?.(".lg");
  if (!b) return;
  const r = b.getBoundingClientRect();
  b.style.setProperty("--mx", `${e.clientX - r.left}px`);
  b.style.setProperty("--my", `${e.clientY - r.top}px`);
}, { passive: true });

/* ---------- hero: brillo, retrato y línea de pulso ---------- */
const hero = $(".hero"), glow = $(".hero__glow"), portrait = $(".portrait");
if (finePointer && !reduce) {
  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    glow.style.setProperty("--gx", `${px * 100}%`);
    glow.style.setProperty("--gy", `${py * 100}%`);
    portrait.style.setProperty("--ry", `${(px - 0.5) * 10}deg`);
    portrait.style.setProperty("--rx", `${(0.5 - py) * 8}deg`);
  });
}

const pulse = (() => {
  const cv = $("#pulse"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, mx = -1, amp = 0, ampT = 0, off = 0, raf = 0, on = false, last = 0;
  const ecg = u =>
    6 * Math.exp(-(((u + 42) / 9) ** 2)) - 7 * Math.exp(-(((u + 9) / 3) ** 2)) + 58 * Math.exp(-((u / 3.4) ** 2))
    - 17 * Math.exp(-(((u - 8) / 3.6) ** 2)) + 11 * Math.exp(-(((u - 36) / 11) ** 2));
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const y0 = H * (W < 960 ? 0.6 : 0.69), gap = Math.max(260, W * 0.24);
    ctx.strokeStyle = "rgba(255,255,255,.035)"; ctx.lineWidth = 1;
    for (let x = (-off % 80 + 80) % 80; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, y0 - 120); ctx.lineTo(x, y0 + 80); ctx.stroke(); }
    const grad = ctx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(59,91,253,0)"); grad.addColorStop(.25, "rgba(59,91,253,.55)");
    grad.addColorStop(.7, "rgba(56,189,248,.95)"); grad.addColorStop(1, "rgba(56,189,248,0)");
    const pts = [];
    for (let x = 0; x <= W; x += 2) {
      const k = Math.round((x + off) / gap);
      let y = ecg(x + off - k * gap) * 0.9;
      if (mx >= 0) y += ecg(x - mx) * 1.1 * amp;
      pts.push(x, y0 - y);
    }
    const stroke = (lw, a) => {
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.globalAlpha = a; ctx.lineWidth = lw; ctx.strokeStyle = grad; ctx.stroke(); ctx.globalAlpha = 1;
    };
    stroke(7, 0.12); stroke(1.6, 1);
    const hx = mx >= 0 ? mx : W * 0.82;
    const hy = y0 - (ecg(hx + off - Math.round((hx + off) / gap) * gap) * 0.9 + (mx >= 0 ? ecg(0) * 1.1 * amp : 0));
    const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, 26);
    g.addColorStop(0, "rgba(120,200,255,.9)"); g.addColorStop(1, "rgba(56,189,248,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, 26, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, 7); ctx.fill();
  }
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    off += 70 * dt;
    amp += (ampT - amp) * (1 - Math.pow(0.88, dt * 60));
    ampT *= Math.pow(0.97, dt * 60);
    draw();
  }
  hero.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect();
    mx = e.clientX - r.left; ampT = 1;
    if (reduce) { amp = 1; draw(); }
  });
  hero.addEventListener("pointerleave", () => { ampT = 0; });
  new ResizeObserver(size).observe(cv);
  return {
    set(v) {
      if (reduce) return;
      if (v && !on) { on = true; last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!v && on) { on = false; cancelAnimationFrame(raf); }
    }
  };
})();
const heroObs = new IntersectionObserver(([en]) => { pulse.set(en.isIntersecting && !document.hidden); chipsRun(en.isIntersecting); }, { threshold: 0 });
heroObs.observe(hero);
document.addEventListener("visibilitychange", () => pulse.set(!document.hidden && hero.getBoundingClientRect().bottom > 0));

/* ---------- hero: notificaciones de vidrio ---------- */
const CHIPS = [
  { ic: "fa-solid fa-bag-shopping",   t: "Nuevo pedido",          s: "Tienda virtual",   v: "+S/ 189" },
  { ic: "fa-solid fa-graduation-cap", t: "Alumno inscrito",       s: "Aula virtual",     v: "+1" },
  { ic: "fa-regular fa-envelope",     t: "Formulario recibido",   s: "Página web",       v: "Nuevo" },
  { ic: "fa-solid fa-chart-line",     t: "Reporte de ventas",     s: "Sistema a medida", v: "Listo" },
  { ic: "fa-brands fa-whatsapp",      t: "Consulta por WhatsApp", s: "Página web",       v: "Ahora" }
];
const chipsEl = $("#chips");
let chipI = 0, chipTimer = 0;
function chipEl(c) {
  const li = document.createElement("li");
  li.className = "chip";
  li.innerHTML = `<span class="chip__ic"><i class="${c.ic}"></i></span><div><b></b><small></small></div><em></em>`;
  li.querySelector("b").textContent = c.t;
  li.querySelector("small").textContent = c.s;
  li.querySelector("em").textContent = c.v;
  return li;
}
for (let i = 2; i >= 0; i--) chipsEl.prepend(chipEl(CHIPS[i]));
chipI = 3;
function chipsRun(v) {
  clearInterval(chipTimer);
  if (!v || reduce) return;
  chipTimer = setInterval(() => {
    chipsEl.prepend(chipEl(CHIPS[chipI++ % CHIPS.length]));
    while (chipsEl.children.length > 3) chipsEl.lastElementChild.remove();
  }, 2600);
}

/* ---------- texto que se escribe ---------- */
(function typed() {
  const el = $("#typed"), words = ["una tienda virtual", "un aula virtual", "una web corporativa", "un sistema a medida"];
  if (reduce) { el.textContent = words[0]; return; }
  let w = 0, c = 0, del = false;
  (function step() {
    const word = words[w];
    c += del ? -1 : 1;
    el.textContent = word.slice(0, c);
    let wait = del ? 38 : 80;
    if (!del && c === word.length) { del = true; wait = 1600; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; wait = 300; }
    setTimeout(step, wait);
  })();
})();

/* ---------- contadores ---------- */
const countObs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    countObs.unobserve(en.target);
    const el = en.target, to = +el.dataset.count;
    if (reduce || el.hasAttribute("data-plain")) { el.textContent = to; return; }
    const t0 = performance.now();
    (function f(now) {
      const p = Math.min((now - t0) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  });
}, { threshold: 0.6 });
$$("[data-count]").forEach(el => countObs.observe(el));

/* ---------- servicios ---------- */
const SERVICIOS = [
  { icon: "fa-solid fa-display", name: "Página web", url: "elpezgordo.com.pe", shot: "assets/portfolio/elpezgordo.webp",
    desc: "Web corporativa o landing para presentar tu negocio, captar clientes y aparecer en Google.",
    tags: ["Diseño a medida", "Responsive", "Formulario y WhatsApp", "SEO básico"] },
  { icon: "fa-solid fa-bag-shopping", name: "Tienda virtual", url: "luigi.pe", shot: "assets/portfolio/luigi.webp",
    desc: "Catálogo con carrito, pagos en línea o pedidos por WhatsApp, inventario y un panel fácil de administrar.",
    tags: ["WooCommerce", "Pasarela de pago", "Inventario", "Cupones"] },
  { icon: "fa-solid fa-graduation-cap", name: "Aula virtual", url: "tu-academia.pe", mock: "aula",
    desc: "Plataforma de cursos con lecciones en video, registro de alumnos, acceso por pago y certificados.",
    tags: ["Cursos y módulos", "Alumnos", "Pagos y accesos", "Certificados"] },
  { icon: "fa-solid fa-gears", name: "Sistemas a medida", url: "panel.tuempresa.pe", mock: "sistema",
    desc: "Software web hecho para tu proceso: paneles, reportes, usuarios con permisos e integraciones.",
    tags: ["Panel administrativo", "Reportes", "Usuarios y roles", "Integraciones"] }
];
const MOCKS = {
  aula: `<div class="mock-aula"><div class="mock-aula__video"></div><ul>
    <li class="done"><i class="fa-solid fa-circle-check"></i> Bienvenida</li>
    <li class="done"><i class="fa-solid fa-circle-check"></i> Módulo 1 · Fundamentos</li>
    <li><i class="fa-solid fa-circle-play"></i> Módulo 2 · Práctica</li>
    <li><i class="fa-regular fa-circle"></i> Evaluación final</li>
    <li><i class="fa-solid fa-award"></i> Certificado</li></ul>
    <div class="mock-aula__bar"><span>Avance del curso</span><b>38%</b></div></div>`,
  sistema: `<div class="mock-aula" style="grid-template-columns:repeat(3,1fr);align-content:start">
    <div class="mock-aula__bar" style="grid-column:auto;display:block"><span>Ventas del mes</span><br><b style="font-size:20px">S/ 48,210</b></div>
    <div class="mock-aula__bar" style="grid-column:auto;display:block"><span>Pedidos</span><br><b style="font-size:20px">312</b></div>
    <div class="mock-aula__bar" style="grid-column:auto;display:block"><span>Stock bajo</span><br><b style="font-size:20px">7</b></div>
    <div style="grid-column:1/-1;display:flex;align-items:flex-end;gap:8px;height:150px;padding:14px;border-radius:12px;background:rgba(255,255,255,.03)">
      ${[42, 58, 50, 72, 64, 88, 76, 94, 70, 82, 98, 86].map(h => `<i style="flex:1;height:${h}%;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#38bdf8,#3b5bfd)"></i>`).join("")}
    </div></div>`
};
const list = $("#serv-list"), screen = $("#serv-screen"), urlEl = $("#serv-url");
list.innerHTML = SERVICIOS.map((s, i) => `
  <div class="serv__item${i === 0 ? " open" : ""}" role="listitem">
    <button class="serv__btn" aria-expanded="${i === 0}" aria-controls="serv-b${i}" data-i="${i}">
      <span class="serv__ic"><i class="${s.icon}"></i></span><span class="serv__name">${s.name}</span><span class="serv__plus" aria-hidden="true"></span>
    </button>
    <div class="serv__body" id="serv-b${i}"><div class="serv__inner"><p>${s.desc}</p><ul class="serv__tags">${s.tags.map(t => `<li>${t}</li>`).join("")}</ul></div></div>
  </div>`).join("");
screen.innerHTML = SERVICIOS.map((s, i) => s.mock
  ? `<div class="${i === 0 ? "on" : ""}">${MOCKS[s.mock]}</div>`
  : `<img class="${i === 0 ? "on" : ""}" src="${s.shot}" alt="" loading="lazy" />`).join("");
function openServ(i) {
  $$(".serv__item", list).forEach((it, k) => {
    it.classList.toggle("open", k === i);
    $(".serv__btn", it).setAttribute("aria-expanded", k === i);
  });
  [...screen.children].forEach((el, k) => el.classList.toggle("on", k === i));
  urlEl.textContent = SERVICIOS[i].url;
}
list.addEventListener("click", e => { const b = e.target.closest(".serv__btn"); if (b) openServ(+b.dataset.i); });

/* ---------- precios ---------- */
const PRECIOS = [
  { name: "Página web", icon: "fa-solid fa-display", desc: "Para presentar tu negocio y captar clientes.", price: "599",
    inc: ["Hasta 6 secciones", "Diseño a medida y responsive", "Formulario y botón de WhatsApp", "SEO básico y Google Analytics"] },
  { name: "Tienda virtual", icon: "fa-solid fa-bag-shopping", desc: "Para vender online las 24 horas.", price: "799", hl: true,
    inc: ["WooCommerce con carrito", "Carga inicial de productos", "Pagos en línea o por WhatsApp", "Capacitación para administrarla"] },
  { name: "Aula virtual", icon: "fa-solid fa-graduation-cap", desc: "Para vender cursos y enseñar en línea.", price: "1,200",
    inc: ["Cursos, módulos y lecciones", "Registro y acceso de alumnos", "Cobro por curso o membresía", "Certificados descargables"] },
  { name: "Sistema a medida", icon: "fa-solid fa-gears", desc: "Para ordenar y automatizar tu operación.", price: null,
    inc: ["Análisis de tu proceso", "Panel administrativo", "Reportes y usuarios con roles", "Integraciones con tus herramientas"] }
];
const SOPORTE = "150";
let modo = "unico";
const pricesEl = $("#prices");
function renderPrices() {
  pricesEl.innerHTML = PRECIOS.map(p => {
    const sub = modo === "soporte"
      ? (p.price ? `+ <em>S/ ${SOPORTE}</em> al mes: cambios, respaldos y actualizaciones` : `Soporte mensual según el alcance`)
      : (p.price ? "Pago único" : "Precio según alcance");
    const msg = `Hola Nicolas, me interesa: ${p.name}${modo === "soporte" ? " con soporte mensual" : ""}.`;
    return `<article class="price lg-surface${p.hl ? " price--hl" : ""}">
      <span class="price__ic"><i class="${p.icon}"></i></span>
      <h3>${p.name}</h3><p class="price__desc">${p.desc}</p>
      <div class="price__amt">${p.price ? `<small>desde</small><b>S/ ${p.price}</b>` : `<b>A cotizar</b>`}</div>
      <p class="price__sub"><span class="flip">${sub}</span></p>
      <ul>${p.inc.map(t => `<li><i class="fa-solid fa-check"></i>${t}</li>`).join("")}</ul>
      <a class="lg${p.hl ? " lg--blue" : ""} lg--block" href="${wa(msg)}" target="_blank" rel="noopener noreferrer">${p.price ? "Lo quiero" : "Cotizar"} <i class="fa-solid fa-arrow-right"></i></a>
    </article>`;
  }).join("");
}
renderPrices();
const toggle = $(".toggle");
toggle.addEventListener("click", e => {
  const b = e.target.closest(".toggle__opt");
  if (!b || b.dataset.mode === modo) return;
  modo = b.dataset.mode;
  $$(".toggle__opt", toggle).forEach(o => { const on = o === b; o.classList.toggle("is-on", on); o.setAttribute("aria-pressed", on); });
  toggle.classList.toggle("right", modo === "soporte");
  renderPrices();
});

/* ---------- proceso: palabra que se llena con el scroll ---------- */
const procWord = $("#proc-fill"), procSec = $("#proceso");
function procUpdate() {
  const r = procSec.getBoundingClientRect();
  const p = Math.min(Math.max((innerHeight - r.top) / (innerHeight * 0.9), 0), 1);
  procWord.style.setProperty("--p", `${(reduce ? 1 : p) * 100}%`);
}
addEventListener("scroll", procUpdate, { passive: true });
procUpdate();

/* ---------- formulario (Formspree) ---------- */
const form = $("#form"), status = $("#form-status");
form.addEventListener("submit", async e => {
  e.preventDefault();
  status.className = "form__status"; status.textContent = "";
  let ok = true;
  $$("[required]", form).forEach(f => {
    const bad = !f.value.trim() || (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value));
    f.classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) { status.classList.add("err"); status.textContent = "Completa nombre, email válido, servicio y mensaje."; return; }
  const btn = $("button[type=submit]", form);
  btn.disabled = true; status.textContent = "Enviando…";
  try {
    const res = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.classList.add("ok"); status.textContent = "¡Gracias! Recibí tu mensaje y te escribo pronto.";
  } catch (err) {
    status.classList.add("err");
    status.innerHTML = `No se pudo enviar. Escríbeme por <a href="${wa("Hola Nicolas, quiero cotizar un proyecto")}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">WhatsApp</a>.`;
  } finally { btn.disabled = false; }
});
form.addEventListener("input", e => e.target.classList.remove("invalid"));

/* ---------- portafolio: carrusel con lente ---------- */
const items = window.PORTAFOLIO || [];
const lensRoot = $("#lens"), nowEl = $("#lens-now");
function showNow(i) {
  const it = items[i]; if (!it) return;
  nowEl.href = it.url;
  $("b", nowEl).textContent = it.nombre;
  $("span", nowEl).textContent = it.categoria;
}
function fallback() {
  lensRoot.classList.add("is-fallback");
  const box = $("#lens-fallback");
  box.textContent = "";
  items.forEach(it => {
    const a = document.createElement("a");
    a.href = it.url; a.target = "_blank"; a.rel = "noopener noreferrer"; a.setAttribute("aria-label", `${it.nombre}: ${it.categoria}`);
    const img = document.createElement("img");
    img.src = it.portada; img.alt = ""; img.loading = "lazy";
    a.appendChild(img); box.appendChild(a);
  });
  $(".lens__hint").textContent = "Desliza para explorar";
}
const hasGL = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (_) { return false; } })();
if (!hasGL || !items.length) fallback();
else import("./lens-carousel.js")
  .then(({ createLensCarousel }) => {
    const c = createLensCarousel(lensRoot, items, { bg: "#050507", onChange: showNow, onFallback: fallback });
    if (!c) fallback();
    window.__lens = c;
  })
  .catch(fallback);
}
