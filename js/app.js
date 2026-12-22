/* 시작: 부드러운 스크롤(Lenis)을 켜고 장면 엔진을 돌려요 */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  KK.start();

  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({
      lerp: 0.1,
      anchors: true,
      // 1·2번 장면에서 휠을 아주 빠르게 돌리면, 내용이 보이는 속도에 맞춰 천천히 내려가요
      virtualScroll: (d) => {
        if (d.event.type === 'wheel' && !d.event.ctrlKey && d.deltaY > 0) {
          d.deltaY = Math.max(0.01, Math.min(d.deltaY, KK.wheelLimit() - lenis.targetScroll));
        }
        return true;
      },
    });
    lenis.on('scroll', KK.update);
    const raf = (t) => {
      lenis.raf(t);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  } else {
    window.addEventListener('scroll', () => requestAnimationFrame(KK.update), { passive: true });
  }
})();
