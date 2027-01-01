# 테마·커스텀 UI·소개 페이지·정적 도구 페이지

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

**기본 화면 배율 (2026-08-04)**: 크롬 80% 줌으로 보던 밀도를 100%의 기본값으로 삼았다. `main.scss` 최상단(테마 import 앞)에서 `$doc-font-size*` 4개를 덮어씀 — 16 / 18 / 20 / 22px → **16 / 16 / 16 / 17.6px**. 모바일(<768px)은 가독성 하한 때문에 16px 유지, 데스크톱 구간만 축소. 이 변수는 `_reset.scss`의 `html { font-size }`와 `em()` 함수 기본 컨텍스트에만 쓰이는데 `em()`은 실사용처가 없고, 브레이크포인트는 breakpoint gem이 자체 16px 기준으로 em 변환(`@include breakpoint-set("to ems", true)`)하므로 **폰트 스케일을 바꿔도 브레이크포인트는 이동하지 않는다**. 사이드바 폭(`$right-sidebar-width` 300px)은 의도적으로 유지 — 줄이면 미니 그래프·서재 위젯(5열 표지 그리드)이 좁아진다. 커스텀 UI의 하드코딩 px(버튼·토스트·토글 14~18px)도 그대로라 본문만 작아지고 컨트롤 크기는 보존된다. 재조정은 `-x-large`(≥1280px)·`-large` 두 값만 만지면 된다. 검증: 라이브 HTML에 `<base>` + 오버라이드 `<style>`을 주입한 정적 하네스를 Edge 헤드리스로 캡처해 **진짜 80% 줌**(`--window-size=1920,1125 --force-device-scale-factor=0.8`)과 픽셀 비교.

### Custom UI Features

| 기능 | 주요 파일 |
|------|----------|
| 다크/라이트 모드 토글 | `assets/js/theme-toggle.js`, `_includes/masthead.html` |
| 모바일 사이드바 테마 토글 | `assets/js/sidebar-toggle.js` (`injectMobileSidebarHeader`) |
| 본문 복사 버튼 (상단) | `assets/js/post-copy.js`, `_layouts/single.html` |
| 소셜 공유 패널 (카카오톡·X·링크드인·페이스북·스레드·링크복사) | `_includes/post-share.html`, `assets/js/post-share.js`, `assets/css/main.scss`, `_config.yml`(kakao_js_key) |
| 포스트 미니 그래프 뷰 (TOC 위 sticky, Quartz 스타일) | `assets/js/post-graph.js`, `_layouts/single.html`, `assets/css/main.scss` |
| 최근 방문 포스트 사이드바 (localStorage, 8개) | `_includes/sidebar/recent-posts.html`, `assets/css/main.scss` |
| 사이드바 섹션 접기/펼치기 | `assets/js/sidebar-toggle.js` (`initSectionCollapse`), `_includes/sidebar.html` |
| 웰빙 코너 | `assets/js/wellbeing.js`, `wellbeing.md`, `_includes/footer.html`, `assets/css/main.scss` |
| 리서치 허브 (논문 탐색+AI 검색) | `research.md`, `scripts/build_research_db.py`, `scripts/build_embeddings.py`, `assets/research-*.json` |
| 프롬프트 라이브러리 (교육자용 큐레이션) | `prompt-library.md`(`/prompts/`), `scripts/build_prompt_library.py`, `assets/prompt-library.json` |
| 자료실 (강의+도서+교실자료 허브) | `_pages/lectures.md`, `_data/lectures.yml`, `_data/books.yml`, `_data/resources.yml`, `scripts/gen_book_covers.py`, `_sass/_lectures.scss` |
| AI에게 묻기 (RAG 챗봇, 주인장 키 + 방문자 BYOK) | `ask.md`, `research-ask/` (Vercel `dotconnector-ask`) |
| 주간 다이제스트 자동화 | `scripts/weekly_digest.py`, `.github/workflows/weekly-digest.yml`, `/digest` |
| NE 수업 디자이너 (노벨 엔지니어링 수업 설계기) | `tools/ne-designer/index.html` (front matter 없는 정적 단독 HTML) |
| 학습자 친화적 어휘 사전 (497개, 등급 대조) | `tools/vocab/index.html`, `assets/vocab-db.json` |
| 지도 도법 교육 웹앱 (메르카토르↔Equal Earth·실제 크기 겹쳐보기) | `tools/map-projection/index.html`(+`vendor/` self-host), `scripts/map-projection-prd.md` |
| 학습과학 아틀라스 (학습과학 연구 162편 3D 계보 지도, 상단 탭) | `tools/learning-science-atlas/index.html`(Three.js r147, 데이터·vendor 파일을 한 폴더에 평면 배치), 상단 탭 래퍼 `learning-science-atlas.md`(layout wide, `?inblog=1` iframe), 내려받기 `assets/learning-science-atlas/`(요약집 PDF·bib·csv), 시리즈 글 `_posts/2026-11-19-learning-science-atlas*.md` 11편 |
| 포스트 번호 표시 (홈·단일·검색 공통 넘버링) | `_layouts/single.html`, `_includes/archive-single.html`, `assets/js/lunr/lunr-store.js`·`lunr-en.js`, `assets/css/main.scss` |
| 검색 키보드 단축키 (`/`·`Ctrl/Cmd+K`) | `assets/js/search-shortcut.js`, `_includes/search/search_form.html`, `_includes/scripts.html` |
| 소개 페이지 캐리커처 히어로 (버블헤드 3레이어 + 말풍선 + 섹션 노드) · 1분 소개 영상 | `_pages/about.md`, `_layouts/about.html`, `assets/about-buddy-*.webp`, `assets/about-showreel-60s.mp4` |
| 이미 읽은 글 표시 (localStorage `readPosts`) | `assets/js/read-tracker.js`, `_includes/scripts.html`, `assets/css/main.scss` |

