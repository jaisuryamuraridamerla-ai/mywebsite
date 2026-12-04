(() => {
  /* ---------- Device checks: decide how heavy the experience should be ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = innerWidth < 768;
  const lowEnd = (navigator.hardwareConcurrency || 4) < 4 || (navigator.deviceMemory || 4) < 4;
  const lite = mobile || lowEnd; // lite = fewer particles, no antialiasing, lower pixel ratio

  /* ---------- Kinetic typography: split text into letters ---------- */
  document.querySelectorAll('[data-split]').forEach(el => {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = [...text]
      .map(c => (c === ' ' ? ' ' : `<span class="ch" aria-hidden="true">${c}</span>`))
      .join('');
  });

  /* ---------- GSAP: intro, scroll reveals, parallax ---------- */
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);

    // Opening sequence: letters rise and un-rotate, then the subline fades in
    gsap.from('.ch', { yPercent: 70, opacity: 0, rotateX: -80, duration: 1.3, ease: 'expo.out', stagger: 0.045, delay: 0.3 });
    gsap.from(['.sub', '.cue'], { opacity: 0, y: 20, duration: 1.2, delay: 1.5, stagger: 0.2 });

    // Hero copy drifts up and fades as you leave the hero
    gsap.to('.hero-copy', {
      yPercent: -30, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Kinetic band slides sideways with scroll
    gsap.fromTo('.band span', { xPercent: 0 }, {
      xPercent: -45, ease: 'none',
      scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    });

    // Movie-style fade-ins for headings and blocks
    gsap.set('.reveal', { opacity: 0, y: 40 });
    ScrollTrigger.batch('.reveal', {
      start: 'top 88%', once: true,
      onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out' })
    });
  }

  /* ---------- 3D tilt + light-follow on cards (mouse devices only) ---------- */
  if (matchMedia('(hover: hover)').matches && !reduce) {
    document.querySelectorAll('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(800px) rotateY(${(x - 0.5) * 12}deg) rotateX(${(0.5 - y) * 12}deg)`;
        card.style.setProperty('--mx', x * 100 + '%');
        card.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  /* ---------- Three.js: an atom (nucleus + orbiting electrons) ---------- */
  const canvas = document.getElementById('bg');
  if (!window.THREE) { canvas.style.display = 'none'; return; } // CDN blocked: page still works

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'low-power' });
  } catch (e) { canvas.style.display = 'none'; return; }   // no WebGL: graceful fallback
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 1.25 : 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 6;

  const ION = 0x7aa2ff, COPPER = 0xe0a872;
  const atom = new THREE.Group();
  scene.add(atom);

  // Nucleus: wireframe shell + glowing core
  atom.add(new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.1, 1),
    new THREE.MeshBasicMaterial({ color: ION, wireframe: true, transparent: true, opacity: 0.6 })
  ));
  atom.add(new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 24), new THREE.MeshBasicMaterial({ color: COPPER })));

  // Three tilted orbit rings, each with one electron on a rotating pivot
  const pivots = [];
  for (let i = 0; i < 3; i++) {
    const radius = 2 + i * 0.45;
    const orbit = new THREE.Group();
    orbit.rotation.set(i * 1.05, i * 0.6, i * 0.4);
    orbit.add(new THREE.Mesh(
      new THREE.TorusGeometry(radius, 0.006, 8, 160),
      new THREE.MeshBasicMaterial({ color: 0xaeb8c6, transparent: true, opacity: 0.45 })
    ));
    const pivot = new THREE.Object3D();
    const electron = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: COPPER }));
    electron.position.x = radius;
    pivot.add(electron);
    orbit.add(pivot);
    pivots.push({ pivot, speed: 0.6 + i * 0.35 });
    atom.add(orbit);
  }

  // Particle field around the atom
  const N = lite ? 450 : 1400;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 5 + Math.random() * 10, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xaeb8c6, size: 0.03, transparent: true, opacity: 0.6 }));
  scene.add(dust);

  // Mouse (or touch) + scroll state, smoothed each frame
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', e => {
    mouse.tx = (e.clientX / innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    const p = Math.min(scrollY / innerHeight, 3); // scroll progress in "screens"

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    // Atom turns toward the cursor and spins with scroll
    atom.rotation.y = mouse.x * 0.6 + t * 0.12 + p * 0.9;
    atom.rotation.x = mouse.y * 0.4 + p * 0.3;
    pivots.forEach(o => { o.pivot.rotation.z = t * o.speed; });

    // Hero: atom sits right on desktop, then glides to center and recedes as you scroll
    atom.position.x = (mobile ? 0 : 1.9) * Math.max(0, 1 - p * 0.8);
    atom.position.y = mobile ? 1.2 * Math.max(0, 1 - p) : 0;
    camera.position.z = 6 + p * 1.2;
    dust.rotation.y = t * 0.02 + p * 0.3;
    dust.position.y = p * 0.8;
    canvas.style.opacity = Math.max(0.3, 1 - p * 0.35);

    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(frame);
  }
  frame(); // reduced motion: draws one still frame; otherwise loops
})();
