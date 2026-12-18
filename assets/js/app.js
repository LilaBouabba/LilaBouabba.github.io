/* =====================================================================
   Interactions du portfolio — vanilla JS, aucune dépendance.
   Tout est désactivé proprement si l'utilisateur demande moins de
   mouvement (prefers-reduced-motion).
   ===================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------
     1. Thème clair / sombre
     --------------------------------------------------------------- */
  var THEME_KEY = "lb-theme";
  var root = document.documentElement;

  function readStored(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function writeStored(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* mode privé */ }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#080B14" : "#F6F7FB");
  }

  var storedTheme = readStored(THEME_KEY);
  applyTheme(
    storedTheme ||
    (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  );

  var themeBtn = $("#themeToggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      writeStored(THEME_KEY, next);
    });
  }

  /* ---------------------------------------------------------------
     2. Langue FR / EN
     --------------------------------------------------------------- */
  var LANG_KEY = "lb-lang";
  var dict = window.I18N || {};
  var currentLang = "fr";

  function applyLang(lang) {
    var table = dict[lang];
    if (!table) return;
    currentLang = lang;
    root.setAttribute("lang", lang);

    $$("[data-i18n]").forEach(function (el) {
      var value = table[el.getAttribute("data-i18n")];
      if (typeof value === "string") el.innerHTML = value;
    });

    if (table["meta.title"]) document.title = table["meta.title"];
    var desc = $('meta[name="description"]');
    if (desc && table["meta.desc"]) desc.setAttribute("content", table["meta.desc"]);

    $$(".lang-toggle__opt").forEach(function (opt) {
      opt.classList.toggle("is-on", opt.getAttribute("data-lang") === lang);
    });

    resetRotator();
    writeStored(LANG_KEY, lang);
  }

  var storedLang = readStored(LANG_KEY);
  var initialLang = storedLang || ((navigator.language || "fr").toLowerCase().indexOf("fr") === 0 ? "fr" : "en");

  var langBtn = $("#langToggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      applyLang(currentLang === "fr" ? "en" : "fr");
    });
  }

  /* ---------------------------------------------------------------
     3. Mots qui défilent dans le héros
     --------------------------------------------------------------- */
  var rotator = $("#rotator");
  var rotTimer = null;
  var rotIndex = 0;

  function rotatorWords() {
    var table = dict[currentLang] || {};
    return table["hero.roles"] || [];
  }

  function resetRotator() {
    if (!rotator) return;
    rotIndex = 0;
    var words = rotatorWords();
    var span = $(".rotator__word", rotator);
    if (span && words.length) span.textContent = words[0];

    if (rotTimer) { clearInterval(rotTimer); rotTimer = null; }
    if (reduced || words.length < 2) return;

    rotTimer = setInterval(function () {
      var list = rotatorWords();
      var el = $(".rotator__word", rotator);
      if (!el || !list.length) return;

      el.classList.remove("is-in");
      el.classList.add("is-out");

      setTimeout(function () {
        rotIndex = (rotIndex + 1) % list.length;
        el.textContent = list[rotIndex];
        el.classList.remove("is-out");
        el.classList.add("is-in");
      }, 330);
    }, 2900);
  }

  /* ---------------------------------------------------------------
     4. Navigation : état collé, menu mobile, lien actif
     --------------------------------------------------------------- */
  var nav = $("#nav");
  var navLinks = $("#navLinks");
  var menuBtn = $("#menuBtn");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  var sections = $$("main section[id]");
  var linkFor = {};
  $$(".nav__links a").forEach(function (a) {
    linkFor[a.getAttribute("href").slice(1)] = a;
  });

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var link = linkFor[entry.target.id];
        if (!link) return;
        $$(".nav__links a").forEach(function (a) { a.classList.remove("is-active"); });
        link.classList.add("is-active");
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });

    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------------------------------------------------------------
     5. Révélation au défilement
     --------------------------------------------------------------- */
  var revealables = $$(".reveal");

  if (reduced || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        obs.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------------------------------------------------------------
     6. Compteurs animés
     --------------------------------------------------------------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduced) { el.textContent = String(target); return; }

    var started = null;
    var duration = 1100;

    function step(now) {
      if (started === null) started = now;
      var progress = Math.min((now - started) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var counterObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------------------------------------------------------------
     7. Défilement : barre de progression, frise, bouton retour
     --------------------------------------------------------------- */
  var progressBar = $("#progressBar");
  var railFill = $("#railFill");
  var timeline = $(".timeline");
  var toTop = $("#toTop");
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) {
      progressBar.style.width = (docHeight > 0 ? (y / docHeight) * 100 : 0) + "%";
    }

    if (nav) nav.classList.toggle("is-stuck", y > 40);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);

    if (railFill && timeline) {
      var box = timeline.getBoundingClientRect();
      var viewLine = window.innerHeight * 0.62;
      var ratio = (viewLine - box.top) / box.height;
      railFill.style.height = Math.max(0, Math.min(1, ratio)) * 100 + "%";
    }

    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(onScroll);
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------------
     8. Pointeur : halo de fond et reflet sur les cartes
     --------------------------------------------------------------- */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !reduced) {
    document.body.classList.add("has-pointer");

    window.addEventListener("pointermove", function (e) {
      root.style.setProperty("--mx", e.clientX + "px");
      root.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });

    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var box = card.getBoundingClientRect();
        var px = (e.clientX - box.left) / box.width;
        var py = (e.clientY - box.top) / box.height;

        card.style.setProperty("--cx", px * 100 + "%");
        card.style.setProperty("--cy", py * 100 + "%");
        card.style.transform =
          "translateY(-6px) perspective(900px) rotateX(" + ((0.5 - py) * 3.2).toFixed(2) +
          "deg) rotateY(" + ((px - 0.5) * 3.2).toFixed(2) + "deg)";
      });

      card.addEventListener("pointerleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------------------------------------------------------------
     9. Divers
     --------------------------------------------------------------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  applyLang(initialLang);
  onScroll();
})();
