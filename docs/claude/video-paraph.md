# YouTube·웹 아티클·담백한 전달 자동화 (/video·/paraph·/plain-*)

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## YouTube 영상 → 블로그 포스트 자동화 (`/video`)

`scripts/yt_to_post.py`가 YouTube URL을 한국어 Jekyll 포스트로 자동 변환한다.
Claude Code에서는 `/video <URL>` 스킬로 호출한다.

```bash
python scripts/yt_to_post.py <URL>            # 변환 + git push
python scripts/yt_to_post.py <URL> --dry-run  # 출력만
python scripts/yt_to_post.py <URL> --no-push  # 로컬 저장만
python scripts/yt_to_post.py <URL> --lang en  # 영어 자막 우선
```

- **환경변수**: `GEMINI_API_KEY` — `.env` 파일에서 자동 로드 (gitignore 등록됨)
- **의존성**: `google-genai`, `yt-dlp`, `youtube-transcript-api`

### 자막 추출 우선순위

1. `youtube-transcript-api` — 수동/자동자막 (ko → en)
2. `yt-dlp` VTT 자동자막 (SSL 우회 포함)
3. 영상 description으로 대체

### 포스트 스타일

- **문체**: `~이다`, `~한다` 단정체. 존칭/명사형 어미 금지.
- **분량**: 자막 내용을 빠짐없이 다룸 (생략 없음)
- **구조**: 도입부 → 본문(영상 흐름 따라 자유 섹션) → 크로스오버 섹션 → 출처
- **크로스오버**: 실행마다 20개 분야 풀에서 `random.choice()`로 선택 → 프롬프트에 주입
  - 풀 예시: 신경과학, 행동경제학, 언어학, 음악이론, 요리과학, 스포츠과학, 도시계획, 연극학, 진화생물학, 철학, 인류학, 물리학, 면역학, 정보이론 등
- **슬러그**: Gemini가 front matter의 `slug:` 필드로 영문 생성 → 스크립트가 파일명으로 사용 후 필드 제거

### 파일 구조

```
scripts/
  yt_to_post.py          # YouTube → 포스트 변환 스크립트
  yt_prompt_template.txt # Gemini 프롬프트 ({CROSSOVER_DOMAIN} 플레이스홀더 포함)
  pdf_to_post.py         # PDF → 포스트 변환 스크립트
  prompt_template.txt    # Gemini 프롬프트 (APA 출처 URL 제외 규칙 포함)
  web_to_post.py         # 웹 아티클 → 포스트 패러프레이즈 변환 스크립트
  web_prompt_template.txt # Gemini 프롬프트 (패러프레이즈 전용)
  web_multi_prompt_template.txt # Gemini 프롬프트 (복수 URL 통합)
  web_merge_prompt_template.txt # Gemini 프롬프트 (--into 머지 모드)
  lecture_script.py      # 교원 연수용 강의 스크립트 생성
  image_fetcher.py       # 이미지 검색·삽입 공용 모듈 (OG→DDG→Pexels 순서, 4개 스크립트 공유)
  requirements.txt       # Python 의존성 (pdf + yt + web 통합)
.env                     # GEMINI_API_KEY + PEXELS_API_KEY 저장 (gitignore)
.env.example             # 키 형식 예시 (git 추적됨)
.claude/commands/*.md    # 슬래시 커맨드 (전체 목록은 상단 "슬래시 커맨드 카탈로그" 표 참고)
```

### `--edit` 모드 — 영상 프레임 추출 (단일 URL 전용)

`/edit-video` 스킬이 `yt_to_post.py <URL> --edit`으로 실행될 때 추가 동작:

1. yt-dlp로 360p 이하 최저화질 비디오 임시 다운로드
2. OpenCV(`cv2`)로 인트로(10%)·아웃트로(10%) 제외 구간에서 4개 프레임 균등 추출
3. `{video_id}-frame{N}.jpg`로 임시 저장 → slug 확정 후 `{slug}-frame{N}.jpg`로 재명명
4. 프레임 이미지를 Gemini 멀티모달 API에 전달 → `{FRAME_INFO}` 플레이스홀더에 타임스탬프 주입
5. Gemini가 `[FRAME:N]` 마커를 본문에 삽입 → `replace_frame_markers()`가 `<figure>` 블록으로 교체
6. 남은 `[IMAGE:]` 마커는 Pexels/DDG로 처리 (프레임이 있으면 거의 없음)

**관련 함수**: `yt_to_post.py`: `extract_video_frames()`, `call_gemini_api_multimodal()`  
**관련 함수**: `image_fetcher.py`: `replace_frame_markers()`  
**프롬프트**: `edit_yt_prompt_template.txt` (`{FRAME_INFO}` 플레이스홀더, `[FRAME:N]` 지침 포함)  
**새 의존성**: `opencv-python-headless>=4.8.0`, `Pillow>=10.0.0` (`requirements.txt` 추가됨)  
**멀티 URL**: `--edit` 복수 URL 모드는 프레임 추출 없이 기존 썸네일 방식 유지

