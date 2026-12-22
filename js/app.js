/* 시작: 부드러운 스크롤(Lenis)을 켜고 장면 엔진을 돌려요 */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  KK.start();

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on('scroll', KK.update);
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } else {
    window.addEventListener('scroll', () => requestAnimationFrame(KK.update), { passive: true });
  }
})();