**독자 편의 UI (2026-07-25)** — 기조(다크 에디토리얼·블루 액센트·미니멀) 유지하며 추가:
- **포스트 넘버링**: 홈 리스트(`archive-single.html` seq)·단일 글(`single.html` 헤더, `page.collection == 'posts'` 게이트 후 `site.posts`에서 위치 탐색)·검색 결과 모두 **`전체수 − index0`** 동일 공식(최신글=총편수, 3자리 zero-pad). 검색은 `lunr-store.js`가 **`site.posts` 순회**로 seq·date를 스토어에 담아야 정확(컬렉션 docs 순서 아님) → `lunr-en.js`가 홈과 동일 카드(`.recent-posts` 상속, `.search-results` 래퍼)로 렌더
- **리스트 발췌 제거 (2026-08-03)**: 리스트 카드에서 발췌(`post.excerpt`)를 뺐다 — 이미지로 시작하는 글은 캡션/빈칸, 텍스트 글은 도입문이 나와 카드마다 제각각이라 어수선했다. 이제 제목 중심으로 통일(홈 카드는 번호·카테고리·날짜·제목·해시태그). 적용 범위: ① 홈 = `archive-single.html` **seq 분기**에서 excerpt `<p>` 제거 ② 카테고리/태그 = else 분기 excerpt를 `{% unless include.hide_excerpt %}`로 감싸고 `posts-category.html`·`posts-tag.html`·`posts-taxonomy.html` 세 곳에서 `hide_excerpt=true` 전달. **관련 글(`page__related`, grid)·컬렉션(`documents-collection`)·`posts.html` 아카이브는 플래그 미전달이라 발췌 유지**. 향후 자동화·테마 업스트림 병합이 되살리지 않도록 주의
- **페이지네이션**: `paginator-v1.html` 노출 창 ±2→±3, 임계값 5로 인접 페이지 사이 가짜 `…` 제거. `.pagination--numbered` 클래스로 숫자형만 스코프(단일 글 `.pagination--pager`와 분리), 중앙정렬 개별 라운드 칩
- **검색 단축키**: `/`·`Ctrl/Cmd+K`로 오버레이 열기(`.search__toggle` click 재사용). 자동 포커스·Esc 닫기는 테마 `main.min.js`가 이미 처리, 입력 중이면 무시. 오버레이에 `.search-hint` kbd 힌트
- **읽은 글 표시**: 방문 글을 `readPosts` localStorage에 기록(기존 `recentPosts`는 8개 한정이라 **별도 키**). 리스트·검색에서 `.is-read` + 넘버 옅게 채움 + `.entry-read` "읽음" 배지. 검색 결과는 `MutationObserver`로 비동기 렌더 대응
- **본문 이미지 지연 로딩**: `single.html`에서 `{{ content | replace: '<img ', '<img loading="lazy" decoding="async" ' }}` **빌드타임 주입**. end-of-body JS로는 이미 로드가 시작돼 늦으므로 Liquid 필터로 처리(508편 수정·재빌드 불필요)
- **프로필**(`_includes/author-profile.html`): 이메일은 mailto 링크 대신 주소(`faithfuljk@naver.com`) 표시 + 클릭 복사(onclick, no-JS mailto 폴백). 소셜 링크(Website·Facebook·GitHub·Instagram = `author.links`)에 `target="_blank"` → 새 탭
- **모바일 사이드바 토글**: `@media max-width:1023px` 안에 좌하단 FAB(2026-07-24) 뒤로 남아 있던 `.sidebar-toggle { top:70px }` 스테일 오버라이드 제거 → FAB가 상단으로 튀어 포스트 번호와 겹치던 문제 해소

