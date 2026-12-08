# 교원 연수 자료 (/yeonsu)

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## 교원 연수 자료 자동화 (`/yeonsu`)

`scripts/lecture_script.py`가 다양한 입력(YouTube/웹/PDF/파일)을 교원 연수용 자료로 자동 변환한다.
Claude Code에서는 `/yeonsu <입력>` 슬래시 커맨드로 호출한다 (`~/.claude/commands/yeonsu.md`).
설계 의도·출력 구조·수준별 원칙은 `scripts/lecture-script-prd.md` 참고.

```bash
python scripts/lecture_script.py <입력>                        # 변환 + git push
python scripts/lecture_script.py <입력1> <입력2> ...           # 복수 입력 → 하나의 아티클로 통합
python scripts/lecture_script.py <입력> --dry-run              # 출력만
python scripts/lecture_script.py <입력> --no-push              # 로컬 저장만
python scripts/lecture_script.py <입력> --duration 90          # 강의 시간 지정 (기본 120분)
python scripts/lecture_script.py <입력> --level 초급           # 수준 지정 (기본 중급)
```

입력 형식: YouTube URL, 웹 URL, PDF 경로, 텍스트/docx 파일 경로 모두 지원. **복수 입력** 시 공백으로 구분하면 모두 추출해 하나의 포스트로 통합 생성.

**Naver 블로그 URL**: `blog.naver.com` URL을 자동으로 `m.blog.naver.com`으로 변환해 모바일 UA로 스크래핑 → 로그인 없이 본문 추출 가능.

**이미지 삽입 형식 (필수)**: 포스트에 이미지를 넣을 때는 반드시 `<figure>/<figcaption>` HTML을 사용한다. 마크다운 `![alt](url)` 형식은 Minimal Mistakes 테마 CSS(`figure { display: flex }`) 때문에 캡션이 이미지 옆에 붙으므로 **절대 사용하지 않는다**.

```html
<figure>
<img src="/assets/파일명.png" alt="한국어 설명">
<figcaption>이미지 아래 캡션.</figcaption>
</figure>
```

- **환경변수**: `GEMINI_API_KEY` — `.env` 파일에서 자동 로드
- **의존성**: 기존 `requirements.txt` 공용 (추가 설치 불필요)

### 출력 구조 (탐구 에세이 형식 블로그 포스트)

본문 챕터 (`## N. 챕터 제목`):
- 에피그래프 `> *"..."*` — 저서명·연도를 즉시 댈 수 있을 만큼 확실한 경우만 `— 이름` 출처 표기. 불확실하면 경구만. 한국인 학자 이름 날조 절대 금지.
- 케이스 오프너 — 2~3문장. 교육 현장 구체 상황 + 딜레마 질문으로 끝남. 특정 인물 주인공 금지.
- 탐구 에세이 본문 — 오프너 질문에서 출발해 개념·이론·연구를 사유의 흐름으로 전개. 최소 800자.
- `**토의 활동**` — 전체 문서에서 3~5개만. 모든 챕터에 달지 않음.
- `**핵심 정리**` — 챕터 핵심 메시지 한 문장.

마지막 챕터 (갈무리):
- 앞선 챕터들의 핵심 논점 연결·종합 본문 (최소 400자)
- `**앞으로**` — 교실·학교·자기 자신에게 이어갈 방향. 처방이 아닌 가능성으로 서술.
- `**생각할 질문**` — 열린 질문 3개. 각 질문은 빈 줄로 구분된 별도 blockquote.

### 관련 포스트 자동 보강

`_posts/` 전체에서 키워드 매칭으로 유사 포스트 최대 3개를 자동 탐색해 프롬프트에 포함.
Gemini는 이 포스트들의 관점·사례를 강의 흐름에 자연스럽게 녹여 쓴다.

### 파일 구조

```
scripts/
  lecture_script.py           # 메인 스크립트
  lecture_prompt_template.txt # Gemini 프롬프트
  lecture-script-prd.md       # 설계 PRD
.claude/commands/
  yeonsu.md                   # /yeonsu 슬래시 커맨드
```

### 알려진 동작 특성

- **날짜 시각 자동 사용**: `date_with_time`을 `datetime.now().strftime("%H:%M:%S")`로 생성. 과거에는 `09:00:00` 고정이라 자정 직후 실행 시 Jekyll `future: false` 정책에 걸려 포스트가 숨겨졌음 → 현재 시각으로 수정 완료 (2026-05-02)
- **YouTube 자막 없는 영상**: youtube-transcript-api → yt-dlp VTT → **Gemini 멀티모달(영상 직접 분석)** → description 순으로 폴백. Gemini 멀티모달이 description 대비 3배 이상 풍부한 내용을 추출함 (2026-05-02 추가)
- Gemini가 `date:` 연도를 임의로 바꾸는 버그 있음 → `fix_date()`가 생성 후 강제 복원
- 한국어 제목에서 슬러그 직접 추출 불가 → Gemini slug 생성으로 해결
- 기업 네트워크 SSL 인증서 오류 → `ssl._create_unverified_context` + requests 세션 패치로 우회
