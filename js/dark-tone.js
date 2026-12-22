/* 어두운 배경: '현실은...'에서 검은색으로 바뀌고, 첫 친구가 오는 순간 노란색으로 돌아와요.
   색은 css의 .is-dark가 정해요. 상단 바도 어두운 섹션 위에서는 밝은 색으로 바뀌어요 */
(function () {
  const START = 0.005; // 2번 섹션이 화면에 고정되자마자
  const FRIEND = 0.28; // 3번 섹션에서 첫 친구가 나오는 위치 (index.html의 data-at과 같아야 해요)
  const bar = document.querySelector('.site-header');
  const parts = [...document.querySelectorAll('.s-reality, .s-friends')];
  function header() {
    const y = bar.offsetHeight / 2;
    bar.classList.toggle(
      'is-light',
      parts.some((el) => {
        const r = el.getBoundingClientRect();
        return el.classList.contains('is-dark') && r.top <= y && r.bottom > y;
      }),
    );
  }
  KK.on('reality', (el, { p }) => {
    el.classList.toggle('is-dark', p >= START);
    header();
  });
  KK.on('friends', (el, { p }) => {
    el.classList.toggle('is-dark', p < FRIEND);
    header();
  });
})();
