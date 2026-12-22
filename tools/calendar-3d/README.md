# 일력 3D 그림 만들기

2번 섹션의 일력(`assets/calendar/`)은 Blender로 만들어요. 사이트가 돌아가는 데는 필요 없고, 일력을 고칠 때만 써요.

```bash
python -m pip install bpy==5.3.1
```

```bash
python tools/calendar-3d/cal.py <출력 폴더> 1 32 base bar day3 day2 day1
```

- 본체(`base`), 종이 위를 덮는 빨간 묶음(`bar`), 종이 세 장(`day1`~`day3`)이 따로 나와요. PNG 5장을 WebP로 바꿔 `assets/calendar/`에 넣어요.
- 1일·2일의 동그라미(`ring`)와 3일의 엑스(`dash`)는 `cal.py`에서 위치·굵기·색을 바꿀 수 있어요.
- `letters.json`은 OkDanDan(Ok단단체) 글자 모양이에요. 글꼴 파일은 재배포할 수 없어서 넣지 않았어요.
- 함께 나오는 `cuts.json`은 종이가 찢기는 선이에요. 각도나 선이 바뀌면 `css/sections.css`의 `clip-path`(j1)와 `js/calendar-paper.js`의 `M`(m을 세로 줄 순서로), `JAG`도 고쳐요.
