/* =====================================================================
   Le champ — l'unique moment de motion du site.

   Une surface de points : le relief qu'on mesure avant de le cartographier.
   Au chargement, les points s'élèvent depuis le plan. Au défilement, le
   relief s'aplatit et la caméra se redresse : on passe du terrain au plan.
   ===================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("field");
  if (!canvas) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- relief ---------------- */
  var SPAN = 15;   // étendue du terrain
  var N    = 148;  // points par côté

  function height(x, z) {
    var r = Math.sqrt(x * x + z * z);
    return (
      Math.sin(x * 0.34) * Math.cos(z * 0.29) * 0.92 +
      Math.sin(x * 0.17 + z * 0.21) * 0.62 +
      Math.cos(r * 0.30) * Math.exp(-r * 0.19) * 1.05 +
      Math.sin(z * 0.41 + 1.3) * 0.22
    );
  }

  /* ---------------- repli sans WebGL ---------------- */
  function flat() {
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    var w, h;

    function paint() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fff";

      var cx = w * 0.5, cy = h * 0.62, step = 26;
      for (var i = -22; i <= 22; i++) {
        for (var j = -22; j <= 22; j++) {
          var y = height(i * 0.5, j * 0.5);
          var px = cx + (i - j) * step * 0.5;
          var py = cy + (i + j) * step * 0.22 - y * 20;
          if (px < -20 || px > w + 20) continue;
          var d = Math.sqrt(i * i + j * j) / 31;
          ctx.globalAlpha = Math.max(0, 0.85 - d * 0.95);
          ctx.fillRect(px, py, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
    }

    paint();
    window.addEventListener("resize", paint);
  }

  if (!window.THREE) { flat(); return; }

  var THREE = window.THREE;
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: false });
  } catch (e) { flat(); return; }
  if (!renderer || !renderer.getContext()) { flat(); return; }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 1);

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x000000, 0.118);

  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);

  /* ---------------- la surface ---------------- */
  var count = N * N;
  var pos   = new Float32Array(count * 3);
  var base  = new Float32Array(count);      // hauteur cible
  var seed  = new Float32Array(count);      // décalage d'onde par point

  // Un réseau parfaitement régulier moire dès qu'on le regarde en rasance.
  // On décale donc chaque point d'une fraction du pas : l'échantillonnage
  // devient irrégulier, le moiré disparaît, et la surface lit comme un
  // nuage de points mesurés plutôt que comme une grille.
  var step = SPAN / (N - 1);
  var rnd = (function (seedv) {           // générateur déterministe
    return function () {
      seedv = (seedv * 1664525 + 1013904223) % 4294967296;
      return seedv / 4294967296;
    };
  })(20260218);

  var k = 0;
  for (var i = 0; i < N; i++) {
    for (var j = 0; j < N; j++) {
      var x = (i / (N - 1) - 0.5) * SPAN + (rnd() - 0.5) * step * 1.35;
      var z = (j / (N - 1) - 0.5) * SPAN + (rnd() - 0.5) * step * 1.35;
      pos[k * 3]     = x;
      pos[k * 3 + 1] = 0;
      pos[k * 3 + 2] = z;
      base[k] = height(x, z);
      seed[k] = (x + z) * 0.42;
      k++;
    }
  }

  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));

  var field = new THREE.Points(geo, new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.028,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false
  }));

  var group = new THREE.Group();
  group.add(field);
  scene.add(group);

  /* ---------------- état ---------------- */
  var t0 = performance.now();
  var scroll = 0;        // 0 en haut du héros, 1 une fois sorti
  var mx = 0, my = 0;    // parallaxe du pointeur
  var tx = 0, ty = 0;
  var visible = true;
  var raf = null;

  function resize() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function onScroll() {
    var hero = canvas.parentElement;
    var box = hero.getBoundingClientRect();
    var p = -box.top / Math.max(1, box.height);
    scroll = Math.max(0, Math.min(1, p));
  }

  function ease(x) { return 1 - Math.pow(1 - x, 3); }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!visible) return;

    var t = (now - t0) / 1000;

    // entrée : les points s'élèvent depuis le plan
    var rise = reduced ? 1 : ease(Math.min(t / 1.9, 1));
    // défilement : le relief s'aplatit
    var amp = rise * (1 - scroll * 0.92);

    var p = field.geometry.attributes.position.array;
    for (var n = 0; n < count; n++) {
      var wave = reduced ? 0 : Math.sin(t * 0.52 + seed[n]) * 0.07;
      p[n * 3 + 1] = (base[n] + wave) * amp;
    }
    field.geometry.attributes.position.needsUpdate = true;

    if (!reduced) group.rotation.y = -0.38 + t * 0.021;
    else group.rotation.y = -0.3;

    // la caméra se redresse à mesure qu'on descend
    mx += (tx - mx) * 0.045;
    my += (ty - my) * 0.045;
    camera.position.set(mx * 0.9, 2.5 + scroll * 3.4 + my * 0.5, 7.6 - scroll * 0.9);
    camera.lookAt(0, 0.25 - scroll * 0.25, 0);

    renderer.render(scene, camera);
  }

  resize();
  onScroll();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", onScroll, { passive: true });

  if (!reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 1.5;
      ty = (e.clientY / window.innerHeight - 0.5) * -0.9;
    }, { passive: true });
  }

  // ne rien calculer quand le héros n'est plus à l'écran
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }, { threshold: 0 }).observe(canvas.parentElement);
  }

  raf = requestAnimationFrame(frame);
})();
