/* 상단 바: 아래로 스크롤하면 위로 접히고, 위로 스크롤하면 다시 내려와요.
   맨 위에서는 항상 보이고, 손떨림처럼 작은 움직임에는 반응하지 않아요 */
(function () {
  const bar = document.querySelector('.site-header');
  const DOWN = 24,
    UP = 12; // 방향을 바꾼 뒤 이만큼(px) 움직여야 접히거나 펴져요
  // 아이폰은 끝에서 화면이 튕기므로 실제 범위 안으로 맞춰요
  const pos = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
  let turn = pos(),
    hidden = false;
  window.addEventListener(
    'scroll',
    () => {
      const y = pos();
      if (hidden ? y > turn : y < turn) turn = y; // 가던 방향으로 계속 가면 기준점도 따라가요
      const next = y < bar.offsetHeight ? false : hidden ? turn - y < UP : y - turn > DOWN;
      if (next === hidden) return;
      hidden = next;
      turn = y;
      bar.classList.toggle('is-hidden', hidden);
    },
    { passive: true },
  );
})();
