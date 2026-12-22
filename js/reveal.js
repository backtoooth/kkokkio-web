/* 고정되지 않는 섹션(마지막)의 등장 효과: 화면에 들어오면 .on 이 붙어요 */
(function () {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) en.target.classList.toggle('on', en.isIntersecting);
    },
    { threshold: 0.35 },
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();
