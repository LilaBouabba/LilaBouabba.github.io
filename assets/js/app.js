/* Langue, état de la barre, section courante. Rien d'autre. */
(function () {
  "use strict";

  var $  = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var root = document.documentElement;
  var dict = window.I18N || {};
  var lang = "fr";

  function stored(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { /* navigation privée */ }
    return null;
  }

  /* ----------------------------- langue ----------------------------- */
  function apply(next) {
    var table = dict[next];
    if (!table) return;
    lang = next;
    root.setAttribute("lang", next);

    $$("[data-i18n]").forEach(function (el) {
      var value = table[el.getAttribute("data-i18n")];
      if (typeof value === "string") el.innerHTML = value;
    });

    var desc = $('meta[name="description"]');
    if (desc && table["meta.desc"]) desc.setAttribute("content", table["meta.desc"]);

    $$("#lang span").forEach(function (span) {
      span.classList.toggle("on", span.getAttribute("data-lang") === next);
    });

    stored("lb-lang", next);
  }

  var button = $("#lang");
  if (button) {
    button.addEventListener("click", function () {
      apply(lang === "fr" ? "en" : "fr");
    });
  }

  /* --------------------- barre et section courante --------------------- */
  var bar = $("#bar");
  var hero = $(".hero");

  function onScroll() {
    if (!bar || !hero) return;
    bar.classList.toggle("is-solid", window.scrollY > hero.offsetHeight - 80);
  }

  var waiting = false;
  window.addEventListener("scroll", function () {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () { onScroll(); waiting = false; });
  }, { passive: true });

  var links = {};
  $$(".bar__nav a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });

  if ("IntersectionObserver" in window) {
    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var current = links[entry.target.id];
        if (!current) return;
        $$(".bar__nav a").forEach(function (a) { a.classList.remove("is-here"); });
        current.classList.add("is-here");
      });
    }, { rootMargin: "-48% 0px -50% 0px" });

    ["work", "school", "tools", "contact"].forEach(function (id) {
      var section = document.getElementById(id);
      if (section) watcher.observe(section);
    });
  }

  /* ----------------------------- divers ----------------------------- */
  var year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  var saved = stored("lb-lang");
  apply(saved || ((navigator.language || "fr").toLowerCase().indexOf("fr") === 0 ? "fr" : "en"));
  onScroll();
})();
