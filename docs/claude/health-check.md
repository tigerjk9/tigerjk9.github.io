# 자동화 건강검진

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## 자동화 건강검진 (`scripts/health_check.py`, 2026-09-16)

`py -X utf8 scripts/health_check.py` — **생성 호출을 하지 않아 무과금**이고 4초면 끝난다. 실패가 있으면 종료코드 1.
`--quick`은 네트워크 점검을 건너뛰고, `--json`은 기계 판독용이다. `/paper`·`/video`·`/naver` 배치 전에 먼저 돌린다.

**왜 만들었나**: `yt_to_post.py`의 기본 모델이 서비스에서 내려간 `gemini-2.0-flash`로 박혀 있어 `/video`·`/plain-video`가 404로 죽고 있었는데, **언제부터인지 모른 채** 그날 배치가 통째로 실패하고서야 드러났다. 첫 실행에서 죽은 모델 2개(`gemini-2.0-flash-exp` in `lecture_archive/map_features.py`, `gemini-2.5-flash-image-preview` in `cardnews.py`)와 낡은 UA 4곳을 즉시 잡아냈다.

**점검 항목**: `.env` 키 · 모델 ID 실존(소스를 정규식으로 긁어 `list_models`와 대조) · requirements 임포트 · git/gh/Edge/ffmpeg · **브라우저 UA 신선도** · 콘텐츠 소스 6곳 · 리서치 허브·임베딩 신선도 · 네이버(세션 만료 D-day·스케줄 작업·이력 `url=unknown`) · `assets/` 용량 대 Pages 1GB 한도.

**설계 원칙 둘 (고칠 때 지킬 것)**:
1. **모델 목록을 코드에 박지 않는다.** `MODEL_RE`로 소스를 긁으므로 새 스크립트의 참조도 자동으로 잡힌다.
2. **점검은 본체와 같은 헤더를 써야 한다.** 비슷하지만 다른 UA로 찔렀더니 GeekNews가 200을 줘 **거짓 통과**가 났다. `pipeline_headers()`가 `web_to_post.py` 소스에서 UA를 직접 읽고, Jina는 `Accept: text/plain`으로 따로 찌른다.

**낡은 UA = 조용한 403 (2026-09-16 실측)**: GeekNews가 `Chrome/120`에는 403, `Chrome/125`·`141`에는 200을 준다. UA 메이저 버전 하나 차이였다. 네 곳(`web_to_post`·`lecture_script`·`image_fetcher`·`cardnews`)을 `Chrome/141`로 올려 **GeekNews URL을 `/paraph`에 그대로 넘길 수 있게** 됐다. 추출이 403·빈 본문으로 실패하면 사이트를 탓하기 전에 UA부터 의심한다.

**예약 실행 (2026-09-16 등록)**: Windows 작업 스케줄러 `BlogHealthCheck`가 매일 09:30에 돌린다 — 네이버 배치(10:00)보다 먼저 돌아 문제가 있으면 그 전에 드러난다. 로그 `scripts/health_check.log`, 요약 `scripts/.health_status.json`(둘 다 gitignore). 수동 실행 전 `Get-ScheduledTaskInfo -TaskName BlogHealthCheck`로 존재를 확인하는 습관을 유지한다 — `NaverCrosspost`가 한 번 소실된 전례가 있다. 실제로 2026-10-14 확인 때 이 PC(windo)에는 등록돼 있지 않아 10-15에 다시 등록했다(명령은 `/naver` 문서 "세션이 끊겼을 때 알림·재로그인" 절).

**로그만 쌓으면 원래 문제로 돌아간다**: 그래서 `--notice` 모드를 `SessionStart` 훅(`~/.claude/settings.json`)에 걸어, 마지막 점검에 문제가 있으면 Claude Code 세션을 열 때 한 줄로 알린다. **이 저장소 안에서 일할 때만** 뜬다(cwd 가드). 점검이 3일 넘게 안 돌았으면 그것도 알린다.

**상시 경고 둘은 고장이 아니다**: 네이버는 세션을 쿠키 표기 만료보다 일찍 끊어 주기적인 재로그인이 필요하고(쿠키 날짜는 참고용이고, 끊겼는지는 `NaverCrosspost` 마지막 결과 2로 판정한다), `assets/`는 930MB로 한도에 근접해 대용량 자료는 GitHub 릴리스로 보낸다. (2026-12-08 기준 추적 파일 550MB. 2026-09-16 릴리스 이관으로 379MB까지 줄었다가 다시 늘고 있다.)
