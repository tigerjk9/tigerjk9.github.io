# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 한국어 글쓰기 상시 규칙

블로그 글을 작성·수정할 때마다 [im-not-ai](https://github.com/epoko77-ai/im-not-ai)의 한국어 윤문 원칙을 적용한다(사용자 지정, 2026-09-15). 상세한 공통 규칙은 `~/.claude/codex-port/korean-writing.md`에 있다. 번역투, 상투적인 강조, 반복 대구, 같은 문장 리듬, 과도한 볼드·대시·불릿을 점검하되 사실·수치·인용·조건·장르와 필요한 수업 절차는 보존한다. 공개 본문에는 자료를 제공받은 경위나 AI의 작성·검토 과정을 넣지 않는다. 출처는 서지 정보로 간결하게 남기고 가상 사례는 표시한다. 초안 작성 후 전체 윤문과 의미 대조를 마쳐야 게시한다.

## 상세 문서 지도

이 파일은 매 세션 읽히는 색인이다. 기능별 설계와 실측으로 얻은 함정은 `docs/claude/`에 주제별로 있다(`/docs`는 `_config.yml` exclude라 발행되지 않는다). 해당 영역을 고치거나 자동화를 돌리기 전에 그 문서를 먼저 읽고, 새로 얻은 교훈도 그 문서에 적는다. 이 파일에는 모든 작업에 걸리는 규칙만 둔다. 저장소의 `AGENTS.md`(Codex용, gitignore)에는 이 파일을 읽으라는 안내만 두고 지침을 복사하지 않는다. 2026-09-20에 만든 사본은 2026-12-08까지 갱신되지 않은 채 경로까지 `~/.Codex/`로 잘못 바뀌어 있었다.

| 영역 | 문서 |
|------|------|
| `/wrap` 전역 자산 동기화, 새 머신 온보딩, 커맨드 전역화와 `BLOG_ROOT` 해석 | `docs/claude/global-assets.md` |
| 자동화 건강검진 `health_check.py`, 예약 실행, 낡은 UA | `docs/claude/health-check.md` |
| 지식그래프·미니 그래프, 리서치 허브, AI 검색·RAG 챗봇(Vercel), 프롬프트 라이브러리, 스킬 라이브러리, 사이드바, Live-Artifact | `docs/claude/site-features.md` |
| 화면 배율, 커스텀 UI 기능표, 독자 편의 UI, 소개 페이지, `tools/` 정적 페이지, 공유 패널(카카오), 모바일 | `docs/claude/site-ui.md` |
| `/paper` 변환과 그림·arXiv·표 후처리 | `docs/claude/paper.md` |
| `/video`·`/paraph`·`/plain-*`, `--edit` 프레임, 비공개 레포 소스 | `docs/claude/video-paraph.md` |
| 자동화 공통: Gemini 모델·SDK, 중복출력 가드, 문체·안티슬롭, 이미지 자동 삽입, permalink·제목 정규화, 배치 운영, 후처리 QA 전문 | `docs/claude/automation-common.md` |
| `/digest` | `docs/claude/digest.md` |
| `/cardnews`·`/hook` (카드뉴스 절) | `docs/claude/cardnews-hook.md` |
| `/naver` 크로스포스팅: 세션 만료, 중복·누락 방지, 백필, 스케줄러 | `docs/claude/naver.md` |
| `/yeonsu` | `docs/claude/yeonsu.md` |
| 강의자료 하네스, 자료실·도서 원고, 잠금 카드, 대용량 자료 릴리스 이관 | `docs/claude/lectures.md` |
| 시크릿 차단 훅, 노출 이력과 점검 방법 | `docs/claude/secrets.md` |

## Commands

```bash
bundle install                  # 의존성 설치
bundle exec jekyll serve        # 로컬 서버 (http://localhost:4000)
bundle exec jekyll build        # 사이트 빌드
bundle exec rake preview        # 테마 테스트 (http://localhost:4000/test/)
bundle exec rake js             # JS 번들 빌드
bundle exec rake version        # 버전 일괄 업데이트
py -X utf8 scripts/health_check.py   # 자동화 건강검진 (무과금, 배치 전 권장)
```

Ruby가 없는 머신(현재 작업 PC 포함, 서브에이전트도 같음)에서는 `bundle`·`jekyll`이 돌지 않는다. SCSS는 `npx -y sass`로 컴파일만 확인하고, 푸시 후 `gh run watch`로 배포를 본 뒤 라이브 URL을 Edge 헤드리스로 캡처해 확인한다.

`/wrap`은 세션 마무리 전역 스킬(`~/.claude/skills/wrap/SKILL.md`)이다. 단계별 설명과 새 머신 온보딩 함정은 `docs/claude/global-assets.md`에 있다.

### 슬래시 커맨드 카탈로그

커맨드 본문은 대부분 전역(`~/.claude/commands/`·`~/.claude/skills/`)에 있다. 저장소 `.claude/commands/`에는 `book-review`·`cardnews`·`column`·`paper`·`paraph`·`video` 여섯 개만 남고, 전역 쪽이 이 파일들을 읽어 가므로 지우지 않는다.

| 커맨드 | 용도 | 상세 |
|--------|------|------|
| `/paper` | PDF 논문 → 고정 6섹션 리뷰 포스트 | `docs/claude/paper.md` |
| `/edit-paper` | PDF 논문 → 자유구조 리뷰(주인장 목소리, 복수 PDF `--edit`) | 전역 `~/.claude/commands/edit-paper.md` |
| `/video` | 유튜브 → 포스트 | `docs/claude/video-paraph.md` |
| `/edit-video` | 유튜브 → 프레임 삽입 리뷰(`yt_to_post.py --edit`) | 전역 `~/.claude/commands/edit-video.md` |
| `/paraph` | 웹 아티클 → 패러프레이즈 | `docs/claude/video-paraph.md` |
| `/edit-paraph` | 웹 → 주인장 목소리 리뷰(`web_to_post.py --edit`) | 전역 `~/.claude/commands/edit-paraph.md` |
| `/plain-paraph`·`/plain-video` | 웹·유튜브 → 교육 앵커링 없는 담백한 포스트(`--plain`) | `docs/claude/video-paraph.md` |
| `/yeonsu` | 다입력 → 교원 연수 자료 | `docs/claude/yeonsu.md` |
| `/edit-yeonsu` | 연수 자료 주인장 목소리 | 전역 `~/.claude/commands/edit-yeonsu.md` |
| `/digest` | 주간 다이제스트 | `docs/claude/digest.md` |
| `/cardnews` | 카드뉴스 PNG 세트 | `docs/claude/cardnews-hook.md` |
| `/hook` | 후킹 티저 카드 1장 | 전역 스킬 `~/.claude/skills/hook/` · `docs/claude/cardnews-hook.md` |
| `/naver` | 네이버 블로그 크로스포스팅 | `docs/claude/naver.md` |
| `/lecture-archive` | 강의자료 zip → `_lectures/` 큐레이션(개발 중) | `docs/claude/lectures.md` |
| `/column` | 클로드 직접 집필 전문가 칼럼(유튜브 자막 지원, 저장 직후 `py scripts/column_qa.py`로 후처리 2패스 필수) | `.claude/commands/column.md` |
| `/tidy-claude-md` | CLAUDE.md 진단·정리(6지표 채점, 교훈 보존) | 전역 `~/.claude/commands/tidy-claude-md.md` |
| (스크립트) `health_check.py` | 자동화 건강검진: 죽은 모델 ID·낡은 UA·만료 세션·용량 | `docs/claude/health-check.md` |
| `/wrap` | 세션 마무리(PRD→CLAUDE.md→메모리→커밋→전역 동기화→Codex 재생성) | 전역 `~/.claude/skills/wrap/SKILL.md` |

## Architecture

이 저장소는 **Minimal Mistakes Jekyll 테마 소스**(v4.27.3)이자 **개인 블로그** https://tigerjk9.github.io 이다.
테마 파일(`_layouts`, `_includes`, `_sass`, `assets/`)은 gem 대신 프로젝트 내에서 직접 사용된다.

`docs/`, `test/`는 업스트림 테마 전용 — `_config.yml` exclude 목록에 포함되어 블로그 빌드에서 제외된다.

### Blog Content

- **포스트**: `_posts/YYYY-MM-DD-slug.md` — front matter: `title`, `date`, `categories`(배열), `tags`(배열) 필수
- **이미지**: `assets/`에 flat 저장 (서브디렉토리 없음), 예: `/assets/post-slug-1.jpg`
- **내비게이션**: `_data/navigation.yml` — 상단 메뉴 정의
- **사이트 설정**: `_config.yml` — locale `ko-KR`, dark skin, Giscus 댓글(기본 비활성), Google Analytics `G-Y8TNBPZQEZ`
- **timezone**: `_config.yml`에 `timezone: Asia/Seoul` 반드시 설정. 미설정 시 KST 당일 포스트가 UTC 기준 future로 판단되어 GitHub Pages에서 숨겨짐.

포스트 기본 레이아웃은 `single` (author profile, read time, related posts 활성화). 댓글은 기본 비활성; 활성화하려면 front matter에 `comments: true` 추가.

### Theme Customization

파일 탐색 순서: 프로젝트 파일 → gem 파일. `_includes/`, `_layouts/`, `_sass/`, `assets/`에 놓으면 gem 파일을 덮어씀.
커스텀 스타일 오버라이드: `assets/css/main.scss`.

> **주의**: `_sass/minimal-mistakes/_sidebar.scss`에 `.sidebar.sticky { max-height: calc(100vh - #{$nav-height} - 2em) }` 하드코딩 → `main.scss` 오버라이드에 `!important` 필수.

### JS 번들 주의사항 (CRITICAL)

**브라우저는 `assets/js/main.min.js` 번들을 로드한다.** 소스 플러그인 파일(`assets/js/plugins/jquery.greedy-navigation.js` 등) 직접 편집은 브라우저에 반영되지 않는다.

JS 수정 방법:
- **재빌드 방식** (권장): 소스 파일 편집 후 `bundle exec rake js` 실행
- **직접 패치** (빠른 수정): Python으로 `main.min.js` 문자열 치환 (`open/read/replace/write`)

**Greedy-nav 커스텀 버튼**: nav에 커스텀 버튼(`.theme-toggle` 등)을 추가하면 `availableSpace` 계산에서 해당 버튼 폭을 빼야 한다. 미적용 시 메뉴 항목이 잘려서 표시됨. `main.min.js`에 `$themeToggle.outerWidth(!0)` 차감 패치 적용됨.

## 모든 작업에 걸리는 규칙

- 포스트 이미지는 `<figure><img …><figcaption>…</figcaption></figure>`로 넣는다. 마크다운 `![alt](url)`은 테마의 `figure { display: flex }` 때문에 캡션이 이미지 옆에 붙는다.
- 출처는 `## 출처` 헤딩으로 통일하고 글의 맨 끝에 둔다(구 `<출처>` 태그는 2026-04-28 폐기).
- 제목에 대시 부제(`본문 — 부제`)를 쓰지 않고 쉼표로 잇는다. 의문형 제목은 `?`로 끝낸다. 자동화 스크립트 출력은 `image_fetcher`의 `normalize_question_title`·`normalize_title_dash`가 고치지만 `/column` 같은 직접 집필은 사람이 지킨다.
- `layout: default` 커스텀 페이지는 모든 셀렉터를 컨테이너 ID(`#rh-app` 등)로 스코프한다. `html[data-theme="light"] a`(특이성 0,1,1)가 단일 클래스 버튼의 흰 글자를 덮어 라이트 모드에서 파란 배경에 파란 글자가 된다. 플로팅 ☰ 버튼이 본문을 가리지 않는지도 확인한다(`docs/claude/site-features.md`).
- `display`를 지정한 셀렉터에는 `&[hidden]{display:none}`을 짝으로 붙인다. 저자 CSS가 UA의 `[hidden]`을 이겨 `el.hidden = true`가 먹지 않는다.
- Gemini 기본 모델은 `gemini-3.5-flash-lite`, SDK는 `google-genai`다. `thinkingBudget`은 400 오류라 `thinkingLevel: 'minimal'`을 쓰고, `temperature`·`top_p`·`top_k`는 무시된다.
- 논문리뷰 글을 올리거나 고치면 `py scripts/build_research_db.py` → `py scripts/build_embeddings.py`를 돌려 `assets/research-db.json`·`research-emb-posts.json`·`research-rag-index.json`을 커밋한다. 빠뜨리면 리서치 허브·AI 검색·챗봇이 그 글을 모른다.
- 여러 건은 `--no-push`로 병렬 생성하고 QA를 마친 뒤 경로를 명시해 한 번에 커밋한다. 스크립트마다 푸시시키면 같은 인덱스를 두고 경쟁한다.
- 수십 MB 넘는 자료는 저장소가 아니라 GitHub 릴리스 자산으로 올리고 링크만 건다. Pages 한도는 1GB이고 `assets/`는 추적 파일만 550MB다(2026-12-08 실측, 9월 이관 직후 379MB에서 다시 늘었다)(도구 `scripts/offload_to_release.py`, 절차 `docs/claude/lectures.md`).
- `git add -A`를 쓰지 않는다. 2026-09-16 이관 커밋에 `.agents/`·`AGENTS.md`·`output/`이 함께 들어갔고, `output/`은 exclude 밖이라 발행 사이트로 복사된다. 커밋은 경로를 명시한다.
- 시크릿: 머신마다 한 번 `git config core.hooksPath scripts/hooks`로 커밋 전 차단 훅을 켠다. 키는 `.env`에서 읽고 명령줄에 인라인으로 쓰지 않는다. Claude Code가 그 명령 문자열을 `.claude/settings.local.json`에 그대로 적는다(`docs/claude/secrets.md`).
- 한글·따옴표가 든 커밋 메시지는 `git commit -F <임시 메시지 파일>`로 넣는다. PowerShell here-string이 메시지 단어를 pathspec으로 오인한다.

## 자동화 포스트 후처리 QA 체크리스트

`/paper`·`/video`·`/paraph`·`/yeonsu`와 `/edit-*`·`/plain-*` 파생은 Gemini 초안을 스크립트가 그대로 commit·push한다. 생성된 `_posts/*.md`는 항상 아래를 점검·교정한 뒤 별도 커밋한다. 단계별 설명·검출 방법·운영 노트(추출 실패 시 환각 포스트 처리, `--notes` 전달)는 `docs/claude/automation-common.md`, `/paper` 고유 점검(그림 참조 환각, 표·어미)은 `docs/claude/paper.md`에 있다. 1~7번은 모든 자동화에 공통이고 8번은 논문 글에만 붙는다(전역 커맨드·스킬이 말하는 "7단계"가 이것이다). 전역 스킬 `blog-post-qa`에도 같은 체크리스트가 있고, 둘이 어긋나면 이 저장소 쪽이 최신이다.

1. front matter 닫는 `---` 다음 줄에 남은 코드펜스(` ``` `)를 지운다. 두면 본문 전체가 코드블록이 된다.
2. 출처를 원문으로 교정한다. 임시 파일 경로·애그리게이터(`news.hada.io`) URL은 원문으로 바꾸고, 확인 안 된 저자명은 쓰지 않는다. arXiv ID·DOI는 웹 검색으로 대조해 맞으면 고치고 확인이 안 되면 뺀다.
3. 미번역 영단어·영문장은 한국어로 바꾸되, 도구·API 식별자(`useEffect`·`MCP`·`CLAUDE.md`)는 영문을 유지한다.
4. 본문 콜론 헤딩(`## 제목: 부제`, `###` 포함)을 쉼표·접속·접두어 제거로 고친다. front matter `title:`은 제외한다.
5. 한 글자 누락·중복 오타를 확인한다.
6. `## 출처`를 맨 끝에 둔다. 그 뒤에 붙은 크로스오버 단락·마무리 질문은 앞으로 옮기고, 한국어 자기검토 메타 블록(`생성 완료 후 검토 사항` 등)은 잘라낸다.
7. `<figure>` 앞뒤에 빈 줄을 둔다. 없으면 kramdown 블록 파싱이 깨진다.
8. `/paper`·`/edit-paper` 글은 `논문리뷰` 태그를 확인하고 리서치 허브 데이터를 다시 만든다.

## 공통: git push 주의사항

원격에 로컬에 없는 커밋이 있으면 push가 실패한다. `--autostash` 옵션이 unstaged 변경사항을 자동으로 처리한다:

```bash
git fetch origin && git rebase origin/main --autostash && git push origin main
```

> `git stash → git pull --rebase → git stash pop` 방식은 stash 스택 누적으로 "cannot rebase: unstaged changes" 오류를 반복 유발하므로 사용하지 않는다. `pdf_to_post.py`·`lecture_script.py` 내부 push 로직도 동일 패턴 적용됨.

## 공통: 주요 카테고리·태그

**카테고리** (빈도순): `AI`, `교육`, `학습과학`, `AI디지털기반교육혁신`, `철학`, `인지과학`, `바이브코딩`, `코딩`

**태그** (빈도순 상위): `이미지`, `논문리뷰`, `바이브코딩`, `AI`, `생성형AI`, `학습과학`, `교육`, `LLM`, `메타인지`, `AI윤리`, `에듀테크`, `교육공학`, `자기조절학습`, `피드백`, `프롬프트엔지니어링`
