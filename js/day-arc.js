/* 5번 아침 사진: 카드가 완만한 원호를 따라 오른쪽에서 왼쪽으로 지나가요 */
(function () {
  const box = document.querySelector('.day-cards'),
    cards = [...box.querySelectorAll('.day-card')];
  let e = 0,
    p = 0,
    m = null;
  function measure() {
    const vw = box.clientWidth,
      cw = cards[0].offsetWidth,
      ch = cards[0].offsetHeight;
    const R = Math.max(vw * 2.1, cw * 5.4); // 클수록 평평해요
    const step = cw + Math.min(20, Math.max(8, vw * 0.012)) + (cw * ch) / (2 * R); // 안쪽(아래) 모서리끼리 닿지 않게 벌려요
    const side = box.parentElement.querySelector('.day-title').offsetLeft;
    m = { vw, cw, R, step, side, track: step * (cards.length - 1) + cw };
  }
  function draw() {
    if (!m) measure();
    const t = Math.min(1, Math.max(0, (e - 0.5) * 0.5 + p));
    const left = m.vw - (m.side + m.track) * t;
    cards.forEach((c, i) => {
      const a = (left + i * m.step + m.cw / 2 - m.vw / 2) / m.R;
      c.style.transform = `translate3d(${(m.R * Math.sin(a)).toFixed(1)}px, ${(m.R * (1 - Math.cos(a))).toFixed(1)}px, 0) rotate(${a.toFixed(4)}rad)`;
    });
  }
  KK.on('day', (el, s) => {
    e = s.e;
    p = s.p;
    draw();
  });
  new ResizeObserver(() => {
    m = null;
    draw();
  }).observe(box);
})();
