/* 상단 로고: 커서를 올리면(휴대폰에서는 누르면) 꼬 → 끼 → 오 순서로 폴짝 뛰고,
   '오'의 시곗바늘이 돈 다음 알람처럼 울려요. 움직이는 동안 다시 올려도 처음부터 겹쳐 나오지 않아요 */
(function () {
  const logo = document.querySelector('.site-header .logo'),
    clock = logo.querySelector('.logo-clock');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !logo.animate) return;
  const letters = [...logo.querySelectorAll('g')];
  const HOP = 620,
    GAP = 120; // 한 글자가 뛰는 시간, 글자 사이 간격 (ms)
  const SPIN = [GAP * 2 + 200, 900],
    RING = [SPIN[0] + SPIN[1] - 60, 760]; // 시계가 도는 시간, 울리는 시간 [시작, 길이]
  // 시곗바늘은 뚫린 모양이라, 도는 동안 바늘 자리를 매번 다시 계산해서 그려요
  const [face, hands] = [clock.dataset.face, clock.dataset.hands];
  const points = hands.split(' ').map((q) => q.split(',').map(Number)),
    X = 115.3,
    Y = 16.9,
    rest = clock.getAttribute('d');
  let playing = false;

  function play() {
    if (playing) return;
    playing = true;
    letters.forEach((g, i) =>
      g.animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.1, .8)', offset: 0.18, easing: 'cubic-bezier(.2, .8, .3, 1)' },
          { transform: 'translateY(-22%) scale(.92, 1.14)', offset: 0.45, easing: 'cubic-bezier(.6, 0, .8, .4)' },
          { transform: 'scale(1.09, .86)', offset: 0.7, easing: 'ease-out' },
          { transform: 'scale(.98, 1.04)', offset: 0.86 },
          { transform: 'none' },
        ],
        { duration: HOP, delay: GAP * i, easing: 'ease-out' },
      ),
    );
    letters[2].animate(
      [0, -9, 9, -8, 8, -6, 6, -4, 3, 0].map((a) => ({ transform: `rotate(${a}deg)` })),
      { duration: RING[1], delay: RING[0] },
    ).onfinish = () => {
      playing = false;
    };
    let start = 0;
    requestAnimationFrame(function spin(now) {
      start ||= now;
      const t = (now - start - SPIN[0]) / SPIN[1];
      if (t >= 1) {
        clock.setAttribute('d', rest);
        return;
      }
      if (t > 0) {
        const a = 4 * Math.PI * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2),
          c = Math.cos(a),
          s = Math.sin(a);
        clock.setAttribute(
          'd',
          face +
            'M' +
            points
              .map(
                ([x, y]) =>
                  `${(X + (x - X) * c - (y - Y) * s).toFixed(2)} ${(Y + (x - X) * s + (y - Y) * c).toFixed(2)}`,
              )
              .join('L') +
            'Z',
        );
      }
      requestAnimationFrame(spin);
    });
  }

  logo.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') play();
  });
  logo.addEventListener('click', play);
})();
