# 강의자료 하네스·자료실·도서 원고·대용량 자료

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## 강의자료 큐레이션 하네스 (`/lecture-archive`) — 개발 중

황민호 수석 KIST Claude Code 워크숍 자료(`260429_황민호_강의자료.Zip`)를 첫 사례로 강의자료 zip 한 묶음(slides·instructor-notes·handout·labs·N 기능 카탈로그) → `_lectures/` Jekyll collection 자동 큐레이션. 5명 Superpowers 멀티 에이전트 팀(inventory·parser·curator·builder·reviewer).

**현재 상태 (2026-05-24 기준 Phase A+B 완료, Phase D 첫 변환·큐레이션 완료, Phase C 자동화 진입점 미완)**

| Phase | 산출 | 상태 |
|-------|------|------|
| 디자인 | `docs/superpowers/specs/2026-05-22-lecture-curation-harness-design.md` (605줄) | ✅ |
| Plan | `docs/superpowers/plans/2026-05-22-lecture-curation-harness-plan.md` (1957줄, 19 task) | ✅ |
| A 인프라 | `_config.yml` collections.lectures·`_layouts/lecture.html`·`_sass/_lectures.scss`·`_data/lectures.yml`+`navigation.yml`·`_includes/lecture-card.html`+`lecture-nav.html`·`_pages/lectures.md` | ✅ |
| B 스크립트 | `scripts/lecture_archive/{utils,parse_slides,extract_notes,map_features,build_site,orchestrate}.py` + tests/ (18 tests pass) | ✅ |
| D 첫 변환·큐레이션 (수동) | `claude-code-edu`: 허브 + 22 feature 페이지 + 슬라이드·핸드아웃·OG 커버. 김진관/닷커넥터 큐레이션 메타 + K-12 교사 듀얼 트랙 (15장 슬라이드 + 6곳 핸드아웃) + 허브 카드 큐레이션 배지·크레딧 + Reveal 캔버스 1280x820 + 핸드아웃 터미널 카드 재설계 | ✅ |
| C 자동화 진입점 | `~/.claude/skills/lecture-archive-orchestrator/SKILL.md` + `~/.claude/commands/lecture-archive.md` (두 번째 강의부터 적용 예정) | ⏳ |

**큐레이션 작업 패턴 (claude-code-edu에서 정착)**

- **격리 모드 유지**: `_lectures/` collection은 `_posts` 흐름과 분리돼 사이드바·지식그래프·검색에 침투 0건이다(`_posts` 400+개·`knowledge-graph.json`·`_includes/sidebar/*.html` 영향 없음). 강의자료 추가 시 `bundle exec jekyll build && ls _site/categories/ | wc -l && ls _site/tags/ | wc -l` 카운트가 변경 전후 동일해야 함
- **외부 기관명 de-institutionalization**: 제3자 강의자료를 블로그에 올릴 때 슬러그·타이틀·HTML에서 KIST 등 기관명을 청중명(교육자)으로 치환 (`claude-code-edu`). HTML 치환은 `sed`보다 Python `str.replace()`로 하되 순서 주의 (긴 표현 먼저)
- **OG 커버**: `scripts/gen_lecture_cover.py`로 Pretendard 4 weight (Black/Bold/SemiBold/Medium) 사용, 슬레이트 네이비 + 블루/앰버 액센트 + macOS 도트 터미널 카드. 폰트는 `.fonts/` (gitignore)에 다운로드 — 스크립트 헤더 docstring에 다운로드 안내
- **큐레이션 메타 일관화**: 원작자/큐레이터 2-칸 메타를 슬라이드 표지·강사 소개·마무리·푸터 + 핸드아웃 표지·푸터에 동시 표기. `_data/lectures.yml`의 `curator`+`curation_note` 필드로 허브 카드에도 자동 배지 노출 (`curator` 없으면 원작자 1줄 분기)
- **K-12 교사 듀얼 트랙**: 페르소나 카드·prompt 예제·결과 화면 3 레이어를 **동시** 환원해야 톤 바뀜. 시나리오 한 줄만 추가하면 본문이 학술 톤이라 어색. "교사 자리 / 연구자 자리" 듀얼 페르소나로 통일
- **Reveal 캔버스**: 한국어+카드 밀도 슬라이드는 기본 960×700이 좁아 잘림 → `width: 1280, height: 820, margin: 0.04`가 안전 기본값. `.card-grid-4`에 카드 5장 넣으면 inline `style="grid-template-columns: repeat(3, 1fr);"`로 3-col 강제
- **핸드아웃 터미널 카드**: 절대 위치 `.fcmd-tag`는 점선·코드 첫줄과 겹침 → 터미널 타이틀바(`bg-strong`) + 코드블록(`bg-soft`) 2단 flow + macOS 도트 정체성

