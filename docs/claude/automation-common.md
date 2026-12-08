# 자동화 공통 — 모델·가드·문체·이미지·제목 정규화·배치·후처리 QA

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## 공통: Gemini 기본 모델 (2026-11-07)

모든 생성 스크립트·챗봇·연결 레포의 기본값은 `gemini-3.5-flash-lite`다. `gemini-2.5-flash`가 2026-12-01부터 이 모델로 자동 전환된다는 공지에 맞춰 미리 옮겼다(가격 동일, 입력 $0.30·출력 $2.50 / 100만 토큰).

- **`thinkingBudget`은 400 오류다.** 사고량은 `thinkingLevel`(`minimal`·`low`·`medium`·`high`)로 정하고 기본값은 `minimal`이다. REST로 부르는 곳(`research-ask/lib/store.js`·`build_vocab_db.py`)은 `minimal`을 명시한다
- **`temperature`·`top_p`·`top_k`는 무시된다.** 그래서 걷어냈다. 결정성·형식은 프롬프트와 JSON 모드로 맞춘다
- `candidate_count > 1`과 모델 턴으로 끝나는 요청(프리필)도 400이다. 지금 쓰는 곳은 없다
- SDK는 `google-genai`(`from google import genai`, `genai.Client(api_key=...).models.generate_content(model=, contents=, config=)`)다. 지원이 끝난 `google-generativeai`에서 2026-11-26에 옮겼다. 이미지는 PIL 객체나 `types.Part.from_bytes`, JSON 모드는 `config={"response_mime_type": "application/json"}`, 시스템 지시는 `GenerateContentConfig(system_instruction=)`로 준다. 임베딩은 `task_type="RETRIEVAL_DOCUMENT"`로 기존 벡터와 코사인 0.9998이 나와 재계산이 필요 없었다(실측)

## 공통: Gemini 중복출력 가드 (`_strip_duplicate_post`, 2026-06-15)

Gemini가 간헐적으로 **본문을 통째로 두 번 출력**하거나 `(Self-correction during drafting)` 같은 **메타 코멘트를 누출**하는 실패 모드가 있다(같은 영상 2회 실행 중 1회 발생 확인). 스크립트가 그대로 commit·push하면 깨진 글(중복 본문 + 두 번째 front matter)이 라이브로 나간다.

`web_to_post.py`·`yt_to_post.py`의 `_sanitize_content` 맨 앞에서 `_strip_duplicate_post`를 호출해 차단한다: 두 번째 `--- / title:` front matter 블록 이후를 절단하고, 말미 self-correction 메타 블록을 제거한다. **web/yt 공용이라 기존 `/video`·`/edit-video`·`/paraph`·`/edit-paraph`·`/plain-*` 모두 보호된다.** 정상 단일 글은 무영향(Red-Green 검증). 단 가드는 두 번째 front matter 또는 **영어** `(Self-correction)` 블록만 잡는다. **한국어 자기검토 누출**(`생성 완료 후 검토 사항`·`준수하여 작성`)은 놓치므로(2026-06-15 envy 포스트에서 `## 출처` 뒤에 10항목 체크리스트가 통째 붙어 수동 절단함), 생성 후 출처 섹션 뒤에 메타 체크리스트가 붙지 않았는지 항상 확인해 절단한다.


## 공통: 프롬프트 문체·안티슬롭 규칙

> 자동화 스크립트(`/yeonsu`·`/paraph`·`/video`·`/paper` 등)의 Gemini 프롬프트 템플릿에 공통 적용되는 문체 규칙 묶음.

### 표 활용 규칙 (윤문화 방지)

`/yeonsu`, `/paraph`, `/video`, `/paper` 4개 스킬의 7개 프롬프트 템플릿 말미(AI 티 금지 표현 직전)에 **표 활용 규칙** 섹션이 포함되어 있다.

