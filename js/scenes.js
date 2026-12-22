/* 스크롤 장면 엔진
   [data-scene] 섹션마다 스크롤 진행도를 계산해서 CSS 변수로 넣어요.
   --e: 섹션이 화면에 들어오는 동안 0→1
   --p: 섹션이 화면에 고정된 동안 0→1
   x: 고정이 끝나고 섹션이 위로 빠져나가는 동안 0→1 (JS에만 넘겨요)
   [data-at="p:0.4"] 요소는 진행도가 그 값을 넘으면 .on 이 붙어요. */
(function () {
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const KK = (window.KK = {
    handlers: {},
    on(name, fn) {
      (this.handlers[name] ||= []).push(fn);
    },
    update,
    /* 휠이 갈 수 있는 가장 먼 위치. 장면을 다 보여주기 전에 다음으로 넘어가지 않게 섹션들이 등록하고 app.js가 써요 */
    limits: [],
    wheelLimit() {
      return Math.min(Infinity, ...this.limits.map((f) => f()));
    },
  });
  let scenes = [];

  function collect() {
    scenes = [...document.querySelectorAll('[data-scene]')].map((el) => ({
      el,
      name: el.dataset.scene,
      marks: [...el.querySelectorAll('[data-at]')].map((m) => {
        const [key, val] = m.dataset.at.split(':');
        return { m, key, at: parseFloat(val), state: null };
      }),
      e: -1,
      p: -1,
      x: -1,
    }));
  }

  function update() {
    const vh = window.innerHeight;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      const e = clamp((vh - r.top) / vh);
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const x = clamp((vh - r.bottom) / vh);
      if (e === s.e && p === s.p && x === s.x) continue;
      s.e = e;
      s.p = p;
      s.x = x;
      s.el.style.setProperty('--e', e.toFixed(4));
      s.el.style.setProperty('--p', p.toFixed(4));
      for (const k of s.marks) {
        const on = (k.key === 'e' ? e : p) >= k.at;
        if (on !== k.state) {
          k.state = on;
          k.m.classList.toggle('on', on);
        }
      }
      for (const fn of KK.handlers[s.name] || []) fn(s.el, { e, p, x });
    }
  }

  KK.start = function () {
    collect();
    update();
  };
  window.addEventListener('resize', update);
})();
