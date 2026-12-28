"""naver_crosspost 의 새 글 받아오기와 하루 상한 검증.

실행: py -m pytest scripts/test_naver_post_sync.py -q

2026-11-30부터 12-28까지 새 글이 안 올라간 원인은, 발행할 글이 없는 회차가 저장소를
최신화하지 않아 새 글을 볼 수 없었던 것이다. 임시 저장소로 그 상황을 재현한다.
"""
from __future__ import annotations

import json
import subprocess
import sys
import time
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import naver_crosspost as nc  # noqa: E402

LEDGER = "scripts/naver_crosspost_state.json"


def git(cwd, *args):
    r = subprocess.run(["git", *args], cwd=str(cwd), capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    return r.stdout.strip()


def write(root, rel, text):
    p = root / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")


def ledger(**posted):
    return json.dumps({"posted": {k: {"posted_at": v} for k, v in posted.items()}}, indent=1)


def commit(root, msg):
    git(root, "add", "-A")
    git(root, "commit", "-q", "-m", msg)


@pytest.fixture
def repos(tmp_path, monkeypatch):
    git(tmp_path, "init", "-q", "--bare", "-b", "main", "origin.git")
    for name in ("author", "pc"):
        git(tmp_path, "clone", "-q", "origin.git", name)
        root = tmp_path / name
        git(root, "checkout", "-q", "-B", "main")
        git(root, "config", "user.name", "t")
        git(root, "config", "user.email", "t@example.com")
        git(root, "config", "commit.gpgsign", "false")
        if name == "author":
            write(root, "_posts/a.md", "a")
            write(root, "note.txt", "one\n")
            write(root, LEDGER, ledger(a="2026-01-01 00:00:00"))
            commit(root, "init")
            git(root, "push", "-q", "origin", "main")
    pc = tmp_path / "pc"
    monkeypatch.setattr(nc, "ROOT", pc)
    monkeypatch.setattr(nc, "STATE_FILE", pc / LEDGER)
    return tmp_path / "author", pc


def publish_new_post(author):
    write(author, "_posts/b.md", "b")
    commit(author, "new post")
    git(author, "push", "-q", "origin", "main")


def test_new_post_arrives(repos):
    author, pc = repos
    publish_new_post(author)
    nc.sync_posts_before_run()
    assert (pc / "_posts/b.md").exists()


def test_uncommitted_ledger_is_kept(repos):
    author, pc = repos
    write(author, LEDGER, ledger(a="2026-01-01 00:00:00", b="2026-01-02 00:00:00"))
    publish_new_post(author)
    write(pc, LEDGER, ledger(a="2026-01-01 00:00:00", c="2026-01-03 00:00:00"))
    nc.sync_posts_before_run()
    assert (pc / "_posts/b.md").exists()
    assert set(json.loads((pc / LEDGER).read_text(encoding="utf-8"))["posted"]) == {"a", "b", "c"}


def test_unpushed_ledger_commit_is_kept(repos):
    author, pc = repos
    write(author, LEDGER, ledger(a="2026-01-01 00:00:00", b="2026-01-02 00:00:00"))
    publish_new_post(author)
    write(pc, LEDGER, ledger(a="2026-01-01 00:00:00", c="2026-01-03 00:00:00"))
    commit(pc, "local ledger")
    nc.sync_posts_before_run()
    assert (pc / "_posts/b.md").exists()
    assert set(json.loads((pc / LEDGER).read_text(encoding="utf-8"))["posted"]) == {"a", "b", "c"}
    assert git(pc, "status", "--porcelain") == ""


def test_overlapping_work_in_progress_is_untouched(repos, capsys):
    author, pc = repos
    write(author, "note.txt", "two\n")
    publish_new_post(author)
    write(pc, "note.txt", "my draft\n")
    nc.sync_posts_before_run()
    assert (pc / "note.txt").read_text(encoding="utf-8") == "my draft\n"
    assert not (pc / ".git/rebase-merge").exists()
    assert "[WARN]" in capsys.readouterr().out


def test_unrelated_work_in_progress_does_not_block(repos):
    author, pc = repos
    publish_new_post(author)
    write(pc, "note.txt", "my draft\n")
    nc.sync_posts_before_run()
    assert (pc / "_posts/b.md").exists()
    assert (pc / "note.txt").read_text(encoding="utf-8") == "my draft\n"


def test_offline_continues(repos, capsys):
    _, pc = repos
    git(pc, "remote", "set-url", "origin", str(pc / "nowhere"))
    nc.sync_posts_before_run()
    assert "[WARN]" in capsys.readouterr().out


def posted_ago(minutes):
    return time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(time.time() - minutes * 60))


def test_daily_cap_ignores_yesterdays_same_slot():
    # 어제 같은 회차에서 시작 5분 뒤 올린 글은 오늘 회차 시작 시점에 23시간 55분 전이다
    state = {"posted": {"x": {"posted_at": posted_ago(24 * 60 - 5)},
                        "y": {"posted_at": posted_ago(6 * 60)}}}
    assert nc.recent_post_count(state) == 1