**소개 페이지 (2026-08-22 재설계)**: `/about/`은 layout `about`(`_layouts/about.html` — layout `default` 기반, `#about-app` 스코프 CSS/JS 전체 보유) + `_pages/about.md`(콘텐츠). 히어로는 하프톤 도트 초상(기존 `assets/dot-connector-portrait.png`를 클라이언트 캔버스로 렌더, 원형 액자 없음) + 성과 위성 노드 그래프(노드 = 섹션 앵커 내비, innerWidth ≥1260 JS 그래프 모드 — 헤드 블록 실측 충돌 회피 포함·미만은 스택 폴백). 숫자 밴드는 Liquid 동적(`site.posts | size`·`site.data.published_books | size`·연차 `minus: 2006`). **본문 마크다운은 전부 사전 렌더링 HTML로 커밋됨** — kramdown 중첩 `markdown="1"` 의존 제거 목적이므로 활동 기록 추가는 해당 시대 `details` 안 `<li>`로 하고 summary 건수·`ab-sub` 총계(현재 224건)를 함께 갱신한다. Pretendard는 jsDelivr dynamic-subset CSS를 About 한정 로드. **연결선(그래프 모드)**: 하프톤 렌더 시 방향별 실루엣 반경을 실측(`SILH`)해 선이 흉상 가장자리에서 출발 — 사진 교체 시 자동 추종. **출발점 흔들림 수정 (2026-08-25)**: 초기 구현은 ① 실루엣을 *그려진 도트*에서 재고 ② 5° 버킷을 *최근접*으로 조회했다. 도트는 디더링·페이드·테마(`v=light?1-L:L`)로 빠지고, 목 옆 오목한 구간 때문에 반경 프로파일에 절벽(20°→25°에서 46→117px)이 생겨 **각도가 3°만 달라져도 출발점이 70.6px 튀고 8개 중 4개가 얼굴 안쪽(28~80px)에서 출발**했다(실측). 노드는 상시 미세 진동+마우스 패럴랙스로 각도가 계속 바뀌므로 로드·조작마다 다른 지점으로 보였다. → ① 실루엣을 **원본 사진의 피사체 마스크**(배경색 거리 판정)에서 2° 180버킷으로 재고 ② 빈 방향 최근접 채움 → ±28° 러닝맥스로 오목부 메움 → ±20° 이동평균 2패스 (`buildSilhouette`) ③ 조회는 이웃 버킷 **선형 보간** + 링 반경 대비 밴드 `[0.86R, 1.05R]` 클램프(`silRadius`). 결과 3° 민감도 70.6→**7.0px**, 반경 103~126px로 항상 링 가장자리, 다크/라이트 동일. 추가로 히어로·헤드 블록에 `ResizeObserver`를 걸어 스크롤바 등장·지연 폰트로 폭이 바뀌면 재배치한다. 검증은 라이브 HTML의 히어로 스크립트만 패치본으로 갈아끼운 로컬 하네스 + Edge 헤드리스(초상 이미지는 canvas taint 회피용 동일 출처 로컬 사본, `python -m http.server`) — DOM 프로브로 출발점 좌표를 3회 덤프해 0.1px 동일 확인. 색은 오로라 그라디언트(앰버→로즈→바이올렛→시안블루, 다크/라이트 팔레트 분리) + 드로우-인(진입 시 순차) + 흐르는 빛 입자(선당 1, 호버 시 그 선 증폭) + 곡률 미세 진동, 숫자 밴드는 스크롤 진입 카운트업. 모바일 스택은 CSS 세로 줄기+가지(같은 오로라 팔레트, `.ab-nodes::before/::after`). 헤드라인 "점과 점을 잇는 사람"(점 아닌 연결이 핵심 — 사용자 확정), 웹 도구 노드는 "40+"(바이브코딩 컬렉션 37+블로그 6−중복 1=실측 42, 증가 감안 표기). **`overflow-x:hidden` 함정**: 한 축 hidden이면 다른 축이 auto로 계산돼 요소가 스크롤 컨테이너가 되어 내부 스크롤바가 생김(이중 스크롤바 실측) → `overflow-x:clip` 사용. 설계 상세는 `docs/superpowers/specs/2026-08-22-about-redesign-design.md`. **바디 폴리시 (2026-08-25)**: 히어로는 유지하고 본문만 다듬음 — 시대별 "전체 기록 N건 보기"를 폼컨트롤형 회색 바에서 `fit-content` 알약 버튼+펼침 패널로, 현직 박스(`.ab-now`)의 좌측 색상 보더 클리셰를 오로라 상단 스레드+2단 컬럼(`columns:2` ≥760px)으로, 타임라인 스파인(`.ab-tl::before`)을 히어로 연결선과 같은 오로라 그라디언트로(다크/라이트 분리), 라이트 모드 히어로에 옅은 오로라 radial 틴트 3겹. 리서치 허브와 같은 오로라 아이덴티티로 수렴시키는 작업.

**히어로 캐리커처 교체 + 소개 영상 (2026-11-24)**: 위의 하프톤 초상·연결선·혜성 입자·궤도 링·모바일 줄기선 코드는 **전부 걷어냈다**(사용자: "연결선이 프로필로 지저분하게 연결되는 거 말고 깔끔하게, 익살스럽게"). 지금 히어로는 손 흔드는 캐리커처 한 명이다. `assets/about-buddy-{body,hand,head}.webp`는 **같은 캔버스 크기(371×894)의 투명 레이어 3장**이라 CSS로 겹치기만 하면 되고, 회전축은 `transform-origin`(머리 = 목 밑동 57.41% 42.95%, 손 = 손목 14.29% 48.55%)으로 준다. JS가 머리를 감쇠 스프링(회전 ±15°·위로 솟는 목 스프링)으로 흔들고, 누르면 깡충 뛰며 출렁인다. 노드에 올리면 그쪽으로 갸웃하고 말풍선이 노드의 `data-say` 대사를 친다(평소 대사는 버튼의 `data-lines`, 누를 때는 `data-poke`, `|` 구분). 캔버스는 별 배경만 그린다. 레이어 분리의 함정: ① 머리를 턱선에서 자르면 몸통에 남은 턱 가장자리 피부가 기울 때 선반처럼 남는다 → 컷 라인 아래 턱 피부를 색(피부 판정)으로 머리 레이어에 옮김 ② 그 자리가 비면 턱이 들릴 때 배경이 비친다 → 정지 상태에 **가려지는 픽셀에만** 실제 목 텍스처를 칠한 목 기둥을 둠(보이는 픽셀을 칠하면 정지 화면이 달라짐) ③ 손목·목 페더 행은 몸통에서 지우지 않아야 정지 합성이 원본과 픽셀 단위로 같다(검증: 원본 컷아웃과 3레이어 합성의 최대 차이 0). 배경 제거는 `rembg`(isnet-general-use, `py -3.12`). 새 `#reel` 섹션은 세로 1분 쇼릴을 720p로 다시 인코딩(24MB→12.5MB, `-movflags +faststart`)해 `assets/about-showreel-60s.mp4`로 저장소에 둔다 — 릴리스 자산은 `application/octet-stream`이라 Safari `<video>` 재생을 장담할 수 없어 같은 출처를 택했다. `preload="none"`+포스터라 방문만으로는 영상을 받지 않는다. 영상은 `object-fit:contain`이어야 한다 — `cover`로 두면 전체화면(가로 화면)에서 세로 영상이 잘린 채 확대된다(사용자 지적, `:fullscreen`·`:-webkit-full-screen` 규칙도 함께 둠).

