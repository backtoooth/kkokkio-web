# kkokkio-web

꼬끼오 소개 웹사이트예요. 스크롤하면 장면이 이어지는 한 페이지 사이트예요.
빌드 도구와 프레임워크 없이 HTML·CSS·JavaScript만 써요. 설치할 패키지도 없어요.

**처음 고친다면** 아래 '여는 법'과 '파일 지도'를 본 다음 [개발 안내서](docs/development.md)를 읽어요. 스크롤 장면이 움직이는 원리, 자주 하는 수정, 고칠 때 깨지기 쉬운 곳이 있어요.

## 여는 법

폴더에서 아래를 실행하고 http://localhost:8000 을 열어요.

```bash
python3 -m http.server 8000
```

`index.html`을 더블클릭해서 열면 일력 종이가 휘어지지 않고 단순한 모습으로 보일 수 있어요. 꼭 서버로 열어요.

## 파일 지도

문구와 그림은 `index.html`, 모양은 `css/sections.css`, 움직임은 섹션별 JS에 있어요.

| 섹션 | `index.html`에서 찾기 | 움직임 (`js/`) |
|---|---|---|
| 상단 바 | `site-header` | `header.js` 접힘·펴짐, `logo-crow.js` 로고 움직임, `dark-tone.js` 어두운 배경에서 색 바꾸기 |
| 1. 다짐 (새해부터는…) | `s-resolve` | `slot-words.js` 전체 순서와 사진 상자, `word-roll.js` 굴러가는 '…해야지' 목록 |
| 2. 현실 (작심삼일) | `s-reality` | `day-calendar.js` 순서, `calendar-paper.js` 휘어지는 종이(WebGL), `dark-tone.js` 검은 배경 |
| 3. 해결 질문 (친구와 함께라면?) | `s-friends` | `scenes.js`의 `data-at`만 써요. 그림 속 움직임은 `assets/friends/*.svg` 안에 있어요 |
| 4. 이렇게 써요 (폰 화면) | `s-how` | `sticky-phone.js` 화면 순서, `home-mascot.js` 홈의 꼬끼, `home-success.js` 색종이와 완료 홈의 꼬끼 |
| 5. 달라진 하루 | `s-day` | `day-arc.js` 사진 카드, `long-word.js` 길어지는 '더' |
| 6. 마지막 | `s-final` | `reveal.js` 등장, `fire.js` 불꽃, `final-mascot.js` 올라오는 꼬끼 |
| 푸터 | `site-footer` | 없음 |

모든 섹션이 함께 쓰는 파일이에요.

| 파일 | 하는 일 |
|---|---|
| `js/scenes.js` | 스크롤 진행도를 계산해서 각 섹션에 알려주는 엔진 |
| `js/app.js` | 부드러운 스크롤(Lenis)과 엔진 시작. 항상 마지막에 불러와요 |
| `css/tokens.css` | 디자인 시스템 색·둥글기, 웹 글자 크기, 움직임 곡선 |
| `css/base.css` | 기본 스타일, 상단 바, 푸터, 공통 등장 효과(`.rise`, `.pop`) |
| `css/sections.css` | 섹션별 스타일(번호 순서), 맨 아래에 좁은 화면 대응 |
| `tools/calendar-3d/` | 2번 섹션 일력 그림을 만드는 Blender 스크립트. 사이트가 돌아가는 데는 필요 없어요 |

## 원본이 있는 곳

| 무엇 | 어디 |
|---|---|
| 문구와 화면 구성 | Figma Kkokkio 파일의 Web 페이지, node 2390:13911 |
| 방향과 결정 | `Kkokkio_design_system` 저장소의 `docs/promotion.md` 6.1 |
| 색과 둥글기 | `Kkokkio_design_system` 저장소의 `DESIGN.md` |
| 폰 속 꼬끼 움직임 | `kkokkio_motion` 저장소의 [ui/day-flow/prototype](https://github.com/backtoooth/kkokkio_motion/tree/main/ui/day-flow/prototype). 꼬끼 엔진은 정리 전 커밋의 [home-mascot](https://github.com/backtoooth/kkokkio_motion/blob/9deca94/home-mascot/src/mascot.js), [home-success-mascot](https://github.com/backtoooth/kkokkio_motion/blob/9deca94/home-success-mascot/src/success-mascot.js) |

문구·색·움직임 값을 바꿀 때는 원본도 함께 맞춰야 해서, 디자이너에게 먼저 알려주세요.

## 아직 비어 있는 것

- 의견 보내기 구글 폼 링크: 상단 바와 푸터. `index.html`에서 `TODO`로 찾아요
- 개인정보 처리방침 링크: 푸터
- 배포 방법과 사이트 주소: 아직 정하지 않았어요
- 링크를 공유할 때 뜨는 미리보기 이미지와 제목(`og:` 태그): 사이트 주소가 정해지면 넣어요
- 실제 휴대폰에서의 확인: 지금까지는 컴퓨터의 Chromium에서 화면 크기만 바꿔 확인했어요

## 가져다 쓴 것

- 글꼴 Pretendard (SIL Open Font License) — `fonts/`
- 5번에서 길어지는 '더' 글자 모양 [동글(Dongle)](https://github.com/yangheeryu/Dongle) Regular (SIL Open Font License) — `js/long-word.js`
- 일력과 5번 카드 글자 Ok단단체(OkDanDan, 오케이티콘) — `tools/calendar-3d/letters.json`, `index.html`. 웹 사용은 되지만 글꼴 파일 재배포는 금지라서, 파일 대신 글자 모양만 담았어요. [사용 조건](https://www.sandollcloud.com/free-font/23057/OkDanDan)
- 2번 섹션 3D 일력은 Blender로 직접 만든 그림이에요 — `assets/calendar/`, 만드는 방법은 `tools/calendar-3d/`
- 3번 섹션 꼬끼·병아리 그림은 직접 그린 일러스트예요 (Figma 2400:14528). 모양은 그대로 두고, 얼굴·팔이 조금씩 움직이는 효과만 각 SVG 안에 넣었어요 — `assets/friends/`
- 3D 아이콘 Microsoft Fluent Emoji (MIT) — `assets/emoji/`
- 인스타그램 로고 모양 Simple Icons (CC0) — `index.html` 푸터
- 폰 속 꼬끼와 앱 화면 움직임은 모션 저장소(`kkokkio_motion`)에서 가져왔어요 — `js/home-mascot.js`, `js/home-success.js`, `js/sticky-phone.js`
- 폰 속 양치 인증 사진 5장은 AI로 생성한 이미지예요. Figma 원본 화면의 인물 사진은 쓰지 않아요 — `assets/app/photo.webp`, `success.webp`
- 5번 아침 사진 카드 6장은 AI로 생성한 이미지예요 — `assets/morning/`(720×900, 4:5)
- 첫 화면 상자 사진 3장은 AI로 생성한 이미지예요 — `assets/scene/`(1500×500, 3:1)
- 부드러운 스크롤 Lenis (MIT) — `js/vendor/`
- App Store 배지는 Apple의 상표예요. Apple 배지 사용 지침을 따라요.