**진입점**:
```powershell
/lecture-archive <zip-path> [--slug <slug>] [--dry-run] [--no-push] [--skip-playwright] [--rerun parser|curator|builder]
```

**의존성**: playwright(Chromium ~150MB)·beautifulsoup4·google-genai·weasyprint·Pillow·PyYAML·pytest. 기존 `.env`의 `GEMINI_API_KEY` 재사용.

**알려진 동작 특성**:
- **`_pages` include 필수**: `_config.yml`에 `include: [_pages]` 누락 시 `/lectures/` 404. Jekyll은 `_` 접두사 디렉토리를 기본 무시한다.
- **PDF iframe 자동 로드 금지**: 강의 페이지에 `<iframe src="….pdf">`를 항상 로드하면 모바일 브라우저가 렌더 대신 **페이지 진입 즉시 다운로드**를 트리거한다(문해력 교안에서 실측). 다운로드형 자료는 `.gyoan-btn` 내려받기 버튼(`download` 속성) + 클릭 시 lazy iframe 미리보기(≤1023px 미리보기 숨김) 패턴을 쓴다 — `_lectures/literacy-reading-muscle/index.md` 참고. **미리보기 iframe의 PDF는 반드시 같은 출처(`/assets/...`) 파일이어야 한다 (2026-11-06 실측)**: GitHub 릴리스 자산은 `Content-Disposition: attachment` + `application/octet-stream`으로 내려오고 CORS 헤더도 없어서, iframe에 넣으면 화면에 그려지지 않고 파일만 내려받히며 fetch→blob 우회도 막힌다. 내려받기 링크는 릴리스여도 되지만 미리보기는 저장소 안 사본을 가리킨다(`question-inquiry-coop-lesson`이 그 예, 6.8MB). `literacy-reading-muscle`의 미리보기는 릴리스 URL(gyoan.pdf 10MB)이라 같은 이유로 지금도 동작하지 않는다 — 사본을 두거나 미리보기 버튼을 빼야 한다. 여러 자료를 한 페이지에 두면 버튼마다 `data-preview="<slot id>"`로 묶는다.
- **커버 이미지**: 강의 현장 사진은 초상권 위반 가능. Pillow로 1200×630 텍스트+터미널 모크업 생성(`Malgun Gothic` 폰트 필수). `assets/lectures/<slug>/cover.jpg` 위치.
- **Python 3.9 호환**: 모든 스크립트가 `from __future__ import annotations` + `typing.Union/Optional/List/Dict` 사용. PEP 604 `bytes | str`은 사용자 환경에서 작동 안 함.
- **Subagent 환경 Ruby 부재**: Claude Code Agent dispatch subagent에는 `bundle`·`ruby`·`jekyll` PATH 없음. Jekyll 변경 검증은 사용자 측 직접 빌드로.
- **slug 사용자 게이트**: curator가 `_workspace/<slug>/03_features/_slug_map.yml` 출력 후 builder는 사용자 명시 승인 ("slug 승인") 대기. URL은 영구적이므로 한 번에 정함.
- **KIST zip 통합 검증 통과**: orchestrate.py가 zip 5종 자산(slides.v2.html·instructor-notes.v2.md·handout.v2.html·labs.md·07_feature_ideas.md) 자동 발견, Playwright Chromium으로 98장 PNG 캡처 성공, `atom_mode: feature_catalog` 자동 결정.

