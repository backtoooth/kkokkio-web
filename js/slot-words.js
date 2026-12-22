/* 1번 '다짐': 스크롤하면 단어가 슬롯처럼 넘어가요 */
(function () {
  function setIndex(list, idx) {
    list.forEach((el, i) => {
      el.classList.toggle('is-active', i === idx);
      el.classList.toggle('is-past', i < idx);
    });
  }
  let cache;
  KK.on('resolve', (el, { p }) => {
    cache ||= {
      when: [...el.querySelectorAll('[data-slot="when"] span')],
      what: [...el.querySelectorAll('[data-slot="what"] span')],
      whenIcons: [...el.querySelectorAll('[data-icons="when"] img')],
      whatIcons: [...el.querySelectorAll('[data-icons="what"] img')],
      last: -1,
    };
    const n = cache.what.length;
    const idx = Math.min(n - 1, Math.floor(p * n * 1.06));
    if (idx === cache.last) return;
    cache.last = idx;
    // 뒤쪽 단어 10개가 도는 동안 앞쪽 단어는 3번 바뀌어요
    const whenIdx = idx < 4 ? 0 : idx < 7 ? 1 : 2;
    setIndex(cache.what, idx);
    setIndex(cache.whatIcons, idx);
    setIndex(cache.when, whenIdx);
    setIndex(cache.whenIcons, whenIdx);
  });
})();
