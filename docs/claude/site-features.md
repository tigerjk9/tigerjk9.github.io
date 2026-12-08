# 사이트 기능 — 지식그래프·리서치 허브·AI 검색·프롬프트 라이브러리·사이드바

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

**데일리 인텔리전스 (Live-Artifact, 2026-11-23)**: `https://tigerjk9.github.io/Live-Artifact/`는 이 저장소가 아니라 공개 저장소 **`tigerjk9/Live-Artifact`**가 GitHub Pages 프로젝트 사이트로 배포한다. 교육 뉴스·AI 교육 논문·AI 기술 뉴스 수집기 세 곳(`Auto-Edu-news-Collector`·`Auto-AI-Edu-Paper-Curator`·`Auto-AI-Tech-news-Collector`)이 모은 하루치를 그 저장소의 Actions가 매일 오전 지면으로 만든다. 지면이 비거나 수집기가 멈췄을 때, 기능을 바꿀 때는 그 저장소에서 작업하고 운영 지침은 그 저장소의 `CLAUDE.md`를 따른다. 이 저장소에 있는 것은 소개 글 `_posts/2026-11-06-daily-intelligence-live-artifact.md`(표지 `assets/live-artifact-daily-intelligence-thumb.jpg`)와 그 글의 네이버 교차 게시 이력뿐이다. 소개 글은 2026-11-05 제359호를 기준으로 다섯 화면과 누적 8,204건을 적었으므로, Live-Artifact의 화면 구성이 바뀌면 이 글이 옛 설명으로 남는다. 2026-05-03 `claude-live-artifact-automation`은 Claude 코워크의 Live Artifact 기능을 다룬 글이고 이 프로젝트와는 관계없다.

### Custom Features

**Knowledge Graph** (`/knowledge-graph/`):
- 페이지: `knowledge-graph.md` (layout `wide`). D3 v7 2D force 그래프 (Three.js/3d-force-graph 아님)
- 데이터: Liquid 템플릿 `knowledge-graph.json`이 **노드(포스트)만** 출력 (노드 id = `date+slug`로 고유화, url은 링크 전용). 구버전의 O(N²) 엣지 이중루프와 `graph-data.json`(dead code)은 제거됨 → 페이로드 5MB→236KB
- 엣지·군집은 전부 클라이언트 계산: 엣지 = 태그 IDF 가중 + 노드당 top-K(8) 가지치기(흔한 허브 태그 디스카운트) / 색·분류 = 연결 구조 Louvain 군집 탐지(클라 직접 구현, 자동 라벨 = 군집내 태그빈도×IDF 상위). forceLink 레이아웃 + degree 비례 노드 반경 + 동적 centroid 라벨 칩
- 검증 하네스 `.omc/kg-eval/`(gitignore, Ruby 부재 환경에서 Python 산출 재현 + gstack browse 헤드리스). 설계·품질 루브릭은 메모리 `project_knowledge_graph` 참고
- **미니 그래프 뷰** (`assets/js/post-graph.js`, 2026-07-11): 모든 포스트 우측 sticky 사이드바 "On this page" **위**에 현재 글 + 태그 IDF top-8 이웃을 표시 (Quartz 스타일). D3 무의존 vanilla 포스 시뮬레이션(동기 300 iter 후 정적 SVG), `/knowledge-graph.json`을 `requestIdleCallback`으로 유휴 fetch. 엣지 스코어링은 KG 페이지 `buildEdges`와 동일(IDF 합산, 카테고리 fallback 포함), 이웃 간 엣지는 노드당 top-2. 노드 클릭 → 해당 글 이동, 헤더 확장 아이콘 → `/knowledge-graph/`, 헤더 돋보기(`#post-graph-zoom`) → **확대 모달**(`#pg-modal`, JS lazy-build — 같은 로컬 그래프를 대형 캔버스에 재레이아웃, 라벨 18자·13px, Esc/바깥 클릭/✕ 닫기, body 스크롤 락). 현재 글 미매칭·이웃 0이면 위젯 자동 숨김. 모바일(<1024px)에서도 본문 상단 전체폭 카드로 노출(2026-07-24 — JS가 컨테이너 실측 폭으로 렌더하므로 CSS 숨김 해제만으로 동작). sticky 컬럼 뷰포트 초과 방지 위해 그래프 존재 시 `.toc__menu` max-height를 290px 축소(`main.scss`). `single.html`은 `page.toc or page.date`로 aside를 렌더
- **미니 그래프 가독성 원칙 (2026-07-11 재설계)**: ① viewBox는 컨테이너 **실측 폭 1:1 px 매핑**(고정 200 viewBox는 사이드바 300px에서 레터박스+블러 유발) ② 라벨은 halo 필수(`paint-order: stroke` + 배경색 stroke 3px — 엣지 선 위에서 판독) ③ 라벨은 4방향(아래/위/우/좌) 그리디 배치 — 이미 놓인 라벨 + **노드 원을 장애물로 등록**하고 겹침 면적·경계 이탈 비용 최소 위치 선택 (상하 플립만으론 중심 라벨·3중 겹침을 못 풀어 교체) ④ 라벨 10.5px·12자 잘림(모달 13px·18자) ⑤ hover는 `transform-box: fill-box` + scale(1.3) ⑥ 모달 대형 캔버스는 중력을 스케일 반비례(0.01/s)로 완화해야 가운데 뭉침이 풀림. 검증: DOM 스텁 하네스 + **독립 HTML(평탄화 CSS+합성 데이터+fetch 오버라이드) → Edge 헤드리스 스크린샷**으로 시각 확인(스크래치패드 pg-test.html 패턴)

