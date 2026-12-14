/* scroll wiring: the film drives the thread; the thread drives nothing else */
(function () {
  'use strict';

  var noMotion = document.body.classList.contains('no-motion') ||
                 window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (noMotion || !window.gsap || !window.ScrollTrigger) {
    document.body.classList.add('no-motion');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  var T = window.ThreadScene;

  /* 1. whole-page progress → the filament morphs */
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: function (self) { T.setProgress(self.progress); }
  });

  /* 2. chapters: a bounded entrance, nothing pinned */
  gsap.utils.toArray('.ch__in, .hero h1, .hero__sub, .end h2, .cta').forEach(function (el) {
    gsap.from(el, {
      y: 26, opacity: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  /* 3. keep the pinned numbers honest after a resize or a font swap */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