**도서 원고 섹션 (2026-07-07, 8권 갱신 2026-07-21)** — `/lectures/` 허브는 "워크숍 강의"(`_data/lectures.yml`) + "도서 원고"(`_data/books.yml`) 2섹션 구성.
- **9권·10권(2026-10)도 Book-Publisher 웹북**이다. 9권은 JUST VUILD 3회차 강의 교재, 10권은 서울시민대학교 강연 웹북(소스 `websites/book-10-seoul-citizen-ai-literacy/`, 같은 주소의 `websites/seoul-ai-literacy-reader/`는 V4 정적 복원본이라 재배포 금지). 10권의 원천 강연은 공개 레포 `tigerjk9/seoul-citizen-ai-literacy`(V10 강연 사이트, 기본 브랜치 `main`)이고 이전 판 V4·V7·V8·V9 교안·슬라이드는 그 레포 릴리스 `lecture-archive`에 있다. 발표 대본은 공개 레포에 두지 않는다. 블로그 강연 카드 썸네일이 그 레포의 `assets/og-image.jpg`를 직접 불러오므로 그 파일은 지우지 않는다. 잠금 카드 웹북 주소는 공개 문서·README·주석에 적지 않는다.
- **11권(2026-12-23)은 「기계의 정답보다 네 생각이 궁금해」**다. Book-Publisher가 아니라 별도 비공개 저장소 `tigerjk9/ai-off-20-minutes-book`에서 만들어 Vercel에 공개 배포한 웹북(ai-off-20-minutes-book.vercel.app)이고, 소개 글(`/post/ai-off-webbook/`)에서 이미 주소를 밝혔으므로 4권처럼 잠금 없이 연결한다. 11권이 최신이 되어 10권의 `status: 최신`을 내렸다(10권 표지는 배지가 박히지 않은 별도 이미지라 재생성 불필요).
- 도서 1~7권은 `tigerjk9/Book-Publisher`(비공개 레포) 완성 원고 — 전부 라이브 Vercel 웹 도서로 새 탭 연결(웹 도서가 단일 진실 소스, 원고 개정 시 Vercel만 재배포하면 블로그는 무수정. 1권은 teacher-claude-guide.vercel.app — 최초 편입 때 배포 없는 줄 알고 블로그 내 전문 렌더링했다가 사용자가 URL 확인해 줘 제거).
- **8권(2026-07-21)은 한빛미디어 신간(요즘 교사를 위한 웹앱 만들기 with 바이브 코딩 · 서명 확정 2026-08-24 · 이상선·김진관·김상섭·이대형·윤신영 공저)으로 유일하게 블로그 내부 큐레이션 정리본(`_lectures/vibecode-for-teacher/`)에 연결** — 페이지 본문은 목차·파트별 요약·실습 표·컴패니언 GitHub(lifeofpi-ux/vibecode-for-teacher) 중심이고, **4교지 수정 원고(2026-08-26 · 145쪽 · 43MB)는 릴리스 태그 `vibecode-for-teacher-book`** 자산(`vibecode-for-teacher-proof4-2026-08-26.pdf`)으로 올려 '원고 내려받기' 섹션에서 링크한다 — 저장소에 커밋 금지. 목차 표기는 4교지 목차를 따른다(로컬 환경 / React / 8장 '개발부터 배포까지, 내 손으로 완성하기').
- 통일 표지 재생성: `py scripts/gen_book_covers.py [볼륨…]` (인자 없으면 전체, `7 8`처럼 특정 권만 재생성 — 기존 01~06 무변경 유지용. 8권은 per-book `eyebrow`/`footer` 오버라이드로 닷커넥터 대신 한빛미디어 브랜딩. `.fonts/` Pretendard 필요, 출력 `assets/lectures/books/book-0N-cover.jpg`, 권별 액센트 컬러).
- 상태 배지: 최신(앰버)·이전 판(슬레이트) — **최신은 단일**이라 신간 추가 시 직전 최신 권의 `status: 최신` 제거 + 표지 재생성(8권 추가로 7권 최신 배지 해제).
- **잠금 카드**(`locked: true`+`locked_payload`)는 대상 URL을 **AES-256-GCM + PBKDF2-HMAC-SHA256(20만회)**로 암호화한 값이다(2026-07-30 기존 반복키 XOR에서 교체 — XOR은 known-plaintext로 비번 없이 URL 복원이 가능했음). payload(base64) 레이아웃 `[ver=2][salt:16][iv:12][ct+tag]`, 카드마다 salt/iv가 랜덤이라 동일 URL도 암호문이 다르고 카드 간 상관관계가 없다. 복호화 JS는 `_pages/lectures.md` — 비번 입력은 window.prompt가 아니라 **커스텀 모달**(`.lec-pw-*`, 스타일 `_sass/_lectures.scss`, 2026-07-30 모바일 비율 문제로 교체. 오류 인라인+shake, ≤600px 상단 배치, 팝업 차단 시 같은 탭 폴백, 잠금 카드 제목 표시 `.lec-pw-name`+등장 애니메이션은 같은 날 PC 폴리시). 재암호화 레시피·표준 절차는 메모리 `project_locked_cards`. 잠금 자료 전부 **하나의 공통 비번**을 공유하며 비번 값은 코드/문서에 남기지 않음(메모리에만). 내부 잠금 페이지(`_lectures/<slug>/`)는 front matter에 `sitemap: false` + `noindex: true`, 허브 카드 썸네일은 슬러그 없는 중립 경로(`/assets/lectures/covers/<hash>.jpg`)를 써서 URL 노출을 줄였다. **단 정적 사이트라 근본은 obscurity** — 콘텐츠 페이지·외부 Vercel 앱 자체엔 인증이 없어 URL이 알려지면 비번 없이 열린다(진짜 비공개는 서버측 게이트 필요).
- 4권 웹 도서와 `vibe-coding-git-github` 슬라이드 강의는 동일 주제의 별개 자산(도서 vs 강의)으로 의도적 공존.
- 카드에는 저자 크레딧 필수(도서 `author` 필드 + "저자" 라벨, 타사 원본 자료는 `author` 원작 + `curator` 2단 — AIEP 튜토리얼 선례), 섹션 도입 산문은 넣지 않는다(헤딩+카드 그리드만). 외부 링크형 강의 카드(학생용 생성형 AI 안내서·AIEP·AX 핸드북) 표지는 사이트 히어로 스크린샷 — 이 머신은 playwright·gstack browse가 없거나 고장이라 **Edge 헤드리스**(`--user-data-dir` 임시 프로필 필수)로 캡처한다.