**리서치 허브** (`/research/`):
- 페이지: `research.md` (layout `default` — 사이트 내비·푸터 유지, 저자 사이드바 없음). 자체 완결 `<style>`/`<script>`, `#rh-app` 스코프. 테마 대응(다크 기본 + `html[data-theme="light"] #rh-app` 오버라이드). 스크립트는 `{% raw %}` 래핑(Liquid 안전)
- **디자인 아이덴티티 (2026-08-25 리디자인)**: 소개 히어로의 **오로라 스레드**(앰버→로즈→바이올렛→블루, 다크/라이트 팔레트 분리 CSS 변수 `--rh-a1..a4`)를 리서치 허브까지 통일해 한 제품으로 읽히게 함. 액센트는 시안(`#2ec4cc`, AI슬롭 팔레트)에서 **사이트 블루**(`#58a6ff`/라이트 `#0969da`)+앰버로 교체. 히어로 radial 블롭 제거 → 스탯을 헤어라인 밴드(상단 오로라 세그먼트)로, 이모지 UI 아이콘(🔍✨💬)→인라인 SVG, 정렬 셀렉트 커스텀 화살표, 카드 호버·펼침 시 오로라 상단 스레드+등장 모션(`rh-in`, reduced-motion 대응), Pretendard 동적 서브셋 로드. **JS 무변경**(카드 DOM class·id 후크 유지) — 리스타일 기법·검증 하네스는 메모리 `feedback_selfcontained_page_restyle` 참고
- 데이터: `scripts/build_research_db.py`가 **2계층**으로 파싱 → `assets/research-db.json` (2026-07 기준 147편). ① structured — '리뷰어의 ADD' 헤딩 보유 고정 6섹션(/paper 출력, 100편) ② article — 자유구조(/edit-paper 등, 47편)는 실제 H2(부족하면 H3) 헤딩 그대로 섹션화. **대상 판정 3신호**: ADD 헤딩 ∪ `논문리뷰` 태그 ∪ **출처 블록의 arXiv/DOI**(edit-paper 출력 일부가 태그 없이 생성되는 것 포착 — 단 본문 폴백은 오탐이라 블록 발견만 인정). **sections는 `[{key,label,body}]` 배열 스키마** (research.md·build_embeddings.py·research-ask ask.js 모두 이 스키마 소비 — 바꾸면 셋 다 함께 수정+서비스 재배포)
- 파서 설계: 섹션 원자화 금지·텍스트 블롭 보존(h2/h3·번호 off-by-one·존칭/단정체 편차 흡수). structured 매핑은 번호 아닌 **헤딩 키워드**(목적/방법/발견/결론/ADD/탐구, '목적 및 방법' 결합 헤딩은 목적 우선). article은 출처류 헤딩 제외 최대 10섹션, 요약은 첫 헤딩 앞 도입부. 출처 6종 포맷(`## 출처`·`_**출처:**_`·`**출처**:`·`### 📚 APA`) 유연 추출 후 arXiv/DOI 정규식. 요약은 본문에서 추출(생성·환각 금지)
- UI: 태그 칩 AND 필터 + 연도 + 키워드 검색(제목·요약·발견·시사점) + 정렬. 카드 인라인 확장(마크다운 라이트 렌더 — 볼드·불릿·`####` 소제목·인용·**표**·링크). 원문 링크(arXiv/DOI) + 블로그 링크
- **재생성 필수 (2단계)**: 논문리뷰 포스트를 새로 올리거나 수정하면 `py scripts/build_research_db.py` → `py scripts/build_embeddings.py` 순서로 재실행 → `assets/research-db.json`·`research-emb-posts.json`·`research-rag-index.json` 커밋. `/paper` 후처리 QA 마지막에 이 단계를 추가한다(안 하면 허브·AI 검색·챗봇이 신규 글을 누락). 임베딩은 텍스트 해시 기반 증분이라 신규 포스트 분량만 API 호출
- 격리: `research.md`는 front matter에 `categories`/`tags` 없음 → 사이드바·카테고리/태그 페이지·지식그래프에 침투 0건. 검증은 `bundle exec jekyll build && ls _site/categories | wc -l` 카운트가 추가 전후 동일해야 함

