# kkokkio-web

꼬끼오 소개 웹사이트예요. 스크롤에 따라 장면이 바뀌는 한 페이지 사이트예요.

- 카피와 구성의 원본: Figma 웹 카피 프레임 (Kkokkio 파일 Web 페이지, node 2390:13911)
- 방향과 결정: `Kkokkio_design_system` 저장소의 `docs/promotion.md` 6.1
- 색과 둥글기: 꼬끼오 디자인 시스템 토큰 (`css/tokens.css`)

## 여는 법

빌드가 필요 없어요. 폴더에서 아래를 실행하고 http://localhost:8000 을 열어요.

```bash
python3 -m http.server 8000
```

## 구조

| 파일 | 하는 일 |
|---|---|
| `index.html` | 6개 섹션의 내용 |
| `css/tokens.css` | 디자인 시스템 색·둥글기, 웹 글자 크기 |
| `css/base.css` | 공통 스타일, 헤더, 등장 효과 |
| `css/sections.css` | 섹션별 스타일과 좁은 화면 대응 |
| `js/scenes.js` | 스크롤 진행도를 계산하는 엔진 |
| `js/slot-words.js` | 1번 섹션: 단어가 흐려지며 바뀌는 효과와 전체 순서 |
| `js/word-roll.js` | 1번 섹션: '…해야지' 목록이 저절로 굴러가는 효과 |
| `js/logo-crow.js` | 상단 로고: 커서를 올리면 꼬·끼·오가 뛰고 시계가 울리는 효과 |
| `js/header.js` | 상단 바: 아래로 스크롤하면 접히고 위로 스크롤하면 나와요 |
| `js/day-calendar.js` | 2번 섹션: 일력이 바람에 흔들리고 한 장씩 찢기는 효과 |
| `js/calendar-paper.js` | 2번 섹션: 일력 종이를 휘어지게 그리기 (WebGL) |
| `js/home-mascot.js` | 폰 속 홈 화면의 꼬끼 (모션 저장소 `home-mascot` 엔진) |
| `js/home-success.js` | 폰 속 미션 성공 팝업의 색종이, 인증 완료 홈의 꼬끼와 배경 빛 (모션 저장소 `home-success-mascot`, `day-flow/prototype-v7`) |
| `js/sticky-phone.js` | 4번 섹션: 고정된 폰과 문장, 폰 안의 앱 화면 순서(홈 → 미션 시작 → 미션 안내 → 촬영 → 미션 성공 → 인증 완료 홈) |
| `js/day-arc.js` | 5번 섹션: 아침 사진 카드가 완만한 원호를 따라 지나가는 움직임 |
| `js/long-word.js` | 5번 섹션: '더' 글자의 가로획이 길어지는 효과 |
| `js/reveal.js` | 마지막 섹션 등장 효과 |
| `js/final-mascot.js` | 마지막: 푸터 뒤에서 올라오는 꼬끼 (숨쉬기·갸웃·날개 파닥·점프) |
| `js/fire.js` | 마지막 섹션: 불꽃 아이콘에 커서를 올리거나 누르면 타오르는 효과 |
| `js/dark-tone.js` | 2·3번 섹션: 검은 배경으로 바뀌었다가 친구가 오면 노란색으로 돌아오는 때 |
| `js/app.js` | 부드러운 스크롤(Lenis) 시작 |

## 아직 비어 있는 것

- 의견 보내기 구글 폼 링크 (상단 바, 푸터)
- 개인정보 처리방침 링크 (푸터)

## 가져다 쓴 것

- 글꼴 Pretendard (SIL Open Font License) — `fonts/`
- 5번에서 길어지는 '더' 글자 모양 [동글(Dongle)](https://github.com/yangheeryu/Dongle) Regular (SIL Open Font License) — `js/long-word.js`
- 일력과 5번 카드 글자 Ok단단체(OkDanDan, 오케이티콘) — `tools/calendar-3d/letters.json`, `index.html`. 웹 사용은 되지만 글꼴 파일 재배포는 금지라서, 파일 대신 글자 모양만 담았어요. [사용 조건](https://www.sandollcloud.com/free-font/23057/OkDanDan)
- 2번 섹션 3D 일력은 Blender로 직접 만든 그림이에요 — `assets/calendar/`, 만드는 방법은 `tools/calendar-3d/`
- 3번 섹션 꼬끼·병아리 그림은 직접 그린 일러스트예요 (Figma 2400:14528). 모양은 그대로 두고, 얼굴·팔이 조금씩 움직이는 효과만 각 SVG 안에 넣었어요 — `assets/friends/`
- 3D 아이콘 Microsoft Fluent Emoji (MIT) — `assets/emoji/`
- 인스타그램 로고 모양 Simple Icons (CC0) — `index.html` 푸터
- 폰 속 양치 인증 사진 5장은 AI로 생성한 이미지예요. Figma 원본 화면의 인물 사진은 쓰지 않아요 — `assets/app/photo.webp`, `success.webp`
- 5번 아침 사진 카드 6장은 AI로 생성한 이미지예요 — `assets/morning/`(720×900, 4:5)
- 첫 화면 상자 사진 3장은 AI로 생성한 이미지예요 — `assets/scene/`(1500×500, 3:1)
- 부드러운 스크롤 Lenis (MIT) — `js/vendor/`
- App Store 배지는 Apple의 상표예요. Apple 배지 사용 지침을 따라요.