### 자료실 탭과 대용량 자료 (2026-08-19)

상단 탭 이름은 **자료실**이다(구 "강의자료" — 저서 11권·워크숍 강의·도서 원고에 교실 자료까지 들어와 범위가 안 맞았다). 라벨은 `_data/navigation.yml`·`_pages/lectures.md` front matter·`_layouts/lecture.html` breadcrumb 세 곳에 있으니 함께 고친다. 허브 섹션은 서재 → 워크숍 강의 → **교실 자료**(`_data/resources.yml`) → 도서 원고 순이며, 교실 자료 카드는 `.lecture-card--media` 마크업을 그대로 쓰되 크레딧 라벨만 원작/큐레이션 대신 **자료/아카이빙**이다. 교실 자료 카드도 `locked: true` + `locked_payload`로 잠글 수 있다(2026-11-06, `_pages/lectures.md` 자료 루프에 강의 카드와 같은 분기 추가). 잠근 페이지는 `sitemap: false`·`noindex: true`를 넣고, 카드 썸네일은 `covers/` 해시 경로, 그 페이지의 PDF는 `_config.yml` defaults에 `sitemap: false` 범위를 둔다(jekyll-sitemap은 정적 파일도 싣는다). 첫 사례가 `question-inquiry-coop-lesson`(협력수업 과정안+공동연수 자료)이다.

**자료실 허브 개편 (2027-01-01)**: 카드 그리드 넷을 그대로 이어 붙인 화면이 모바일에서 1만 8천 px까지 길어져서, 위에 종류 타일 넷(서재·강의·교실 자료·원고)과 찾기 줄을 올렸다. 마크업은 `_pages/lectures.md`의 `#lec-hub`, 스타일은 `_sass/_lectures.scss`의 "자료실 허브" 블록이다.