**AI 시맨틱 검색 + RAG 챗봇** (`/research/` AI 모드 · `/ask/`):
- 백엔드: `research-ask/` — 의존성 제로 Vercel 서버리스(Gemini REST 직접 호출). `api/health`(프로브)·`api/embed`(쿼리 임베딩)·`api/ask`(RAG 답변). 블로그 정적 파일(`research-db.json`+`research-rag-index.json`)을 콜드스타트에 fetch·6h 캐시 → **콘텐츠가 늘어도 서비스 재배포 불필요**. `_config.yml` exclude 등록(Jekyll 빌드 제외)
- 임베딩: `scripts/build_embeddings.py` — gemini-embedding-001 768차원, 포스트당 overview+6섹션 청크(현재 ~700청크), int8 양자화(per-vector scale, base64). `research-emb-posts.json`(허브 클라 코사인용 ~108KB) + `research-rag-index.json`(RAG용 ~765KB)
- **유사도 게이트 (중요)**: gemini-embedding은 무관 질의도 top1 0.5~0.6이 나옴(실측: 김치찌개 0.52, 주식 0.60, 관련 질의 0.79). 절대 컷 하나로는 판별 불가 → `ask.js` MIN_SIM 0.6 + TOP_GATE 0.63, `research.md` AI_TOP_GATE 0.62 + top1 대비 상대 컷 0.08. 무관 질문은 생성 호출 없이 차단
- **thinking 토큰 함정**: thinking이 켜져 있으면 사고 토큰이 maxOutputTokens를 먼저 써 버려 답변이 잘린다(2.5-flash 실측) → `generationConfig.thinkingConfig.thinkingLevel: 'minimal'`로 고정 (`lib/store.js`). 예전 방식 `thinkingBudget: 0`은 3.5-flash-lite가 HTTP 400으로 거부하므로 되살리지 않는다(2026-11-07 실측)
- **라이트모드 가독성 함정 (CRITICAL)**: `main.scss`의 `html[data-theme="light"] a { color: #0078c8 }`(특이성 0,1,1)가 커스텀 페이지 버튼형 앵커의 흰 텍스트(단일 클래스 0,1,0)를 덮어 **파란 배경+파란 글자**가 됨 (2026-07-03 챗봇에서 실측). research.md·ask.md는 전 셀렉터에 `#rh-app`/`#ask-app` ID 프리픽스(1,1,0)로 방어 완료. **새 커스텀 페이지를 만들 땐 반드시 컨테이너 ID 프리픽스로 스타일을 스코프**할 것. 챗봇 인용 `[n]`은 단락당 1회만 붙도록 프롬프트에 명시(문장마다 붙으면 가독성 붕괴)
- **사이드바 토글 겹침 함정 (2026-07-04)**: `assets/js/sidebar-toggle.js`가 layout `default` 페이지(`/research/`·`/ask/` — `.sidebar` 요소 없음)에서도 플로팅 ☰/✕ 버튼을 body에 추가해 본문 제목을 가렸다. `initSidebarToggle()` 맨 앞에 `if (!document.querySelector('.sidebar')) return;` 조기 반환 추가로 해결. **layout default 커스텀 페이지를 새로 만들 때 이 버튼이 뜨는지 항상 확인**
- 프론트: `research.md` AI 검색 토글(Enter 실행, 유사도순 재정렬) + `ask.md` 챗 UI(`[n]` 인용→출처 링크, 출처 카드, sessionless). 둘 다 `/api/health` 프로브 성공 시에만 AI UI 노출 — **서비스 미배포여도 사이트는 완전 정상**
- **배포 완료 (2026-07-03)**: 프로덕션 `https://dotconnector-ask.vercel.app` (팀 `dot-connectors-projects-282d6187` / 프로젝트 `dotconnector-ask` — 코드의 `ASK_API` 상수와 일치). 재배포(코드 수정 시에만 — 데이터 갱신은 불필요): `cd research-ask && npx vercel link --yes --project dotconnector-ask --scope dot-connectors-projects-282d6187 && npx vercel deploy --prod --yes --scope dot-connectors-projects-282d6187` (`.vercel` 링크는 gitignore라 클론마다 link 먼저). **배포 전 `npx vercel whoami`로 CLI 인증 확인** — 이 머신은 전역 인증돼 있어 토큰 불필요(2026-07-03 확인). 인증 없고 `vercel login`이 한글 컴퓨터 이름 ByteString 오류로 실패하면 `--token <VERCEL_TOKEN>` 우회. 비대화 모드는 `--scope` 명시 필수
- 남용 방지: CORS 허용(블로그+localhost), 인스턴스 로컬 레이트리밋(ask 6/min·400/day), 질문 500자·답변 2000토큰 상한. 트래픽 증가 시 Upstash 교체
- **주인장 전용 모드 (2026-07-03, API 비용 통제)**: Vercel env `ASK_ACCESS_KEY` 설정 시 embed/ask는 `X-Ask-Key` 헤더 필수(401), health가 `authRequired`/`authorized`를 반환. 블로그 UI는 미인증 방문자에게 AI 토글·CTA를 숨기고, `/ask/` 방문 시 잠금 안내+키 입력 폼 표시. **키는 `.env`의 `ASK_ACCESS_KEY`** — 주인장이 기기당 1회 `/ask/`에서 입력하면 localStorage(`dc_ask_key`) 저장, 허브 AI 검색도 같은 키 공유. 허브 키워드 탐색은 전면 공개 유지(클라이언트 연산, 비용 0). 키 제거하면 공개 모드로 복귀. 로컬 하네스는 키 자동 첨부(`--no-key`로 미인증 시뮬레이션). **Vercel env를 Sensitive로 저장하면 `vercel env pull`이 빈 값을 내려 복구 불가** — 실제로 최초 키가 Sensitive라 복구가 안 돼 2026-07-03 새 키로 교체(일반 Encrypted로 저장, `.env`와 동기화)했다. 접근 키는 Sensitive로 만들지 말 것
- **방문자 BYOK 모드 (2026-07-03 추가)**: 잠금 상태여도 방문자가 `/ask/`에서 **본인 Gemini API 키**(Google AI Studio 무료 발급)를 입력하면 이용 가능. 프론트가 Google `models` 엔드포인트로 키를 직접 검증(우리 서버 미경유) 후 localStorage(`dc_gemini_key`) 저장 → embed/ask 요청에 `X-Gemini-Key` 헤더 첨부 → 서버가 접근 키 검사 우회 + 해당 요청의 Gemini 호출을 방문자 키로 수행(비용 방문자 부담). BYOK 요청은 일일 총량(주인장 키 보호)에서 제외, 분당 IP 제한은 유지. 키 무효(400/401/403)는 401 `bad_gemini_key`(프론트가 키 자동 삭제), 할당량 소진(429)은 `gemini_quota`로 구분 응답. **프론트는 health의 `byok` 플래그를 확인한 뒤에만 키 입력 UI를 노출**(구버전 배포와 새 프론트가 섞여도 안전). 허브는 미인증이어도 `byok`면 "AI에게 묻기" CTA를 노출해 입구를 열어 둔다. 키 형식 검증 regex `AIza[0-9A-Za-z_-]{30,80}` (프론트·백엔드 동일)
- 로컬 E2E: `node research-ask/test/local-harness.mjs "질문"` (`--embed`·`--health`·`--byok` 모드 지원, .env 키 자동 로드, 블로그 fetch를 로컬 파일로 몽키패치). `--byok`는 잠금 강제 후 무키 401 / 무효키 401 / 본인키 200 3종 검증

