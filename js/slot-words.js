/* 1번 '다짐': 빈 화면에서 시작해, 스크롤하면 한 줄씩 흐릿하게 나타나요
   순서: 첫 줄(새해·방학·내일만 바뀌고 '부터는'은 고정) + 아래 이미지 상자 → 상자가 접히고 '일찍 일어나서' → '…해야지' 목록이 저절로 굴러가고(word-roll.js) '뭐라도 해야지!'에서 멈춤 */
(function () {
  // 단어 하나가 머무는 스크롤 길이의 비율. 숫자가 클수록 오래 머물러요
  const STAY_EMPTY = 0.5;
  const STAY_WHEN = 2;
  const STAY_FIXED = 1;
  const BOX_DELAY = 0.3; // '새해' 글자가 나온 뒤 상자가 열리기 시작할 때까지의 길이
  const BOX_OPEN = 1.1; // 상자가 열리는 길이 ('새해'가 이만큼 더 머물러요)
  const BOX_FOLD = 0.9; // 상자가 접히는 길이
  const STAY_ROLL = 1.2; // 목록이 굴러가는 동안의 스크롤 길이. 굴러가는 속도와는 상관없어요
  const STAY_FINAL = 2;

  /* 아무리 빠르게 스크롤해도 장면마다 최소한 이만큼(초)은 보여줘요. 숫자가 클수록 천천히 넘어가요 */
  const MIN_EMPTY = 0.1;
  const MIN_WHEN = 0.95;
  const MIN_BOX = 0.75; // '새해'에 더해지는, 상자가 열리는 시간
  const MIN_FOLD = 0.45;
  const MIN_FIXED = 0.65;
  const MIN_ROLL = 0.2;
  const MIN_FINAL = 1.4;
  const BACK_SPEED = 2; // 위로 되돌릴 때는 이 배수만큼 빨라요
  const LEAD = 0.5; // 휠 스크롤이 화면보다 앞서갈 수 있는 거리 (화면 높이의 배수)

  const setActive = (list, idx) => list.forEach((el, i) => el.classList.toggle('is-active', i === idx));

  /* 상자가 열리는 모양. toss.im '온오프라인 경계 없이' 상자와 같은 단계예요
     1) 가는 세로 막대로 서고 2) 조금 도톰해진 뒤 3) 좌우로 활짝 열려요. 스크롤을 되돌리면 그대로 되감겨요
     toss 값: 너비 0→195→229→화면 전체(1440 기준), 높이 0→666→698→782. 우리는 마지막 크기를 100%로 맞춰요 */
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const easeOut = (x) => 1 - (1 - x) ** 2;
  const seg = (t, start, len, a, b) => a + (b - a) * easeOut(clamp((t - start) / len));
  function drawBox(open) {
    const t = 1.6 * open;
    const w =
      t <= 0.63
        ? seg(t, 0, 0.63, 0, 195 / 1440)
        : t <= 1
          ? seg(t, 0.63, 0.37, 195 / 1440, 229 / 1440)
          : seg(t, 1, 0.6, 229 / 1440, 1);
    const h =
      t <= 0.63
        ? seg(t, 0, 0.63, 0, 666 / 782)
        : t <= 1
          ? seg(t, 0.63, 0.37, 666 / 782, 698 / 782)
          : seg(t, 1, 0.34, 698 / 782, 1);
    const round = seg(t, 0, 0.63, 10, 28);
    c.imageBox.style.clipPath = `inset(${(1 - h) * 50}% ${(1 - w) * 50}% round ${round}px)`;
    c.imageBox.style.visibility = open > 0 ? 'visible' : 'hidden';
  }

  let c;
  function setup(el) {
    const all = (sel) => [...el.querySelectorAll(sel)];
    c = {
      box: el.querySelector('.resolve'),
      when: all('[data-slot="when"] span'),
      suffix: el.querySelector('.when-suffix'),
      fixed: el.querySelector('.resolve-fixed .dimmable'),
      roll: KK.wordRoll(el.querySelector('.resolve')),
      imageBox: el.querySelector('.when-box-in'),
      whenImages: all('[data-images="when"] img'),
      steps: [],
      last: -1,
    };
    const lastWhen = c.when.length - 1;
    // -1은 아직 아무것도 나타나지 않은 상태예요
    c.steps.push({ when: -1, fixed: false, stay: STAY_EMPTY, min: MIN_EMPTY });
    c.when.forEach((_, i) =>
      c.steps.push({
        when: i,
        fixed: false,
        stay: STAY_WHEN + (i === 0 ? BOX_DELAY + BOX_OPEN : 0),
        min: MIN_WHEN + (i === 0 ? MIN_BOX : 0),
      }),
    );
    c.steps.push({ when: lastWhen, fixed: false, stay: BOX_FOLD * 0.85, min: MIN_FOLD }); // 상자가 거의 접힐 때 둘째 줄이 나와요
    c.steps.push({ when: lastWhen, fixed: true, stay: STAY_FIXED, min: MIN_FIXED });
    c.steps.push({ when: lastWhen, fixed: true, roll: true, stay: STAY_ROLL, min: MIN_ROLL });
    c.steps.push({ when: lastWhen, fixed: true, roll: true, stay: STAY_FINAL, min: MIN_FINAL });
    const total = c.steps.reduce((sum, s) => sum + s.stay, 0);
    let acc = 0;
    c.steps.forEach((s) => {
      s.from = acc / total;
      s.speed = s.stay / total / s.min;
      acc += s.stay;
    });
    c.finalFrom = c.steps[c.steps.length - 1].from;
    c.openFrom = c.steps[1].from + BOX_DELAY / total;
    c.openLen = BOX_OPEN / total;
    c.foldFrom = c.steps[c.when.length + 1].from;
    c.foldLen = BOX_FOLD / total;
  }

  // goal: 실제 스크롤 위치, shown: 화면에 보여주는 위치. shown이 제한 속도로 goal을 따라가요
  let goal = 0,
    shown = null,
    raf = 0,
    time = 0,
    scene;

  const stepAt = (p) => {
    let i = 0;
    while (i < c.steps.length - 1 && p >= c.steps[i + 1].from) i++;
    return i;
  };

  // 목록이 다 굴러가기 전에는 마지막 장면으로 넘어가지 않아요
  const target = () => (c.roll.done ? goal : Math.min(goal, c.finalFrom));

  function follow(now) {
    const dt = Math.min(0.05, (now - time) / 1000);
    time = now;
    const max = c.steps[stepAt(shown)].speed * dt;
    const to = target();
    shown = to > shown ? Math.min(to, shown + max) : Math.max(to, shown - max * BACK_SPEED);
    draw(shown);
    if (c.roll.rolling) c.roll.tick(dt);
    raf = shown === target() && !c.roll.rolling ? 0 : requestAnimationFrame(follow);
  }

  KK.on('resolve', (el, { p, x }) => {
    if (!c) {
      setup(el);
      scene = el;
    }
    c.box.classList.toggle('is-leaving', x > 0.4);
    goal = p;
    // 처음 열었을 때와, 버튼을 눌러 이 장면을 지나쳤을 때는 바로 맞춰요
    if (shown === null || x >= 0.95) {
      shown = goal;
      draw(shown);
      if (shown >= c.finalFrom) c.roll.finish();
      if (!c.roll.rolling) return;
    }
    if (!raf && (shown !== goal || c.roll.rolling)) {
      time = performance.now();
      raf = requestAnimationFrame(follow);
    }
  });

  /* 휠이 갈 수 있는 가장 먼 위치. 단어를 다 보여주기 전에 다음 장면으로 넘어가지 않게 해요 */
  KK.limits.push(() => {
    if (!c || goal >= 1 || shown >= 0.999) return Infinity;
    const vh = window.innerHeight;
    return scene.offsetTop + shown * (scene.offsetHeight - vh) + LEAD * vh;
  });

  function draw(p) {
    drawBox(Math.min(clamp((p - c.openFrom) / c.openLen), 1 - clamp((p - c.foldFrom) / c.foldLen)));

    const idx = stepAt(p);
    if (idx === c.last) return;
    c.last = idx;
    const { when, fixed, roll } = c.steps[idx];
    setActive(c.when, when);
    c.imageBox.classList.toggle('is-shown', when >= 0);
    setActive(c.whenImages, when);
    c.suffix.classList.toggle('is-active', when >= 0); // '부터는'은 한 번 나타나면 그대로 있어요
    c.fixed.classList.toggle('is-active', fixed);
    if (roll) c.roll.start();
    else c.roll.reset();
  }
})();