- 타일은 각 목록 앞 석 장의 표지를 겹쳐 보여 주고, 아래 막대는 열린 자료의 비율이다. 누르면 그 종류만 남는다(`?shelf=pub|lec|res|book`).
- 찾기 줄은 검색과 "열린 자료만" 토글(`?open=1`)이다. 잠금 자료가 절반쯤이라 비밀번호 없는 방문자가 열 수 있는 것만 추릴 수 있어야 했다. 카드는 Liquid가 그려 두고 스크립트는 `hidden`만 건다.
- 600px 아래에서 책은 석 줄 표지 벽(제목만), 강의·자료·원고는 그림이 왼쪽에 붙는 줄 카드다. 블로그 주인이 만든 자료의 크레딧 줄(`.card-credit.is-own`)은 접고, 남의 원작·큐레이션 표기는 그대로 둔다.
- 섹션 id(`닷커넥터의-서재`, `워크숍-강의`, `교실-자료`, `도서-원고`)는 예전 제목 앵커와 같게 뒀다.

**상단 탭 개편 (2026-11-20)**: "프롬프트" 탭을 내리고 그 자리에 **학습과학 아틀라스**(`/learning-science-atlas/`)를 올렸다. 프롬프트 라이브러리(`/prompts/`)는 자료실 교실 자료 카드(`_data/resources.yml`의 `prompt-library`, 표지 `assets/lectures/covers/prompt-library.jpg`)로 옮겼다. 아틀라스 원본 데이터(works-1~5.js, graph*.js, tours.js, glossary.js, meta.js)는 `tools/learning-science-atlas/`에 있고, 요약과 영향 관계는 원문 대조 검증을 거쳤다. 블로그 테마가 `series:` 상자를 렌더링하지 않으므로 시리즈 글은 본문 상단의 `notice--info` 내비게이션 블록으로 서로 잇는다.

**대용량 자료는 저장소에 넣지 않는다 (CRITICAL)**. 발행 사이트가 이미 약 865MB인데 GitHub Pages 한도가 1GB다. 수십 MB 이상 다운로드 자료는 **GitHub 릴리스 자산**으로 올리고 페이지에서 링크만 건다(릴리스는 이 한도에 미포함, 파일당 2GB). 첫 사례가 `eval-assessment-2026` 태그 — 대전교육과학연구원 서·논술형 평가도구 29개 218MB, 안내 페이지 `_lectures/eval-assessment-tool/`. 두 번째가 `vibecode-for-teacher-book` 태그(8권 4교지 원고 43MB)다. **포스트의 원 자료 PDF도 같은 방식이다** (2026-11-08) — 공용 태그 `lecture-materials`에 영문 파일명으로 올리고, 글 첫 문단 아래 인용 상자(`> …내려받기 (PDF, N쪽, NMB)`)와 `## 출처` 줄 끝 두 곳에 링크를 건다. 첫 문단 뒤에 넣어야 자동 발췌(description)가 안내 문구로 바뀌지 않는다. 사례: `teacher-developer-essentials.pdf`(교사 개발자 지침서 40쪽)·`tuilders-lecture6-data-api-ai-cli.pdf`(틸더스 6강 104쪽). `/paper`·`/plain-paraph` 배치는 원본 PDF를 지우거나 임시 파일로만 쓰므로, 나중에 내려받기를 붙이려면 원본을 다시 받아야 한다. 올린 뒤에는 공개 주소에서 받은 파일의 sha256을 원본과 대조한다.

