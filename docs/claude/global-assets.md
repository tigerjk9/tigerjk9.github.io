# 전역 자산 동기화·새 머신 온보딩·커맨드 전역화

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

### 마무리 커맨드

`/wrap` — 작업 세션 마무리 전역 스킬 (`~/.claude/skills/wrap/SKILL.md`).
PRD 정리 → CLAUDE.md 정리 → 메모리 저장 → git commit & push → **전역 자산 동기화** → **Codex 자산 재생성** → /compact 안내를 순서대로 실행한다.

5단계(전역 자산 동기화)는 `~/.claude`의 스킬·에이전트·커맨드를 비공개 저장소 `tigerjk9/claude-config`로 밀어 **다른 머신에서도 잡히게** 한다(2026-09-09 추가). 프로젝트 저장소 push는 `~/.claude`를 건드리지 않아, 한 머신에서 만든 전역 스킬이 wrap을 해도 다른 머신에 전달되지 않는 문제가 있었다. `~/.claude/.gitignore`가 `/*`로 전부 무시한 뒤 `skills/`·`agents/`·`commands/`·`CLAUDE.md`만 여는 허용목록 방식이라 **새로 만드는 전역 스킬은 자동으로 대상에 포함**되고, 자격증명·세션·메모리는 구조적으로 올라가지 않는다. 대량설치분(gstack 555MB 포함 스킬 92·에이전트 19)과 외부 클론 `hwpx-skill`은 제외 — 새 머신은 `~/.claude/bootstrap.ps1`로 받는다.

**새 머신 온보딩 (2026-09-10, 이 머신에 적용)**: `bootstrap.ps1`이 저장소 안에 있어 닭-달걀이다. 먼저 `gh repo clone tigerjk9/claude-config <임시경로>` 한 뒤 **그 사본의** `bootstrap.ps1`을 실행한다 — 스크립트가 `~/.claude`에서 `git init` → `fetch` → `reset`(인덱스만) → **로컬에 없는 파일만** `checkout` 한다. 비파괴적이라 로컬이 더 최신인 파일은 덮어쓰지 않고 목록만 보고한다(이 머신은 OMC 4.13.7 `CLAUDE.md`·`_workspace` 회전 규칙이 든 `orchestrator-template.md` 2건이 로컬 우선이었다). 실행에서 걸린 함정 넷:

- **BOM 필수** — Windows PowerShell 5.1은 BOM 없는 UTF-8 `.ps1`을 cp949로 읽어 한글 주석에서 `Missing closing '}'` 파서 오류로 죽는다. `pwsh`(7)가 없는 머신은 **실행 자체가 불가능**했다
- **`core.quotePath=false` 필수** — `git ls-files --deleted`가 비ASCII 경로를 `í…` 8진 이스케이프로 출력해 그대로 `checkout`에 넘기면 pathspec 매칭에 실패한다(`skills/탐구부스/SKILL.md` 복원 실패로 실측). `[Console]::OutputEncoding = UTF8`도 함께 필요
- **대량설치 제외 목록은 머신별** — 머신마다 스킬 디렉토리 이름 체계가 달라(이 머신은 `gstack-*`·`superpowers*`·`supanova-*`·영문 제네릭 팩) 기존 목록으로는 안 걸러진다. 온보딩 직후 `.gitignore` 확장이 **필수 단계** — 안 하면 첫 wrap이 서드파티 83개·86MB를 통째로 올린다
- **구버전 `commands/wrap.md` 제거** — 5단계짜리 구 커맨드가 남아 있으면 같은 `/wrap` 이름을 선점해 **6단계 스킬이 등록되지 않는다**(실측: 삭제 직후 스킬 등록됨)

앞의 둘은 `bootstrap.ps1`에 수정 반영했다(claude-config `a367a64`).

5-b단계(Codex 자산 재생성, 2026-09-16 추가)는 같은 머신의 Codex/ChatGPT 쪽 사본을 다시 만든다. `~/.codex/`의 스킬 어댑터·에이전트는 `~/.claude/`에서 생성되는 파생물이라, 소스를 고치고 재생성하지 않으면 낡은 채 남는다. `codex-port/sync.py --apply`(스킬·커맨드) → `agents.py --apply`(네이티브 에이전트) → `mcp.py --apply`(MCP) 세 줄이고, 셋 다 미리보기가 기본이며 생성물을 손으로 고쳤으면 종료코드 2로 멈춘다. **생성물은 커밋하지 않는다** — 머신마다 각자 생성한다. Claude Code 대화 세션과 Cowork 설정·플러그인은 Codex 데스크톱이 이미 자동 import하므로(`external-agent-import-sync-enabled`) 이 단계 대상이 아니다. 반대 방향(Codex→Claude)도 wrap이 아니라 `SessionStart` 훅이 `codex-port/reverse.py --quiet --apply`로 세션마다 끌어온다 — wrap은 내보내는 쪽만 책임진다. `codex-port` 스크립트는 `tomllib` 때문에 Python 3.11 이상이 필요하다. 이 PC의 기본 `py`는 3.9.6이라 `ModuleNotFoundError: tomllib`로 죽으니 `py -3.12`로 돌린다(2026-12-08 실측).


**표의 커맨드는 전부 전역이다** — 저장소의 `.claude/commands/`에는 `book-review`·`cardnews`·`column`·`paper`·`paraph`·`video` 여섯 개만 남는다(전역 쪽이 이 파일들을 읽어가는 **단일 진실 소스**라 지우면 안 된다). 2026-09-16에 나머지 12개(`edit-*` 4 · `hook` · `digest` · `lecture-archive` · `naver` · `plain-paraph` · `plain-video` · `tidy-claude-md` · `yeonsu`)와 스킬 `lecture-archive-orchestrator`를 전역으로 옮겼다. 프로젝트 스코프였을 때는 다른 폴더에서도, Codex에서도 잡히지 않았다 — `codex-port/sync.py`가 `~/.claude/`만 읽고 Codex는 프로젝트별 스킬을 지원하지 않기 때문이다. 이관하면서 문서에 박혀 있던 `C:/Users/windo/...` **다른 PC 경로를 걷어내고**, `BLOG_ROOT` 환경변수 → 관례 경로 후보 순으로 저장소를 찾는 절을 넣었다. 전역 자산 7곳에 **다른 PC 경로**(`C:/Users/windo/...`)가 박혀 있어 전역인데도 이 머신에서 못 쓰는 상태였다(`book-review`·`column` SKILL.md의 `BLOG_ROOT`, `paper.md`, `hook-image`의 폰트·`.env` 폴백, `edu-news`·`tech-news`). 전부 `BLOG_ROOT` 환경변수 → 관례 경로 후보 순으로 찾는 방식으로 바꿨다. **전역화할 때 경로를 박으면 그 순간 다른 PC에서 죽는다** — 이 저장소 경로가 필요하면 항상 해석 절을 넣는다.
