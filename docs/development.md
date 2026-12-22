# 개발 안내서

파일마다 하는 일은 [README의 파일 지도](../README.md#파일-지도)에 있어요. 여기에는 원리와 고치는 방법을 적어요.

## 1. 스크롤 장면이 움직이는 원리

1~5번 섹션은 아래 구조예요. 섹션을 화면보다 훨씬 길게 만들고, 안쪽 `.stage`를 화면에 고정해요(`position: sticky`). 스크롤하는 동안 화면은 멈춰 있고 진행도만 0에서 1로 올라가요.

```html
<section class="scene s-friends" data-scene="friends" style="--len:300vh">
  <div class="stage">
    <h2 class="question rise" data-at="p:0.28">친구와 함께라면?</h2>
  </div>
</section>
```

- `--len`: 섹션의 길이예요. 늘리면 그 장면이 스크롤에서 더 오래 머물러요.
- `data-scene`: JS가 이 섹션을 부르는 이름이에요. `resolve`, `reality`, `friends`, `how`, `day`가 있어요.

`js/scenes.js`가 섹션마다 진행도 세 가지를 계산해요.

| 값 | 언제 0→1 | 쓸 수 있는 곳 |
|---|---|---|
| `e` | 섹션이 아래에서 올라와 화면을 채우는 동안 | CSS `var(--e)`, `data-at`, JS |
| `p` | 섹션이 화면에 고정된 동안 | CSS `var(--p)`, `data-at`, JS |
| `x` | 고정이 끝나고 위로 빠져나가는 동안 | JS |

이 값을 쓰는 방법은 세 가지예요. 위에 있는 것일수록 간단해요.

1. **정해진 때에 나타나게 하기:** `data-at="p:0.4"`를 붙이면 `p`가 0.4를 넘을 때 `.on`이 붙고, 되돌리면 떨어져요. `.rise`(아래에서 올라옴)나 `.pop`(튀어나옴)과 함께 쓰면 CSS를 더 쓰지 않아도 돼요.
2. **스크롤에 붙어서 움직이게 하기:** CSS에서 `calc(var(--p) * 100px)`처럼 써요.
3. **직접 계산하기:** JS에서 받아요.

```js
KK.on('friends', (el, { e, p, x }) => {
  // el은 섹션이에요. 진행도가 바뀔 때마다 불려요
});
```

### 스크롤이 아니라 시간으로 움직이는 부분

1번의 문구, 2번의 일력, 4번의 미션 성공 팝업은 스크롤이 **시작만** 시켜요. 빠르게 스크롤해도 내용을 놓치지 않게, 화면이 정해진 속도로 스크롤을 따라가요.

그동안 다음 섹션으로 넘어가 버리지 않게, 1번과 2번은 `KK.limits`에 '휠이 갈 수 있는 가장 먼 위치'를 등록해요. `js/app.js`가 이 값으로 휠 스크롤을 늦춰요. 두 섹션에서 스크롤이 무겁게 느껴지면 `slot-words.js`의 `MIN_…`, `day-calendar.js`의 `STAGES` 안 `min`, 두 파일의 `LEAD`를 봐요.

## 2. 자주 하는 수정

| 하고 싶은 것 | 고칠 곳 |
|---|---|
| 링크 넣기 | `index.html`에서 `TODO`를 찾아 `<a>`에 `href`를 넣어요. 바깥 주소는 `target="_blank" rel="noopener"`도 붙여요 |
| 앱 다운로드 주소 바꾸기 | `index.html`에서 `apps.apple.com`을 찾아요. **두 곳**이에요 (상단 바, 6번 섹션) |
| 장면을 더 길게, 짧게 | 섹션의 `--len` |
| 요소가 나타나는 때 | 요소의 `data-at` |
| 색, 글자 크기 | `css/tokens.css`. 글자 크기는 `clamp(가장 작을 때, 화면 폭에 비례, 가장 클 때)`예요 |
| 1번 '…해야지' 목록 | `.roll` 안의 `<span>`을 더하거나 빼요. 개수는 자동으로 맞춰져요. 마지막 줄 `.is-last`는 그대로 둬요 |
| 1번 목록이 구르는 속도 | `js/word-roll.js`의 `ROLL`(초) |
| 1번 새해·방학·내일 | `data-slot="when"`의 `<span>`과 `data-images="when"`의 `<img>`를 **같은 개수, 같은 순서**로 고쳐요. 사진은 3:1이에요 |
| 2번 일력이 찢기는 때 | `js/day-calendar.js`의 `STAGES` (`at` 스크롤 위치, `min` 최소 시간) |
| 2번 일력 그림 | [tools/calendar-3d](../tools/calendar-3d/README.md) |
| 4번 앱 화면이 바뀌는 때 | `js/sticky-phone.js`의 `APP`. 3·2·1 숫자는 `COUNT` |
| 5번 사진 카드 | `.day-track` 안의 `<li>`. 개수는 자동으로 맞춰져요. 사진은 4:5예요 |
| 5번 '더'가 길어지는 정도 | `js/long-word.js`의 `LONGEST`, 때는 `SPAN` |
| 6번 꼬끼 크기 | `css/sections.css`의 `.s-final`에 있는 `--mw` |

### 섹션을 새로 만들 때

1. `index.html`에 위 1장의 구조로 섹션을 넣고, `data-scene`에 새 이름을 붙여요.
2. `css/sections.css`에 스타일을 써요. 간단한 등장 효과는 `data-at`과 `.rise`로 충분해요.
3. JS가 필요하면 `js/`에 새 파일을 만들고 `KK.on('새이름', …)`으로 받아요.
4. `index.html` 맨 아래에서 `scenes.js`보다 뒤, `app.js`보다 앞에 불러와요.

## 3. 고칠 때 깨지기 쉬운 곳

한쪽만 고치면 어긋나는 값들이에요.

- **JS 불러오는 순서:** `scenes.js`가 `KK`를 만들고 `app.js`가 시작해요. `word-roll.js`는 `slot-words.js`보다, `calendar-paper.js`는 `day-calendar.js`보다, `home-mascot.js`는 `home-success.js`보다 먼저예요.
- **3번 첫 친구가 나오는 때(0.28):** `index.html`의 `data-at="p:0.28"`과 `js/dark-tone.js`의 `FRIEND`가 같아야 해요. 이때 배경이 검은색에서 노란색으로 바뀌어요.
- **2번 일력 각도와 찢긴 선:** `cal.py`, `calendar-paper.js`의 `M`·`JAG`, `sections.css`의 `clip-path`가 한 묶음이에요.
- **4번 폰 화면 이름:** `sticky-phone.js`의 `APP`에 있는 이름(`home`, `splash`, `guide`, `cam`, `popup`, `success`)을 CSS가 `[data-app="…"]`로 써요. 이름을 바꾸면 양쪽을 함께 고쳐요.
- **4번 폰 안의 위치:** 앱 화면 402×874 기준 좌표예요. `--u`가 앱 화면의 1pt라서, 폰 크기가 바뀌면 안쪽도 같은 비율로 바뀌어요. 폰 안에서는 px 대신 `calc(var(--u) * 숫자)`를 써요.
- **5번 카드 글자:** 글자가 아니라 외곽선(SVG)이에요. OkDanDan 글꼴 파일은 재배포할 수 없어서 저장소에 없어요. 글자를 바꾸려면 디자이너에게 새 외곽선을 받아요. `aria-label`도 함께 고쳐요.
- **화면에 안 보이는 글:** 움직이는 글자는 화면 읽기 프로그램이 읽기 어려워서, 1번 제목은 `.sr-only`에, 폰 화면 설명은 `.phone`의 `aria-label`에 따로 있어요. 문구를 바꾸면 같이 고쳐요.

## 4. 화면 크기와 접근성

화면 폭 하나로 나누지 않고, 필요한 곳마다 조건이 달라요.

| 조건 | 하는 일 |
|---|---|
| `max-width: 760px` | 휴대폰 배치 (`sections.css` 맨 아래) |
| `max-width: 379px` | 작은 휴대폰에서 상단 버튼 줄이기 |
| `max-aspect-ratio: 1/1` | 세로로 긴 화면의 2번 섹션 |
| `max-height: 720px` + `min-width: 900px` | 낮고 넓은 창. 4번에서 문장은 왼쪽, 폰은 오른쪽 |
| `prefers-reduced-motion: reduce` | 기기에서 '동작 줄이기'를 켠 사람. 저절로 움직이는 효과를 꺼요 |

움직임을 새로 넣을 때는 '동작 줄이기'에서 멈추거나 바로 끝난 모습이 되게 해요. CSS 애니메이션은 `base.css`가 한꺼번에 꺼 주지만, `requestAnimationFrame`이나 `element.animate()`는 JS에서 직접 확인해야 해요.

## 5. 고친 다음 확인할 것

자동 테스트는 없어요. 브라우저에서 직접 봐요.

- 처음부터 끝까지 천천히, 그리고 휠을 아주 빠르게 내렸다가 다시 올려요.
- 폭 1440, 768, 390, 320과 낮은 창(1280×600)에서 봐요.
- 옆으로 스크롤되지 않는지, 콘솔에 오류가 없는지 봐요.
- '동작 줄이기'를 켜고 모든 문구가 보이는지 봐요.
- 아이폰 Safari에서 봐요.

## 6. 코드 모양

JS와 CSS는 Prettier로 맞춰요(`.prettierrc`). `index.html`은 줄을 바꾸면 글자 사이에 빈칸이 생길 수 있어서 빼 뒀어요. `js/home-mascot.js`와 `js/home-success.js`는 모션 저장소 원본과 비교하기 쉽게 그대로 둬요.

```bash
npx prettier@3 --write "js/*.js" "css/*.css"
```
