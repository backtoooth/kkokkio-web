/* 마지막 섹션의 🔥: 평소엔 살랑살랑 타오르고, 커서를 올리거나 누르면 확 커지며 작은 불꽃이 튀어요 */
(function () {
  const fire = document.querySelector('.fire'),
    img = fire.querySelector('img');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  function burst() {
    const now = performance.now();
    if (reduce.matches || now - last < 260) return;
    last = now;
    img.animate(
      [
        { transform: 'none' },
        { transform: 'scale(1.18, .78)', offset: 0.16 },
        { transform: 'scale(1.3, 1.62) rotate(-5deg)', offset: 0.42 },
        { transform: 'scale(1.12, 1.16) rotate(4deg)', offset: 0.7 },
        { transform: 'none' },
      ],
      { duration: 720, easing: 'ease-out' },
    );
    for (let i = 0; i < 9; i++) {
      const s = img.cloneNode();
      s.alt = '';
      s.className = 'fire-spark';
      fire.append(s);
      const x = (i - 4) * 0.24 + (Math.random() - 0.5) * 0.3,
        y = -(1 + Math.random() * 0.95),
        size = 0.2 + Math.random() * 0.22,
        turn = x * 28;
      s.animate(
        [
          { transform: `translate(0, 0) scale(${size * 0.5})`, opacity: 0 },
          {
            transform: `translate(${x * 0.7}em, ${y * 0.6}em) scale(${size}) rotate(${turn}deg)`,
            opacity: 1,
            offset: 0.3,
          },
          { transform: `translate(${x * 1.25}em, ${y}em) scale(${size * 0.25}) rotate(${turn * 2}deg)`, opacity: 0 },
        ],
        {
          duration: 650 + Math.random() * 400,
          delay: 90 + Math.random() * 110,
          easing: 'cubic-bezier(.2, .7, .4, 1)',
          fill: 'backwards',
        },
      ).onfinish = () => s.remove();
    }
  }
  fire.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') burst();
  });
  fire.addEventListener('click', burst);
  // 화면에 들어오면 한 번 먼저 타올라서 반응한다는 걸 알려줘요
  let timer = 0;
  new IntersectionObserver(
    ([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting) timer = setTimeout(burst, 1100);
    },
    { threshold: 1 },
  ).observe(fire);
})();