### 알려진 동작 특성

- Gemini가 `date:` 연도를 임의로 바꾸는 버그 있음 → 스크립트가 생성 후 강제 복원
- 한국어 제목에서 슬러그 직접 추출 불가 → Gemini slug 생성으로 해결
- 기업 네트워크 SSL 인증서 오류 → `ssl._create_unverified_context` + requests 세션 패치로 우회
- **yt-dlp web client 차단**: "The page needs to be reloaded" 오류로 메타데이터·자막 추출이 간헐적으로 실패 → `extractor_args: {"youtube": {"player_client": ["android", "web"]}}`로 android client 우선 폴백 (2026-07-11 추가, `fetch_video_metadata`·`fetch_auto_captions_via_ytdlp` 양쪽 적용)
- **`--edit` 프레임 추출 실패 시 `[FRAME:N]` 마커 자동 제거**: 403 등으로 영상 다운로드 실패 → `frame_results` 비어 있음 → dry-run 이전에 regex로 마커 일괄 제거 (2026-05-05 추가)
- **`--edit` 프레임 없을 때 다중 이미지 자동 삽입**: `{FRAME_INFO}` 비어있으면 "[이미지 지침 — 프레임 없음]" 텍스트를 프롬프트에 주입 → Gemini가 `[IMAGE:]` 마커 2~3개 생성 → Pexels/DDG 이미지로 자동 교체. `[IMAGE:]` 마커도 없으면 썸네일 `<figure>` 블록 자동 삽입 폴백 (2026-05-06 추가)


## 웹 아티클 → 블로그 포스트 자동화 (`/paraph`)

`scripts/web_to_post.py`가 일반 웹 페이지 URL을 한국어 Jekyll 포스트로 자동 변환한다.
Claude Code에서는 `/paraph <URL>` 슬래시 커맨드로 호출한다 (`.claude/commands/paraph.md`).
번역이 아닌 **패러프레이즈** — 원본 논지를 이해한 뒤 교육 전문가의 목소리로 재서술한다.
설계 의도·3가지 모드·비공개 레포 우회 절차는 `scripts/paraph-prd.md` 참고.

```bash
python scripts/web_to_post.py <URL>            # 변환 + git push
python scripts/web_to_post.py <URL> --dry-run  # 출력만
python scripts/web_to_post.py <URL> --no-push  # 로컬 저장만
python scripts/web_to_post.py <URL> --slug SLUG  # 슬러그 지정
python scripts/web_to_post.py <URL> --into _posts/YYYY-MM-DD-slug.md  # 머지 모드
```

**머지 모드(`--into`)**: 신규 포스트 생성 대신 기존 포스트에 신규 자료를 녹여 같은 파일을 덮어쓴다. 기존 구조·문체·날짜·크로스오버 섹션을 보존하고, 신규 자료에서 수치·비유·인용·균형 관점·구조적 대안을 채굴해 자연스럽게 통합한다. 프롬프트는 `scripts/web_merge_prompt_template.txt`.

- **환경변수**: `GEMINI_API_KEY` — `.env` 파일에서 자동 로드 (gitignore 등록됨)
- **의존성**: `google-genai`, `requests`, `beautifulsoup4`

### 콘텐츠 추출 우선순위

1. `requests` + `BeautifulSoup` — 정적 HTML 파싱
2. `r.jina.ai/{url}` — JS 렌더링 페이지 폴백 (본문 500자 미만 시 자동 전환)

### 포스트 스타일

- **문체**: `~이다`, `~한다` 단정체. 존칭/명사형 어미 금지.
- **패러프레이즈 원칙**: 원문 이해 후 재서술. 번역 금지. 한국 교육 맥락 예시 추가 허용.
- **구조**: 도입부 → 본문(재구성 자유) → 크로스오버 섹션 → 출처

### 패러프레이즈 세부 원칙

- 전문 용어는 쉬운 말로 풀어 설명하되 정확성을 잃지 않는다
- 딱딱한 문장을 교육 전문가의 따뜻하고 친절한 어투로 바꾼다
- 독자의 이해를 돕는 구체적인 예시·비유를 추가한다
- 중요한 수치·데이터·사례는 빠짐없이 포함한다
- 복잡한 구조는 목록·표로 정리한다
- **크로스오버**: 실행마다 20개 분야 풀에서 `random.choice()`로 선택 → 프롬프트에 주입
- **슬러그**: Gemini가 front matter의 `slug:` 필드로 영문 생성 → 스크립트가 파일명으로 사용 후 필드 제거