**왜**: Gemini가 비교·분류·매트릭스·수치 같은 본질적으로 표인 내용을 "첫째, ~. 둘째, ~. 셋째, ~." 식의 윤문으로 풀어쓰는 경향을 차단한다. 원본 자료에 명백한 표가 있어도 서술로 풀어버리는 경우가 많다.

**즉시 표화 신호**: 비교·대조, N가지 분류, 항목별 속성 매트릭스, 수치 비교, 시간 흐름, 원칙+설명+효과 N열 구조.

**서술 유지**: 도입·전환·종합 단락, 사례·일화·인용, 추론·논증의 사고 흐름, 한 줄 결론.

스킬별 추가 지침:
- `/yeonsu`·`/paraph`(단일): 원본 표 보존 + 서술이라도 신호 있으면 표화
- `/paper`: 가설 vs 결과, 실험군 vs 대조군 등 연구 설계 적극 표화
- `/video`(단일): 발화자가 항목 나열하면 표로 재구성
- `/video`(복수)·`/paraph`(복수): 영상 vs 영상, 출처 vs 출처 매트릭스 필수
- `/paraph --into`: 기존 포스트 표 보존 + 신규 자료 표 신호 통합

### 날카로움+따뜻함 원칙 (11개 프롬프트 템플릿 전체 적용)

모든 Gemini 프롬프트 템플릿의 `비판적 낙관주의...제시한다.` 줄 바로 다음에 **[날카로움 + 따뜻함 원칙]** 블록이 삽입되어 있다 (2026-05-05 전체 적용).

이 블록은 문체 절대 규칙과 쌍으로 작동한다. 프롬프트 수정 시 이 블록을 제거하거나 위치를 옮기지 않는다.

핵심 지침:
- "중요하다" 대신 → 왜 중요한지, 무엇이 달라지는지를 수치·사례로 보여준다
- "~일 수 있다" 대신 → "~다" 또는 "~조건에서만 ~다"로 조건을 명시한다
- 한 섹션에 최소 한 문장은 독자가 멈추게 만드는 뾰족한 단언을 넣는다
- 금지: 입장 없이 요약만 하는 섹션 / "앞으로 더 연구가 필요하다" 식 마무리 / 내용 없는 감탄 문장

### AI 티 금지 표현 (4개 자동화 스크립트 전체 적용)

`/yeonsu`, `/paraph`, `/video`, `/paper` 4개 Gemini 프롬프트 템플릿 말미에 **Humanize KR v2.0.0** 기준 AI 표현 금지 규칙이 포함되어 있다.
프롬프트를 수정할 때 이 섹션을 제거하거나 축소하지 않는다.

**S1 (무조건 교체)**: `~를 통해`, `~을 넘어`, `결론적으로`, `시사하는 바가 크다`, `혁신적`, `'A'에서 'B'로` 변환 공식, 콜론 헤딩(`## 제목: 부제`), 이모지

**S2 (3회 이상 반복 시 교체)**: `또한/따라서/즉` 문두 남발, `~할 수 있다` 반복 종결, `~것이다` 종결 반복, 볼드 남용

