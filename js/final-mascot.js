/* 마지막 섹션의 꼬끼: 푸터 뒤에서 쏙 올라와서 숨 쉬고, 갸웃거리고, 가끔 날개를 파닥여요.
   커서 쪽을 바라보고, 커서를 올리거나 누르면 폴짝 뛰어요. 그림은 Figma '미션 성공'(2408:14544)이에요 */
(function () {
  const svg = document.querySelector('.final-mascot svg'),
    section = svg.closest('section');
  const part = (n) => svg.querySelector(`[data-part="${n}"]`);
  const all = part('all'),
    comb = part('comb'),
    face = part('face'),
    beak = part('beak'),
    wattle = part('wattle');
  const wings = [part('wing-l'), part('wing-r')],
    rays = [...part('rays').children];
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const HIDE = 340; // 처음에 푸터 아래로 숨어 있는 거리 (그림 좌표)
  const CHEER = [3.2, 5.5]; // 이만큼(초)마다 한 번씩 날개를 파닥여요
  // 용수철: 목표를 살짝 지나쳤다가 돌아와서 부드럽게 멈춰요
  const spring = (k, c, x = 0) => ({
    x,
    v: 0,
    to(target, dt) {
      this.v += (k * (target - this.x) - c * this.v) * dt;
      this.x += this.v * dt;
      return this.x;
    },
  });
  const rise = spring(70, 9.5, HIDE),
    squash = spring(260, 13),
    tilt = spring(45, 8),
    hair = spring(120, 6.5),
    drop = spring(55, 3),
    flap = spring(210, 12);
  const look = { x: spring(60, 13), y: spring(60, 13) };
  let up = false,
    cheer = 0,
    wait = 1.2,
    glow = 0,
    time = 0,
    last = 0,
    raf = 0,
    aim = null,
    aimAt = -9,
    seen = false,
    lastHop = -9;

  function hop(strength = 1) {
    if (!up || time - lastHop < 0.45) return;
    lastHop = time;
    rise.v = -430 * strength;
    squash.v = 2.2 * strength;
    cheer = 1.1;
    wait = CHEER[0] + Math.random() * (CHEER[1] - CHEER[0]);
  }
  const at = (el, x, y, move = '', turn = 0, scale = '') =>
    el.setAttribute(
      'transform',
      `${move} translate(${x} ${y}) rotate(${turn.toFixed(2)}) ${scale} translate(${-x} ${-y})`,
    );

  function draw(now) {
    const full = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    for (let n = Math.ceil(full / 0.009), dt = full / n; n > 0; n--) step(dt); // 화면이 느려도 용수철이 튀지 않게 잘게 나눠요
    const breath = Math.sin(time * 2.3),
      s = squash.x + breath * 0.008;
    all.setAttribute(
      'transform',
      `translate(0 ${rise.x.toFixed(2)}) translate(340 470) rotate(${tilt.x.toFixed(2)}) scale(${(1 - s * 0.8).toFixed(4)} ${(1 + s).toFixed(4)}) translate(-340 -470)`,
    );
    // 얼굴의 각 부분이 조금씩 다르게 움직여서 고개를 돌리는 것처럼 보여요
    const x = look.x.x,
      y = look.y.x;
    face.setAttribute('transform', `translate(${(x * 9).toFixed(2)} ${(y * 6).toFixed(2)})`);
    beak.setAttribute('transform', `translate(${(x * 15).toFixed(2)} ${(y * 9).toFixed(2)})`);
    at(wattle, 388, 232, `translate(${(x * 14).toFixed(2)} ${(y * 9).toFixed(2)})`, drop.x);
    at(
      comb,
      345,
      100,
      `translate(${(-x * 3).toFixed(2)} ${(y * 3).toFixed(2)})`,
      hair.x,
      `scale(1 ${(1 + squash.x * 0.5).toFixed(3)})`,
    );
    at(wings[0], 165, 345, '', 3 * breath + flap.x);
    at(wings[1], 520, 345, '', -3 * breath - flap.x);
    rays.forEach((r, i) => {
      // 기뻐할 때 불빛이 차례로 반짝 커져요
      const g = Math.max(0, Math.min(1, glow * 1.5 - i * 0.22)),
        k = 0.9 + 0.05 * Math.sin(time * 3 - i) + 0.24 * g;
      at(r, 470, 150, '', 0, `scale(${k.toFixed(3)})`);
      r.style.opacity = (0.72 + 0.28 * g).toFixed(2);
    });
    raf = seen ? requestAnimationFrame(draw) : 0;
  }
  function step(dt) {
    time += dt;
    if (up && (wait -= dt) < 0) {
      cheer = 1.1;
      wait = CHEER[0] + Math.random() * (CHEER[1] - CHEER[0]);
      squash.v += 0.8;
    }
    cheer = Math.max(0, cheer - dt);
    const before = rise.v;
    rise.to(up ? 0 : HIDE, dt);
    if (rise.x < -46) {
      rise.x = -46;
      rise.v = Math.max(0, rise.v);
    } // 앱 다운로드 버튼에 닿지 않는 높이까지만 뛰어요
    squash.to(Math.max(-0.05, Math.min(0.05, -rise.v * 0.00012)), dt);
    const idle = time - aimAt > 2.5;
    const tx = idle ? Math.sin(time * 0.55) * 0.8 + Math.sin(time * 1.3) * 0.2 : aim.x,
      ty = idle ? Math.sin(time * 0.8 + 1) * 0.35 : aim.y;
    look.x.to(tx, dt);
    look.y.to(ty, dt);
    tilt.to(look.x.x * 2.4 + Math.sin(time * 1.15) * 1.1, dt);
    flap.to(cheer ? 11 * Math.sin(time * 24) - 5 : 0, dt);
    glow += ((cheer ? 1 : 0) - glow) * (1 - Math.exp(-dt * (cheer ? 14 : 4)));
    const jolt = (rise.v - before) * 0.012; // 몸이 갑자기 움직이면 볏과 턱볏이 뒤늦게 따라와요
    hair.v += -tilt.v * dt * 9 + jolt * 9;
    drop.v += -tilt.v * dt * 22 - jolt * 20;
    hair.to(Math.sin(time * 1.9) * 1.3, dt);
    drop.to(-tilt.x * 1.6 + Math.sin(time * 1.6) * 3, dt);
  }
  draw.start = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(draw);
    }
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      if (!seen || e.pointerType !== 'mouse') return;
      const r = svg.getBoundingClientRect(),
        lim = (v) => Math.max(-1, Math.min(1, v));
      aim = {
        x: lim((e.clientX - r.left - r.width * 0.5) / (window.innerWidth * 0.32)),
        y: lim((e.clientY - r.top - r.height * 0.32) / (window.innerHeight * 0.4)),
      };
      aimAt = time;
    },
    { passive: true },
  );
  part('body').parentNode.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hop(0.8);
  });
  svg.addEventListener('click', () => hop());

  all.setAttribute('transform', `translate(0 ${HIDE})`);
  part('rays').style.opacity = 0;
  part('rays').style.transition = 'opacity .35s ease .45s';
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) draw.start();
  }).observe(section);
  // 그림 자리가 3분의 1쯤 보이면 올라와요
  const box = svg.parentNode;
  const peek = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      peek.disconnect();
      up = true;
      cheer = 1.6;
      part('rays').style.opacity = 1;
    },
    { threshold: 0.35 },
  );
  peek.observe(box);
})();
