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
| `js/slot-words.js` | 1번 섹션: 단어가 흐려지며 바뀌는 효과 |
| `js/sticky-phone.js` | 4번 섹션: 고정된 폰과 문장 |
| `js/reveal.js` | 마지막 섹션 등장 효과 |
| `js/app.js` | 부드러운 스크롤(Lenis) 시작 |

## 아직 비어 있는 것

- App Store 링크 (`data-store-link`가 붙은 링크 두 곳)
- 4번 섹션 폰 안의 앱 화면 3장 (`.phone-screen`)
- 피드백 구글 폼 링크 (푸터)

## 가져다 쓴 것

- 글꼴 Pretendard (SIL Open Font License) — `fonts/`
- 3D 아이콘 Microsoft Fluent Emoji (MIT) — `assets/emoji/`
- 부드러운 스크롤 Lenis (MIT) — `js/vendor/`
- App Store 배지는 Apple의 상표예요. Apple 배지 사용 지침을 따라요.