> 출처: [epoko77-ai/im-not-ai](https://github.com/epoko77-ai/im-not-ai) — Humanize KR v2.0.0

### PLC 상투 마무리·콜론 헤딩 템플릿 레벨 차단 (2026-05-30)

`/edit-*` 자동화가 글마다 "전문적 학습 공동체(PLC)를 통한 집단 학습과 성찰 문화가 정착되어야" / "이 변화가 정착되려면 교사들이 함께 실험하고 성찰하는 구조가 먼저다" 같은 **동일 마무리를 반복**하던 근본 원인은, 프롬프트 "필자 관점/비판적 낙관" 항목이 PLC 마무리를 **직접 지시**하고 있었기 때문이다. `edit_paper_prompt_template.txt`·`edit_web_prompt_template.txt`·`edit_web_multi_prompt_template.txt` 3종에서 해당 지시문을 "상투구 절대 금지 + 매번 다른 구체적 협력 행위(동학년 점심 대화·학년 메신저 한 줄·의심 사례 함께 보기·관찰 일지)로 변주"로 교체했고, 콜론 헤딩 금지 규칙에 `###`(H3)를 포함시켰다.

- **전체 적용 완료 (2026-06-04)**: 7개 `edit_*` 프롬프트 템플릿(`edit_paper`·`edit_paper_multi`·`edit_web`·`edit_web_multi`·`edit_yt`·`edit_yt_multi`·`edit_lecture`) 모두 동일한 "상투구 절대 금지 + 매번 다른 구체적 협력 행위로 변주" 지시로 일관화됨. `/edit-video` 병렬 5건에서 영상 3건이 PLC 마무리 문장을 글자 그대로 반복한 것이 직접 원인이었다. 근본 차단 완료. 단 템플릿 수정 후에도 Gemini가 재발시킬 수 있으니 후처리 점검은 유지.
- **후처리는 계속 필요**: 템플릿을 고쳐도 Gemini가 콜론 헤딩·arXiv ID 환각을 종종 생성한다. arXiv ID는 스크립트 로그가 "추출 실패"여도 그럴듯한 틀린 번호를 끼워 넣으므로 `## 출처`의 ID는 **항상 WebSearch 교차검증**(실제 ID면 교정, 미확인이면 제거). 상세 절차는 메모리 `feedback_edit_paper_workflow`.

## 공통: 이미지 자동 삽입

`scripts/image_fetcher.py`가 4개 자동화 스크립트(`/paper`, `/video`, `/paraph`, `/yeonsu`) 공용 모듈로 동작한다.

**이미지 소스 우선순위:**
1. **OG 이미지** — `## 출처` 섹션의 URL에서 `og:image` / `twitter:image` 추출 (가장 관련도 높음)
2. **Pexels** — `PEXELS_API_KEY` 필요. 사용자가 API키를 직접 등록한 고품질 큐레이션 이미지
3. **DuckDuckGo 최후 폴백** — `duckduckgo-search` 패키지, API 키 불필요. 400×200px 이상 가로형 필터

- **검색 쿼리**: front matter `title:` 앞 3단어 + `tags:` 앞 2개 조합 (DDG·Pexels 공통)
- **저장 위치**: `assets/{slug}-thumb.{ext}` (jpg/png/webp content-type 자동 판별)
- **삽입 위치**: front matter `header.teaser` + 본문 첫 `##` 앞 `<figure>` 블록 (alt= 포스트 title 자동 주입). `/paper` 스킬에서 PDF figure가 추출된 경우 Gemini가 본문에 직접 배치하므로 `inject_body=False`로 teaser만 삽입
- **노출 범위**: 본문 `<figure>`로 표시 + `_includes/seo.html`에서 OG 이미지로 송출. 리스트/프리뷰 노출 없음
- **Windows cp949 주의**: `image_fetcher.py` print 문에 em dash(`-`) 사용 (em dash `—` 금지)
- **기업 SSL 우회**: requests 세션 `verify=False`, DDG는 `DDGS(verify=False)` 사용

## 공통: 영문 permalink 자동 삽입

`image_fetcher.inject_permalink(content, slug)` 공용 함수가 4개 자동화 스크립트(`/paper`, `/video`, `/paraph`, `/yeonsu`) 저장 직전 호출되어 front matter에 `permalink: /post/<slug>/`를 자동 삽입한다.

**왜**: Jekyll 기본 slugify가 한글 카테고리(`AI디지털기반교육혁신`)를 `aidigital기반교육혁신` 같은 한영 혼재 슬러그로 변환해 URL이 추하게 깨짐. 영문 slug 기반 permalink를 직접 지정해 깔끔한 URL 보장.

**규칙**:
- 이미 front matter에 `permalink:`가 있으면 변경하지 않음
- 카테고리 분류는 그대로 보존 (사이드바·카테고리 페이지에서 정상 동작)
- 기존 포스트 URL은 영향 없음 (수동으로 `permalink:`를 추가한 경우만 변경됨)

## 공통: 의문문 제목 물음표 자동 통일 (2026-08-02)

`image_fetcher.normalize_question_title(content)` 공용 함수가 permalink 삽입 **직후** 4개 자동화 스크립트(`/paper`·`/video`·`/paraph`·`/yeonsu` 및 `/edit-*`·`/plain-*` 파생 전부)에서 호출되어, front matter `title:`이 의문문인데 물음표가 없으면 자동으로 `?`를 붙인다.

**왜**: Gemini가 의문형 제목(`~는가`·`~인가`·`~할까` 등)을 생성하며 물음표를 자주 빠뜨려 블로그 제목이 `?` 있는 것/없는 것으로 뒤섞였다. 전수 정리(2026-08-02, 기존 38편) 후 신규 글은 생성 시점에 통일한다.

**보수적 규칙 (오탐 방지)**:
- 제목에 이미 `?`가 있으면(중간·끝 어디든) 손대지 않음
- 강한 의문 종결어미(`는가·은가·운가·인가·던가·한가·까·까요·나요·냐·느냐`)로 **끝나는** 경우에만 삽입. 판정 정규식 `_STRONG_Q_ENDINGS`
- 닫는 따옴표 뒤 인용 의문구(`… '어떻게 인간다워지는가'`)는 종결이 아니라 자연히 제외됨
- 부제 분리(2026-08-03 콜론 확장): `A — 부제`(em/en 대시)는 앞 절이 의문이면 대시 앞에 `?`, `A: 부제`(콜론)는 앞 절이 의문이면 콜론을 떼고 `A? 부제`로(`?:` 회피). 판정 순서는 `끝 의문(끝에 ?)` → `대시` → `콜론` — 그래서 `AI 피로: … 아는가`처럼 콜론이 라벨 접두어이고 의문이 끝에 오면 끝에 `?`가 붙고 콜론은 그대로 유지됨. 라벨 접두어(`스티븐 울프럼:`)는 강한 종결어미 게이트로 자동 제외
- **자동 처리 안 함**(생성 후 QA 유지): `『책제목』` 내부 의문, `認可`·`閑暇` 같은 동형 명사, `…하나` 종결. 이런 애매 케이스는 7단계 후처리 QA에서 사람이 판단

## 공통: 제목 대시(—) 부제 자동 쉼표 치환 (2026-08-18)

`image_fetcher.normalize_title_dash(content)` 공용 함수가 `normalize_question_title` **바로 다음**(permalink·물음표 정규화 직후)에 4개 자동화 스크립트(`/paper`·`/video`·`/paraph`·`/yeonsu` 및 `/edit-*`·`/plain-*` 파생 전부)에서 호출되어, front matter `title:`의 em/en 대시 부제 구분자(` — `/` – `)를 **쉼표**로 치환한다.

**왜**: Gemini·집필이 `본문 결론 — 대상 설명` 꼴 부제 제목을 반복 생성해 제목에서 대시가 AI 티로 몰렸다(2026-08-18 최근 16편에서 집중 확인 → 전수 쉼표 치환). 블로그 전체에서 제목의 대시 부제는 쉼표로 통일한다.

**보수적 규칙 (오탐 방지)**:
- **공백으로 감싼** 대시(` — `/` – `)만 대상. 하이픈(`GPT-4`)·복합어·붙여쓴 대시(`설계도—현장`)·숫자 범위는 건드리지 않음
- 대시 앞 글자가 문장부호(`? ! .`)면 쉼표 대신 **공백**으로 치환(`?,` 표기 회피) — 그래서 `무엇인가? — 부제` → `무엇인가? 부제`
- `title:` 라인만 손댐(본문·다른 front matter의 대시는 불변). 호출 순서는 반드시 물음표 정규화 **뒤** — 의문형 `A — 부제`가 먼저 `A? — 부제`로 바뀐 뒤 대시가 공백으로 정리되도록
- 단위 테스트 9종(`plain`·`q-dash`·`book`·`hyphen`·`nospace-dash`·pipeline 2종·`body-untouched`) 전부 통과

**클로드 집필(`/column`·수동)에도 동일 정책**: 위 함수는 자동화 스크립트(Gemini 출력) 전용이라 `/column` 등 클로드가 직접 쓰는 글은 거치지 않는다. 제목을 지을 때 **대시로 부제를 붙이지 말 것**(`본문 — 부제` 금지) — 한 문장으로 쓰거나 정보 보존이 필요하면 쉼표로 잇는다. 이미 있는 대시 제목은 쉼표 치환.


## 공통: 여러 건을 한 번에 돌릴 때 (2026-11-06 배치 9건에서 정착)

- **`--no-push`로 병렬 생성 → QA → 경로를 명시한 커밋 한 번.** 스크립트마다 commit·push를 시키면 같은 인덱스를 두고 경쟁한다. `--no-push`는 git을 아예 건드리지 않으므로 백그라운드로 동시에 돌려도 된다.
- **DDG 이미지 검색은 병렬로 돌리면 뒤쪽 실행이 전부 `202 Ratelimit`으로 떨어진다.** 이미지가 빠진 글은 원 자료의 대표 이미지(GitHub README 히어로의 raw.githubusercontent.com 주소)나 PDF 첫 쪽 렌더(`fitz` 96dpi → jpg)로 보강한다. GitHub OG 이미지(opengraph.githubassets.com)도 429를 낸다.
- **로컬 `.md`·PDF를 입력으로 주면 출처에 임시 파일 경로가 그대로 들어간다.** QA에서 서지로 바꾼다. 이 경로를 잡는 스윕은 Python으로 하되 heredoc 안에서 역슬래시가 든 패턴(윈도 경로)을 쓰지 않는다 — Bash 툴 heredoc이 역슬래시를 한 겹 벗겨 유니코드 이스케이프 오류가 난다(메모리 `feedback_bash_heredoc_backslash`). `chr(92)`로 조립하거나 스크립트 파일을 따로 만든다.
- **234쪽짜리 보고서는 `/paper`가 앞 10만 자만 쓴다.** 연구요약이 앞에 있는 KEDI 현안보고 류는 그대로 돌려도 되지만, 결론 장이 뒤에 있으면 `fitz`로 요약·본론·결론 쪽만 뽑은 PDF를 만들어 넘긴다. 그림 캡션에는 보고서의 `[그림 Ⅲ-9]` 식 번호를 적어 대조 가능하게 한다.
- **`/column`은 승인 게이트가 있다.** 배치 안에 섞여 와도 초안은 스크래치패드에 두고 `column_qa.py`를 통과시킨 뒤 대화에 내놓는다. 사용자가 "다 배포하고 끝내"처럼 일괄 승인을 주면 그때 `_posts/`에 저장한다.

## 공통: 자동화 포스트 후처리 QA 체크리스트 (`/edit-paper`·`/edit-video`·`/edit-paraph`·`/edit-yeonsu`)

Gemini 생성 직후 스크립트가 그대로 commit·push하므로, 생성된 `_posts/*.md`는 **항상 아래 7단계를 수동 점검·교정한 뒤 별도 커밋**한다. (2026-05-17 세션에서 정착)

1. **front matter 직후 잔류 코드펜스** — Gemini가 출력을 ` ```markdown ` 로 감쌀 때 닫는 펜스가 front matter 닫는 `---` 다음 줄에 ` ``` ` 단독으로 남는 경우. 그대로 두면 본문 전체가 코드블록으로 렌더링됨. 스크립트 펜스 제거 regex는 맨앞/맨끝만 잡으므로 상단 10줄을 직접 확인해 제거한다.
2. **출처 정확성** — 임시 파일 경로·애그리게이터 URL이면 원문으로 교정. `news.hada.io`(GeekNews)는 애그리게이터 → 토픽 페이지 `.topictitle` 앵커 `href`에서 원문 URL을 추출해 `- 원문: …` / `- 경유: GeekNews …` 2줄로 표기. 저자명이 확인 안 되면 추정 기입 금지(환각 방지).
3. **미번역 영단어·영문장** — 한국어로 교체. 단 툴·플러그인·API 식별자(`useEffect`·`Superpowers`·`MCP`·`CLAUDE.md` 등)는 영문 유지가 정답이며, 한글 음역됐으면 영문으로 복구한다.
4. **콜론 헤딩(S1)** — `## 제목: 부제`는 무조건 콤마(`제목, 부제`)·접속(`제목과 부제`)·장식 접두어 제거(`비판적 낙관: X`→`X`)로 교정. Gemini가 프롬프트의 S1 규칙을 자주 무시한다. 대상은 본문 `##` 헤딩이며 front matter `title:`의 콜론은 제외.
5. **오타** — Gemini 특유의 한 글자 누락·중복(`영향을 미 주는가`→`미치는가`, `두 순 개의`→`두 개의`)을 확인.
6. **출처는 최종 섹션** — 크로스오버 단락·마무리 질문이 `## 출처` 뒤에 배치되는 경우가 있다. 본문을 출처 앞으로 이동해 출처를 맨 끝에 둔다.
7. **figure 앞뒤 빈 줄** — `[IMAGE:]` 마커가 단락 중간에 빈 줄 없이 삽입되면(`텍스트.\n<figure>…`) kramdown 블록 파싱이 깨진다. `<figure>` 앞뒤에 빈 줄을 보강하고 잘린 단락을 정리한다.
8. **논문리뷰 태그 확인 (`/edit-paper` 한정)** — Gemini가 front matter `tags:`에 `논문리뷰`를 종종 누락한다. 리서치 허브(/research/) 편입의 1차 신호이므로 없으면 추가한다 (출처 블록 arXiv/DOI가 있으면 자동 보완되지만, DOI 없는 논문은 태그가 없으면 허브에서 누락). 확인 후 `build_research_db.py` → `build_embeddings.py` 재실행·커밋.

**운영 노트**

- 한글·따옴표가 든 커밋 메시지는 PowerShell here-string이 git 인자 파싱을 깨뜨린다(메시지 단어가 pathspec로 오인). `git commit -F <임시 메시지 파일>` 로 처리한다.
- `/edit-*` 호출 시 사용자가 URL 뒤에 편집 지시·맥락을 길게 덧붙이면, 그대로 명령행에 이으면 `web_to_post.py`의 `urls`(`nargs="+"`)가 한국어 단어를 전부 URL로 오인한다. URL은 positional 하나로, 지시문은 `--notes '<전문>'` 로 전달한다(프롬프트의 `{OWNER_NOTES}` 자리에 주입, 단일 URL `--edit` 경로에서 동작 확인됨).
- 추출 실패 시(예: `yozm.wishket.com` 은 CloudFront가 requests·Jina 모두 403 차단 → 제목이 `The request could not be satisfied`·`403`·슬러그 `content-access-forbidden`류) Gemini가 "콘텐츠 접근 불가" 환각 메타 포스트를 생성·푸시한다. 즉시 `git rm` + 미추적 소스 이미지 로컬 삭제 + 사용자에게 차단 사실을 정직하게 보고한다. 대안: 사용자가 PDF·스크린샷·본문을 제공하면 본문을 임시 `.md`(첫 줄 `# <원문 제목>`)로 저장 후 `python scripts/web_to_post.py "<임시.md 절대경로>" --edit` 로 처리한다(`fetch_content` 가 로컬 파일 경로를 직접 지원하며 첫 줄을 title로 사용). 처리 후 출처를 원문 URL로 교정하고 임시 파일을 정리한다.
