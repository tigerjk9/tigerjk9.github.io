# 주간 다이제스트 (/digest)

> CLAUDE.md에서 옮긴 상세 기록(2026-12-08 분리). 실측으로 얻은 함정·교훈 보존용이다. 이 영역을 고치거나 자동화를 돌리기 전에 읽는다.

## 주간 다이제스트 자동화 (`/digest`)

`scripts/weekly_digest.py`가 지난 7일 포스트를 모아 주간 다이제스트 포스트를 생성한다.
**자동 실행**: `.github/workflows/weekly-digest.yml`이 매주 일요일 20:00 KST에 생성·커밋·푸시한다
(`GEMINI_API_KEY`는 repo Actions secret 등록됨, 수동 트리거는 Actions 탭 workflow_dispatch).
수동 실행은 `/digest` 슬래시 커맨드 (`~/.claude/commands/digest.md`).

```bash
py scripts/weekly_digest.py             # 생성 + git push
py scripts/weekly_digest.py --dry-run   # 출력만
py scripts/weekly_digest.py --no-push   # 로컬 저장만
py scripts/weekly_digest.py --days 14   # 기간 변경
```

- **구조**: 도입 2~3문장 → 주제별 `###` 섹션(카테고리 그대로가 아닌 실제 묶임 재구성) → 글마다 `- **[제목](퍼머링크)** — 한 줄 코멘트`(요약 아닌 "왜 읽을 가치") → 마무리 한 단락. 프롬프트 `scripts/digest_prompt_template.txt`
- **자기 참조 방지**: `주간다이제스트` 태그 포스트는 수집 제외. 3편 미만이면 생성 안 함
- **링크 환각 자동 차단**: Gemini가 제공된 상대경로에 존재하지 않는 도메인(`https://dotconnector.co`)을 전 링크에 붙인 사례 실측(2026-07-03 첫 실행) → `normalize_links()`가 도메인을 벗겨 상대경로로 정규화하고 대상 포스트 permalink 화이트리스트와 대조해 불일치 시 경고 출력
- **출력**: `_posts/YYYY-MM-DD-weekly-digest.md`, 카테고리 `[다이제스트]`, 퍼머링크 `/post/weekly-digest-YYYY-MM-DD/`. Gemini 출력은 `TITLE:` 첫 줄 + 본문 형식 — front matter는 스크립트가 직접 조립(환각 여지 축소)
- **후처리 QA**: 링크가 대상 포스트 permalink와 일치하는지(지어낼 수 있음), S1 금지 표현(`~을 넘어` 등 혼입 확인됨), 포스트 누락, 존칭 어미 — `~/.claude/commands/digest.md`의 체크리스트 참고

## 봇 커밋은 배포를 깨우지 않는다 (2026-12-30 실측)

`weekly-digest.yml`의 `digest-bot` 푸시는 `GITHUB_TOKEN`으로 하므로 `pages-deploy.yml`(push 트리거)을 실행시키지 않는다. 12-14·12-20·12-27(UTC) 봇 커밋 세 건 모두 배포 실행 기록의 head에 없었고, 다이제스트 글은 그 뒤 사람이 처음 푸시할 때 함께 올라갔다. 2026-12-30에 워크플로의 푸시 뒤에 `gh workflow run pages-deploy.yml --ref main`을 넣고 `permissions`에 `actions: write`, 그 단계에 `GH_TOKEN`을 더했다(`skill-library.yml`과 같은 방식). 이제 다이제스트는 사람 손을 거치지 않고 생성 직후 공개되므로, 후처리 QA는 공개된 뒤에 고치는 순서가 된다. 고친 직후의 예약 실행에서 봇 커밋 뒤에 `workflow_dispatch` 배포 실행이 따라붙는지 확인한다.
