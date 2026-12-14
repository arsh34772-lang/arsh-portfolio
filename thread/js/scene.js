/* The Thread — one gold filament, morphed by scroll. three.js, vendored locally. */
(function () {
  'use strict';

  var canvas = document.getElementById('scene');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function bail() {
    document.body.classList.add('no-motion');
    window.ThreadScene = { setProgress: function () {}, resize: function () {} };
  }
  if (!canvas || reduce || !window.THREE) { bail(); return; }

  var small = window.innerWidth < 768;
  var DPR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

  var renderer;
  try {
    /* hand three an existing WebGL1 context: stops it probing webgl2 first,
       which logs a harmless "existing context of a different type" warning */
    var attrs = { alpha: true, antialias: !small, depth: true, premultipliedAlpha: true };
    var ctx = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
    if (!ctx) { bail(); return; }
    /* pass the context only: three reuses context.canvas and never probes webgl2 */
    renderer = new THREE.WebGLRenderer({ context: ctx, alpha: true, antialias: !small });
    renderer.setPixelRatio(DPR);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  } catch (e) { bail(); return; }

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x060606, 7, 21);

  var camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 7);

  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  var key = new THREE.DirectionalLight(0xfff2cc, 1.9); key.position.set(-3, 4, 6); scene.add(key);
  var rim = new THREE.DirectionalLight(0xF3C64F, 1.5); rim.position.set(4, -3, 2); scene.add(rim);
  var back = new THREE.PointLight(0xF3C64F, 2.2, 16); back.position.set(0, 0, -4); scene.add(back);

  /* five keyframed shapes, seven control points each */
  var STATES = [
    [[-2.2,1.4,-0.6],[1.4,1.8,0.8],[-1.6,-1.2,-1.2],[2.2,-1.6,0.9],[-2.4,-0.4,0.4],[1.0,0.6,-1.4],[2.0,-0.2,1.2]],
    [[-0.6,0.5,0],[0.3,0.9,0.4],[-0.2,-0.3,-0.5],[0.7,-0.6,0.3],[-0.5,-0.7,-0.2],[0.2,0.4,0.6],[0.5,-0.2,-0.4]],
    [[-2.6,-1.5,0],[-1.6,-0.9,0.2],[-0.6,-0.3,0.3],[0.2,0.2,0.2],[1.1,0.7,0],[2.0,1.2,-0.2],[2.8,1.7,-0.4]],
    [[-4.2,0.6,-1.2],[-2.8,-0.4,-0.8],[-1.4,0.3,-0.4],[0,0,-0.2],[1.4,-0.3,0],[2.8,0.4,0.4],[4.2,-0.2,0.8]],
    [[0,1.5,0],[1.3,0.9,-0.2],[1.6,-0.4,-0.3],[0,-1.4,-0.2],[-1.6,-0.4,-0.1],[-1.3,0.9,0.1],[0,1.5,0.1]]
  ];

  var SEG = small ? 110 : 200, RAD = 7, RADIUS = 0.055;
  var pts = [];
  for (var i = 0; i < 7; i++) pts.push(new THREE.Vector3());

  var material = new THREE.MeshStandardMaterial({
    color: 0xF3C64F, metalness: 0.86, roughness: 0.24,
    emissive: 0x2A1E00, emissiveIntensity: 1
  });

  var mesh = null;
  var lastBuilt = -1;

  function build(p) {
    var n = STATES.length - 1;
    var t = Math.min(0.9999, Math.max(0, p)) * n;
    var i0 = Math.floor(t), f = t - i0;
    var A = STATES[i0], B = STATES[Math.min(i0 + 1, n)];
    var e = f * f * (3 - 2 * f); /* smoothstep, so shapes settle rather than slide */
    for (var k = 0; k < 7; k++) {
      pts[k].set(
        A[k][0] + (B[k][0] - A[k][0]) * e,
        A[k][1] + (B[k][1] - A[k][1]) * e,
        A[k][2] + (B[k][2] - A[k][2]) * e
      );
    }
    var curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
    var geo = new THREE.TubeGeometry(curve, SEG, RADIUS, RAD, false);
    if (mesh) { scene.remove(mesh); mesh.geometry.dispose(); }
    mesh = new THREE.Mesh(geo, material);
    scene.add(mesh);
    lastBuilt = p;
  }

  /* dust: cheap atmosphere, no textures */
  var COUNT = small ? 110 : 260;
  var pos = new Float32Array(COUNT * 3);
  for (var d = 0; d < COUNT; d++) {
    pos[d * 3] = (Math.random() - 0.5) * 16;
    pos[d * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[d * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
  }
  var dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    color: 0xF3C64F, size: 0.022, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
  }));
  scene.add(dust);

  var progress = 0, target = 0, raf = 0, running = false;

  function frame() {
    raf = requestAnimationFrame(frame);
    progress += (target - progress) * 0.09;
    if (Math.abs(target - progress) < 0.0004) progress = target;

    if (Math.abs(progress - lastBuilt) > 0.006) build(progress);

    var p = progress;
    camera.position.z = 7 - p * 2.6;
    camera.position.x = Math.sin(p * Math.PI * 1.1) * 0.7;
    camera.position.y = Math.cos(p * Math.PI * 0.9) * 0.5 - 0.15;
    camera.lookAt(0, 0, 0);

    if (mesh) {
      mesh.rotation.z = Math.sin(p * Math.PI) * 0.16;
      /* hero: hold the filament to the right of the headline, then centre it */
      mesh.position.x = (1 - Math.min(1, p * 2.6)) * 1.5;
      mesh.position.y = (1 - Math.min(1, p * 2.6)) * -0.25;
    }
    dust.rotation.y = p * 0.5;
    dust.position.z = p * 1.2;

    renderer.render(scene, camera);
  }

  function start() { if (!running) { running = true; frame(); } }

  build(0);
  renderer.render(scene, camera);
  start();

  window.ThreadScene = {
    setProgress: function (v) { target = Math.max(0, Math.min(1, v)); },
    resize: function () {
      var w = window.innerWidth, h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2));
      renderer.setSize(w, h, false);
    }
  };

  window.addEventListener('resize', function () { window.ThreadScene.resize(); }, { passive: true });
})();
