/* 2번 '현실': '현실은...' → 일력이 나타남 → 1일, 2일 장이 차례로 찢겨 나감 → 3일에서 '작심삼일'이 서서히 나타나요
   스크롤이 장면을 하나씩 넘기고, 종이가 찢기는 움직임은 시간에 따라 저절로 이어져요 */
(function () {
  /* 장면이 시작되는 스크롤 위치(at, 0~1)와, 빠르게 스크롤해도 꼭 보여주는 시간(min, 초) */
  const STAGES = [
    { name: 'empty', at: 0, min: 0 },
    { name: 'title', at: 0.02, min: 0.8 }, // 현실은...
    { name: 'cal', at: 0.2, min: 1 }, // 일력 1일
    { name: 'tear1', at: 0.4, min: 0.75 }, // 1일 장이 찢김 → 2일
    { name: 'tear2', at: 0.58, min: 0.7 }, // 2일 장이 찢김 → 3일
    { name: 'word', at: 0.72, min: 1.4 }, // 작심삼일
  ];
  const TEAR = 0.7; // 한 장이 찢겨 버려지는 시간(초)
  const RIP = 0.24; // 그중 윗부분이 찢기는 데 쓰는 비율
  const BACK_SPEED = 2; // 위로 되돌릴 때는 이 배수만큼 빨라요
  const LEAD = 0.3; // 휠 스크롤이 화면보다 앞서갈 수 있는 거리 (화면 높이의 배수)

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAST = STAGES.length - 1;
  const clamp = (v) => Math.min(1, Math.max(0, v));

  const smooth = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };

  // 휘어지는 종이를 쓸 수 없을 때만 써요
  // u: 0 붙어 있음 → 오른쪽 위부터 한 번에 찢김 → 1 오른쪽 아래로 버려짐
  function drawPaper(s, u) {
    if (live) return;
    s.paper.style.visibility = u >= 1 ? 'hidden' : 'visible';
    const flying = u > 0 && u < 1;
    s.paper.classList.toggle('is-flying', flying);
    if (!flying) {
      s.paper.style.transform = '';
      return;
    }
    const rip = 1 - (1 - clamp(u / RIP)) ** 2,
      fall = clamp((u - RIP * 0.7) / (1 - RIP * 0.7));
    const h = window.innerHeight,
      w = s.paper.offsetWidth;
    const x = Math.min(h * 0.55, w * 1.3) * fall,
      y = h * (0.3 * fall + 0.85 * fall * fall) + w * 0.03 * rip;
    s.paper.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(7 * rip + 20 * fall).toFixed(2)}deg)`;
  }

  let live = null; // 휘어지는 종이 (js/calendar-paper.js)
  let c,
    goal = 0,
    stage = 0,
    held = 0,
    raf = 0,
    time = 0;

  function setup(el) {
    const papers = [1, 2].map((d) => ({ paper: el.querySelector(`.paper[data-day="${d}"]`), t: 0, to: 0 }));
    makeLive(el);
    c = { el, box: el.querySelector('.reality'), papers };
  }

  function apply(instant) {
    STAGES.forEach((s, i) => {
      if (i) c.box.classList.toggle('is-' + s.name, stage >= i);
    });
    c.papers.forEach((s, i) => {
      s.to = stage >= i + 3 ? 1 : 0;
      if (instant) {
        s.t = s.to;
        drawPaper(s, s.t);
      }
    });
  }

  /* 바람과 흔들림: 맨 윗장이 팔락이고 일력 전체가 고리에 매달려 흔들려요. 스크롤하면 바람이 세져요 */
  const swing = { a: 0, v: 0 };
  let wind = 0,
    lastY = 0,
    clock = 0,
    last = 0,
    loop = 0,
    seen = false;

  function makeLive(el) {
    const cal = el.querySelector('.cal');
    const imgs = [1, 2, 3].map((d) => cal.querySelector(`.paper[data-day="${d}"] img`));
    if (reduce || !KK.calendarPaper) return;
    Promise.all(imgs.map((i) => i.decode()))
      .then(() => {
        const paper = KK.calendarPaper(cal, imgs);
        if (!paper) return;
        cal.querySelector('.cal-bar').before(paper.canvas);
        cal.classList.add('is-live');
        paper.canvas.addEventListener('webglcontextlost', () => {
          cancelAnimationFrame(loop);
          loop = 0;
          live = null;
          paper.canvas.remove();
          cal.classList.remove('is-live');
          c.papers.forEach((s) => drawPaper(s, s.t));
        });
        live = Object.assign(paper, { cal });
        window.addEventListener('resize', () => {
          if (live) {
            live.resize();
            flutter(performance.now(), true);
          }
        });
        new IntersectionObserver(([e]) => {
          seen = e.isIntersecting;
          if (seen && !loop && live) {
            last = performance.now();
            lastY = window.scrollY;
            loop = requestAnimationFrame(flutter);
          }
        }).observe(el);
      })
      .catch(() => {});
  }

  function sheet(day, t, breeze) {
    if (!t) return { day, ...breeze };
    const rip = 1 - (1 - clamp(t / 0.34)) ** 2,
      fall = clamp((t - 0.2) / 0.8);
    const h = window.innerHeight / live.em / 10; // 1 = 10em
    // 오른쪽 아래가 확 들리면서 찢기고, 앞으로 튀어나왔다가 뒤집히며 떨어져요
    return {
      day,
      torn: true,
      fall,
      wind: 0.5 * Math.sin(Math.PI * clamp(t / 0.5)) + 0.45 * fall,
      lift: 1.25 * rip * (1 - 0.55 * fall),
      rip: 0.16 * rip,
      rot: [-0.75 * fall, 0.9 * fall, 0.55 * fall * fall + 0.12 * fall],
      move: [
        Math.min(h * 0.55, 3.6) * fall,
        -1.6 * Math.sin(Math.PI * Math.min(1, fall * 0.9)),
        0.35 * Math.sin(Math.PI * clamp(fall * 1.8)) - h * 1.15 * fall ** 2.1,
      ],
      alpha: 1 - smooth((t - 0.93) / 0.07),
    };
  }

  function flutter(now, once) {
    if (!live) {
      loop = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    const speed = (window.scrollY - lastY) / window.innerHeight / dt;
    lastY = window.scrollY;
    const push = Math.min(1, Math.abs(speed) / 2.5);
    // 바람은 불었다 잦아들어요
    const gust = 0.5 + 0.5 * Math.sin((now / 1000) * 1.15) * Math.sin((now / 1000) * 0.47 + 1);
    const target = 0.05 + 0.24 * gust ** 2 + 0.2 * push;
    wind += (target - wind) * (1 - Math.exp(-dt * (target > wind ? 7 : 2.2)));
    clock += dt * (0.6 + wind * 0.5);
    swing.v += (-38 * swing.a - 2.6 * swing.v - speed * 4 + Math.sin((now / 1000) * 1.7) * 7 * gust) * dt;
    swing.a = Math.max(-3.5, Math.min(3.5, swing.a + swing.v * dt));
    live.cal.style.setProperty('--sway', swing.a.toFixed(3) + 'deg');
    const [one, two] = c.papers.map((s) => s.t);
    const breeze = { wind: wind, lift: wind * 0.3 },
      still = {},
      list = [];
    if (one > 0) list.push(sheet(2, 0, two > 0 ? grow(two, breeze) : still));
    if (two < 1) list.push(sheet(1, two, one > 0 ? grow(one, breeze) : still));
    if (one < 1) list.push(sheet(0, one, breeze));
    live.draw(clock, list);
    if (once !== true) loop = seen ? requestAnimationFrame(flutter) : 0;
  }
  // 윗장이 떨어져 나가는 만큼 아랫장이 바람을 받기 시작해요
  const grow = (t, b) => {
    const k = smooth((t - 0.15) / 0.85);
    return { wind: b.wind * k, lift: b.lift * k };
  };

  const wanted = () => {
    let i = 0;
    while (i < LAST && goal >= STAGES[i + 1].at) i++;
    return i;
  };
  const busy = () => stage !== wanted() || held < STAGES[stage].min || c.papers.some((s) => s.t !== s.to);

  function tick(now) {
    const dt = Math.min(0.05, (now - time) / 1000);
    time = now;
    held += dt;
    const to = wanted();
    if (to > stage && held >= STAGES[stage].min) {
      stage++;
      held = 0;
      if (stage === 2) swing.v += 14;
      if (stage === 3 || stage === 4) swing.v -= 18;
      apply();
    } else if (to < stage && held >= 0.2) {
      stage--;
      held = 0;
      apply();
    }
    for (const s of c.papers) {
      if (s.t === s.to) continue;
      s.t = s.to ? Math.min(1, s.t + dt / TEAR) : Math.max(0, s.t - (dt / TEAR) * BACK_SPEED);
      drawPaper(s, s.t);
    }
    raf = busy() ? requestAnimationFrame(tick) : 0;
  }

  KK.on('reality', (el, { p, x }) => {
    const firstTime = !c;
    if (firstTime) setup(el);
    goal = p;
    // 처음 열었을 때, 버튼으로 지나쳤을 때, 동작 줄이기를 켰을 때는 바로 맞춰요
    if (firstTime || x >= 0.95 || reduce) {
      stage = wanted();
      held = 9;
      apply(true);
      return;
    }
    if (!raf && busy()) {
      time = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });

  /* 장면을 다 보여주기 전에 다음 섹션으로 넘어가지 않게, 휠이 갈 수 있는 가장 먼 위치를 알려줘요 */
  KK.limits.push(() => {
    if (!c || goal >= 1 || (stage === LAST && held >= STAGES[LAST].min)) return Infinity;
    const vh = window.innerHeight;
    const next = STAGES[Math.min(LAST, stage + 1)].at;
    return c.el.offsetTop + next * (c.el.offsetHeight - vh) + LEAD * vh;
  });
})();