**프롬프트 라이브러리** (`/prompts/`, 2026-07-24):
- 페이지: `prompt-library.md` (layout `default`, `#pl-app` 스코프 — research.md와 동일 패턴). 데이터: `assets/prompt-library.json`
- 빌드: `py scripts/build_prompt_library.py` — prompts.chat(CC0 1.0) 원본 `prompts.csv`에서 스크립트 내 `WHITELIST`(act명+교육 카테고리, 현재 32개·7카테고리)로 선별 → Gemini 한국어 번안(텍스트 해시 증분 캐시 `scripts/.prompt_library_cache.json`, gitignore) → JSON. **항목 추가 = WHITELIST에 (act, 카테고리) 추가 후 재실행·JSON 커밋**
- `clean_prompt`: prompts.chat 변수 문법 정리 — `${이름:기본값}`→기본값 치환, 단독 라인 `${이름}`→제거, 인라인→`[이름]`. 기여자 필드는 이메일·다중어절 제거(GitHub 아이디만 공개 JSON에 유지 — 개인정보)
- UI: 카테고리 필터+검색+**프롬프트 복사**(복사 시 한글 프롬프트 블록 자동 펼침)+영어 원문 토글. 표시 블록은 연속 빈 줄을 squeeze(복사는 원본 유지)
- 격리: front matter에 `categories`/`tags` 없음 → 사이드바·지식그래프·카테고리/태그 페이지 침투 0. 확장 설계는 `scripts/prompt-library-hub-prd.md`

**Custom Sidebar** (`_includes/sidebar/`):
- `categories.html` — 카테고리별 포스트 수
- `tag_cloud.html` — 태그 클라우드
- `recent-posts.html` — 최근 방문 포스트 (localStorage `recentPosts`, MAX 8개, `window.__currentPost` 소비)
- `books-widget.html` — 저서 미니 서재 ("최근 방문" 아래). `site.data.published_books` **전체**(현재 11권, 11권째부터 3행)를 표지 그리드로 노출 + "닷커넥터의 서재 →" 링크(`/lectures/`). CSS는 `main.scss`의 `.books-widget__covers` = `display:grid; grid-template-columns:repeat(5,1fr)`(5열×2행 미니 서재, 2026-07-30 기존 `limit:3`·flex 한 줄에서 확장). 좁은 사이드바에서도 2행 높이로 라이브러리 전체 조망. 후보(3권/5×2/4열/auto-fill) Edge 헤드리스 실측 비교로 5×2 채택
- `_config.yml`의 `sidebar` 키에서 설정
