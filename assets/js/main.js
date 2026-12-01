(function () {
  "use strict";

  const body = document.body;
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateHeader = function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const closeNav = function () {
    body.classList.remove("nav-open");
    if (navToggle) navToggle.setAttribute("aria-expanded", "false");
  };

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      const isOpen = body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) closeNav();
    });
  }

  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navMap = new Map();

  navLinks.forEach(function (link) {
    const href = link.getAttribute("href") || "";
    if (href.charAt(0) === "#") navMap.set(href.slice(1), link);
  });

  if ("IntersectionObserver" in window && sections.length) {
    const spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.remove("is-active");
        });
        const activeLink = navMap.get(entry.target.id);
        if (activeLink) activeLink.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  const lightbox = document.getElementById("lightbox");

  if (lightbox && typeof lightbox.showModal === "function") {
    const art = lightbox.querySelector(".lightbox-art");
    const title = lightbox.querySelector(".lightbox-title");
    const caption = lightbox.querySelector(".lightbox-caption");
    const closeButton = lightbox.querySelector(".lightbox-close");
    const cards = Array.from(document.querySelectorAll(".painting-card"));
    let lastTrigger = null;

    const closeLightbox = function () {
      if (lightbox.open) lightbox.close();
    };

    cards.forEach(function (card) {
      card.addEventListener("click", function () {
        const svg = card.querySelector(".painting-canvas svg");
        if (!svg || !art) return;
        lastTrigger = card;
        art.innerHTML = "";
        art.appendChild(svg.cloneNode(true));
        if (title) title.textContent = card.getAttribute("data-title") || "";
        if (caption) caption.textContent = card.getAttribute("data-caption") || "";
        body.classList.add("modal-open");
        lightbox.showModal();
        if (closeButton) closeButton.focus();
      });
    });

    if (closeButton) closeButton.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    lightbox.addEventListener("close", function () {
      body.classList.remove("modal-open");
      if (art) art.innerHTML = "";
      if (lastTrigger) lastTrigger.focus();
      lastTrigger = null;
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
