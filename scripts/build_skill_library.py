#!/usr/bin/env python3
"""스킬 라이브러리(/skills/) 데이터 빌드. API 과금 없음.

_data/skill_library.yml(사람이 고르는 목록)을 읽어
  1) 항목마다 GitHub 저장소 정보(별·라이선스·갱신일)를 붙이고
  2) 틸더스 애셋·스킬의 하이프 상위를 가져와
assets/skill-library.json으로 쓴다. 페이지(skill-library.md)의 JS가 이 JSON만 읽는다.

- GitHub는 gh CLI로 조회한다(로그인 토큰을 스크립트가 직접 다루지 않는다).
  gh가 없으면 비인증 REST로 내려간다(시간당 60회 한도).
- 포크 항목(yml의 fork_of)은 포크와 원본을 둘 다 조회한다. 별·라이선스·언어·보관 여부는
  원본 값, 주소·갱신일은 포크 값이다. 별 증가분도 원본 기준이라, 고른 것(pick)에 있던 원본을
  포크 항목으로 바꿔도 직전 값을 이어받는다. 별을 모르면 stars는 null이다.
- 틸더스는 공개 API(/api/v1/assets)에서 제목·수치·링크만 가져온다.
  소개글은 공유한 사람이 쓴 글이라 가져오지 않는다.
- 조회에 실패한 항목은 직전 JSON의 값을 그대로 두고 경고만 낸다.
- 목록에 없는 틸더스 인기 항목은 scripts/.skill_candidates.md에 후보로 적는다(gitignore).
  후보를 써 보고 괜찮으면 yml에 손으로 올린다. 자동으로 올리지 않는다.

사용법:
  py -X utf8 scripts/build_skill_library.py              # 빌드
  py -X utf8 scripts/build_skill_library.py --no-tuilders # 틸더스 조회 생략(직전 값 유지)
  py -X utf8 scripts/build_skill_library.py --check       # yml 검증만, 네트워크 없음
  py -X utf8 scripts/build_skill_library.py --strict      # GitHub 조회가 하나라도(포크·원본 포함) 실패하면 쓰지 않고 종료(예약 실행용)

예약 실행: .github/workflows/skill-library.yml이 매주 --strict로 돌려 JSON을 커밋하고 배포를 부른다.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests
import yaml

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "_data" / "skill_library.yml"
OUT = ROOT / "assets" / "skill-library.json"
CANDIDATES = ROOT / "scripts" / ".skill_candidates.md"

TUILDERS_API = "https://tuilders.com/api/v1/assets"
TUILDERS_PAGE = "https://tuilders.com/assets"
TUILDERS_SHOWN = 8       # 페이지에 보일 하이프 상위 개수
TUILDERS_SCANNED = 40    # 후보 보고서용으로 훑는 개수
UA = "skill-library-build/1.0"
KST = timezone(timedelta(hours=9))

SHELVES = ("mine", "pick")
REPO_RE = re.compile(r"[A-Za-z0-9-]+/[A-Za-z0-9._-]+")
KINDS = {"skill": "스킬", "plugin": "플러그인", "mcp": "MCP", "tool": "도구"}


def warn(msg: str) -> None:
    print(f"  [경고] {msg}", file=sys.stderr)


# ── 목록 읽기·검증 ──────────────────────────────────────────────
def load_source() -> tuple[list[str], list[dict], dict]:
    doc = yaml.safe_load(SRC.read_text(encoding="utf-8")) or {}
    cats = doc.get("categories") or []
    items = doc.get("items") or []
    errors, seen, origins = [], set(), {}
    # 지도의 단계: 분류는 한 단계에만, 빠진 분류 없이
    flow = doc.get("flow") or []
    staged: dict[str, str] = {}
    for st in flow:
        name = str((st or {}).get("name") or "").strip()
        if not name:
            errors.append("flow: name이 빈 단계가 있다")
        for c in (st or {}).get("categories") or []:
            if c not in cats:
                errors.append(f"flow '{name}': '{c}'가 categories에 없다")
            elif c in staged:
                errors.append(f"flow '{name}': '{c}'는 이미 '{staged[c]}'에 있다")
            else:
                staged[c] = name
    if flow:
        for c in cats:
            if c not in staged:
                errors.append(f"flow: 분류 '{c}'가 어느 단계에도 없다")
    extra = {
        "flow": [{"name": str(st["name"]).strip(), "categories": list(st.get("categories") or [])}
                 for st in flow if (st or {}).get("name")],
        "situations": [str(x).strip() for x in doc.get("situations") or [] if str(x).strip()],
    }
    for i, it in enumerate(items, 1):
        repo = str(it.get("repo") or "")
        where = repo or f"{i}번째 항목"
        if not REPO_RE.fullmatch(repo):
            errors.append(f"{where}: repo는 owner/name 꼴이어야 한다")
        if repo.lower() in seen:
            errors.append(f"{where}: 중복")
        seen.add(repo.lower())
        if "fork_of" in it:
            origin = str(it.get("fork_of") or "")
            if not REPO_RE.fullmatch(origin):
                errors.append(f"{where}: fork_of는 owner/name 꼴이어야 한다")
            elif origin.lower() in origins:
                errors.append(f"{where}: 원본 {origin}이(가) {origins[origin.lower()]}와 겹친다")
            else:
                origins[origin.lower()] = where
            if it.get("shelf") != "mine":
                errors.append(f"{where}: fork_of는 shelf가 mine일 때만 쓴다")
        elif it.get("fork_note"):
            errors.append(f"{where}: fork_note는 fork_of와 함께 쓴다")
        if it.get("shelf") not in SHELVES:
            errors.append(f"{where}: shelf는 {SHELVES} 중 하나")
        if it.get("kind") not in KINDS:
            errors.append(f"{where}: kind는 {tuple(KINDS)} 중 하나")
        if it.get("category") not in cats:
            errors.append(f"{where}: category '{it.get('category')}'가 categories에 없다")
        if not str(it.get("note") or "").strip():
            errors.append(f"{where}: note가 비었다")
        post = it.get("post")
        if post and not (post.get("title") and str(post.get("url", "")).startswith("/")):
            errors.append(f"{where}: post는 title과 /로 시작하는 url이 필요하다")
        for ln in it.get("links") or []:
            if not (ln.get("label") and str(ln.get("url", "")).startswith("https://")):
                errors.append(f"{where}: links 항목은 label과 https url이 필요하다")
        for sec in it.get("detail") or []:
            if not sec.get("title") or not any(sec.get(k) for k in ("text", "list", "code", "image")):
                errors.append(f"{where}: detail 항목은 title과 text·list·code·image 중 하나가 필요하다")
            img = sec.get("image")
            if img and not (str(img.get("src", "")).startswith("/assets/") and img.get("alt")):
                errors.append(f"{where}: detail의 image는 /assets/로 시작하는 src와 alt가 필요하다")
    for origin, where in origins.items():
        if origin in seen:
            errors.append(f"{where}: 원본 {origin}이(가) 목록에 따로 있다. 한 곳에만 둔다")
    if errors:
        print("목록 파일 오류:", file=sys.stderr)
        for e in errors:
            print("  -", e, file=sys.stderr)
        sys.exit(1)
    return cats, items, extra


# ── 네트워크 ────────────────────────────────────────────────────
def get_json(url: str, params: dict | None = None) -> dict:
    """공개 읽기 전용 GET. 이 PC는 TLS 검사 때문에 인증서 검증이 실패할 수 있어
    한 번 실패하면 검증 없이 다시 받는다(토큰·개인정보를 싣지 않는 요청에만 쓴다)."""
    kw = dict(params=params, headers={"User-Agent": UA}, timeout=25)
    try:
        r = requests.get(url, **kw)
    except requests.exceptions.SSLError:
        requests.packages.urllib3.disable_warnings()  # type: ignore[attr-defined]
        r = requests.get(url, verify=False, **kw)
    r.raise_for_status()
    return r.json()


def fetch_repo(repo: str) -> dict | None:
    data = None
    if shutil.which("gh"):
        p = subprocess.run(["gh", "api", f"repos/{repo}"], capture_output=True,
                           text=True, encoding="utf-8")
        if p.returncode == 0:
            data = json.loads(p.stdout)
        else:
            warn(f"{repo}: gh 조회 실패 — {p.stderr.strip()[:120]}")
    if data is None:
        try:
            data = get_json(f"https://api.github.com/repos/{repo}")
        except Exception as e:  # noqa: BLE001
            warn(f"{repo}: GitHub 조회 실패 — {e}")
            return None
    lic = (data.get("license") or {}).get("spdx_id")
    return {
        "full_name": data.get("full_name") or repo,   # 저장소가 옮겨졌으면 새 이름
        "url": data.get("html_url") or f"https://github.com/{repo}",
        "stars": int(data.get("stargazers_count") or 0),
        "license": lic if lic and lic != "NOASSERTION" else "",
        "language": data.get("language") or "",
        "pushed_at": (data.get("pushed_at") or "")[:10],
        "archived": bool(data.get("archived")),
        "parent": (data.get("parent") or {}).get("full_name") or "",   # 포크면 바로 위 원본
    }


def fetch_tuilders(n: int) -> list[dict]:
    out, cursor = [], None
    while len(out) < n:
        params = {"sort": "hype", "limit": min(30, n - len(out))}
        if cursor:
            params["cursor"] = cursor
        doc = get_json(TUILDERS_API, params)
        for it in doc.get("items") or []:
            repo = it.get("repo") or {}
            out.append({
                "title": it.get("title") or "",
                "kind_name": it.get("kind_name") or "",
                "hype": int(it.get("hype_total") or 0),
                "recommend": int(it.get("recommend_count") or 0),
                "url": it.get("page_url") or f"{TUILDERS_PAGE}/{it.get('slug', '')}",
                "repo": repo.get("full_name") or "",
                "stars": int(repo.get("stars") or 0),
            })
        cursor = doc.get("next_cursor")
        if not cursor or not doc.get("items"):
            break
    return out[:n]


# ── 조립 ────────────────────────────────────────────────────────
def build(args: argparse.Namespace) -> None:
    cats, src, extra = load_source()
    if args.check:
        print(f"목록 검증 통과: {len(src)}개 항목, {len(cats)}개 분류")
        return

    prev = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    prev_items = {i["repo"].lower(): i for i in prev.get("items", [])}
    # 별·라이선스는 원본 저장소의 값이므로 원본 이름으로 찾는다(포크가 아니면 자기 이름)
    prev_stats = {(i.get("fork_of") or i["repo"]).lower(): i for i in prev.get("items", [])}
    prev_date = (prev.get("meta") or {}).get("generated_at", "")[:10]
    today = datetime.now(KST).strftime("%Y-%m-%d")

    items, failed, asked = [], [], 0

    def ask(repo: str) -> dict | None:
        nonlocal asked
        asked += 1
        gh = fetch_repo(repo)
        if gh is None:
            failed.append(repo)
        elif gh["full_name"].lower() != repo.lower():
            warn(f"{repo}: 저장소가 {gh['full_name']}(으)로 옮겨졌다. yml을 고친다")
        return gh

    for it in src:
        repo, fork_of = it["repo"], it.get("fork_of") or ""
        origin = fork_of or repo
        old = prev_items.get(repo.lower(), {})           # 주소·갱신일의 직전 값
        old_stats = prev_stats.get(origin.lower(), {})   # 별·라이선스 등의 직전 값
        own = ask(repo)
        stats = ask(fork_of) if fork_of else own
        if fork_of and own and own.get("parent", "").lower() != (stats or {}).get("full_name", fork_of).lower():
            warn(f"{repo}: GitHub이 알려 준 원본은 {own.get('parent') or '없음'}인데 fork_of는 {fork_of}이다")
        if own is None:
            own = {"url": old.get("url") or f"https://github.com/{repo}", "pushed_at": old.get("pushed_at")}
        if stats is None:
            if not old_stats:
                warn(f"{origin}: 직전 값도 없어 별·라이선스 없이 싣는다")
            stats = {k: old_stats.get(k) for k in ("stars", "license", "language", "archived")}

        # 별 증가분: 직전 빌드가 다른 날이면 그 값을 기준으로, 같은 날이면 기준을 이어받는다
        if old_stats and prev_date and prev_date != today:
            base, base_date = old_stats.get("stars"), prev_date
        else:
            base, base_date = old_stats.get("stars_base"), old_stats.get("stars_base_date")
        entry = {
            "repo": repo,
            "fork_of": fork_of,
            "fork_of_url": f"https://github.com/{fork_of}" if fork_of else "",
            "fork_note": (it.get("fork_note") or "").strip(),
            **({"fork_keep": it["fork_keep"].strip()} if it.get("fork_keep") else {}),
            "shelf": it["shelf"],
            "kind": it["kind"],
            "category": it["category"],
            "title": it.get("title") or repo.split("/", 1)[1],
            "note": it["note"].strip(),
            "use": (it.get("use") or "").strip(),
            "caution": (it.get("caution") or "").strip(),
            "post": it.get("post") or None,
            "links": it.get("links") or [],
            **({"detail": it["detail"]} if it.get("detail") else {}),
            "url": own["url"],
            "stars": stats["stars"],
            "license": stats["license"] or "",
            "language": stats["language"] or "",
            "pushed_at": own["pushed_at"] or "",
            "archived": bool(stats["archived"]),
        }
        if isinstance(base, int) and base_date:
            entry["stars_base"], entry["stars_base_date"] = base, base_date
        items.append(entry)
        star = "?" if entry["stars"] is None else entry["stars"]
        print(f"  {repo}{f' (원본 {fork_of})' if fork_of else ''}: ★{star} · "
              f"{entry['license'] or '라이선스 미표기'} · {entry['pushed_at']}")

    # 조회가 전부 실패했거나(--strict면 하나라도) 기준일만 새로 찍히는 일을 막는다
    if failed and (args.strict or len(failed) == asked):
        print(f"\nGitHub 조회 실패 {len(failed)}/{asked}건이라 JSON을 쓰지 않는다: {', '.join(failed)}",
              file=sys.stderr)
        sys.exit(1)

    # 틸더스
    tuilders = prev.get("tuilders") or {"fetched_at": "", "items": []}
    if not args.no_tuilders:
        try:
            scanned = fetch_tuilders(TUILDERS_SCANNED)
            tuilders = {"fetched_at": today, "items": scanned[:TUILDERS_SHOWN]}
            have = {name.lower() for i in items for name in (i["repo"], i["fork_of"]) if name}
            write_candidates(scanned, have, today)
        except Exception as e:  # noqa: BLE001
            warn(f"틸더스 조회 실패, 직전 값을 둔다 — {e}")

    doc = {
        "meta": {
            "generated_at": datetime.now(KST).isoformat(timespec="seconds"),
            "categories": cats,
            "flow": extra["flow"],
            "situations": extra["situations"],
            "kinds": KINDS,
            "tuilders_page": TUILDERS_PAGE,
        },
        "items": items,
        "tuilders": tuilders,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    forks = sum(1 for i in items if i["fork_of"])
    mine = sum(1 for i in items if i["shelf"] == "mine") - forks
    print(f"\n{OUT.relative_to(ROOT)} 저장: 직접 만든 것 {mine} · 포크 {forks} · "
          f"고른 것 {len(items) - mine - forks} · "
          f"틸더스 {len(tuilders['items'])}")


def write_candidates(scanned: list[dict], have: set[str], today: str) -> None:
    rows = [t for t in scanned if t["repo"] and t["repo"].lower() not in have]
    lines = [f"# 스킬 후보 ({today}, 틸더스 하이프 상위 {len(scanned)}개 중 목록에 없는 것)", "",
             "써 보고 괜찮으면 `_data/skill_library.yml`에 손으로 올린다.", "",
             "| 하이프 | 추천 | ★ | 종류 | 제목 | 저장소 |", "|---:|---:|---:|---|---|---|"]
    for t in rows:
        title = t["title"].replace("|", "/")
        lines.append(f"| {t['hype']} | {t['recommend']} | {t['stars']} | {t['kind_name']} | "
                     f"[{title}]({t['url']}) | [{t['repo']}](https://github.com/{t['repo']}) |")
    CANDIDATES.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"  후보 {len(rows)}건 → {CANDIDATES.relative_to(ROOT)}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="스킬 라이브러리 데이터 빌드")
    ap.add_argument("--no-tuilders", action="store_true", help="틸더스 조회 생략")
    ap.add_argument("--check", action="store_true", help="목록 파일 검증만")
    ap.add_argument("--strict", action="store_true", help="GitHub 조회가 하나라도 실패하면 쓰지 않고 종료")
    build(ap.parse_args())