**히어로 첫 화면 정돈 (2026-12-26)**: 데스크톱 히어로를 JS 절대 배치(1260px 이상 `.gm`, 노드 `data-x`·`data-y` + 겹침 실측 + 떠다니기)에서 **CSS 그리드 세 칸**(1024px 이상: 왼쪽 소개·칩, 가운데 캐릭터, 오른쪽 바로가기 2열)으로 바꿨다. 예전에는 스크립트가 돌기 전에 스택 배치가 먼저 그려졌다가 노드가 흩어지고, 폰트가 늦게 오면 한 번 더 자리를 옮겼다. 지금은 분기가 전부 미디어쿼리라 첫 페인트부터 자리가 고정된다. `.gm` 클래스와 노드 좌표 계산은 없앴고(`data-x`·`data-y`·`data-d`는 마크업에 남았지만 쓰지 않는다) JS는 별 배경 캔버스와 캐릭터만 움직인다. 첫 인사는 HTML에 적힌 글을 그대로 두어 빈 말풍선이 먼저 보이지 않는다(예전에는 비웠다가 0.45초 뒤 타자 효과로 다시 썼다).

**캐릭터 대사 확장 (2026-12-26)**: 대사는 전부 `_pages/about.md`의 `#ab-buddy` 속성과 노드 `data-say`에 있고 `|`로 나눈다. `data-lines`(평소, 첫 줄은 고정 인사이고 나머지에서 방문마다 4줄을 뽑는다), `data-t-night|morning|lunch|afternoon|evening`(둘째 줄로 나오는 시각 인사), `data-poke`(누를 때, 섞어서 순환), `data-combo`(1.1초 안에 4번 연달아 누를 때), 노드 `data-say`(2~3줄 중 하나, 같은 줄 연속 금지). 줄을 더하려면 속성에 `|새 대사`만 붙이면 된다. 말풍선 폭이 데스크톱 300px·모바일 250px라 한 줄은 34자 안쪽으로 쓴다.

**소개 페이지 닷타운 묶음 (2026-12-24)**: 개발 절 첫머리에 `#dot-town`을 두고 세로 60초 영상(`assets/dot-town-reel.mp4`, `assets/dot-town-reel-poster.jpg`)을 보여준다. 모양은 에이전트 타운과 같은 `ab-reel-in`을 쓴다. 원본은 `tigerjk9/Vibe-project-collection`의 `film/`이고, 거기서 영상을 다시 구우면 `assets/video/dot-town-3d-vertical-720x1280.mp4`를 이쪽에도 복사한다. 웹 도구 노드는 "60+"로 고쳤다(닷타운 59 + 블로그 안에만 있는 AI에게 묻기·지식그래프·프롬프트 라이브러리·에이전트 타운 4 = 63).

**`tools/` 정적 단독 페이지**: front matter 없는 `tools/<슬러그>/index.html`은 Jekyll이 정적 파일로 그대로 복사한다(exclude 목록에 없음). 테마 CSS·`sidebar-toggle.js`가 로드되지 않아 라이트모드 앵커 색·플로팅 ☰ 버튼 함정이 원천 차단된다 — layout default 커스텀 페이지에 필요한 `#앱ID` 스코핑도 불필요. 첫 사례가 NE 수업 디자이너(`/tools/ne-designer/`), 두 번째가 어휘 사전(`/tools/vocab/`), 세 번째가 지도 도법 웹앱(`/tools/map-projection/` — D3+vendor/ self-host, `?embed=1`로 Equal Earth 글에 iframe 삽입·postMessage 자동 높이, 실제 크기 겹쳐보기 오버레이). 검증은 스크래치패드 복사 후 Edge 헤드리스 `#demo` 해시 렌더 캡처(메모리 `project_tools_static_pages`·`project_map_projection_tool`). **모바일 검증은 window-size 최소폭 아티팩트 때문에 390px iframe 하네스로 캡처**(SVG 오버레이 라벨은 viewBox 단위라 좁은 화면에서 작아짐 → `@media(max-width:480px) .ovlab` 폰트 상향). 한글 줄바꿈 고아 방지는 `word-break:keep-all`. 데이터 fetch가 절대경로(`/assets/...`)면 로컬 file:// 에서 안 잡히므로 `window.fetch`를 목데이터로 덮어쓴 사본을 만들어 캡처한다.

