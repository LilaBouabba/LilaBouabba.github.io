/* =====================================================================
   Le champ — l'unique moment de motion du site.

   Une surface de points : le relief qu'on mesure avant de le cartographier.
   Au chargement les points s'élèvent depuis le plan ; au défilement le
   relief s'aplatit et la caméra se redresse. On passe du terrain au plan.

   WebGL écrit à la main : aucune bibliothèque, aucun appel réseau. Un
   réseau d'entreprise qui filtre les CDN ne doit pas vider la page.
   Le relief est calculé dans le nuanceur, donc rien à recalculer par
   image côté JavaScript. Repli en canvas 2D si WebGL manque.
   ===================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("field");
  if (!canvas) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SPAN = 15;    // étendue du terrain
  var N    = 150;   // points par côté
  var FOG  = 0.118;

  function height(x, z) {
    var r = Math.sqrt(x * x + z * z);
    return (
      Math.sin(x * 0.34) * Math.cos(z * 0.29) * 0.92 +
      Math.sin(x * 0.17 + z * 0.21) * 0.62 +
      Math.cos(r * 0.30) * Math.exp(-r * 0.19) * 1.05 +
      Math.sin(z * 0.41 + 1.3) * 0.22
    );
  }

  /* ---------------------------------------------------------------
     Repli sans WebGL : mêmes points, même caméra, projetés à la main.
     Image fixe — le mouvement n'a d'intérêt que s'il est fluide.
     --------------------------------------------------------------- */
  function flat() {
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;

    function paint() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);

      // exactement la caméra du nuanceur, au repos
      var mvp = mul(
        perspective(38 * Math.PI / 180, w / h, 0.1, 120),
        mul(lookAt(0, 2.5, 7.6, 0, 0.25, 0), rotY(-0.3))
      );
      var scale = 0.028 * h * 0.5;

      ctx.fillStyle = "#fff";
      for (var n = 0; n < count; n++) {
        var x = pts[n * 3], y = pts[n * 3 + 1], z = pts[n * 3 + 2];
        var cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
        if (cw <= 0.1) continue;
        var cxv = mvp[0] * x + mvp[4] * y + mvp[8]  * z + mvp[12];
        var cyv = mvp[1] * x + mvp[5] * y + mvp[9]  * z + mvp[13];
        var px = (cxv / cw * 0.5 + 0.5) * w;
        var py = (1 - (cyv / cw * 0.5 + 0.5)) * h;
        if (px < -8 || px > w + 8 || py < -8 || py > h + 8) continue;
        var f = cw * FOG;                    // cw vaut la profondeur caméra
        var fog = Math.exp(-f * f);
        if (fog < 0.015) continue;
        ctx.globalAlpha = 0.88 * fog;
        var sz = Math.max(0.8, scale / cw);
        ctx.fillRect(px, py, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    paint();
    var timer = null;
    window.addEventListener("resize", function () {
      clearTimeout(timer);
      timer = setTimeout(paint, 150);
    });
  }

  /* ---------------------------------------------------------------
     Algèbre : juste ce qu'il faut, en colonnes majeures.
     --------------------------------------------------------------- */
  function perspective(fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  // up est toujours (0, 1, 0) ici, ce qui simplifie les produits vectoriels
  function lookAt(ex, ey, ez, tx, ty, tz) {
    var zx = ex - tx, zy = ey - ty, zz = ez - tz;
    var l = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1;
    zx /= l; zy /= l; zz /= l;

    var xx = zz, xy = 0, xz = -zx;                 // cross((0,1,0), z)
    l = Math.sqrt(xx * xx + xz * xz) || 1;
    xx /= l; xz /= l;

    var yx = zy * xz - zz * xy;                    // cross(z, x)
    var yy = zz * xx - zx * xz;
    var yz = zx * xy - zy * xx;

    return new Float32Array([
      xx, yx, zx, 0,
      xy, yy, zy, 0,
      xz, yz, zz, 0,
      -(xx * ex + xy * ey + xz * ez),
      -(yx * ex + yy * ey + yz * ez),
      -(zx * ex + zy * ey + zz * ez), 1
    ]);
  }

  function rotY(a) {
    var c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
  }

  function mul(a, b) {                              // a * b
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) {
      for (var r = 0; r < 4; r++) {
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] +
                       a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
    }
    return o;
  }

  /* ---- la surface ---- */
  var count = N * N;
  var pts  = new Float32Array(count * 3);
  var seed = new Float32Array(count);

  // Un réseau parfaitement régulier moire dès qu'on le regarde en rasance.
  // On décale donc chaque point d'une fraction du pas : l'échantillonnage
  // devient irrégulier et la surface lit comme un nuage de points mesurés.
  var step = SPAN / (N - 1);
  var rnd = (function (s) {
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  })(20260218);

  var k = 0;
  for (var i = 0; i < N; i++) {
    for (var j = 0; j < N; j++) {
      var x = (i / (N - 1) - 0.5) * SPAN + (rnd() - 0.5) * step * 1.35;
      var z = (j / (N - 1) - 0.5) * SPAN + (rnd() - 0.5) * step * 1.35;
      pts[k * 3] = x;
      pts[k * 3 + 1] = height(x, z);
      pts[k * 3 + 2] = z;
      seed[k] = (x + z) * 0.42;
      k++;
    }
  }

  /* ---------------------------------------------------------------
     WebGL
     --------------------------------------------------------------- */
  var gl = null;
  try {
    var opts = { antialias: true, alpha: false, powerPreference: "low-power" };
    gl = canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
  } catch (e) { gl = null; }
  if (!gl) { flat(); return; }

  var VERT = [
    "attribute vec3 aPos;",
    "attribute float aSeed;",
    "uniform mat4 uProj, uView;",
    "uniform float uAmp, uTime, uScale, uFog;",
    "varying float vFog;",
    "void main(){",
    "  float wave = sin(uTime * 0.52 + aSeed) * 0.07;",
    "  vec3 p = vec3(aPos.x, (aPos.y + wave) * uAmp, aPos.z);",
    "  vec4 v = uView * vec4(p, 1.0);",
    "  gl_Position = uProj * v;",
    "  float d = max(-v.z, 0.1);",
    "  gl_PointSize = max(uScale / d, 0.75);",
    "  float f = d * uFog;",
    "  vFog = exp(-f * f);",
    "}"
  ].join("\n");

  var FRAG = [
    "precision mediump float;",
    "varying float vFog;",
    "void main(){",
    "  gl_FragColor = vec4(1.0, 1.0, 1.0, 0.88 * vFog);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { flat(); return; }

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { flat(); return; }
  gl.useProgram(prog);

  var aPos = gl.getAttribLocation(prog, "aPos");
  var bufP = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufP);
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

  var aSeed = gl.getAttribLocation(prog, "aSeed");
  var bufS = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufS);
  gl.bufferData(gl.ARRAY_BUFFER, seed, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, 1, gl.FLOAT, false, 0, 0);

  var uProj  = gl.getUniformLocation(prog, "uProj");
  var uView  = gl.getUniformLocation(prog, "uView");
  var uAmp   = gl.getUniformLocation(prog, "uAmp");
  var uTime  = gl.getUniformLocation(prog, "uTime");
  var uScale = gl.getUniformLocation(prog, "uScale");
  var uFog   = gl.getUniformLocation(prog, "uFog");

  gl.clearColor(0, 0, 0, 1);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1f(uFog, FOG);

  /* ---- état ---- */
  var t0 = performance.now();
  var scroll = 0, mx = 0, my = 0, tx = 0, ty = 0;
  var visible = true, alive = true;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniformMatrix4fv(uProj, false,
      perspective(38 * Math.PI / 180, w / h, 0.1, 120));
    gl.uniform1f(uScale, 0.028 * canvas.height * 0.5);
  }

  function onScroll() {
    var box = canvas.parentElement.getBoundingClientRect();
    scroll = Math.max(0, Math.min(1, -box.top / Math.max(1, box.height)));
  }

  function ease(x) { return 1 - Math.pow(1 - x, 3); }

  function frame(now) {
    if (!alive) return;
    requestAnimationFrame(frame);
    if (!visible) return;

    var t = (now - t0) / 1000;
    var rise = reduced ? 1 : ease(Math.min(t / 1.9, 1));

    mx += (tx - mx) * 0.045;
    my += (ty - my) * 0.045;

    var view = mul(
      lookAt(mx * 0.9, 2.5 + scroll * 3.4 + my * 0.5, 7.6 - scroll * 0.9,
             0, 0.25 - scroll * 0.25, 0),
      rotY(reduced ? -0.3 : -0.38 + t * 0.021)
    );

    gl.uniformMatrix4fv(uView, false, view);
    gl.uniform1f(uAmp, rise * (1 - scroll * 0.92));
    gl.uniform1f(uTime, reduced ? 0 : t);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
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

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; },
      { threshold: 0 }).observe(canvas.parentElement);
  }

  // contexte perdu (veille, bascule de carte graphique) : on repasse en 2D
  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    alive = false;
    flat();
  });

  requestAnimationFrame(frame);
})();
