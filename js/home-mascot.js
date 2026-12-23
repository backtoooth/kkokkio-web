/* 4번 폰 속 홈 화면의 꼬끼: 숨쉬기·깜빡임·두리번, 커서 따라 보기, 탭 점프, 길게 누르기, 연타.
   움직임 엔진과 값은 모션 저장소 커밋 9deca94의 home-mascot/src/mascot.js 그대로예요. 원본 폴더는 지워져서 이제 이 파일을 고쳐요 */
(function () {
  const MASCOT_CONFIG = {
    pivots: { body: [36, 99], comb: [34, 24.5], wattle: [28.8, 68.3], eyeY: 52.2, beak: [29.2, 61.6], eyeCenter: [28.7, 52.2], armL: [18.6, 83], armR: [51.8, 84] },
    breathe: { period: 2.6, scaleY: 0.022, scaleX: 0.014 },        // 숨쉬기 (초, 비율)
    sway:    { period: 5.4, deg: 1.6 },                             // 좌우 흔들림
    lean:    { deg: 2.5, range: 250, smooth: 6 },                   // 포인터 쪽 기울기
    comb:    { stiffness: 160, damping: 7, idleDeg: 2.5, lag: 0.35, follow: 0.9, kickTakeoff: 140, kickLand: -180 },
    wattle:  { stiffness: 55, damping: 2.6, idleDeg: 2, period: 3.1, kickTakeoff: -160, kickLand: 220 },
    arm:     { up: 78, fallRatio: 0.3, tuck: -8, stiffness: 260, damping: 13, idleDeg: 1.5, land: -260, flail: 28 }, // 팔(날개)
    squash:  { stiffness: 420, damping: 16, land: -2.4 },
    hop:     { velocity: 230, big: 300, gravity: 1500, anticipation: 0.09, anticipationKick: -1.8, stretch: 0.07 },
    blink:   { min: 2.2, max: 5.0, duration: 0.14, doubleChance: 0.25 },
    gaze:    { max: 1.6, range: 140, smooth: 16, idleAfter: 2.5, glanceMin: 1.6, glanceMax: 4 },
    press:   { hold: 0.45, crouch: 0.1 },
    dizzy:   { taps: 4, window: 1.4, duration: 1.1, deg: 8, hz: 6 },
    react:   { happy: 0.7, blushDecay: 1.2, talk: 0.6 },
    reducedMotion: { idle: 0, hopScale: 0.35 },
    lines: { // 대사는 ui/day-flow/prototype의 최신 홈 대사. *굵게*
      idle: { a: '다음 알람까지', b: '*6분* 남았다꼬!' },
      tap: [
        { a: '히히', b: '*간지럽다꼬!*' },
        { a: '꼬끼오!', b: '*6분 뒤에* 깨워준다꼬!' },
        { a: '오늘도', b: '*갓생* 살자꼬!' },
        { a: '*벌써 일어났냐꼬?*', b: '대단하다꼬!' },
      ],
      long:  { a: '*꼬끼오~!*', b: '힘껏 뛰었다꼬!' },
      dizzy: { a: '으어어', b: '*어지럽다꼬…!*' },
    },
  };

  function createMascot(svg, { onSay = () => {}, config = MASCOT_CONFIG } = {}) {
    const C = config, P = C.pivots, TAU = Math.PI * 2;
    const q = (n) => svg.querySelector(`[data-part="${n}"]`);
    const el = { lift: q('lift'), body: q('body'), comb: q('comb'), beak: q('beak'), wattle: q('wattle'),
                 armL: q('arm-l'), armR: q('arm-r'), eyes: q('eyes'), happy: q('eyes-happy'), blush: q('blush'), feet: q('feet') };
    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');

    const s = {
      t: 0, speed: 1, idle: 1,
      y: 0, vy: 0, air: false, jumpIn: -1, jumpV: 0,             // 점프
      sq: 0, vsq: 0,                                              // 스쿼시 스프링
      comb: 0, vComb: 0, wat: 0, vWat: 0, arm: 0, vArm: 0,        // 볏·육수·팔 스프링
      lean: 0, gx: 0, gy: 0, glanceIn: 2, glance: [0, 0],         // 시선
      blinkIn: rand(C.blink.min, C.blink.max), blinkT: -1,
      happy: 0, blush: 0, talk: 0, dizzy: 0,
      pointer: null, pointerAt: -99,
      pressing: false, pressAt: 0, crouched: false, taps: [], lineIdx: -1,
    };

    // 감쇠 스프링 (semi-implicit Euler, 2 substeps)
    function spring(x, v, target, k, d, dt) {
      const h = dt / 2;
      for (let i = 0; i < 2; i++) { v += (-k * (x - target) - d * v) * h; x += v * h; }
      return [x, v];
    }

    function say(line) { s.talk = C.react.talk; onSay(line); }

    function hop(v) {
      if (s.air || s.jumpIn >= 0) { s.vComb += 60; s.vWat += 80; s.vArm += 180; return; }
      const scale = reduce?.matches ? C.reducedMotion.hopScale : 1;
      s.vsq += C.hop.anticipationKick;                 // 준비 동작: 살짝 웅크림
      s.jumpIn = C.hop.anticipation;
      s.jumpV = v * scale;
    }

    function dizzy() {
      s.dizzy = C.dizzy.duration; s.happy = 0; s.vWat += 200; s.vComb += 150;
      say(C.lines.dizzy);
    }

    function tap() {
      s.taps = s.taps.filter((x) => s.t - x < C.dizzy.window);
      s.taps.push(s.t);
      if (s.taps.length >= C.dizzy.taps) { s.taps = []; dizzy(); return; }
      hop(C.hop.velocity);
      s.happy = C.react.happy; s.blush = 1;
      s.lineIdx = (s.lineIdx + 1) % C.lines.tap.length;
      say(C.lines.tap[s.lineIdx]);
    }

    function pressStart() { s.pressing = true; s.pressAt = s.t; }
    function pressEnd() {
      if (!s.pressing) return;
      s.pressing = false;
      if (s.crouched) {
        s.crouched = false; s.happy = 0.8; s.blush = 1;
        hop(C.hop.big); say(C.lines.long);
      } else tap();
    }
    function cancelPress() { s.pressing = false; s.crouched = false; }

    function lookAt(x, y) { s.pointer = [x, y]; s.pointerAt = s.t; }
    function lookAway() { s.pointer = null; }

    function frame(rawDt) {
      const dt = Math.min(rawDt, 1 / 30) * s.speed;
      s.t += dt;
      const t = s.t;
      const A = reduce?.matches ? C.reducedMotion.idle : s.idle;   // 대기 모션 세기

      // 길게 누르기 → 웅크림
      if (s.pressing && !s.crouched && t - s.pressAt > C.press.hold) { s.crouched = true; s.blush = 1; }

      // 숨쉬기 · 흔들림
      const breath = Math.sin((t * TAU) / C.breathe.period) * A;
      const sway = Math.sin((t * TAU) / C.sway.period) * C.sway.deg * A;

      // 포인터 방향 계산
      const box = svg.getBoundingClientRect();
      const ex = box.left + (P.eyeCenter[0] / 72) * box.width, ey = box.top + (P.eyeCenter[1] / 110) * box.height;
      const live = s.pointer && t - s.pointerAt < C.gaze.idleAfter;
      let dx = 0, dy = 0;
      if (live) { dx = s.pointer[0] - ex; dy = s.pointer[1] - ey; }

      // 기울기 + 어지러움
      const leanTarget = live ? clamp(dx / C.lean.range, -1, 1) * C.lean.deg : 0;
      s.lean += (leanTarget - s.lean) * Math.min(1, dt * C.lean.smooth);
      let shake = 0;
      if (s.dizzy > 0) {
        s.dizzy -= dt;
        const env = Math.sin(Math.PI * clamp(s.dizzy / C.dizzy.duration, 0, 1));
        shake = Math.sin(t * TAU * C.dizzy.hz) * C.dizzy.deg * env;
      }
      const rot = sway + s.lean + shake;

      // 점프 물리
      if (s.jumpIn >= 0) {
        s.jumpIn -= dt;
        if (s.jumpIn < 0) { s.vy = -s.jumpV; s.air = true; s.vComb += C.comb.kickTakeoff; s.vWat += C.wattle.kickTakeoff; }
      }
      if (s.air) {
        s.vy += C.hop.gravity * dt; s.y += s.vy * dt;
        if (s.y >= 0) { s.y = 0; s.vy = 0; s.air = false; s.vsq += C.squash.land; s.vComb += C.comb.kickLand; s.vWat += C.wattle.kickLand; s.vArm += C.arm.land; }
      }

      // 스쿼시 스프링 (+ 공중에서 늘어남)
      [s.sq, s.vsq] = spring(s.sq, s.vsq, s.crouched ? -C.press.crouch : 0, C.squash.stiffness, C.squash.damping, dt);
      const stretch = s.air ? clamp(-s.vy / C.hop.velocity, -1, 1) * C.hop.stretch : 0;
      const sy = 1 + breath * C.breathe.scaleY + s.sq + stretch;
      const sx = 1 - breath * C.breathe.scaleX - s.sq * 0.6 - stretch * 0.5;

      // 볏: 숨쉬기보다 한 박자 늦게 + 몸 회전 반대로
      const combTarget = Math.sin(((t - C.comb.lag) * TAU) / C.breathe.period) * C.comb.idleDeg * A - rot * C.comb.follow;
      [s.comb, s.vComb] = spring(s.comb, s.vComb, combTarget, C.comb.stiffness, C.comb.damping, dt);
      // 육수: 진자 — 몸이 기울어도 아래를 향하려 함
      const watTarget = -rot + Math.sin((t * TAU) / C.wattle.period) * C.wattle.idleDeg * A;
      [s.wat, s.vWat] = spring(s.wat, s.vWat, watTarget, C.wattle.stiffness, C.wattle.damping, dt);

      // 팔: 준비·웅크림엔 몸에 붙이고, 올라갈 땐 번쩍, 내려오면서 천천히 내림
      let armTarget = breath * C.arm.idleDeg;
      if (s.jumpIn >= 0 || s.crouched) armTarget = C.arm.tuck;
      if (s.air) {
        const boost = clamp(s.jumpV / C.hop.velocity, 1, 1.2);
        const falling = s.vy > 0 ? clamp(s.vy / s.jumpV, 0, 1) : 0;
        armTarget = C.arm.up * boost * (1 - falling * (1 - C.arm.fallRatio));
      }
      if (s.dizzy > 0) armTarget += Math.sin(t * TAU * C.dizzy.hz * 1.3) * C.arm.flail * Math.sin(Math.PI * clamp(s.dizzy / C.dizzy.duration, 0, 1));
      [s.arm, s.vArm] = spring(s.arm, s.vArm, armTarget, C.arm.stiffness, C.arm.damping, dt);

      // 깜빡임
      let lid = 1;
      if (s.blinkT >= 0) {
        s.blinkT += dt;
        const p = s.blinkT / C.blink.duration;
        if (p >= 1) { s.blinkT = -1; s.blinkIn = Math.random() < C.blink.doubleChance ? 0.12 : rand(C.blink.min, C.blink.max); }
        else lid = 1 - 0.92 * Math.sin(Math.PI * p);
      } else if ((s.blinkIn -= dt) <= 0) s.blinkT = 0;

      // 시선
      let gt;
      if (s.dizzy > 0) gt = [Math.cos(t * 14) * C.gaze.max, Math.sin(t * 14) * C.gaze.max * 0.8];
      else if (live) {
        const d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / C.gaze.range) * C.gaze.max;
        gt = [(dx / d) * m, (dy / d) * m * 0.7];
      } else {
        if ((s.glanceIn -= dt) <= 0) {
          const r = Math.random();
          s.glance = r < 0.4 ? [0, 0] : r < 0.7 ? [-C.gaze.max * 0.9, -0.5] : [rand(-1, 1) * C.gaze.max, rand(-0.6, 0.8)];
          s.glanceIn = rand(C.gaze.glanceMin, C.gaze.glanceMax);
        }
        gt = s.glance;
      }
      s.gx += (gt[0] - s.gx) * Math.min(1, dt * C.gaze.smooth);
      s.gy += (gt[1] - s.gy) * Math.min(1, dt * C.gaze.smooth);

      // 표정 상태
      s.happy = Math.max(0, s.happy - dt);
      s.blush = Math.max(0, s.blush - dt * C.react.blushDecay);
      s.talk = Math.max(0, s.talk - dt);
      const happy = (s.happy > 0 || s.crouched) && s.dizzy <= 0;
      const beakS = 1 + 0.1 * Math.abs(Math.sin(s.talk * 22)) * (s.talk > 0 ? 1 : 0);

      // 적용
      const [bx, by] = P.body, [cx, cy] = P.comb, [wx, wy] = P.wattle, [kx, ky] = P.beak;
      el.lift.setAttribute('transform', `translate(0 ${s.y.toFixed(2)})`);
      el.body.setAttribute('transform', `translate(${bx} ${by}) rotate(${rot.toFixed(3)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-bx} ${-by})`);
      el.armL.setAttribute('transform', `rotate(${s.arm.toFixed(3)} ${P.armL[0]} ${P.armL[1]})`);
      el.armR.setAttribute('transform', `rotate(${(-s.arm).toFixed(3)} ${P.armR[0]} ${P.armR[1]})`);
      el.comb.setAttribute('transform', `rotate(${s.comb.toFixed(3)} ${cx} ${cy})`);
      el.wattle.setAttribute('transform', `rotate(${s.wat.toFixed(3)} ${wx} ${wy})`);
      el.beak.setAttribute('transform', `translate(${kx} ${ky}) scale(${beakS.toFixed(4)}) translate(${-kx} ${-ky})`);
      el.eyes.setAttribute('transform', `translate(${s.gx.toFixed(3)} ${s.gy.toFixed(3)}) translate(0 ${P.eyeY}) scale(1 ${lid.toFixed(3)}) translate(0 ${-P.eyeY})`);
      el.happy.setAttribute('transform', `translate(${(s.gx * 0.5).toFixed(3)} ${(s.gy * 0.5).toFixed(3)})`);
      el.eyes.setAttribute('visibility', happy ? 'hidden' : 'visible');
      el.happy.setAttribute('visibility', happy ? 'visible' : 'hidden');
      el.blush.setAttribute('opacity', (0.5 + 0.5 * s.blush).toFixed(3));
      el.feet.setAttribute('transform', `translate(0 ${s.air ? -1.2 : 0})`);   // 공중에서 발을 살짝 당김
    }

    // 웹에서는 홈 화면이 보일 때만 돌려요
    let raf = 0, last = 0;
    function loop(now) { frame(last ? (now - last) / 1000 : 0); last = now; raf = requestAnimationFrame(loop); }
    function run(on) {
      if (on === !!raf) return;
      if (on) { last = 0; raf = requestAnimationFrame(loop); } else { cancelAnimationFrame(raf); raf = 0; }
    }
    document.addEventListener('visibilitychange', () => { last = 0; });

    return { tap, pressStart, pressEnd, cancelPress, lookAt, lookAway, run };
  }

  // ── 웹에 붙이기: 누르기·커서·말풍선 (인증 완료 홈도 같이 써요) ──
  const EASE = 'cubic-bezier(.3, 1.45, .5, 1)';
  KK.livePet = function (home, create, idle) {
    const btn = home.querySelector(':scope > .home-kkokki'), sayBox = home.querySelector(':scope > .home-say > .home-say-in'), text = sayBox.querySelector('p');
    const show = (line) => { // *굵게*
      text.replaceChildren(...[line.a, line.b].map((t) => {
        const row = document.createElement('span');
        t.split('*').forEach((part, i) => { if (part) row.append(i % 2 ? Object.assign(document.createElement('b'), { textContent: part }) : part); });
        return row;
      }));
      sayBox.animate([{ transform: 'scale(.86)', opacity: .6 }, { transform: 'scale(1.06)', opacity: 1, offset: .6 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: EASE });
    };
    let back = 0;
    const m = create(btn.querySelector('svg'), {
      onSay: (line) => { show(line); clearTimeout(back); back = setTimeout(show, 3200, idle); },
      onCheer: () => sayBox.animate([{ transform: 'none' }, { transform: 'translateY(-3px) scale(1.04)', offset: .35 }, { transform: 'none' }], { duration: 420, easing: EASE }),
    });
    btn.addEventListener('pointerdown', () => m.pressStart());
    btn.addEventListener('pointerup', () => m.pressEnd());
    btn.addEventListener('pointercancel', () => m.cancelPress());
    btn.addEventListener('pointerleave', () => m.cancelPress());
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('pointermove', (e) => m.lookAt(e.clientX, e.clientY), { passive: true });
    document.documentElement.addEventListener('pointerleave', () => m.lookAway());
    m.btn = btn;
    return m;
  };

  const m = KK.livePet(document.querySelector('.s-how .app'), createMascot, MASCOT_CONFIG.lines.idle);
  let on = false, greeted = 0;
  m.btn.addEventListener('pointerdown', () => clearTimeout(greeted));
  KK.on('how', (el, { e, p, x }) => {
    const next = e > .3 && p < .17 && x === 0;
    if (next === on) return;
    on = next;
    m.run(on);
    clearTimeout(greeted);
    if (on) greeted = setTimeout(m.tap, 1900); // 폰이 올라온 뒤 먼저 한 번 폴짝 인사해요
  });
})();