> **`[hidden]` 무력화 함정 (2026-08-04 실측)**: 저자 CSS에서 `display`를 지정한 요소는 UA 스타일시트의 `[hidden]{display:none}`을 **이겨서** JS의 `el.hidden = true`가 통하지 않는다. 어휘 사전 `.more{display:block}`이 그래서 결과가 0건일 때도 "더 보기" 단추를 계속 보여줬다(누르면 라벨이 `더 보기 (0개 남음)`으로 바뀜). `display`를 주는 셀렉터마다 `&[hidden]{display:none}`을 짝으로 붙인다. `display` 미지정 요소(`.clr`·`.kbd`)는 무영향.

**다크/라이트 모드**: `html[data-theme="light"]` CSS 레이어 방식. 컴파일된 dark skin 위에 light 오버라이드 덮기. anti-FOUC 인라인 스크립트를 `_includes/head.html` CSS `<link>` 이전에 삽입. `theme-toggle.js`는 이벤트 위임 방식 — masthead와 모바일 사이드바의 `.theme-toggle` 버튼 모두 처리.

**모바일 사이드바**: `injectMobileSidebarHeader()`가 사이드바 최상단에 `.sidebar-mobile-header`(테마 토글 포함)를 주입. iOS Safari dvh 버그는 `height: 100dvh; max-height: 100dvh`로 수정.

**본문 복사**: `.page__content` DOM 클론 → `.sidebar__right`, `[rel="permalink"]`, `.sr-only` 제거 → `innerText` 복사. 복사 텍스트에 `원문링크: <decoded URL>` 자동 삽입 (`## 출처` 섹션 앞, 없으면 맨 끝). URL은 `decodeURIComponent(window.location.href)`로 한글 디코딩.

**출처 섹션**: 모든 자동화 포스트의 출처는 `## 출처` 헤딩으로 통일한다(기존 `<출처>` 태그 폐기 · 2026-04-28 프롬프트 7개·기존 포스트 54편 전량 변환).

**링크 복사**: 포스트 URL만 단독 복사. raw `window.location.href` 사용 (NFC 인코딩 형태). iOS Safari는 한글을 NFD로 클립보드에 저장해 카카오톡·메모앱 등 NFC 기대 환경에서 깨지므로 디코딩된 한글 URL은 모바일에서 위험. 본문 복사 안의 "원문링크:" 표시는 사람이 읽는 텍스트라 디코딩 유지. **링크복사 버튼은 상단이 아니라 하단 소셜 공유 패널에 있음**(아래 참고). 상단 `.post-copy-wrap`엔 본문 복사만 남김.

**소셜 공유 패널** (`_includes/post-share.html` · `assets/js/post-share.js` · `main.scss`의 `.post-share`/`.share-btn`, 2026-07-11): 포스트 하단(`single.html`에서 `page.date` 있는 글, footer meta 뒤·pagination 앞)에 카카오톡·X·링크드인·페이스북·스레드·링크복사 버튼. 테마 기본 `social-share.html`(X·FB·LinkedIn·Bluesky)은 중복이라 제거. `window.__currentPost`(title/url/description/image, `seo.html` OG 이미지 재사용)를 JS가 소비. X·링크드인·페이스북·스레드는 표준 인텐트 URL 팝업(키 불필요).
- **CSS float 함정**: `.post-share`는 테마 `.page__meta`/`.page__share`처럼 `float:inline-start; width:100%; clear:both` 필수(`_sass/minimal-mistakes/_page.scss:55-63`). 없으면 float된 `.page__content` 옆에 끼어 "오른쪽에 붙은" 것처럼 렌더됨.
- **카카오톡 = 도메인 2곳 + 키 일치 (에러 4019, 비직관)**: `Kakao.Share.sendDefault`는 ① 제품 링크 관리→웹 도메인(링크 이동) ② 플랫폼 키→JavaScript 키→**JavaScript SDK 도메인**(SDK 인증, 4019 담당) **두 곳** 등록 필요. `_config.yml`의 `kakao_js_key`는 **SDK 도메인이 등록된 바로 그 키**여야 함(JS 키 여러 개면 엉뚱한 키 등록으로 4019 지속 — 실제 `9751bcbf…`→`9e4827c8…` 교체로 해결). 도메인은 scheme+host만(경로/슬래시 자동 제거). JS 키는 도메인 제한 공개 클라이언트 키라 커밋 안전(REST API/Admin 키는 금지). SDK는 `kakao_js_key` 설정 시에만 로드, 미설정 시 카카오 버튼은 OS 공유시트→링크복사 폴백.

**사이드바 섹션 높이**: 데스크톱 `max-height: calc(60vh - 120px) !important` — 최근 방문 8개가 잘리지 않도록 확대 (2026-07-11, 이전 `calc(50vh - 175px)`). 내부 스크롤(얇은 4px 스크롤바) 유지.

