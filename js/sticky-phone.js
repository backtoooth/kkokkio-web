/* 4번 '이렇게 써요': 폰은 고정되고, 스크롤에 따라 문장과 앱 화면이 이어져요.
   화면 순서: 홈(기상 시간 강조) → 미션 시작 → 미션 안내(3·2·1) → 촬영 → 미션 성공 팝업 → 인증 완료 홈. 화면 사이 움직임은 css의 [data-app]이 그려요 */
(function () {
  const APP = [
    [0, 'home'],
    [0.17, 'splash'],
    [0.28, 'guide'],
    [0.46, 'cam'],
    [0.59, 'popup'],
    [0.78, 'success'],
  ];
  const COUNT = [
    [0.28, 3],
    [0.35, 2],
    [0.405, 1],
  ];
  const WAKE = [0.026, 0.12]; // 홈에서 기상 시간을 잠깐 강조하는 구간
  const pick = (list, p) => list.reduce((v, [at, x]) => (p >= at ? x : v), list[0][1]);
  // 성공 팝업은 아무리 빨리 스크롤해도 이만큼은 보여준 뒤 완료 홈으로 넘어가요
  const HOLD = 3000;
  let popupAt = 0,
    wait = 0;
  let lines,
    num,
    last = -1;
  function show(el, app) {
    if (el.dataset.app === app) return;
    const prev = el.dataset.app;
    el.dataset.app = app;
    if (app === 'popup' && prev !== 'success') popupAt = performance.now();
    for (const fn of KK.handlers['how-app'] || []) fn(app, prev);
  }
  KK.on('how', (el, { p, x }) => {
    lines ||= [...el.querySelectorAll('.how-line')];
    num ||= el.querySelector('.gnum');
    const app = pick(APP, p),
      n = String(pick(COUNT, p));
    clearTimeout(wait);
    if (app === 'success' && el.dataset.app !== 'success' && x < 1) {
      show(el, 'popup');
      wait = setTimeout(show, Math.max(0, popupAt + HOLD - performance.now()), el, 'success');
    } else show(el, app);
    el.classList.toggle('is-wake', p >= WAKE[0] && p < WAKE[1]);
    if (num.textContent !== n) {
      num.textContent = n;
      num.classList.remove('tick');
      void num.offsetWidth;
      num.classList.add('tick');
    }
    const step = app === 'home' ? 0 : app === 'splash' || app === 'guide' ? 1 : 2;
    if (step === last) return;
    last = step;
    el.dataset.step = step;
    lines.forEach((l, i) => {
      l.classList.toggle('is-lit', i === step);
      l.classList.toggle('is-past', i < step);
    });
  });
})();
