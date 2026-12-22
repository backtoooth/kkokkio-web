/* 1번 '다짐': 스크롤하면 단어가 흐려지며 바뀌어요
   순서: 첫 줄 3개(새해·방학·내일) → '…해야지' → 마지막 '뭐라도 해야지!' 강조 */
(function () {
  // 단어 하나가 머무는 스크롤 길이의 비율. 숫자가 클수록 오래 머물러요
  const STAY_WHEN = 1.2;
  const STAY_WHAT = 0.8;
  const STAY_FINAL = 2;

  const setActive = (list, idx) => list.forEach((el, i) => el.classList.toggle('is-active', i === idx));

  let c;
  function setup(el) {
    const all = (sel) => [...el.querySelectorAll(sel)];
    c = {
      box: el.querySelector('.resolve'),
      when: all('[data-slot="when"] span'),
      what: all('[data-slot="what"] span'),
      whenIcons: all('[data-icons="when"] img'),
      whatIcons: all('[data-icons="what"] img'),
      steps: [],
      last: -1,
    };
    const lastWhen = c.when.length - 1;
    const lastWhat = c.what.length - 1;
    // 첫 줄이 먼저 끝까지 바뀌고, 그다음 셋째 줄이 바뀌어요
    c.when.forEach((_, i) => c.steps.push({ when: i, what: 0, stay: STAY_WHEN }));
    for (let i = 1; i <= lastWhat; i++) {
      c.steps.push({ when: lastWhen, what: i, stay: i === lastWhat ? STAY_FINAL : STAY_WHAT });
    }
    const total = c.steps.reduce((sum, s) => sum + s.stay, 0);
    let acc = 0;
    c.steps.forEach((s) => { s.from = acc / total; acc += s.stay; });
  }

  KK.on('resolve', (el, { p, x }) => {
    if (!c) setup(el);
    c.box.classList.toggle('is-leaving', x > 0.4);

    let idx = 0;
    while (idx < c.steps.length - 1 && p >= c.steps[idx + 1].from) idx++;
    if (idx === c.last) return;
    c.last = idx;
    const { when, what } = c.steps[idx];
    setActive(c.when, when);
    setActive(c.whenIcons, when);
    setActive(c.what, what);
    setActive(c.whatIcons, what);
    c.box.classList.toggle('is-final', what === c.what.length - 1);
  });
})();