**웰빙 코너**: `assets/js/wellbeing.js`가 IIFE `(function(W){...})(window.WB = window.WB || {})`로 실행됨. 내부 `$` 헬퍼는 `id => document.getElementById(id)` (jQuery 아님). `W.init()`에서 각 모듈 호출을 개별 `try/catch`로 래핑해 한 모듈 오류가 나머지에 영향 없음.
- **`/wellbeing/` 페이지**: `wellbeing.md` — meta refresh + JS로 `https://comma-for-wellbeing.vercel.app/` 즉시 리디렉트. 상단 네비게이션 "쉼표" 메뉴도 동일 외부 URL 직접 연결
- **푸터**: `_includes/footer.html` — 로고+저작권만. `max-width:400px; margin:0 auto; text-align:center` 인라인 style 컨테이너로 중앙 정렬. CSS 클래스 방식은 인라인 style에 특이성이 져서 HTML 인라인으로 직접 지정
- **네비게이션** (`_data/navigation.yml`): 쉼표(comma-for-wellbeing.vercel.app), 기록 대화(dotconnector-log.vercel.app), 말씀의 길(malsseum-ui.vercel.app) 외부 링크 포함

**모바일 최적화** (`assets/css/main.scss` `@media (max-width: 1023px)` 블록):
- 사이트 제목 한 줄 고정: `max-width: calc(100vw - 200px)` + `overflow: hidden` + `text-overflow: ellipsis` + `flex-shrink: 1`. **예약폭 함정(2026-07-24)**: 155px 가정은 실측 버튼 영역(테마토글44+검색44+햄버거52+패딩·여백≈180px)보다 작아 masthead row가 뷰포트를 넘고 맨 끝 햄버거가 화면 밖으로 밀렸음 — 우측에 버튼을 추가하면 이 예약폭도 함께 늘려야 한다. 모바일 토글은 36/40으로 축소
- hits 배지: 상단 메뉴가 아니라 **푸터**(로고·저작권 아래)에 배치 — 메뉴에 넣으면 이미지 로드 폭 변동으로 greedy-nav 배치가 무너짐(실측 사고 2회)
- 플로팅 사이드바 토글(파란 ☰): 모바일에선 **좌하단 원형 FAB**(44px) — 상단(top 80px)은 제목·헤딩과 겹쳐 지저분
- 테이블 가로 스크롤: `.page__content table { display: block; overflow-x: auto; -webkit-overflow-scrolling: touch }`
- 코드 블록 가로 스크롤: `.page__content pre, .highlight { overflow-x: auto }`
- 이미지 뷰포트 이탈 방지: `.page__content img { max-width: 100%; height: auto }`

## 캐시 버스팅

`_includes/head.html`의 `main.css`와 `_includes/scripts.html`의 로컬 스크립트는 주소에 `?v={{ site.time | date: '%s' }}`를 붙여 배포마다 새 주소가 되게 한다(2026-12-16). 붙이기 전에는 미니 그래프를 바꿔 배포해도 휴대폰 브라우저가 예전 `main.css`·`post-graph.js`를 계속 써서 예전 그래프가 보였다. 새 로컬 CSS·JS를 추가할 때도 같은 쿼리를 붙인다.

## 사용성 개선 (2026-12-17)

닐슨 휴리스틱으로 로컬 빌드를 1440·390px에서 캡처해 찾은 문제를 고쳤다.

