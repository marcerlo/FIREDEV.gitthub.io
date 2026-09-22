/* ==========================================================================
   FIREDEV — main.js  (vanilla JS, sin dependencias)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ---------- tema claro / oscuro ---------- */
  const themeBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const icon = themeBtn.querySelector("i");

  const applyIcon = () => {
    const isLight = root.getAttribute("data-theme") === "light";
    icon.className = isLight ? "fas fa-sun" : "fas fa-moon";
  };
  applyIcon();

  themeBtn.addEventListener("click", () => {
    const isLight = root.getAttribute("data-theme") === "light";
    if (isLight) {
      root.removeAttribute("data-theme");
      localStorage.setItem("firedev-theme", "dark");
    } else {
      root.setAttribute("data-theme", "light");
      localStorage.setItem("firedev-theme", "light");
    }
    applyIcon();
  });

  /* ---------- navbar sticky + botón subir ---------- */
  const navbar = document.querySelector(".navbar");
  const upBtn = document.querySelector(".scroll-up-btn");

  window.addEventListener("scroll", () => {
    navbar.classList.toggle("sticky", window.scrollY > 20);
    upBtn.classList.toggle("show", window.scrollY > 500);
  });
  upBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- menú móvil ---------- */
  const menuBtn = document.getElementById("menu-btn");
  const menu = document.getElementById("menu");

  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("active");
    menuBtn.classList.toggle("active", open);
    menuBtn.setAttribute("aria-expanded", open);
  });
  menu.querySelectorAll(".menu__link").forEach(link =>
    link.addEventListener("click", () => {
      menu.classList.remove("active");
      menuBtn.classList.remove("active");
    })
  );

  /* ---------- efecto máquina de escribir ---------- */
  function typeLoop(el, words, { typeSpeed = 90, backSpeed = 45, pause = 1400 } = {}) {
    if (!el) return;
    let wordIndex = 0, charIndex = 0, deleting = false;

    function tick() {
      const word = words[wordIndex];
      if (!deleting) {
        charIndex++;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === word.length) {
          deleting = true;
          return setTimeout(tick, pause);
        }
      } else {
        charIndex--;
        el.textContent = word.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
      }
      setTimeout(tick, deleting ? backSpeed : typeSpeed);
    }
    tick();
  }

  typeLoop(document.getElementById("typed-roles"),
    ["CEO de FIREDEV", "Diseñador web", "Dev web"]);

  typeLoop(document.getElementById("typed-services"),
    ["Diseño web", "Dev web", "Sistemas", "Ecommerce", "Apps"]);

  /* ---------- revelado al hacer scroll ---------- */
  const revealEls = document.querySelectorAll("[data-reveal]");
  const barFills = document.querySelectorAll(".bar__fill");

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  revealEls.forEach(el => revealObserver.observe(el));

  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("filled");
        barObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  barFills.forEach(el => barObserver.observe(el));

  /* ---------- render del portafolio desde PORTAFOLIO[] ---------- */
  const grid = document.getElementById("port-grid");
  const moreBtn = document.getElementById("port-more");

  function cardHTML(item) {
    return `
      <a class="port__card" href="${item.url}" target="_blank" rel="noopener noreferrer">
        <div class="port__icon"><img src="${item.imagen}" alt="${item.nombre}" loading="lazy"></div>
        <div class="port__name">${item.nombre}</div>
        <div class="port__cat">${item.categoria}</div>
        <div class="port__overlay"><span><i class="fas fa-arrow-up-right-from-square"></i> Ver web</span></div>
      </a>`;
  }

  if (grid && typeof PORTAFOLIO !== "undefined") {
    const destacados = PORTAFOLIO.filter(p => p.destacado);
    const resto = PORTAFOLIO.filter(p => !p.destacado);

    grid.innerHTML = destacados.map(cardHTML).join("");

    if (resto.length) {
      grid.insertAdjacentHTML("beforeend", resto.map(cardHTML).join("").replaceAll('class="port__card"', 'class="port__card hidden"'));
      moreBtn.addEventListener("click", () => {
        grid.querySelectorAll(".port__card.hidden").forEach(c => c.classList.remove("hidden"));
        moreBtn.remove();
      }, { once: true });
    } else {
      moreBtn.remove();
    }
  }

});
