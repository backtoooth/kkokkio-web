/* 4번 '이렇게 써요': 폰은 고정되고, 문장이 하나씩 켜질 때마다 폰 화면과 아이콘이 바뀌어요 */
(function () {
  let cache;
  KK.on('how', (el, { p }) => {
    cache ||= {
      lines: [...el.querySelectorAll('.how-line')],
      screens: [...el.querySelectorAll('.phone-screen')],
      icons: [...el.querySelectorAll('.hi')],
      last: -1,
    };
    const step = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
    if (step === cache.last) return;
    cache.last = step;
    el.dataset.step = step;
    cache.lines.forEach((l, i) => l.classList.toggle('is-lit', i <= step));
    cache.screens.forEach((s, i) => s.classList.toggle('is-active', i === step));
    cache.icons.forEach((ic) => ic.classList.toggle('is-active', Number(ic.dataset.for) === step));
  });
})();
