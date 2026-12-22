/* 5번 '더 길어진 하루', '더 보람찬 하루': 스크롤하면 '더'의 ㄷ과 ㅓ 가로획이 함께 길어지고, 뒤 문장이 그만큼 밀려나요.
   글자를 통째로 늘리면 세로획까지 뚱뚱해져서, 동글(Dongle) Regular '더'의 외곽선에서 가로획만 늘려 그려요.
   동글은 획 끝이 둥글고 두께가 고르고 원래 옆으로 넓어서, 길어져도 모양이 자연스러워요 */
(function () {
  const DIGEUT =
    'M55,265Q31,265 15.5,249.5Q0,234 0,209L0,80Q0,55 15.5,40Q31,25 55,25L220,25Q234,25 243.5,34Q253,43 253,57Q253,71 243.5,79.5Q234,88 220,88L108,88Q85,88 76,101Q67,114 67,127L67,158Q67,174 74.5,188Q82,202 107,202L224,202Q238,202 247,210Q256,218 256,232Q256,247 247,255.5Q238,264 224,265Z';
  const EO =
    'M410,315Q410,329 401,339Q392,349 378,349Q363,349 353.5,339Q344,329 344,315L344,200Q344,186 340,177.5Q336,169 317,169L285,169Q253,169 253,139Q253,126 261,117Q269,108 285,108L317,108Q337,108 340.5,99Q344,90 344,77Q344,76 344,75L344,33Q344,28 350,14.5Q356,1 378,0Q410,0 410,33Z';
  const INK = 410,
    TALL = 349; // 글자의 폭과 높이
  const HIGH = 0.884,
    TOP = 0.156; // 옆 글자(Pretendard)의 키와 윗선에 맞춘 높이와 자리(em)
  const CUT = [110, 285]; // 이 자리의 오른쪽만 밀어서 가로획을 늘려요 (ㄷ, ㅓ)
  const FILL = 0.62; // 다 길어졌을 때 줄의 빈자리를 채우는 비율 (좁은 화면)
  const LONGEST = 5.2; // 아무리 넓어도 글자 크기의 이 배수까지만 길어져요. 더 길면 '더'로 안 읽혀요
  const SHARE = 0.72; // 늘어난 길이 중 ㄷ의 몫. 원래 글자의 ㄷ:ㅓ 비율과 같아야 자연스러워요
  const SPAN = [
    [0.3, 0.6],
    [0.7, 0.96],
  ]; // 줄마다 길어지는 스크롤 구간. 윗줄이 끝난 뒤 아랫줄이 시작해요
  const rows = [...document.querySelectorAll('.day-row')].map((row, i) => ({
    row,
    box: row.querySelector('.long'),
    path: row.querySelector('path'),
    what: row.querySelector('.what'),
    span: SPAN[i],
  }));
  let p = 0,
    em = 0,
    room = 0;
  function measure() {
    const { row, box, what } = rows[0]; // 두 줄의 끝을 맞추려고 윗줄 하나로 재요
    em = parseFloat(getComputedStyle(box).fontSize);
    room = Math.max(
      0,
      Math.min(
        em * LONGEST,
        (row.clientWidth - what.offsetWidth - parseFloat(getComputedStyle(row).columnGap)) * FILL,
      ) -
        ((em * HIGH) / TALL) * INK,
    );
  }
  function draw() {
    if (!em) measure();
    const k = (em * HIGH) / TALL;
    for (const {
      box,
      path,
      span: [from, to],
    } of rows) {
      const t = Math.min(1, Math.max(0, (p - from) / (to - from)));
      const x = (room / k) * t * t * (3 - 2 * t); // 처음과 끝은 천천히
      const d = x * SHARE;
      const shift = (outline, cut, near, far) =>
        outline.replace(/(-?[\d.]+),/g, (_, v) => (+v + (v > cut ? far : near)).toFixed(1) + ',');
      box.style.width = ((INK + x) * k).toFixed(1) + 'px';
      path.setAttribute('transform', `translate(0 ${TOP * em}) scale(${k})`);
      path.setAttribute('d', shift(DIGEUT, CUT[0], 0, d) + shift(EO, CUT[1], d, x));
    }
  }
  KK.on('day', (el, s) => {
    p = s.p;
    draw();
  });
  const again = () => {
    em = 0;
    draw();
  };
  new ResizeObserver(again).observe(rows[0].row);
  document.fonts?.ready.then(again);
})();
