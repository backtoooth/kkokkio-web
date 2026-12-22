/* 1번 '다짐'의 셋째 줄: '…해야지' 목록이 저절로 쭉 굴러가다가 마지막 '뭐라도 해야지!'에서 멈춰요
   스크롤은 시작만 시키고, 그다음은 시간에 따라 움직여요. 시작 시점은 slot-words.js가 정해요
   참고한 구성: codepen.io/jh3y/pen/MYgaaem */
(function () {
  const HOLD = 0.6; // 첫 단어를 보여주며 기다리는 시간(초)
  const ROLL = 3; // 굴러가는 시간(초). 숫자가 클수록 천천히 굴러가요
  const SPEED_UP = 0.15; // 전체 시간 중 빨라지는 구간의 비율
  const SLOW_DOWN = 0.5; // 전체 시간 중 느려지는 구간의 비율
  const FOCUS = 0.6; // 가운데를 지나는 단어의 진하기 (1이면 검은색)
  const NEAR = 0.3; // 바로 위아래 단어의 진하기
  const REACH_DOWN = 4; // 아래로 몇 칸까지 보일지
  const REACH_UP = 3; // 위로 몇 칸까지 보일지. 헤더와 겹치지 않게 해요
  const REACH_UP_NARROW = 2; // 좁은 화면에서는 바로 위에 앞 문장이 있어서 더 짧아요
  /* 시각 보정(글자 크기의 배수): '일'은 둥근 ㅇ만 왼쪽 선에 닿아서, 끝을 똑같이 맞추면 안으로 들어가 보여요
     그래서 '일찍'이 '내일'보다 이만큼 왼쪽으로 나가요. 숫자가 클수록 더 나가요 */
  const OPTICAL = 0.043;

  // 서서히 빨라졌다가, 길게 느려지며 멈춰요
  const V = 1 / (1 - SPEED_UP / 2 - SLOW_DOWN / 2);
  const ease = (t) => {
    if (t < SPEED_UP) return (V * t * t) / (2 * SPEED_UP);
    if (t < 1 - SLOW_DOWN) return V * (t - SPEED_UP / 2);
    return 1 - (V * (1 - t) ** 2) / (2 * SLOW_DOWN);
  };

  KK.wordRoll = function (box) {
    const words = [...box.querySelectorAll('.roll span')];
    const before = box.querySelector('.resolve-fixed');
    const end = words.length - 1;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const narrow = window.matchMedia('(max-width: 760px)');
    let time = 0;
    let state = 'off'; // off → rolling → done

    // 글자마다 왼쪽 여백이 달라서, 상자가 아니라 눈에 보이는 획의 왼쪽 끝을 재요
    const pen = document.createElement('canvas').getContext('2d');
    const inkLeft = (el) => {
      const s = getComputedStyle(el);
      pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      return -pen.measureText(el.textContent.trim()[0]).actualBoundingBoxLeft;
    };
    const slot = box.querySelector('[data-slot="when"]');
    const lastWhen = slot.lastElementChild; // 나란히 놓일 때 첫 줄은 항상 마지막 단어(내일)예요

    // 앞 문장과 목록을 나란히 놓았을 때 가운데가 맞도록 폭을 재요
    const measure = () => {
      box.style.setProperty('--before-w', before.offsetWidth + 'px');
      const whenLeft = (slot.offsetWidth - lastWhen.offsetWidth) / 2 + inkLeft(lastWhen);
      const optical = OPTICAL * parseFloat(getComputedStyle(before).fontSize);
      box.style.setProperty('--when-shift', (inkLeft(before.firstElementChild) - whenLeft + optical).toFixed(2) + 'px');
      box.style.setProperty('--roll-w', Math.max(...words.map((w) => w.offsetWidth)) + 'px');
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);

    function place(pos) {
      const up = narrow.matches ? REACH_UP_NARROW : REACH_UP;
      words.forEach((w, i) => {
        const d = Math.abs(i - pos);
        const reach = i < pos ? up : REACH_DOWN;
        w.style.setProperty('--row', (i - pos).toFixed(3));
        w.style.opacity = (
          d < 1 ? FOCUS + (NEAR - FOCUS) * d : Math.max(0, NEAR * (1 - (d - 1) / (reach - 1)))
        ).toFixed(3);
      });
    }
    function set(next) {
      state = next;
      box.classList.toggle('is-rolling', next !== 'off');
      box.classList.toggle('is-final', next === 'done');
    }
    place(0);

    return {
      get rolling() {
        return state === 'rolling';
      },
      get done() {
        return state === 'done';
      },
      start() {
        if (state !== 'off') return;
        if (reduce) {
          this.finish();
          return;
        }
        time = 0;
        place(0);
        set('rolling');
      },
      finish() {
        if (state === 'done') return;
        place(end);
        set('done');
      },
      reset() {
        if (state !== 'off') set('off');
      },
      tick(dt) {
        time += dt;
        const t = Math.min(1, Math.max(0, (time - HOLD) / ROLL));
        place(ease(t) * end);
        if (t >= 1) set('done');
      },
    };
  };
})();