### 알려진 동작 특성

- JS 렌더링 사이트(React/Next.js 등)는 1차 requests 추출 실패 → Jina Reader 자동 폴백
- **Naver 블로그 URL**: `blog.naver.com` → `m.blog.naver.com` 자동 변환 후 Jina로 추출 (iframe 구조 우회)
- Gemini가 `date:` 연도를 임의로 바꾸는 버그 있음 → 스크립트가 생성 후 강제 복원
- 기업 네트워크 SSL 인증서 오류 → `ssl._create_unverified_context` + requests 세션 패치로 우회
- Gemini가 한글 퍼센트 인코딩 URL 끝자락을 깨뜨리는 경우가 있음(예: `설계` → `설곳`) — 출처 섹션은 생성 후 수동 검증

### 비공개 레포 콘텐츠 처리 (Second-Brain 등)

`tigerjk9/Second-Brain` 같은 비공개 GitHub 레포의 `.md`는 blob/raw URL이 404. 로컬 클론(`C:/Users/user/Desktop/GitHub Blog/Second-Brain/`)을 `python -m http.server` 로 임시 서빙한 뒤 localhost URL을 `/paraph`에 전달한다. 처리 후 반드시 (1) 서버 종료 (2) 생성 포스트의 `<출처>` 섹션을 `tigerjk9/Second-Brain — <상대경로>` 표기로 교체. 세부 절차는 메모리 `project_paraph_private_source.md`.


## 담백한 전달 — 교육 앵커링 없는 블로거 (`/plain-paraph`·`/plain-video`)

기존 `/paraph`·`/video`·`/edit-*`는 모두 페르소나가 "기술과 교육의 접점을 탐구하는 전략적 탐구자", 독자가 "한국의 교사·교육 관계자"로 고정돼 어떤 주제를 넣어도 교육 렌즈로 수렴한다. blog 콘텐츠 다양성을 위해 **교육 앵커링을 제거한 "담백한 설명자" 모드**를 별도로 추가했다 (2026-06-15). 설계 PRD: `scripts/plain-prd.md`.

```bash
python scripts/web_to_post.py <URL> [URL2 ...] --plain              # /plain-paraph (web)
python scripts/yt_to_post.py <URL> [URL2 ...] --plain --model gemini-3.5-flash-lite  # /plain-video (youtube)
```

- **신규 스크립트 없음** — 기존 `web_to_post.py`·`yt_to_post.py`에 `--plain` 플래그만 추가. 로더가 `plain → edit → default` 3-way로 템플릿을 고른다. 이미지·프레임 분기는 전부 `args.edit` 게이트라 plain(edit=False)은 default 자동주입 경로로 흐른다.
- **신규 템플릿 4종**: `plain_web_prompt_template.txt`·`plain_web_multi_prompt_template.txt`·`plain_yt_prompt_template.txt`·`plain_yt_multi_prompt_template.txt`. 각 default 템플릿 기반, 페르소나·독자·서술방식만 교체.
- **페르소나 (담백한 설명자)**: 주제는 원문이 정함(교육 렌즈 금지). 원문 정보를 정확·빠짐없이 전달, 개인 의견은 절제. 원문에 없는 사실·수치·인용 날조 금지. `edit_*`의 "날카로움+따뜻함"을 "명료함 원칙"으로 대체.
- **유지**: 단정체 문체 규칙·AI 슬롭 금지·콜론 헤딩 금지·표 활용·이미지 자동삽입·크로스오버(단 **선택적** — 억지면 생략). 카테고리도 교육에 억지로 끼워넣지 않고 원문 주제로 고른다.
- **`--plain`은 `--dry-run`·`--no-push`·`--slug`·`--date`·`--notes`(웹 단일) 상속.** 멀티 URL 모드(2개 이상)는 notes 미지원(단일 경로만 `{OWNER_NOTES}` 주입).
- **후처리**: 다른 자동화와 동일하게 7단계 QA 대상. plain 고유 추가 점검 — 억지 교육 연결 혼입 여부(있으면 원문 주제로 교정).
- **차단 소스 우회**: 403·게이트 페이지(axios·anthropic resources 등)는 본문 추출 실패로 환각 메타 포스트(쿠키 정책 등)를 양산한다. 즉시 삭제하고, 원문 PDF가 있으면 `py -3.12 -m markitdown <pdf> -o <임시.md>` → 첫 줄에 `# <제목>` prepend → `python scripts/web_to_post.py <임시.md> --plain` (fetch_content가 로컬 파일 경로 직접 지원) → 출처를 원문으로 교정 → 임시 파일 삭제. (2026-06-15 anthropic 사례에서 검증)