- **데스크톱 본문 폭**: `main.scss`가 `#main`을 320px 밀고 그 안에서 사이드바(300px)가 또 자리를 잡아 1440px 화면에서 본문 칸이 485px였다. 밀지 않고 `#main`·`.masthead__inner-wrap`을 `max-width: 1400px`로 가운데에 둔다(본문 칸 1440px에서 718px, 1280px에서 598px, 1024px에서 544px). 화면이 1520px보다 좁으면 왼쪽 여백이 없어 고정 토글 버튼이 프로필 위에 겹치므로 `body:has(#main > .sidebar)`일 때만 64px 들인다. 사이드바를 접으면 `display: none`으로 자리를 없애고 `#main`을 1100px로 좁혀 본문을 가운데에 모은다. 상단 메뉴도 320px을 돌려받아 1440px에서 여덟 항목이 다 보인다.
- **사이드바 목록**: 카테고리는 글 많은 순 12개를 한 줄씩(`.side-cats`), 태그 클라우드는 글 많은 순 30개만 싣고 각각 전체 보기 링크(`.side-more`)를 둔다. 전에는 태그 1,512개가 모든 페이지에 실려 홈 HTML이 326KB였다(지금 67KB). 두 include는 페이지마다 같은 내용이라 `_config.yml`의 `cached: true`로 `include_cached`를 쓴다. 정렬은 `100000+글수|이름` 문자열을 만들어 `sort | reverse` 한다. 태그 링크는 태그 페이지 섹션 id와 맞게 `slugify`로 만든다(전에는 `cgi_escape`라 대문자·공백이 든 태그가 섹션에 닿지 않았다).
- **태그·카테고리 페이지 무게**: `posts-taxonomy.html`이 (1..최대 글 수) × 전체 분류 이중 반복이라 반복마다 찍히는 공백만 태그 페이지에서 13MB였다. 정렬한 배열을 한 번만 돌게 바꾸고, 태그 페이지는 `compact=true`로 글을 제목·날짜 한 줄(`.tax-list`)로 낸다. 태그 18MB→1.7MB, 카테고리 2.2MB→1.3MB, 전체 빌드 209초→88초. 뇌 지도가 선을 셀 때 `.tax-list a`도 읽도록 `category-brain.js` 셀렉터에 넣었다.
- **태그·카테고리 페이지 접기 (2027-01-01)**: 무게를 줄인 뒤에도 글 목록이 전부 펼쳐져 카테고리 페이지가 11만 px, 태그 페이지가 45만 px였다. `assets/js/taxonomy-fold.js`가 분류마다 글 몇 편만 남기고 "나머지 n편 보기" 버튼을 붙인다(카테고리 4편, 태그 5편. `posts-taxonomy.html`의 `fold_posts`). 태그는 분류가 1,559개라 섹션은 위 24개, 색인은 위 60개만 보이고(`fold_sections`, `fold_index`) 색인 위에 찾기 입력, 아래에 전체 보기 버튼이 붙는다. 색인·뇌 지도의 점·주소의 `#이름`으로 고른 분류는 숨어 있어도 바로 열리고 전부 펼쳐진다. 글 목록은 HTML에서 빼지 않았다. 뇌 지도가 그 목록에서 선을 세고, 스크립트가 꺼진 브라우저에서는 전부 펼쳐진 채 보여야 해서다. 접기는 스크립트가 `.tax-ready`를 붙인 뒤의 CSS(`main.scss`)로만 한다.
- **카테고리 페이지 글 목록을 태그 페이지와 같게 (2027-01-01)**: 카테고리는 큰 제목과 읽는 시간(`archive-single.html`), 태그는 제목·날짜 한 줄(`.tax-list`)이라 같은 종류의 페이지가 달라 보였다. `_layouts/categories.html`도 `compact=true`로 넘기고 먼저 보이는 글 수를 태그와 같은 5편으로 맞췄다.
- **모바일 글 첫 화면**: 본문 위에 미니 그래프와 목차가 놓여 첫 문단이 833px에서 시작했다. `post-graph.js`가 1024px 미만에서 `#post-graph`를 `.page__content` 뒤로 옮기고(`.post-graph--after`), 본문 위 목차는 숨긴다(오른쪽 아래 `#mobile-toc-btn` 서랍이 같은 목차를 연다). 첫 문단이 301px에서 시작한다.
- **모바일 사이드바가 눌리지 않던 문제**: `#main`의 등장 애니메이션(`intro 0.3s both`)이 쌓임 맥락을 만들어 그 안의 사이드바(z 999)가 body 바로 아래 어두운 막(z 998) 밑에 깔렸다. 열린 사이드바가 어둡게 보이고 링크를 눌러도 막이 받아 닫히기만 했다(`elementFromPoint` 실측). 1023px 이하에서 `#main`의 애니메이션을 끄고, 사이드바에 좌우 16px 여백을 줬다.
- **문구**: 상단 메뉴 `Categories`·`Tags`와 사이드바 제목을 한글로 바꿨다(`_data/navigation.yml`, `_config.yml`의 `sidebar`). 사이드바 접힘 상태는 제목 슬러그를 localStorage 키로 쓰므로 제목을 바꾸면 그 섹션의 저장된 접힘 상태가 초기화된다. 외부로 나가는 "바이브코딩"은 `target: _blank`만 둔다(↗ 표시는 주인장 요청으로 2026-12-18 제거). 글 끝 날짜는 `_config.yml`의 `date_format: "%Y.%m.%d"`(없으면 테마 기본 `December 16, 2026`), 목차 제목은 `_data/ui-text.yml` ko의 `toc_label`. 이전/다음 버튼에 글 제목을 함께 넣었다(`_includes/post_pagination.html`, 모바일은 두 줄까지). 지식 그래프 안내문은 터치 화면에서 "두 손가락으로 확대"로 바뀐다. `/ask/`의 "140여 편" 고정 문구는 빼고, 서버가 편수를 알려 줄 때만 숫자를 보인다(`#ak-total-wrap`).
- **프로필**: 사이드바 사진을 캐리커처(`assets/profile-caricature.jpg`, 1024px 원본에서 머리·어깨·흔드는 손이 원 안에 들어오게 잘라 400px)로 바꾸고, 프레임을 궤도 링에서 오로라 링으로 바꿨다(`main.scss`의 `.author__avatar a::before`, 데스크톱만). 후보 넷(궤도 링, 주황 글로우, 오로라 링, 점 고리)을 다크·라이트로 그려 놓고 사용자가 오로라 링을 골랐다. 고리는 마스크로 뚫어 사진과 띄우므로 바탕색과 무관하고, 라이트 테마는 한 단계 짙은 색을 쓴다. 예전 사진 `assets/jinkwan.png`는 남겨 뒀다.
- 전체 페이지 캡처(`fullPage: true`)는 `#main`이 빈 채로 찍힐 때가 있다. 화면 크기 캡처로 확인한다.
- **카테고리 중복 정리 (2026-12-17)**: `소프트웨어 개발`(3)·`소프트웨어 공학`(1)·`소프트웨어`(2)를 `소프트웨어개발`로 합쳐 46개→43개. 사이트 기본 permalink가 `/:categories/:title/`이라 front matter에 `permalink:`가 없는 글은 카테고리를 바꾸면 주소가 바뀐다. 고친 여섯 편은 모두 `permalink: /post/…`가 있어 주소는 그대로다. 글 1~2편짜리 카테고리(문화·서비스·게임·정치·스피치·트렌드·뇌과학·축구 등)는 합칠 곳을 주인장이 정해야 해서 남겼다.
- **소규모 카테고리 통합 (2026-12-17)**: 글 1~4편짜리 16개를 가까운 큰 카테고리로 옮겨 43개→27개. UX→HCI, 뇌과학→인지과학, 정치·문화→사회, 축구→조직문화, 창의성→심리학, 디지털 리터러시→교육, 스피치·비즈니스 커뮤니케이션→자기계발, 서비스→디자인, 트렌드→다이제스트, 과학·디지털 인문학→기술, CSL→교육혁신, 게임→바이브코딩, 음악→글에 따라 심리학·학습과학. 논문리뷰 글 4편의 카테고리가 바뀌어 `research-db.json`은 해당 필드만 고쳤다. `build_research_db.py`를 통째로 돌리면 DB에 아직 없는 12월 논문 글 22편이 임베딩 없이 들어온다.
- **카테고리·태그 섹션 내부 스크롤 제거 (2026-12-17)**: 데스크톱 `.sidebar-section__content`의 `max-height: calc(60vh - 120px) !important` 캡 때문에 12개·30개로 줄인 목록도 잘려 스크롤바가 생겼다. `:has(.side-cats, .tag-cloud)`인 섹션만 캡을 풀었다(최근 방문·저서는 그대로). 같은 캡의 `!important`가 접힘 규칙(`max-height: 0`)을 이겨 접어도 420px 빈 자리가 남던 것도 `.collapsed` 쪽에 `!important`를 붙여 고쳤다. 사이드바를 요소 단위로 캡처(`element.screenshot`)하면 하얗게 나오므로 뷰포트 캡처에 `clip`을 쓴다.