- **이관 도구 `scripts/offload_to_release.py` (2026-09-16)**: `--dir`/`--extra`로 모은 문서(pdf·hwp·hwpx·pptx·zip)를 릴리스로 올리고 `_posts`·`_lectures`의 `/assets/...` 링크를 릴리스 URL로 바꾼 뒤 원본을 `git rm` 한다. **미리보기가 기본**, `--apply`로 실행. **내용 해시로 중복을 묶어** 같은 파일이 두 벌 있어도 한 번만 올리고 양쪽 링크가 같은 자산을 가리킨다 — 실제로 포스트용(assets 루트)과 강의용(lectures/)으로 갈라져 있던 3쌍 44MB가 이렇게 정리됐다. `--min-size`(기본 1MB) 미만은 저장소에 그대로 둔다. 자산 이름이 겹치면 assert로 멈춘다.
- **대량 이관 (2026-09-16, 3차에 걸쳐 `assets/` 930MB → 379MB)**: 이미지 축소 225개(-126MB) + 릴리스 이관 3묶음. 태그 `student-question-assessment`(35개·221MB) · `ai-leading-teacher-2026`(18개·160MB) · `lecture-materials`(9개·45MB). 매 단계 저장소 내 문서 링크 실존 확인 + 라이브에서 페이지·릴리스 다운로드 검증.
- **`gh release upload`는 파일 basename을 자산 이름으로 쓴다**: 강의마다 `slides.pdf` 같은 같은 이름을 써서 한 릴리스에 모으면 충돌한다. 계획 단계에서만 이름을 바꾸면 URL과 실제 자산이 어긋나고, 같은 basename 둘을 한 번에 올리면 **404로 업로드 자체가 실패**한다. 도구가 임시 폴더에 계획된 이름으로 복사해 올린다. 업로드 실패 시 원본을 지우지 않는 순서라 되돌릴 것이 없다.
- **잠금 카드 페이지의 자료는 옮기지 않는다**: `ai-off-for-20-minutes`의 PDF 3개(15MB)는 페이지가 `pw-gate` 암호화 payload라 내려받기 링크가 그 안에 있을 수 있다. 참조 여부를 확인할 방법이 없으면 이관 대상에서 뺀다.
- **`_lectures/student-question-assessment/index.md`의 워크시트 HWP 4개는 원래부터 깨진 링크**다(git 히스토리에 없음). 이관과 무관하며 원본 파일을 받으면 릴리스에 올려 살릴 수 있다.
- **`git add -A` 금지 (2026-09-16 사고)**: 이관 커밋에서 `-A`를 썼다가 `.agents/`·`AGENTS.md`·`output/`(3MB PDF 포함)이 함께 들어갔다. `output/`은 exclude 목록에 없어 **발행 사이트로 복사된다** — 방금 확보한 용량을 도로 까먹는 셈이다. 셋 다 gitignore에 넣었지만, 커밋은 경로를 명시해서 하는 편이 안전하다.
- **릴리스는 한글 파일명을 지운다**: `2026학년도 2학기 수학과 … 목록(3~6학년).hwp` → `2026.2.3.6.hwp`로 뭉개지고 서로 충돌한다. 업로드 전 영문 슬러그로 재명명한다(`2026-s2-math-g3-6-tools.pdf` 꼴). 매핑 스크립트는 누락·중복·미매핑을 assert로 막고 업로드 후 `gh api …/releases/tags/<tag>`의 자산 목록과 본문 링크를 대조한다.
- 릴리스는 교차 출처라 `<a download="한글이름">`이 **무시된다**. 방문자는 영문 파일명으로 받으므로 페이지 표에 한글 제목·쪽수·용량을 함께 적는다.
- 이 머신엔 Ruby가 없어 `jekyll build` 사전 검증이 불가하다. 푸시 후 `gh run watch`로 배포를 확인하고 라이브 URL을 Edge 헤드리스로 캡처해 검증한다.

**하네스 101 강의 영상 (2026-11-12, 제작 중)**: 자료실 잠금 강의 `harness-engineering-101` 10편을 편마다 목소리 없는 자막+합성 배경음 튜토리얼 영상으로 만드는 작업은 이 저장소가 아니라 **비공개 저장소 `tigerjk9/harness-101-videos`**에 있다(원본만, 렌더 산출물 `out/` 제외, 완성 mp4는 릴리스 `wip-videos`). 어느 머신에서든 `gh repo clone tigerjk9/harness-101-videos` 후 그 저장소의 `HANDOFF.md`부터 읽고 이어 간다. 원작 본문이 CC BY-NC-ND 4.0이라 저자 허락 전 공개 배포 금지.