**모바일 메뉴 깜빡임 재수정 (2026-12-26)**: `nav-ready`를 `main.min.js` 바로 뒤 인라인 스크립트에서 곧장 붙였더니 여전히 '소개'가 먼저 보였다. greedy-nav의 접기는 `$(function(){…})`, 곧 문서를 다 읽은 뒤(DOMContentLoaded)에 돌기 때문에 표시가 접기보다 먼저 붙었다. `_includes/scripts.html`에서 같은 jQuery ready 줄 뒤에 세워 접기 다음에 붙이게 했다(3초 안전장치 포함). **검증할 때는 `main.min.js`가 아니라 그 뒤 스크립트(`theme-toggle.js` 등)를 늦춰서 그 사이 화면을 본다.** 첫 수정 때는 `main.min.js`만 늦춰 이 구간을 보지 못했다.

**데스크톱 메뉴 간격 (2026-12-30)**: 메뉴가 9개가 되자 1024~1439px에서 뒤쪽 항목(스킬·학습과학 아틀라스·소개)이 ☰로 접혔다. 폭이 가장 빠듯한 곳은 왼쪽 64px 여백이 더 붙는 사이드바 페이지(홈·글)이고, 1280px부터는 루트 글자가 16→17.6px로 커져 1279px보다 오히려 더 모자란다. `main.scss`에서 1024px 이상 링크의 좌우 `margin`(테마 기본 1rem)을 없애고 `padding-inline: 0.5rem`만 남겼으며, 남는 폭은 `.visible-links { justify-content: space-evenly }`로 나눈다. greedy-nav는 li 폭 합계로 접을지 정하므로 **간격을 넓히려고 링크에 margin·padding을 더하면 다시 접힌다**. 실측 여유는 홈 1024px에서 40px(세로 스크롤바 15px을 빼면 25px), 1280px에서 210px이라, 항목을 하나 더 넣으면 1024px에서 다시 접힌다. 1023px 이하는 종전대로 ☰로 접힌다.

**독립 페이지용 메뉴바 `_includes/site-bar.html` (2026-12-26)**: 지식그래프(`layout: null` 전체 화면)와 바이브코딩(다른 사이트를 새 탭으로 열던 링크)에서는 블로그 메뉴바가 보이지 않았다. `main.css`·jQuery 없이 도는 가벼운 메뉴바를 따로 만들어 두 곳에 넣었다. 항목은 `_data/navigation.yml`에서 오고, 지금 페이지에 `aria-current`가 붙는다. 1023px 이하는 ☰ 드롭다운이다. 높이는 `--site-bar-h`(56px, 모바일 52px)이고 본문은 그만큼 아래에서 시작한다(지식그래프는 `#kg-container { top: var(--site-bar-h) }`). 바이브코딩은 `/vibecoding/`(`vibecoding.html`)이 메뉴바 아래 iframe으로 닷타운을 담고, 오른쪽 아래 '새 탭에서 크게 보기'를 둔다. **`layout: null` 페이지를 새로 만들면 `<body>` 맨 앞에 `{% include site-bar.html %}`를 넣는다.** iframe 안을 누르면 바깥 문서가 click을 못 받으므로 드롭다운은 `window blur`에서도 닫는다.

**뇌 지도 로딩 표시 (2026-12-26)**: 홈·카테고리·태그 위쪽의 뇌 지도(`#cat-brain`)는 스크립트가 본문 맨 끝에서 돌기 전까지 검은 빈 칸이었다. `.cat-brain__stage::before`(도는 고리)와 `::after`("지도를 그리는 중")를 넣었고, `category-brain.js`가 `is-ready`(다 그림)나 `is-idle`(그릴 수 없음)을 붙이면 사라진다. 그리지 못하는 경로를 새로 만들면 `is-idle`을 붙여 고리가 계속 돌지 않게 한다. 지식그래프는 원래 `#kg-loader`가 있다.
