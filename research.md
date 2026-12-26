---
layout: default
title: "리서치 허브"
permalink: /research/
description: "AI와 교육 논문리뷰를 한곳에서 탐색하는 리서치 허브. 태그·연도·키워드로 걸러 주요 발견과 시사점을 바로 읽는다."
---

<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap">
<style>
  /* ===== 리서치 허브 — 다크 에디토리얼 + 오로라 스레드 (about 히어로와 같은 블루·앰버 아이덴티티) ===== */
  #rh-app {
    /* 다크(기본 스킨) 토큰 */
    --rh-card: #262c37;
    --rh-card-hover: #2b3240;
    --rh-border: rgba(240,246,252,0.09);
    --rh-border-strong: rgba(240,246,252,0.18);
    --rh-text: #e6edf3;
    --rh-muted: #9aa4b2;
    --rh-faint: #7c8593;
    --rh-accent: #58a6ff;
    --rh-accent-ink: #0b1524;
    --rh-amber: #e6b84a;
    --rh-accent-soft: rgba(88,166,255,0.13);
    --rh-accent-line: rgba(88,166,255,0.42);
    --rh-chip: rgba(255,255,255,0.055);
    --rh-panel: rgba(255,255,255,0.03);
    --rh-shadow: 0 10px 30px rgba(2,8,20,0.4);
    /* 오로라 스레드 — 앰버→로즈→바이올렛→블루 (about 연결선과 동일 팔레트) */
    --rh-a1: 230,184,74; --rh-a2: 241,143,165; --rh-a3: 157,140,255; --rh-a4: 108,184,255;
    --rh-serif: 'Noto Serif KR', 'Nanum Myeongjo', 'Apple SD Gothic Neo', serif;
    --rh-aurora: linear-gradient(90deg, rgba(var(--rh-a1),.95), rgba(var(--rh-a2),.8) 34%, rgba(var(--rh-a3),.8) 66%, rgba(var(--rh-a4),.95));

    max-width: 1180px;
    margin: 0 auto;
    padding: 1.6em 1.4em 4em;
    color: var(--rh-text);
    font-family: 'Pretendard Variable', Pretendard, -apple-system, "Segoe UI", "Malgun Gothic", sans-serif;
    /* 한국어 어절 단위 줄바꿈 — 문장이 단어 중간에서 끊기지 않게. 긴 URL 등은 break-word로 방어 */
    word-break: keep-all;
    overflow-wrap: break-word;
  }
  /* hidden 속성 강제 — #rh-app .rh-card { display: flex }(1,1,0)가 UA의
     [hidden]{display:none}을 이겨 필터가 무력화되는 것을 차단 */
  #rh-app [hidden] { display: none !important; }
  html[data-theme="light"] #rh-app {
    --rh-card: #ffffff;
    --rh-card-hover: #f7f9fc;
    --rh-border: #e4e8ee;
    --rh-border-strong: #c8d1dc;
    --rh-text: #1f2328;
    --rh-muted: #57606a;
    --rh-faint: #828b96;
    --rh-accent: #0969da;
    --rh-accent-ink: #ffffff;
    --rh-amber: #a8781a;
    --rh-accent-soft: rgba(9,105,218,0.08);
    --rh-accent-line: rgba(9,105,218,0.35);
    --rh-chip: #eef1f5;
    --rh-panel: #f7f9fb;
    --rh-shadow: 0 10px 26px rgba(30,40,60,0.1);
    --rh-a1: 176,125,24; --rh-a2: 209,86,124; --rh-a3: 109,79,216; --rh-a4: 9,105,218;
  }

  /* ── Hero — 글 한 편을 점 하나로 찍은 월별 지도가 얼굴이다 ── */
  #rh-app .rh-hero {
    display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 28px 48px; align-items: end;
    padding: 1.4em 0 1.5em; border-bottom: 1px solid var(--rh-border);
  }
  #rh-app .rh-hero h1 {
    font-family: var(--rh-serif); font-size: clamp(1.9rem, 3.4vw, 2.5rem); font-weight: 700;
    margin: 0 0 0.55em; letter-spacing: -0.03em; line-height: 1.2; color: var(--rh-text);
  }
  #rh-app .rh-sub { font-size: 0.98rem; color: var(--rh-muted); margin: 0; line-height: 1.75; max-width: 27em; text-wrap: pretty; }
  #rh-app .rh-sub b { color: var(--rh-text); font-weight: 700; font-variant-numeric: tabular-nums; }
  #rh-app .rh-ask-cta {
    display: none; align-items: center; gap: 7px; margin-top: 1.1em;
    background: none; color: var(--rh-accent);
    border: 1px solid var(--rh-accent-line);
    font-size: 0.88rem; font-weight: 700; padding: 0.55em 1.05em;
    border-radius: 999px; text-decoration: none; white-space: nowrap;
    opacity: 0; transition: opacity .35s ease, background .18s, color .18s, border-color .18s;
  }
  #rh-app .rh-ask-cta:hover { background: var(--rh-accent-soft); border-color: var(--rh-accent); color: var(--rh-accent); }
  #rh-app .rh-ask-cta svg { flex: none; }

  #rh-app .rh-map { position: relative; min-width: 0; }
  #rh-app .rh-dots { display: flex; align-items: flex-end; gap: 8px; min-height: 132px; }
  #rh-app .rh-month { display: flex; flex-direction: column; align-items: flex-start; gap: 7px; }
  #rh-app .rh-month-dots { display: flex; flex-wrap: wrap-reverse; gap: 2px; width: 34px; }
  #rh-app .rh-dot {
    width: 7px; height: 7px; border-radius: 50%; background: var(--rh-accent); cursor: pointer;
    transition: opacity .2s, transform .12s;
  }
  #rh-app .rh-dot--article { background: var(--rh-amber); }
  #rh-app .rh-dot--off { opacity: 0.16; }
  #rh-app .rh-dot--seen:not(.rh-dot--off) { opacity: 0.55; }
  #rh-app .rh-dot:hover, #rh-app .rh-dot--on { transform: scale(1.9); opacity: 1; }
  #rh-app .rh-month-label {
    width: 34px; padding-top: 5px; border-top: 1px solid var(--rh-border-strong);
    font-size: 0.66rem; color: var(--rh-faint); font-variant-numeric: tabular-nums; white-space: nowrap;
  }
  #rh-app .rh-month-label b { color: var(--rh-muted); font-weight: 700; }
  #rh-app .rh-map-key { display: flex; gap: 14px; align-items: center; margin: 10px 0 0; font-size: 0.72rem; color: var(--rh-faint); }
  #rh-app .rh-map-key i { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--rh-accent); margin-right: 5px; }
  #rh-app .rh-map-key i.a { background: var(--rh-amber); }
  #rh-app .rh-map-key span:last-child { margin-left: auto; }
  #rh-app .rh-tip {
    position: absolute; z-index: 5; pointer-events: none; max-width: 300px;
    background: var(--rh-text); color: var(--rh-bg, #252a34); border-radius: 7px; padding: 7px 10px;
    font-size: 0.78rem; font-weight: 600; line-height: 1.45; box-shadow: var(--rh-shadow);
  }
  #rh-app .rh-tip small { display: block; font-weight: 500; opacity: 0.65; font-size: 0.9em; font-variant-numeric: tabular-nums; }

  #rh-app button, #rh-app input, #rh-app select { font-family: inherit; }
  #rh-app mark { background: rgba(var(--rh-a1), 0.3); color: inherit; border-radius: 3px; padding: 0 1px; }
  #rh-app .rh-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

  /* ── Controls (sticky) — 스크롤해도 검색·필터·결과 수가 따라온다 ── */
  #rh-app .rh-stick-sentinel { height: 1px; margin-top: 1.2em; }
  #rh-app .rh-controls {
    position: sticky; top: 0; z-index: 20;
    background: var(--rh-bg, #252a34);
    margin: 0 -0.8em; padding: 0.7em 0.8em 0.6em;
    border-bottom: 1px solid transparent;
    transition: border-color .18s, box-shadow .18s;
  }
  #rh-app .rh-controls.is-stuck { border-bottom-color: var(--rh-border); box-shadow: 0 10px 18px -16px rgba(2,8,20,0.7); }
  #rh-app .rh-toolbar { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; }
  #rh-app .rh-filters { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
  #rh-app .rh-search-wrap { position: relative; flex: 1 1 240px; min-width: 180px; }
  #rh-search {
    width: 100%; box-sizing: border-box; margin: 0;
    background: var(--rh-panel); border: 1px solid var(--rh-border-strong);
    border-radius: 10px; color: var(--rh-text);
    font-size: 0.98rem; padding: 0.72em 2.3em 0.72em 2.5em; outline: none;
    transition: border-color .18s, box-shadow .18s, background .18s;
    -webkit-appearance: none; appearance: none;
  }
  #rh-search::-webkit-search-cancel-button { -webkit-appearance: none; display: none; }
  #rh-search::placeholder { color: var(--rh-faint); }
  #rh-search:focus { border-color: var(--rh-accent); background: var(--rh-card); box-shadow: 0 0 0 3px var(--rh-accent-soft); }
  #rh-app .rh-search-ico {
    position: absolute; left: 0.85em; top: 50%; transform: translateY(-50%);
    color: var(--rh-faint); pointer-events: none; display: inline-flex;
  }
  #rh-app .rh-search-x {
    position: absolute; right: 0.35em; top: 50%; transform: translateY(-50%);
    width: 30px; height: 30px; display: inline-flex; align-items: center; justify-content: center;
    background: none; border: none; border-radius: 50%; color: var(--rh-faint); cursor: pointer; padding: 0;
  }
  #rh-app .rh-search-x:hover { color: var(--rh-text); background: var(--rh-chip); }
  #rh-ai-toggle {
    display: none; align-items: center; gap: 6px;
    background: var(--rh-chip); border: 1px solid var(--rh-border-strong);
    border-radius: 11px; color: var(--rh-muted); font-size: 0.85rem; font-weight: 600;
    padding: 0.6em 0.95em; cursor: pointer;
    opacity: 0; transition: opacity .35s ease, background .16s, color .16s, border-color .16s;
    white-space: nowrap;
  }
  #rh-ai-toggle:hover { color: var(--rh-text); border-color: var(--rh-accent); }
  #rh-ai-toggle.on { background: var(--rh-accent); color: var(--rh-accent-ink); border-color: var(--rh-accent); }
  #rh-app .rh-ai-note { display: none; font-size: 0.8rem; color: var(--rh-accent); margin: 0.55em 0 0; align-items: center; gap: 6px; }
  #rh-app .rh-ai-note.show { display: flex; }
  #rh-app .rh-ai-spin {
    width: 12px; height: 12px; border: 2px solid var(--rh-accent-soft);
    border-top-color: var(--rh-accent); border-radius: 50%;
    animation: rh-spin 0.8s linear infinite; display: inline-block;
  }
  @keyframes rh-spin { to { transform: rotate(360deg); } }
  #rh-app .rh-sel { position: relative; display: inline-flex; padding-left: 12px; border-left: 1px solid var(--rh-border); }
  #rh-app .rh-sel::after {
    content: '\25BE'; position: absolute; right: 0.3em; top: 50%; transform: translateY(-50%);
    color: var(--rh-faint); pointer-events: none; font-size: 0.75em;
  }
  #rh-sort {
    -webkit-appearance: none; appearance: none; margin: 0;
    background: none; border: none; border-radius: 6px; color: var(--rh-muted); font-size: 0.88rem;
    padding: 0.5em 1.5em 0.5em 0.2em; cursor: pointer;
  }
  #rh-sort:hover { color: var(--rh-text); }
  #rh-sort option { background: var(--rh-card); color: var(--rh-text); }
  /* 유형·연도는 상자 없는 글자 탭 — 고른 것만 밑줄. 검색창 하나만 상자로 남겨 시선을 모은다 */
  #rh-app .rh-seg { display: inline-flex; gap: 2px; padding-left: 12px; border-left: 1px solid var(--rh-border); }
  #rh-app .rh-seg-btn {
    background: none; border: none; color: var(--rh-faint);
    font-size: 0.88rem; padding: 0.5em 0.55em; cursor: pointer; white-space: nowrap;
    box-shadow: inset 0 -2px 0 transparent; transition: color .15s, box-shadow .15s;
  }
  #rh-app .rh-seg-btn:hover { color: var(--rh-text); }
  #rh-app .rh-seg-btn.active { color: var(--rh-text); font-weight: 700; box-shadow: inset 0 -2px 0 var(--rh-accent); }
  #rh-app .rh-saved-toggle, #rh-app .rh-filter-toggle {
    display: inline-flex; align-items: center; gap: 6px;
    background: none; border: 1px solid transparent;
    border-radius: 9px; color: var(--rh-muted); font-size: 0.88rem;
    padding: 0.5em 0.6em; cursor: pointer; white-space: nowrap;
    transition: background .16s, color .16s, border-color .16s;
  }
  #rh-app .rh-saved-toggle:hover, #rh-app .rh-filter-toggle:hover { color: var(--rh-text); }
  #rh-app .rh-saved-toggle.on { color: var(--rh-amber); font-weight: 700; }
  #rh-app .rh-saved-toggle.on svg { fill: currentColor; }
  #rh-app .rh-filter-toggle { border-color: var(--rh-border-strong); }
  #rh-app .rh-saved-toggle b { font-variant-numeric: tabular-nums; font-weight: 700; }
  #rh-app .rh-filter-toggle { display: none; }
  #rh-app .rh-filter-toggle b {
    min-width: 1.35em; height: 1.35em; border-radius: 999px; font-size: 0.72rem; line-height: 1.35em; text-align: center;
    background: var(--rh-accent); color: var(--rh-accent-ink);
  }

  /* ── Status row — 결과 수 + 걸린 필터 칩 ── */
  #rh-app .rh-status {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    margin: 0.65em 0 0; font-size: 0.86rem; color: var(--rh-muted); min-height: 1.9em;
  }
  #rh-count { margin-right: 4px; }
  #rh-count b { color: var(--rh-accent); font-weight: 800; font-variant-numeric: tabular-nums; }
  #rh-app .rh-chips { display: contents; }
  #rh-app .rh-chip {
    display: inline-flex; align-items: center; gap: 5px; max-width: 100%;
    background: var(--rh-accent-soft); border: 1px solid var(--rh-accent-line); color: var(--rh-accent);
    font-size: 0.79rem; font-weight: 600; padding: 0.22em 0.5em 0.22em 0.75em; border-radius: 999px; cursor: pointer;
  }
  #rh-app .rh-chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 16em; }
  #rh-app .rh-chip i { font-style: normal; opacity: 0.7; font-size: 1.05em; line-height: 1; }
  #rh-app .rh-chip:hover i { opacity: 1; }
  #rh-clear {
    background: none; border: none; color: var(--rh-muted); text-decoration: underline; text-underline-offset: 3px;
    font-size: 0.8rem; padding: 0.3em 0.3em; cursor: pointer;
  }
  #rh-clear:hover { color: var(--rh-text); }

  /* ── Tag bar ── */
  #rh-app .rh-tagwrap { margin: 0.85em 0 1.2em; }
  #rh-app .rh-tagfind {
    display: block; width: 100%; max-width: 280px; box-sizing: border-box; margin: 0 0 0.6em;
    background: var(--rh-panel); border: 1px solid var(--rh-border-strong); border-radius: 9px;
    color: var(--rh-text); font-size: 0.85rem; padding: 0.45em 0.8em; outline: none;
  }
  #rh-app .rh-tagfind:focus { border-color: var(--rh-accent); }
  #rh-app .rh-tagbar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  #rh-app .rh-tagbar--all { max-height: 15.5em; overflow-y: auto; padding: 2px 4px 2px 0; }
  #rh-app .rh-tag-btn {
    background: none; border: 1px solid var(--rh-border);
    color: var(--rh-muted); font-size: 0.82rem; padding: 0.3em 0.72em;
    border-radius: 999px; cursor: pointer; transition: background .15s, color .15s, border-color .15s, opacity .15s;
    white-space: nowrap;
  }
  #rh-app .rh-tag-btn:hover { color: var(--rh-text); border-color: var(--rh-border-strong); }
  #rh-app .rh-tag-btn.active { background: var(--rh-accent); color: var(--rh-accent-ink); border-color: var(--rh-accent); font-weight: 700; }
  #rh-app .rh-tag-btn:disabled { opacity: 0.38; cursor: default; }
  #rh-app .rh-tag-btn:disabled:hover { color: var(--rh-muted); border-color: var(--rh-border); }
  #rh-app .rh-tag-btn .rh-tag-n { opacity: 0.55; font-size: 0.8em; margin-left: 5px; font-variant-numeric: tabular-nums; }
  #rh-app .rh-tag-more {
    background: none; border: 1px dashed var(--rh-border-strong); border-radius: 999px;
    color: var(--rh-accent); font-size: 0.8rem; cursor: pointer; padding: 0.32em 0.8em;
    transition: border-color .15s; white-space: nowrap;
  }
  #rh-app .rh-tag-more:hover { border-color: var(--rh-accent); }
  #rh-app .rh-tag-none { font-size: 0.82rem; color: var(--rh-faint); }

  /* ── Grid ── */
  #rh-app .rh-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
  #rh-app .rh-card {
    position: relative;
    background: var(--rh-card); border: 1px solid var(--rh-border);
    border-radius: 10px; overflow: hidden; padding: 18px 20px 16px;
    transition: border-color .18s, background .18s;
    display: flex; flex-direction: column;
  }
  /* 오로라 상단 스레드 — 호버·선택 때 드러나는 시그니처 라인 */
  #rh-app .rh-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: var(--rh-aurora); opacity: 0; transition: opacity .22s; pointer-events: none;
  }
  #rh-app .rh-card:hover { border-color: var(--rh-border-strong); background: var(--rh-card-hover); }
  #rh-app .rh-card:hover::before, #rh-app .rh-card--current::before { opacity: 1; }
  #rh-app .rh-card--current { border-color: var(--rh-accent-line); }
  #rh-app .rh-card-meta {
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    font-size: 0.74rem; color: var(--rh-faint); margin: 0 30px 10px 0;
  }
  #rh-app .rh-card-date { font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }
  #rh-app .rh-card-src {
    font-size: 0.67rem; font-weight: 700; letter-spacing: 0.04em;
    padding: 1.5px 7px; border-radius: 5px; background: var(--rh-accent-soft); color: var(--rh-accent);
  }
  #rh-app .rh-card-fmt {
    font-size: 0.67rem; font-weight: 600; letter-spacing: 0.04em;
    padding: 1.5px 7px; border-radius: 5px; background: none; color: var(--rh-faint); border: 1px solid var(--rh-border);
  }
  #rh-app .rh-card-seen { display: inline-flex; align-items: center; gap: 3px; font-size: 0.7rem; color: var(--rh-faint); }
  #rh-app .rh-card-seen::before { content: '\2713'; font-size: 0.9em; }
  #rh-app .rh-card-title {
    font-family: var(--rh-serif); font-size: 1.08rem; font-weight: 700; line-height: 1.48; margin: 0 0 9px;
    letter-spacing: -0.02em; text-wrap: pretty;
  }
  #rh-app .rh-card-link { color: var(--rh-text); text-decoration: none; transition: color .15s; }
  /* 제목 링크가 카드 전체를 덮는다 — 카드 어디를 눌러도 열리고, 태그·저장 버튼은 그 위에 뜬다 */
  #rh-app .rh-card-link::after { content: ''; position: absolute; inset: 0; }
  #rh-app .rh-card-link:focus-visible { outline: none; }
  #rh-app .rh-card:has(.rh-card-link:focus-visible) { outline: 2px solid var(--rh-accent); outline-offset: 2px; }
  #rh-app .rh-card:hover .rh-card-link { color: var(--rh-accent); }
  #rh-app .rh-card--seen .rh-card-link { color: var(--rh-muted); }
  #rh-app .rh-card-summary {
    font-size: 0.87rem; color: var(--rh-muted); line-height: 1.64; margin: 0 0 11px;
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  }
  #rh-app .rh-card-hit {
    font-size: 0.8rem; color: var(--rh-muted); line-height: 1.58; margin: -3px 0 11px;
    padding: 7px 10px; border-radius: 8px; background: var(--rh-panel); border: 1px solid var(--rh-border);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  #rh-app .rh-card-hit b { color: var(--rh-accent); font-weight: 700; margin-right: 6px; font-size: 0.92em; }
  #rh-app .rh-card-tags { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: auto; padding-top: 2px; }
  #rh-app .rh-mini-tag {
    position: relative; z-index: 1;
    font-size: 0.76rem; color: var(--rh-faint); border: none; background: none; padding: 3px 0;
    cursor: pointer; transition: color .15s;
  }
  #rh-app .rh-mini-tag::before { content: '#'; opacity: 0.6; }
  #rh-app .rh-mini-tag:hover { color: var(--rh-accent); }
  #rh-app .rh-mini-tag.on { color: var(--rh-accent); font-weight: 700; }
  #rh-app .rh-save {
    position: absolute; top: 9px; right: 9px; z-index: 1;
    width: 32px; height: 32px; display: inline-flex; align-items: center; justify-content: center;
    background: none; border: none; border-radius: 50%; color: var(--rh-faint); cursor: pointer; padding: 0;
    opacity: 0.55; transition: opacity .15s, color .15s, background .15s;
  }
  #rh-app .rh-card:hover .rh-save, #rh-app .rh-save:focus-visible, #rh-app .rh-save.on { opacity: 1; }
  #rh-app .rh-save:hover { color: var(--rh-text); background: var(--rh-chip); }
  #rh-app .rh-save.on { color: var(--rh-amber); }
  #rh-app .rh-save.on svg { fill: currentColor; }

  /* ── Skeleton / more / empty ── */
  @keyframes rh-pulse { 50% { opacity: 0.45; } }
  #rh-app .rh-skel { height: 172px; border-radius: 10px; background: var(--rh-card); border: 1px solid var(--rh-border); animation: rh-pulse 1.4s ease-in-out infinite; }
  #rh-app .rh-more { text-align: center; padding: 1.6em 0 0; }
  #rh-app .rh-more button {
    background: none; border: 1px solid var(--rh-border-strong); color: var(--rh-muted);
    font-size: 0.88rem; font-weight: 600; padding: 0.65em 1.5em; border-radius: 999px; cursor: pointer;
    transition: color .15s, border-color .15s;
  }
  #rh-app .rh-more button:hover { color: var(--rh-text); border-color: var(--rh-accent); }
  #rh-app .rh-end { text-align: center; color: var(--rh-faint); font-size: 0.8rem; padding: 2em 0 0; }
  #rh-app .rh-empty {
    text-align: center; color: var(--rh-muted); padding: 3em 1em; font-size: 0.95rem;
    border: 1px dashed var(--rh-border-strong); border-radius: 10px;
  }
  #rh-app .rh-empty p { margin: 0 0 1em; }
  #rh-app .rh-empty-acts { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }

  #rh-app .rh-btn {
    display: inline-flex; align-items: center; gap: 5px;
    font-size: 0.82rem; font-weight: 700; padding: 0.48em 1em; border-radius: 999px;
    text-decoration: none; transition: all .16s; cursor: pointer; border: 1px solid transparent;
  }
  #rh-app .rh-btn-primary { background: var(--rh-accent); color: var(--rh-accent-ink); }
  #rh-app .rh-btn-primary:hover { filter: brightness(1.08); }
  #rh-app .rh-btn-ghost { background: none; border-color: var(--rh-border-strong); color: var(--rh-muted); }
  #rh-app .rh-btn-ghost:hover { color: var(--rh-text); border-color: var(--rh-accent); }

  /* ── Reader — 카드를 누르면 옆에서 열리는 읽기 패널 (모바일은 전체 화면) ── */
  #rh-app .rh-reader { position: fixed; inset: 0; z-index: 1200; display: flex; justify-content: flex-end; }
  #rh-app .rh-reader-backdrop { position: absolute; inset: 0; background: rgba(4,8,16,0.58); opacity: 0; transition: opacity .2s; }
  #rh-app .rh-reader-panel {
    position: relative; width: min(780px, 94vw); height: 100vh; height: 100dvh;
    background: var(--rh-card); border-left: 1px solid var(--rh-border-strong);
    box-shadow: -18px 0 40px rgba(2,8,20,0.35);
    display: flex; flex-direction: column; outline: none;
    transform: translateX(28px); opacity: 0; transition: transform .24s cubic-bezier(.16,1,.3,1), opacity .2s;
  }
  #rh-app .rh-reader--in .rh-reader-backdrop { opacity: 1; }
  #rh-app .rh-reader--in .rh-reader-panel { transform: none; opacity: 1; }
  #rh-app .rh-reader-bar {
    display: flex; align-items: center; gap: 6px; flex: none;
    padding: 9px 12px; border-bottom: 1px solid var(--rh-border);
  }
  #rh-app .rh-reader-pos { font-size: 0.8rem; color: var(--rh-faint); font-variant-numeric: tabular-nums; margin: 0 auto 0 6px; }
  #rh-app .rh-ibtn {
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    min-width: 36px; height: 36px; padding: 0 9px; box-sizing: border-box;
    background: none; border: 1px solid transparent; border-radius: 10px;
    color: var(--rh-muted); font-size: 0.82rem; font-weight: 600; cursor: pointer;
    transition: background .15s, color .15s, border-color .15s;
  }
  #rh-app .rh-ibtn:hover { color: var(--rh-text); background: var(--rh-chip); }
  #rh-app .rh-ibtn:disabled { opacity: 0.3; cursor: default; background: none; }
  #rh-app .rh-ibtn.on { color: var(--rh-amber); }
  #rh-app .rh-ibtn.on svg { fill: currentColor; }
  #rh-app .rh-reader-scroll { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch; }
  #rh-app .rh-reader-head { padding: 22px 30px 0; }
  #rh-app .rh-reader-title {
    font-family: var(--rh-serif); font-size: clamp(1.35rem, 2.4vw, 1.7rem); font-weight: 700; line-height: 1.4; letter-spacing: -0.025em;
    margin: 0 0 12px; color: var(--rh-text); text-wrap: balance;
  }
  #rh-app .rh-reader-lede { font-size: 0.96rem; color: var(--rh-muted); line-height: 1.75; margin: 0 0 14px; }
  #rh-app .rh-reader-tags { display: flex; flex-wrap: wrap; gap: 2px 14px; margin: 0 0 16px; }
  #rh-app .rh-reader-tags .rh-mini-tag { font-size: 0.82rem; }
  #rh-app .rh-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  #rh-app .rh-secnav {
    position: sticky; top: 0; z-index: 2; background: var(--rh-card);
    display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none;
    padding: 12px 30px; margin-top: 16px; border-top: 1px solid var(--rh-border); border-bottom: 1px solid var(--rh-border);
  }
  #rh-app .rh-secnav::-webkit-scrollbar { display: none; }
  #rh-app .rh-secnav button {
    flex: none; max-width: 15em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    background: var(--rh-chip); border: 1px solid transparent; color: var(--rh-muted);
    font-size: 0.79rem; font-weight: 600; padding: 0.36em 0.85em; border-radius: 999px; cursor: pointer;
    transition: color .15s, border-color .15s, background .15s;
  }
  #rh-app .rh-secnav button:hover { color: var(--rh-text); border-color: var(--rh-border-strong); }
  #rh-app .rh-secnav button.on { color: var(--rh-accent); background: var(--rh-accent-soft); border-color: var(--rh-accent-line); }
  #rh-app .rh-reader-body { padding: 6px 30px 40px; }
  #rh-app .rh-sec { border-top: 1px solid var(--rh-border); padding-top: 20px; margin-top: 20px; scroll-margin-top: 62px; }
  #rh-app .rh-sec:first-child { border-top: none; margin-top: 0; }
  #rh-app .rh-sec-label {
    display: flex; align-items: center;
    font-family: var(--rh-serif); font-size: 1.05rem; font-weight: 700; letter-spacing: -0.01em;
    color: var(--rh-text); margin: 0 0 12px;
  }
  #rh-app .rh-sec-label::before {
    content: ''; width: 7px; height: 7px; border-radius: 50%; margin-right: 0.6em;
    background: var(--rh-accent); flex: none;
  }
  #rh-app .rh-sec-body { font-size: 0.96rem; color: var(--rh-text); line-height: 1.85; max-width: 40em; }
  #rh-app .rh-sec-body p { margin: 0 0 0.75em; }
  #rh-app .rh-sec-body ul { margin: 0.2em 0 0.8em; padding-left: 1.25em; }
  #rh-app .rh-sec-body li { margin-bottom: 0.5em; }
  #rh-app .rh-sec-body strong { color: var(--rh-text); font-weight: 700; }
  #rh-app .rh-sec-body .rh-sub-h { font-size: 0.95rem; font-weight: 800; color: var(--rh-text); margin: 1em 0 0.4em; }
  #rh-app .rh-sec-body .rh-quote { border-left: 2px solid var(--rh-accent-line); padding-left: 0.9em; color: var(--rh-muted); font-style: italic; margin: 0 0 0.75em; }
  #rh-app .rh-sec-body a { color: var(--rh-accent); text-decoration: underline; }
  #rh-app .rh-tbl-wrap { overflow-x: auto; margin: 0.4em 0 0.9em; -webkit-overflow-scrolling: touch; }
  #rh-app .rh-tbl { border-collapse: collapse; font-size: 0.84rem; min-width: 100%; margin: 0; display: table; }
  #rh-app .rh-tbl th, #rh-app .rh-tbl td { border: 1px solid var(--rh-border); padding: 7px 11px; text-align: left; vertical-align: top; line-height: 1.55; }
  #rh-app .rh-tbl th { background: var(--rh-accent-soft); color: var(--rh-text); font-weight: 700; white-space: nowrap; }
  #rh-app .rh-tbl td { color: var(--rh-muted); min-width: 7em; background: none; }
  #rh-app .rh-source { background: var(--rh-panel); border: 1px solid var(--rh-border); border-radius: 11px; padding: 13px 15px; margin-top: 26px; }
  #rh-app .rh-source-cite { font-size: 0.82rem; color: var(--rh-muted); line-height: 1.6; margin: 0 0 11px; white-space: pre-line; overflow-wrap: anywhere; }
  #rh-app .rh-reader-foot { display: flex; gap: 10px; margin-top: 18px; }
  #rh-app .rh-reader-foot button {
    flex: 1 1 0; min-width: 0; text-align: left; background: none; cursor: pointer;
    border: 1px solid var(--rh-border); border-radius: 11px; padding: 10px 13px; color: var(--rh-text);
    transition: border-color .15s, background .15s;
  }
  #rh-app .rh-reader-foot button:hover { border-color: var(--rh-accent-line); background: var(--rh-panel); }
  #rh-app .rh-reader-foot button:last-child { text-align: right; }
  #rh-app .rh-reader-foot small { display: block; font-size: 0.72rem; color: var(--rh-faint); margin-bottom: 3px; }
  #rh-app .rh-reader-foot span { display: block; font-size: 0.86rem; font-weight: 700; line-height: 1.4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  @media (max-width: 1060px) {
    #rh-app .rh-hero { grid-template-columns: minmax(0, 1fr); align-items: start; }
    #rh-app .rh-dots { overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
    #rh-app .rh-dots::-webkit-scrollbar { display: none; }
    #rh-app .rh-month { flex: none; }
  }
  /* ── Mobile ── */
  @media (max-width: 600px) {
    #rh-app { padding: 1em 0.9em 3em; }
    #rh-app .rh-hero h1 { font-size: 1.6rem; }
    #rh-app .rh-sub { font-size: 0.92rem; }
    #rh-app .rh-ask-cta { width: 100%; justify-content: center; padding: 0.75em 1em; box-sizing: border-box; }
    #rh-app .rh-hero { gap: 18px; padding: 0.6em 0 1.1em; }
    #rh-app .rh-hero h1 .rh-br { display: none; }
    #rh-app .rh-dots { min-height: 0; gap: 7px; }
    #rh-app .rh-dot { width: 6px; height: 6px; }
    #rh-app .rh-month-dots, #rh-app .rh-month-label { width: 30px; }
    #rh-app .rh-map-key { margin-top: 8px; }
    #rh-app .rh-stick-sentinel { margin-top: 0.8em; }
    #rh-app .rh-controls { margin: 0 -0.9em; padding: 0.6em 0.9em 0.5em; }
    #rh-app .rh-toolbar { gap: 8px; flex-wrap: nowrap; }
    #rh-app .rh-seg, #rh-app .rh-sel { padding-left: 0; border-left: none; }
    #rh-app .rh-search-wrap { flex: 1 1 0; min-width: 0; }
    /* iOS Safari는 입력 폰트가 16px 미만이면 포커스 시 강제 줌 */
    #rh-search, #rh-sort, #rh-app .rh-tagfind { font-size: 16px; }
    #rh-ai-toggle { padding: 0.6em 0.75em; }
    #rh-app .rh-filter-toggle { display: inline-flex; flex: none; }
    /* 연도·유형·정렬·저장은 '필터' 버튼 뒤로 접는다 — 검색창과 결과가 첫 화면에 들어오게 */
    #rh-app .rh-filters { display: none; flex-basis: 100%; gap: 8px; margin-top: 8px; }
    #rh-app .rh-controls--open .rh-filters { display: flex; }
    #rh-app .rh-controls--open .rh-toolbar { flex-wrap: wrap; }
    #rh-app .rh-status { font-size: 0.82rem; margin-top: 0.5em; }
    #rh-app .rh-tagwrap { margin: 0.6em 0 1em; }
    #rh-app .rh-tag-btn { font-size: 0.8rem; padding: 0.38em 0.78em; }
    /* 태그바: 접힌 상태는 한 줄 가로 스크롤 스트립 (화면 절약), 전체 펼침은 줄바꿈 유지 */
    #rh-app .rh-tagbar:not(.rh-tagbar--all) {
      flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch;
      scrollbar-width: none; padding-bottom: 3px;
      margin-left: -0.9em; margin-right: -0.9em; padding-left: 0.9em; padding-right: 0.9em;
    }
    #rh-app .rh-tagbar:not(.rh-tagbar--all)::-webkit-scrollbar { display: none; }
    #rh-app .rh-tagfind { max-width: none; }
    #rh-app .rh-grid { grid-template-columns: 1fr; gap: 11px; }
    #rh-app .rh-card { padding: 15px 16px 13px; }
    #rh-app .rh-card-title { font-size: 0.98rem; }
    #rh-app .rh-save { opacity: 0.8; width: 36px; height: 36px; top: 5px; right: 5px; }
    #rh-app .rh-skel { height: 150px; }
    #rh-app .rh-sec-body { max-width: none; }
    #rh-app .rh-btn { padding: 0.6em 1em; }
    #rh-app .rh-reader-panel { width: 100vw; border-left: none; transform: translateY(24px); }
    #rh-app .rh-reader-head { padding: 18px 18px 0; }
    #rh-app .rh-secnav { padding: 10px 18px; }
    #rh-app .rh-reader-body { padding: 4px 18px 32px; }
    #rh-app .rh-sec-body { font-size: 0.95rem; }
    #rh-app .rh-actions .rh-btn { flex: 1 1 auto; justify-content: center; }
    #rh-app .rh-ibtn { min-width: 40px; height: 40px; }
    #rh-app .rh-ibtn .rh-ibtn-t { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    #rh-app .rh-card, #rh-app .rh-dot, #rh-app .rh-skel, #rh-app .rh-reader-panel, #rh-app .rh-reader-backdrop,
    #rh-app .rh-tag-btn, #rh-app .rh-seg-btn, #rh-app .rh-btn { transition: none; animation: none; }
    #rh-app .rh-dot:hover, #rh-app .rh-dot--on { transform: none; }
  }
</style>

<div id="rh-app">
  <header class="rh-hero">
    <div class="rh-hero-text">
      <h1>AI와 교육,<br class="rh-br"> 리서치 허브</h1>
      <p class="rh-sub">AI와 교육을 다룬 논문 리뷰와 아티클 <b id="rh-total">…</b>편을 모았다. 주요 발견과 교육적 시사점을 원문까지 가지 않고 읽는다.</p>
      <a class="rh-ask-cta" id="rh-ask-cta" href="/ask/"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.6a8 8 0 0 1-8.4 8H5l2-2.5A8 8 0 1 1 21 11.6z"></path></svg> AI에게 묻기</a>
    </div>
    <div class="rh-map" id="rh-map">
      <div class="rh-dots" id="rh-dots" role="img" aria-label="월별로 올린 글 수를 점으로 나타낸 그림"></div>
      <p class="rh-map-key" aria-hidden="true"><span><i></i>논문리뷰</span><span><i class="a"></i>아티클</span><span>점 하나가 글 한 편</span></p>
      <div class="rh-tip" id="rh-tip" hidden></div>
    </div>
  </header>

  <div class="rh-stick-sentinel" id="rh-sentinel" aria-hidden="true"></div>
  <div class="rh-controls" id="rh-controls">
    <div class="rh-toolbar">
      <div class="rh-search-wrap">
        <span class="rh-search-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.6-3.6"></path></svg></span>
        <input id="rh-search" type="search" placeholder="제목·발견·태그 검색…" aria-label="논문리뷰 검색" autocomplete="off" enterkeyhint="search">
        <button type="button" class="rh-search-x" id="rh-search-x" aria-label="검색어 지우기" hidden><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
      </div>
      <button type="button" id="rh-ai-toggle" aria-pressed="false" title="의미 기반 검색 — 키워드가 달라도 관련 연구를 찾는다"><svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2.6l1.9 5.7 5.7 1.9-5.7 1.9L12 17.8l-1.9-5.7-5.7-1.9 5.7-1.9L12 2.6z"></path><path d="M19.6 15.2l.8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8.8-2.4z" opacity=".65"></path></svg> AI 검색</button>
      <button type="button" class="rh-filter-toggle" id="rh-filter-toggle" aria-expanded="false" aria-controls="rh-filters"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"></path><circle cx="16" cy="7" r="2"></circle><circle cx="8" cy="17" r="2"></circle></svg> 필터 <b id="rh-filter-n" hidden></b></button>
      <div class="rh-filters" id="rh-filters">
        <div class="rh-seg" id="rh-types" role="group" aria-label="글 유형 필터">
          <button type="button" class="rh-seg-btn active" data-type="all" aria-pressed="true">전체</button>
          <button type="button" class="rh-seg-btn" data-type="review" aria-pressed="false">논문리뷰</button>
          <button type="button" class="rh-seg-btn" data-type="article" aria-pressed="false">아티클</button>
        </div>
        <div class="rh-seg" id="rh-years" role="group" aria-label="연도 필터"></div>
        <span class="rh-sel"><select id="rh-sort" aria-label="정렬 기준">
          <option value="rel" hidden disabled>관련도순</option>
          <option value="new">최신순</option>
          <option value="old">오래된순</option>
          <option value="title">제목순</option>
        </select></span>
        <button type="button" class="rh-saved-toggle" id="rh-saved-toggle" aria-pressed="false" title="저장한 글만 보기"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"></path></svg> 저장 <b id="rh-saved-n">0</b></button>
      </div>
    </div>
    <p class="rh-ai-note" id="rh-ai-note"></p>
    <div class="rh-status">
      <span id="rh-count" role="status" aria-live="polite"></span>
      <span class="rh-chips" id="rh-chips"></span>
      <button type="button" id="rh-clear" hidden>모두 지우기</button>
    </div>
  </div>

  <div class="rh-tagwrap">
    <input class="rh-tagfind" id="rh-tagfind" type="text" placeholder="태그 찾기…" aria-label="태그 이름으로 찾기" autocomplete="off" hidden>
    <div class="rh-tagbar" id="rh-tagbar" role="group" aria-label="태그 필터"></div>
  </div>

  <div id="rh-grid" class="rh-grid">
    <div class="rh-skel"></div><div class="rh-skel"></div><div class="rh-skel"></div>
    <div class="rh-skel"></div><div class="rh-skel"></div><div class="rh-skel"></div>
  </div>
  <div class="rh-more" id="rh-more" hidden><button type="button" id="rh-more-btn"></button></div>
  <p class="rh-end" id="rh-end" hidden></p>
  <div id="rh-empty" class="rh-empty" hidden></div>
  <p id="rh-loading" class="rh-vh" role="status">리서치 데이터를 불러오는 중…</p>

  <div class="rh-reader" id="rh-reader" hidden>
    <div class="rh-reader-backdrop" id="rh-reader-backdrop"></div>
    <aside class="rh-reader-panel" id="rh-reader-panel" role="dialog" aria-modal="true" aria-labelledby="rh-reader-title" tabindex="-1">
      <div class="rh-reader-bar">
        <button type="button" class="rh-ibtn" id="rh-reader-close" aria-label="닫기 (Esc)" title="닫기 (Esc)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button>
        <span class="rh-reader-pos" id="rh-reader-pos"></span>
        <button type="button" class="rh-ibtn" id="rh-reader-prev" aria-label="이전 글 (←)" title="이전 글 (←)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg></button>
        <button type="button" class="rh-ibtn" id="rh-reader-next" aria-label="다음 글 (→)" title="다음 글 (→)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"></path></svg></button>
        <button type="button" class="rh-ibtn" id="rh-reader-copy" title="이 요약으로 바로 오는 링크 복사"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"></path><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"></path></svg> <span class="rh-ibtn-t" id="rh-reader-copy-t">링크 복사</span></button>
        <button type="button" class="rh-ibtn" id="rh-reader-save" aria-pressed="false"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"></path></svg> <span class="rh-ibtn-t" id="rh-reader-save-t">저장</span></button>
      </div>
      <div class="rh-reader-scroll" id="rh-reader-scroll">
        <div class="rh-reader-head">
          <div class="rh-card-meta" id="rh-reader-meta"></div>
          <h2 class="rh-reader-title" id="rh-reader-title"></h2>
          <p class="rh-reader-lede" id="rh-reader-lede"></p>
          <div class="rh-reader-tags" id="rh-reader-tags"></div>
          <div class="rh-actions" id="rh-reader-acts"></div>
        </div>
        <div class="rh-secnav" id="rh-secnav" role="group" aria-label="섹션 바로가기"></div>
        <div class="rh-reader-body" id="rh-reader-body"></div>
      </div>
    </aside>
  </div>
</div>

<script>
{% raw %}
(function () {
  'use strict';

  // AI 검색/질의응답 API (research-ask Vercel 배포 URL — 미배포면 AI 기능 자동 숨김)
  var ASK_API = 'https://dotconnector-ask.vercel.app';
  // gemini-embedding은 무관 질의도 유사도 0.5~0.6이 나온다 → top1 게이트 + 상대 컷으로 판별
  var AI_TOP_GATE = 0.62;     // 최고 유사도가 이 미만이면 관련 없음 처리
  var AI_REL_CUT = 0.08;      // top1 대비 이 이상 떨어지면 제외
  var AI_TOP = 15;            // 시맨틱 검색 최대 표시 수
  var PAGE = 24;              // 한 번에 그리는 카드 수 — 282장을 한꺼번에 깔지 않는다
  var isMobile = function () { return (window.innerWidth || 1024) <= 600; };
  // 태그바 기본 노출 개수 — 모바일은 화면을 덜 차지하게 축소
  var TOP_TAGS = isMobile() ? 12 : 22;

  function $(id) { return document.getElementById(id); }
  var app = $('rh-app');
  var gridEl = $('rh-grid'), emptyEl = $('rh-empty'), loadingEl = $('rh-loading');
  var moreEl = $('rh-more'), moreBtn = $('rh-more-btn'), endEl = $('rh-end');
  var searchEl = $('rh-search'), searchX = $('rh-search-x'), sortEl = $('rh-sort');
  var yearsEl = $('rh-years'), typesEl = $('rh-types');
  var tagbarEl = $('rh-tagbar'), tagFindEl = $('rh-tagfind');
  var countEl = $('rh-count'), chipsEl = $('rh-chips'), clearEl = $('rh-clear');
  var totalEl = $('rh-total');
  var controlsEl = $('rh-controls'), sentinelEl = $('rh-sentinel');
  var filterToggle = $('rh-filter-toggle'), filterN = $('rh-filter-n');
  var savedToggle = $('rh-saved-toggle'), savedN = $('rh-saved-n');
  var aiToggle = $('rh-ai-toggle'), aiNote = $('rh-ai-note');
  var readerEl = $('rh-reader'), panelEl = $('rh-reader-panel'), readerScroll = $('rh-reader-scroll');

  var state = {
    qRaw: '', terms: [], tags: new Set(), year: 'all', type: 'all', saved: false,
    sort: 'new', sortUser: false, aiMode: false, aiRank: null
  };
  var recs = [];              // { post, slug, type, el, hay, lTitle, lSummary, lTags, score }
  var bySlug = {};
  var view = [];              // 현재 필터·정렬을 통과한 recs
  var shown = 0;              // 그중 화면에 그린 개수
  var META = null;
  var NOISE = {};             // 거의 모든 글에 붙어 걸러 내는 힘이 없는 태그 (논문리뷰 등)
  var showAllTags = false;
  var embIndex = null;        // Map<postId, Float32Array> — 첫 AI 검색 때 lazy load
  var current = null;         // 읽기 패널에 열린 rec
  var readerPushed = false;   // 패널을 열며 history 항목을 쌓았는지
  var lastFocus = null;
  var afterPop = null;        // 뒤로가기(popstate)가 끝난 뒤 이어서 할 일

  // ── 저장·읽음 (localStorage) ──
  function lsGet(k) { try { var v = JSON.parse(localStorage.getItem(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function trimSlash(u) { return String(u || '').replace(/\/+$/, ''); }
  var savedIds = new Set(lsGet('rh_saved'));
  var seenIds = new Set(lsGet('rh_seen'));
  var readUrls = {};          // 블로그 read-tracker.js가 남긴 '읽은 글' — 허브에도 같은 표시
  lsGet('readPosts').forEach(function (u) { readUrls[trimSlash(u)] = 1; });
  function isSeen(rec) { return seenIds.has(rec.post.id) || !!readUrls[trimSlash(rec.post.url)]; }

  var ICON_SAVE = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"></path></svg>';

  // display:none → 보이기 전환은 opacity transition이 안 먹으므로 display를 먼저 켜고
  // 한 프레임 뒤에 opacity를 올려 부드럽게 나타나게 한다 (콜드스타트로 늦게 뜨더라도 눈에 띄게)
  function revealAiEl(el) {
    el.style.display = 'inline-flex';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.style.opacity = '1'; });
    });
  }

  // 주인장 접근 키 + 방문자 본인 Gemini 키 — /ask/ 페이지에서 입력하면 같은 localStorage를 공유
  function keyHeaders(extra) {
    var h = extra || {};
    try {
      var k = localStorage.getItem('dc_ask_key');
      if (k) h['X-Ask-Key'] = k;
      var g = localStorage.getItem('dc_gemini_key');
      if (g) h['X-Gemini-Key'] = g;
    } catch (e) {}
    return h;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  // 검색어 일치 부분을 <mark>로 감싼다 (원문을 쪼갠 뒤 조각마다 이스케이프)
  function hl(text, terms) {
    text = String(text == null ? '' : text);
    if (!terms || !terms.length) return esc(text);
    var sorted = terms.slice().sort(function (a, b) { return b.length - a.length; });
    var re = new RegExp('(' + sorted.map(reEsc).join('|') + ')', 'gi');
    return text.split(re).map(function (part, i) {
      return i % 2 ? '<mark>' + esc(part) + '</mark>' : esc(part);
    }).join('');
  }
  function plain(md) {
    return String(md || '').replace(/\[(.+?)\]\(https?:[^)]+\)/g, '$1').replace(/[*#>|`]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // ── 마크다운 라이트 렌더: 볼드·불릿·소제목(####)·인용(>)·표·링크 ──
  function mdLite(raw) {
    if (!raw) return '';
    var lines = raw.split('\n');
    var out = [], listOpen = false;
    function inline(s) {
      return esc(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[(.+?)\]\((https?:\/\/[^\s)]+)\)/g,
          '<a href="$2" target="_blank" rel="noopener">$1</a>');
    }
    function closeList() { if (listOpen) { out.push('</ul>'); listOpen = false; } }
    function cells(l) {
      return l.trim().replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(function (c) { return c.trim(); });
    }
    function isSep(l) { return l.indexOf('-') !== -1 && /^\|?[\s:|-]+\|?$/.test(l.trim()); }
    function renderTable(block) {
      var header = null, start = 0;
      if (block.length >= 2 && isSep(block[1])) { header = cells(block[0]); start = 2; }
      var body = '';
      for (var r = start; r < block.length; r++) {
        if (isSep(block[r])) continue;
        body += '<tr>' + cells(block[r]).map(function (c) { return '<td>' + inline(c) + '</td>'; }).join('') + '</tr>';
      }
      var head = header ? '<thead><tr>' + header.map(function (c) { return '<th>' + inline(c) + '</th>'; }).join('') + '</tr></thead>' : '';
      return '<div class="rh-tbl-wrap"><table class="rh-tbl">' + head + '<tbody>' + body + '</tbody></table></div>';
    }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) { closeList(); continue; }
      if (line.charAt(0) === '|') {                       // 표 블록: 연속 | 라인 수집
        closeList();
        var block = [];
        while (i < lines.length && lines[i].trim().charAt(0) === '|') { block.push(lines[i].trim()); i++; }
        i--;
        out.push(renderTable(block));
        continue;
      }
      var mh = line.match(/^#{3,4}\s+(.+)$/);
      if (mh) { closeList(); out.push('<div class="rh-sub-h">' + inline(mh[1]) + '</div>'); continue; }
      var ml = line.match(/^[*\-]\s+(.+)$/);
      if (ml) { if (!listOpen) { out.push('<ul>'); listOpen = true; } out.push('<li>' + inline(ml[1]) + '</li>'); continue; }
      if (line.charAt(0) === '>') { closeList(); out.push('<p class="rh-quote">' + inline(line.replace(/^>\s?/, '')) + '</p>'); continue; }
      closeList();
      out.push('<p>' + inline(line) + '</p>');
    }
    closeList();
    return out.join('');
  }

  function srcBadges(post) {
    var s = post.source || {}, b = '';
    if (s.arxiv_id) b = '<span class="rh-card-src">arXiv</span>';
    else if (s.doi) b = '<span class="rh-card-src">DOI</span>';
    if (post.format === 'article') b += '<span class="rh-card-fmt">아티클</span>';
    return b;
  }
  function metaHtml(post) {
    return '<span class="rh-card-date">' + esc(String(post.date).replace(/-/g, '.')) + '</span>' + srcBadges(post);
  }
  function srcActions(post) {
    var src = post.source || {}, acts = '';
    if (src.link) {
      var lbl = src.arxiv_id ? 'arXiv 원문' : (src.doi ? 'DOI 원문' : '원문 보기');
      acts += '<a class="rh-btn rh-btn-primary" href="' + esc(src.link) + '" target="_blank" rel="noopener">' + lbl + '</a>';
    }
    acts += '<a class="rh-btn ' + (src.link ? 'rh-btn-ghost' : 'rh-btn-primary') + '" href="' + esc(post.url) + '">블로그에서 전문 읽기</a>';
    return acts;
  }

  // ── 레코드·카드 ──
  function makeRec(post) {
    var rec = {
      post: post,
      slug: String(post.id).replace(/^post\//, ''),
      type: post.format === 'article' ? 'article' : 'review',
      el: null, paintKey: null, score: 0,
      lTitle: String(post.title || '').toLowerCase(),
      lSummary: String(post.summary || '').toLowerCase(),
      lTags: (post.tags || []).join(' ').toLowerCase()
    };
    rec.hay = rec.lTitle + ' ' + rec.lSummary + ' ' + rec.lTags + ' ' +
      (post.sections || []).map(function (s) { return s.label + ' ' + s.body; }).join(' ').toLowerCase();
    return rec;
  }

  function buildCard(rec) {
    var p = rec.post;
    var el = document.createElement('article');
    el.className = 'rh-card';
    el.setAttribute('data-slug', rec.slug);
    var tagsHtml = (p.tags || []).filter(function (t) { return !NOISE[t]; }).slice(0, 4).map(function (t) {
      return '<button type="button" class="rh-mini-tag" data-tag="' + esc(t) + '" title="이 태그로 좁히기">' + esc(t) + '</button>';
    }).join('');
    el.innerHTML =
      '<button type="button" class="rh-save" aria-pressed="false" aria-label="저장">' + ICON_SAVE + '</button>' +
      '<div class="rh-card-meta">' + metaHtml(p) + '<span class="rh-card-seen" hidden>읽음</span></div>' +
      '<h2 class="rh-card-title"><a class="rh-card-link" href="?p=' + encodeURIComponent(rec.slug) + '"></a></h2>' +
      '<p class="rh-card-summary"></p>' +
      '<p class="rh-card-hit" hidden></p>' +
      '<div class="rh-card-tags">' + tagsHtml + '</div>';
    rec.el = el;
    return el;
  }

  // 검색어가 제목·요약·태그에 없고 본문에만 있을 때, 어디에 걸렸는지 한 토막 보여 준다
  function findHit(rec, terms) {
    var headTxt = rec.lTitle + ' ' + rec.lSummary + ' ' + rec.lTags;
    var miss = terms.filter(function (t) { return headTxt.indexOf(t) === -1; });
    if (!miss.length) return null;
    var secs = rec.post.sections || [];
    for (var i = 0; i < secs.length; i++) {
      var text = plain(secs[i].body), low = text.toLowerCase();
      var idx = low.indexOf(miss[0]);
      if (idx === -1) continue;
      var start = Math.max(0, idx - 34);
      if (start > 0) { var sp = text.indexOf(' ', start); if (sp !== -1 && sp < idx) start = sp + 1; }
      return { label: secs[i].label, text: (start > 0 ? '…' : '') + text.substr(start, 120) + (start + 120 < text.length ? '…' : '') };
    }
    return null;
  }

  function paintCard(rec) {
    var el = rec.el || buildCard(rec);
    var terms = state.aiRank ? [] : state.terms;
    var key = terms.join(' ');
    if (rec.paintKey !== key) {
      el.querySelector('.rh-card-link').innerHTML = hl(rec.post.title, terms);
      el.querySelector('.rh-card-summary').innerHTML = hl(rec.post.summary, terms);
      var hitEl = el.querySelector('.rh-card-hit');
      var hit = terms.length ? findHit(rec, terms) : null;
      hitEl.hidden = !hit;
      hitEl.innerHTML = hit ? '<b>' + esc(hit.label) + '</b>' + hl(hit.text, terms) : '';
      rec.paintKey = key;
    }
    paintCardState(rec);
    return el;
  }
  function paintCardState(rec) {
    var el = rec.el; if (!el) return;
    var seen = isSeen(rec), saved = savedIds.has(rec.post.id);
    el.classList.toggle('rh-card--seen', seen);
    el.querySelector('.rh-card-seen').hidden = !seen;
    var sv = el.querySelector('.rh-save');
    sv.classList.toggle('on', saved);
    sv.setAttribute('aria-pressed', saved ? 'true' : 'false');
    sv.setAttribute('aria-label', saved ? '저장 해제' : '저장');
    sv.title = saved ? '저장 해제' : '나중에 읽게 저장';
    el.querySelectorAll('.rh-mini-tag').forEach(function (mt) {
      mt.classList.toggle('on', state.tags.has(mt.getAttribute('data-tag')));
    });
  }

  // ── 필터·정렬 ──
  function passes(rec) {
    var p = rec.post;
    if (state.year !== 'all' && p.year !== state.year) return false;
    if (state.type !== 'all' && rec.type !== state.type) return false;
    if (state.saved && !savedIds.has(p.id)) return false;
    if (state.tags.size) {
      var pt = p.tags || [], ok = true;
      state.tags.forEach(function (t) { if (pt.indexOf(t) === -1) ok = false; });
      if (!ok) return false;
    }
    if (state.aiRank) return state.aiRank.has(p.id);          // AI 모드: 의미 유사도 기준
    for (var i = 0; i < state.terms.length; i++) {            // 일반 모드: 띄어 쓴 낱말을 모두 포함
      if (rec.hay.indexOf(state.terms[i]) === -1) return false;
    }
    return true;
  }
  function scoreRec(rec) {
    var s = 0;
    state.terms.forEach(function (t) {
      if (rec.lTitle.indexOf(t) !== -1) s += 6;
      if (rec.lTags.indexOf(t) !== -1) s += 4;
      if (rec.lSummary.indexOf(t) !== -1) s += 2;
      s += 1;
    });
    return s;
  }
  function effectiveSort() {
    if (state.aiRank) return 'ai';
    if (state.terms.length && !state.sortUser) return 'rel';
    if (state.sort === 'rel' && !state.terms.length) return 'new';
    return state.sort;
  }
  function byDateDesc(a, b) { return a.post.date > b.post.date ? -1 : (a.post.date < b.post.date ? 1 : 0); }
  function compute() {
    var out = recs.filter(passes);
    var mode = effectiveSort();
    if (mode === 'rel') out.forEach(function (r) { r.score = scoreRec(r); });
    out.sort(function (a, b) {
      if (mode === 'ai') return state.aiRank.get(b.post.id) - state.aiRank.get(a.post.id);
      if (mode === 'rel') return (b.score - a.score) || byDateDesc(a, b);
      if (mode === 'title') return a.post.title.localeCompare(b.post.title, 'ko');
      if (mode === 'old') return byDateDesc(b, a);
      return byDateDesc(a, b);
    });
    return out;
  }

  function appendCards(to) {
    var frag = document.createDocumentFragment();
    for (var i = shown; i < to; i++) frag.appendChild(paintCard(view[i]));
    gridEl.appendChild(frag);
    shown = to;
    var left = view.length - shown;
    moreEl.hidden = left <= 0;
    if (left > 0) moreBtn.textContent = '더 보기 (남은 ' + left + '편)';
    endEl.hidden = !(left <= 0 && view.length > PAGE);
    if (!endEl.hidden) endEl.textContent = view.length + '편을 모두 보았다.';
  }
  function loadMore() { if (shown < view.length) appendCards(Math.min(view.length, shown + PAGE)); }

  // render: 필터·정렬을 다시 계산해 첫 묶음만 그린다. opts.keepUrl이면 주소는 건드리지 않는다
  function render(opts) {
    opts = opts || {};
    view = compute();
    // 필터 바가 화면 위에 붙어 있을 때(스크롤 중) 조건이 바뀌면 결과 맨 앞으로 데려간다
    if (!opts.keepScroll && controlsEl.classList.contains('is-stuck')) {
      window.scrollTo(0, sentinelEl.getBoundingClientRect().top + window.pageYOffset);
    }
    gridEl.textContent = '';
    shown = 0;
    appendCards(Math.min(PAGE, view.length));
    renderEmpty();
    renderStatus();
    syncControls();
    syncTagButtons();
    syncDots();
    if (!opts.keepUrl) history.replaceState(history.state, '', buildUrl(current ? current.slug : null));
    if (current) updateReaderNav();
  }

  function isFiltering() {
    return !!(state.terms.length || state.tags.size || state.year !== 'all' || state.type !== 'all' || state.saved || state.aiRank);
  }
  function renderEmpty() {
    emptyEl.hidden = view.length !== 0;
    if (view.length) return;
    var msg, acts = '';
    if (state.saved && !savedIds.size) {
      msg = '아직 저장한 글이 없다. 카드 오른쪽 위 책갈피를 누르면 여기에 모인다.';
      acts = '<button type="button" class="rh-btn rh-btn-primary" data-act="unsaved">전체 글 보기</button>';
    } else {
      msg = '조건에 맞는 글이 없다.';
      if (state.terms.length && (state.tags.size || state.year !== 'all' || state.type !== 'all' || state.saved)) {
        acts += '<button type="button" class="rh-btn rh-btn-primary" data-act="onlyq">검색어만 남기고 다시 찾기</button>';
      }
      acts += '<button type="button" class="rh-btn rh-btn-ghost" data-act="clear">조건 모두 지우기</button>';
    }
    emptyEl.innerHTML = '<p>' + msg + '</p><div class="rh-empty-acts">' + acts + '</div>';
  }
  function chip(kind, val, label) {
    return '<button type="button" class="rh-chip" data-kind="' + kind + '" data-val="' + esc(val) + '" aria-label="' + esc(label) + ' 조건 빼기"><span>' + esc(label) + '</span><i aria-hidden="true">&times;</i></button>';
  }
  function renderStatus() {
    var filtering = isFiltering();
    countEl.innerHTML = '<b>' + view.length + '</b>편' + (filtering ? ' <span>/ 전체 ' + recs.length + '편</span>' : '');
    var html = '';
    if (state.aiRank) html += chip('q', '', 'AI: ' + searchEl.value.trim());
    else if (state.terms.length) html += chip('q', '', '“' + state.qRaw + '”');
    if (state.type !== 'all') html += chip('type', '', state.type === 'article' ? '아티클' : '논문리뷰');
    if (state.year !== 'all') html += chip('year', '', state.year + '년');
    state.tags.forEach(function (t) { html += chip('tag', t, '#' + t); });
    if (state.saved) html += chip('saved', '', '저장한 글');
    chipsEl.innerHTML = html;
    clearEl.hidden = !filtering;
  }
  function syncSeg(root, attr, val) {
    root.querySelectorAll('.rh-seg-btn').forEach(function (b) {
      var on = b.getAttribute(attr) === val;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function syncControls() {
    syncSeg(yearsEl, 'data-year', state.year);
    syncSeg(typesEl, 'data-type', state.type);
    searchX.hidden = !searchEl.value;
    var relOpt = sortEl.querySelector('[value="rel"]');
    var mode = effectiveSort();
    relOpt.hidden = relOpt.disabled = !state.terms.length || !!state.aiRank;
    sortEl.value = mode === 'ai' ? state.sort === 'rel' ? 'new' : state.sort : mode;
    sortEl.disabled = mode === 'ai';
    savedToggle.classList.toggle('on', state.saved);
    savedToggle.setAttribute('aria-pressed', state.saved ? 'true' : 'false');
    savedN.textContent = savedIds.size;
    var n = (state.year !== 'all' ? 1 : 0) + (state.type !== 'all' ? 1 : 0) + (state.saved ? 1 : 0) + (state.sortUser && state.sort !== 'new' ? 1 : 0);
    filterN.hidden = !n; filterN.textContent = n;
  }

  // ── 태그 ──
  function toggleTag(tag) {
    if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
    render();
  }
  function tagList() {
    var all = (META.tags || []).filter(function (t) { return !NOISE[t.name]; });
    if (showAllTags) return all;
    var top = all.slice(0, TOP_TAGS), have = {};
    top.forEach(function (t) { have[t.name] = 1; });
    // 접힌 상태에서도 고른 태그는 항상 보이게 (카드·주소에서 고른 꼬리 태그)
    all.forEach(function (t) { if (state.tags.has(t.name) && !have[t.name]) top.push(t); });
    return top;
  }
  function renderTagBar() {
    var all = (META.tags || []).filter(function (t) { return !NOISE[t.name]; });
    var html = tagList().map(function (t) {
      return '<button type="button" class="rh-tag-btn" data-tag="' + esc(t.name) + '" aria-pressed="false">' +
        esc(t.name) + '<span class="rh-tag-n"></span></button>';
    }).join('');
    if (showAllTags) html += '<span class="rh-tag-none" hidden>그런 이름의 태그가 없다.</span>';
    if (all.length > TOP_TAGS) {
      html += '<button type="button" class="rh-tag-more" aria-expanded="' + (showAllTags ? 'true' : 'false') + '">' +
        (showAllTags ? '태그 접기' : '+ 태그 전체(' + all.length + ')') + '</button>';
    }
    tagbarEl.innerHTML = html;
    // 모바일 CSS가 접힘/펼침에 따라 가로 스크롤 ↔ 줄바꿈을 전환
    tagbarEl.classList.toggle('rh-tagbar--all', showAllTags);
    tagFindEl.hidden = !showAllTags;
    if (!showAllTags) tagFindEl.value = '';
  }
  // 태그 숫자는 '지금 조건에 이 태그를 더하면 몇 편 남는지' — 0이면 눌러도 소용없으니 흐리게 잠근다
  function syncTagButtons() {
    var shownTags = {};
    tagbarEl.querySelectorAll('.rh-tag-btn').forEach(function (b) { shownTags[b.getAttribute('data-tag')] = 1; });
    var missing = false;
    state.tags.forEach(function (t) { if (!shownTags[t] && !NOISE[t]) missing = true; });
    if (missing) renderTagBar();
    var counts = {};
    view.forEach(function (r) { (r.post.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var find = tagFindEl.value.trim().toLowerCase(), any = false;
    tagbarEl.querySelectorAll('.rh-tag-btn').forEach(function (b) {
      var t = b.getAttribute('data-tag'), on = state.tags.has(t), n = counts[t] || 0;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.disabled = !on && n === 0;
      b.querySelector('.rh-tag-n').textContent = n;
      b.hidden = !!find && t.toLowerCase().indexOf(find) === -1;
      if (!b.hidden) any = true;
    });
    var none = tagbarEl.querySelector('.rh-tag-none');
    if (none) none.hidden = any;
    gridEl.querySelectorAll('.rh-mini-tag').forEach(function (mt) {
      mt.classList.toggle('on', state.tags.has(mt.getAttribute('data-tag')));
    });
  }

  function renderYears() {
    var years = META.years || [];
    yearsEl.innerHTML = '<button type="button" class="rh-seg-btn active" data-year="all" aria-pressed="true">전체 연도</button>' +
      years.map(function (y) {
        return '<button type="button" class="rh-seg-btn" data-year="' + esc(y) + '" aria-pressed="false">' + esc(y) + '</button>';
      }).join('');
  }

  // ── 점 지도 — 글 한 편이 점 하나. 달마다 쌓아 올리고, 걸러 낸 결과만 밝힌다 ──
  var dotsEl = $('rh-dots'), tipEl = $('rh-tip'), mapEl = $('rh-map');
  function buildDots() {
    var byMonth = {}, keys = [];
    recs.forEach(function (r) {
      var k = String(r.post.date).slice(0, 7);
      if (!byMonth[k]) { byMonth[k] = []; keys.push(k); }
      byMonth[k].push(r);
    });
    if (!keys.length) { mapEl.hidden = true; return; }
    keys.sort();
    var y = +keys[0].slice(0, 4), m = +keys[0].slice(5, 7);
    var endY = +keys[keys.length - 1].slice(0, 4), endM = +keys[keys.length - 1].slice(5, 7);
    var frag = document.createDocumentFragment(), first = true;
    while (y < endY || (y === endY && m <= endM)) {        // 글이 없는 달도 빈 칸으로 남긴다
      var k = y + '-' + (m < 10 ? '0' : '') + m;
      var col = document.createElement('div'); col.className = 'rh-month';
      var box = document.createElement('div'); box.className = 'rh-month-dots';
      (byMonth[k] || []).sort(function (a, b) { return a.post.date < b.post.date ? -1 : 1; }).forEach(function (r) {
        var d = document.createElement('i');
        d.className = 'rh-dot' + (r.type === 'article' ? ' rh-dot--article' : '') + (isSeen(r) ? ' rh-dot--seen' : '');
        d.setAttribute('data-slug', r.slug);
        r.dot = d;
        box.appendChild(d);
      });
      var lab = document.createElement('div'); lab.className = 'rh-month-label';
      lab.innerHTML = (first || m === 1) ? '<b>' + String(y).slice(2) + '.' + m + '</b>' : m + '월';
      col.appendChild(box); col.appendChild(lab);
      frag.appendChild(col);
      first = false;
      m++; if (m > 12) { m = 1; y++; }
    }
    dotsEl.appendChild(frag);
    dotsEl.scrollLeft = dotsEl.scrollWidth;                 // 좁은 화면에서는 최근 달부터 보인다
  }
  function syncDots() {
    var on = new Set(view);
    recs.forEach(function (r) { if (r.dot) r.dot.classList.toggle('rh-dot--off', !on.has(r)); });
  }
  function hideTip() { tipEl.hidden = true; }
  dotsEl.addEventListener('mouseover', function (ev) {
    var d = ev.target.closest('.rh-dot'); if (!d) { hideTip(); return; }
    var rec = bySlug[d.getAttribute('data-slug')]; if (!rec) return;
    tipEl.innerHTML = '<small>' + esc(String(rec.post.date).replace(/-/g, '.')) + '</small>' + esc(rec.post.title);
    tipEl.hidden = false;
    var mr = mapEl.getBoundingClientRect(), dr = d.getBoundingClientRect();
    var left = dr.left - mr.left + dr.width / 2 - tipEl.offsetWidth / 2;
    left = Math.max(0, Math.min(left, mr.width - tipEl.offsetWidth));
    tipEl.style.left = left + 'px';
    tipEl.style.top = (dr.top - mr.top - tipEl.offsetHeight - 9) + 'px';
  });
  dotsEl.addEventListener('mouseleave', hideTip);
  dotsEl.addEventListener('scroll', hideTip, { passive: true });
  dotsEl.addEventListener('click', function (ev) {
    var d = ev.target.closest('.rh-dot'); if (!d) return;
    var rec = bySlug[d.getAttribute('data-slug')];
    hideTip();
    if (rec) openReader(rec);
  });

  // ── 주소(URL) 상태 — 걸러 놓은 화면을 그대로 공유·북마크·뒤로가기 ──
  function buildUrl(slug) {
    var sp = new URLSearchParams();
    if (state.qRaw && !state.aiMode) sp.set('q', state.qRaw);
    state.tags.forEach(function (t) { sp.append('tag', t); });
    if (state.type !== 'all') sp.set('type', state.type);
    if (state.year !== 'all') sp.set('year', state.year);
    if (state.saved) sp.set('saved', '1');
    if (state.sortUser && state.sort !== 'new') sp.set('sort', state.sort);
    if (slug) sp.set('p', slug);
    var s = sp.toString();
    return location.pathname + (s ? '?' + s : '');
  }
  function setQuery(raw) {
    state.qRaw = String(raw || '').trim();
    state.terms = state.qRaw.toLowerCase().split(/\s+/).filter(Boolean);
  }
  // 주소 → state. 필터가 실제로 바뀌었는지 돌려준다
  function readUrl() {
    var before = buildUrl(null);
    var sp = new URLSearchParams(location.search);
    if (!state.aiMode) { setQuery(sp.get('q') || ''); searchEl.value = state.qRaw; }
    state.tags = new Set(sp.getAll('tag').filter(Boolean));
    var t = sp.get('type'); state.type = (t === 'review' || t === 'article') ? t : 'all';
    var y = sp.get('year'); state.year = (META.years || []).map(String).indexOf(y) !== -1 ? y : 'all';
    state.saved = sp.get('saved') === '1';
    var so = sp.get('sort');
    if (so === 'old' || so === 'title' || so === 'rel') { state.sort = so; state.sortUser = true; }
    else { state.sort = 'new'; state.sortUser = false; }
    return { changed: buildUrl(null) !== before, slug: sp.get('p') };
  }
  window.addEventListener('popstate', function () {
    if (!META) return;
    var r = readUrl();
    if (r.changed) render({ keepUrl: true });
    var rec = r.slug ? bySlug[r.slug] : null;
    if (rec) openReader(rec, { fromUrl: true }); else closeReader({ fromUrl: true });
    if (afterPop) { var f = afterPop; afterPop = null; f(); }
  });

  // ── 저장·읽음 ──
  function toggleSave(rec) {
    var id = rec.post.id;
    if (savedIds.has(id)) savedIds.delete(id); else savedIds.add(id);
    lsSet('rh_saved', Array.from(savedIds));
    if (state.saved) { render({ keepScroll: true }); }
    else { paintCardState(rec); syncControls(); }
    if (current === rec) paintReaderSave();
  }
  function markSeen(rec) {
    if (seenIds.has(rec.post.id)) return;
    seenIds.add(rec.post.id);
    lsSet('rh_seen', Array.from(seenIds).slice(-1000));
    paintCardState(rec);
    if (rec.dot) rec.dot.classList.add('rh-dot--seen');
  }

  // ── 읽기 패널 ──
  function lockScroll(on) {
    var de = document.documentElement;
    if (on) {
      var sw = window.innerWidth - de.clientWidth;
      de.style.overflow = 'hidden';
      if (sw > 0) document.body.style.paddingRight = sw + 'px';
    } else {
      de.style.overflow = '';
      document.body.style.paddingRight = '';
    }
  }
  function paintReaderSave() {
    var on = !!current && savedIds.has(current.post.id), b = $('rh-reader-save');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? '저장 해제' : '저장');
    $('rh-reader-save-t').textContent = on ? '저장됨' : '저장';
  }
  function updateReaderNav() {
    var idx = current ? view.indexOf(current) : -1;
    $('rh-reader-pos').textContent = idx >= 0 ? (idx + 1) + ' / ' + view.length : '';
    $('rh-reader-prev').disabled = idx <= 0;
    $('rh-reader-next').disabled = idx < 0 || idx >= view.length - 1;
    var foot = $('rh-reader-foot');
    if (!foot) return;
    var prev = idx > 0 ? view[idx - 1] : null, next = idx >= 0 && idx < view.length - 1 ? view[idx + 1] : null;
    foot.hidden = !prev && !next;
    foot.innerHTML =
      (prev ? '<button type="button" data-go="prev"><small>&#8592; 이전 글</small><span>' + esc(prev.post.title) + '</span></button>' : '<i style="flex:1 1 0"></i>') +
      (next ? '<button type="button" data-go="next"><small>다음 글 &#8594;</small><span>' + esc(next.post.title) + '</span></button>' : '');
  }
  function fillReader(rec) {
    var p = rec.post, secs = (p.sections || []).filter(function (s) { return s.body; });
    $('rh-reader-meta').innerHTML = metaHtml(p);
    $('rh-reader-title').textContent = p.title;
    $('rh-reader-lede').textContent = p.summary || '';
    $('rh-reader-tags').innerHTML = (p.tags || []).filter(function (t) { return !NOISE[t]; }).map(function (t) {
      return '<button type="button" class="rh-mini-tag' + (state.tags.has(t) ? ' on' : '') + '" data-tag="' + esc(t) + '" title="이 태그의 글 모아 보기">' + esc(t) + '</button>';
    }).join('');
    $('rh-reader-acts').innerHTML = srcActions(p);
    var nav = $('rh-secnav');
    nav.hidden = secs.length < 2;
    nav.innerHTML = secs.map(function (s, i) {
      return '<button type="button" data-sec="' + i + '"' + (i === 0 ? ' class="on"' : '') + '>' + esc(s.label) + '</button>';
    }).join('');
    var html = secs.map(function (s, i) {
      return '<section class="rh-sec" id="rh-sec-' + i + '"><h3 class="rh-sec-label">' + esc(s.label) +
        '</h3><div class="rh-sec-body">' + mdLite(s.body) + '</div></section>';
    }).join('');
    var src = p.source || {};
    html += '<div class="rh-source">' +
      (src.citation ? '<p class="rh-source-cite">' + esc(String(src.citation).replace(/^-\s+/gm, '')) + '</p>' : '') +
      '<div class="rh-actions">' + srcActions(p) + '</div></div>' +
      '<div class="rh-reader-foot" id="rh-reader-foot"></div>';
    $('rh-reader-body').innerHTML = html;
    $('rh-reader-copy-t').textContent = '링크 복사';
    paintReaderSave();
    updateReaderNav();
    gridEl.querySelectorAll('.rh-card--current').forEach(function (c) { c.classList.remove('rh-card--current'); });
    if (rec.el) rec.el.classList.add('rh-card--current');
    dotsEl.querySelectorAll('.rh-dot--on').forEach(function (d) { d.classList.remove('rh-dot--on'); });
    if (rec.dot) rec.dot.classList.add('rh-dot--on');
  }
  function openReader(rec, opts) {
    opts = opts || {};
    var wasOpen = !readerEl.hidden;
    if (wasOpen && current === rec) return;
    current = rec;
    fillReader(rec);
    if (!wasOpen) {
      lastFocus = document.activeElement;
      readerEl.hidden = false;
      lockScroll(true);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { readerEl.classList.add('rh-reader--in'); });
      });
    }
    readerScroll.scrollTop = 0;
    panelEl.focus({ preventScroll: true });
    if (!opts.fromUrl) {
      if (wasOpen) history.replaceState(history.state, '', buildUrl(rec.slug));
      else { history.pushState({ rhReader: 1 }, '', buildUrl(rec.slug)); readerPushed = true; }
    }
    markSeen(rec);
  }
  function closeReader(opts) {
    if (readerEl.hidden) return;
    opts = opts || {};
    readerEl.classList.remove('rh-reader--in');
    readerEl.hidden = true;
    lockScroll(false);
    var rec = current;
    current = null;
    if (rec && rec.dot) rec.dot.classList.remove('rh-dot--on');
    if (rec && rec.el) {
      rec.el.classList.remove('rh-card--current');
      var link = rec.el.querySelector('.rh-card-link');
      // 다음·이전으로 옮겨 다녔다면 마지막에 본 카드로 돌려보낸다
      if (rec.el.isConnected && link) link.focus({ preventScroll: true });
      else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    if (opts.fromUrl) { readerPushed = false; return; }
    if (readerPushed) { readerPushed = false; history.back(); }
    else history.replaceState(history.state, '', buildUrl(null));
  }
  function stepReader(d) {
    var idx = current ? view.indexOf(current) : -1;
    if (idx < 0) return;
    var next = view[idx + d];
    if (!next) return;
    if (idx + d >= shown) loadMore();           // 아직 안 그린 카드로 넘어가면 목록도 따라 늘린다
    openReader(next);
  }

  $('rh-reader-close').addEventListener('click', function () { closeReader(); });
  $('rh-reader-backdrop').addEventListener('click', function () { closeReader(); });
  $('rh-reader-prev').addEventListener('click', function () { stepReader(-1); });
  $('rh-reader-next').addEventListener('click', function () { stepReader(1); });
  $('rh-reader-save').addEventListener('click', function () { if (current) toggleSave(current); });
  $('rh-reader-copy').addEventListener('click', function () {
    if (!current) return;
    var url = location.origin + location.pathname + '?p=' + encodeURIComponent(current.slug);
    var done = function () { $('rh-reader-copy-t').textContent = '복사됨'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('링크를 복사하라', url); });
    else window.prompt('링크를 복사하라', url);
  });
  panelEl.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-tag]');
    if (t) {                                    // 패널 안 태그 → 그 태그만 걸고 목록으로
      var tag = t.getAttribute('data-tag');
      // 패널을 닫으며 history.back()을 부르면 popstate가 주소를 되읽으므로 그 뒤에 필터를 건다
      var apply = function () { state.tags = new Set([tag]); render(); };
      if (readerPushed) afterPop = apply;
      closeReader();
      if (afterPop !== apply) apply();
      return;
    }
    var s = ev.target.closest('[data-sec]');
    if (s) {
      var sec = $('rh-sec-' + s.getAttribute('data-sec'));
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    var g = ev.target.closest('[data-go]');
    if (g) stepReader(g.getAttribute('data-go') === 'next' ? 1 : -1);
  });
  // 읽는 위치에 맞춰 섹션 칩 표시
  var secTick = false;
  readerScroll.addEventListener('scroll', function () {
    if (secTick) return;
    secTick = true;
    requestAnimationFrame(function () {
      secTick = false;
      var btns = $('rh-secnav').querySelectorAll('button');
      if (!btns.length) return;
      var top = readerScroll.getBoundingClientRect().top + 90, on = 0;
      for (var i = 0; i < btns.length; i++) {
        var sec = $('rh-sec-' + i);
        if (sec && sec.getBoundingClientRect().top <= top) on = i;
      }
      for (var j = 0; j < btns.length; j++) btns[j].classList.toggle('on', j === on);
    });
  }, { passive: true });
  document.addEventListener('keydown', function (ev) {
    if (readerEl.hidden) return;
    if (ev.key === 'Escape') { ev.preventDefault(); closeReader(); return; }
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowLeft') { ev.preventDefault(); stepReader(-1); return; }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); stepReader(1); return; }
    if (ev.key === 'Tab') {                     // 포커스를 패널 안에 가둔다
      var f = Array.prototype.filter.call(
        panelEl.querySelectorAll('a[href], button:not([disabled])'),
        function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1], act = document.activeElement;
      if (ev.shiftKey && (act === first || act === panelEl)) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && act === last) { ev.preventDefault(); first.focus(); }
      else if (!panelEl.contains(act)) { ev.preventDefault(); first.focus(); }
    }
  });

  // ── AI 시맨틱 검색 ──
  function setAiNote(html, spin) {
    if (!html) { aiNote.classList.remove('show'); aiNote.innerHTML = ''; return; }
    aiNote.classList.add('show');
    aiNote.innerHTML = (spin ? '<span class="rh-ai-spin"></span> ' : '') + html;
  }

  function dequantize(b64, scale) {
    var bin = atob(b64);
    var v = new Float32Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      var x = bin.charCodeAt(i);
      v[i] = (x > 127 ? x - 256 : x) * scale;
    }
    return v;
  }

  function ensureVectors() {
    if (embIndex) return Promise.resolve(embIndex);
    return fetch('/assets/research-emb-posts.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        embIndex = new Map();
        (data.items || []).forEach(function (it) {
          embIndex.set(it.id, dequantize(it.v, it.s));
        });
        return embIndex;
      });
  }

  function cosine(a, b) {
    var dot = 0;
    for (var i = 0; i < a.length; i++) dot += a[i] * b[i];
    return dot; // 양쪽 unit vector
  }

  var aiBusy = false;
  function runAiSearch() {
    var q = searchEl.value.trim();
    if (!q) { state.aiRank = null; setAiNote(''); render(); return; }
    if (aiBusy) return;
    aiBusy = true;
    setAiNote('의미 기반으로 찾는 중&#8230;', true);
    Promise.all([
      ensureVectors(),
      fetch(ASK_API + '/api/embed', {
        method: 'POST',
        headers: keyHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ q: q })
      }).then(function (r) {
        if (!r.ok) throw new Error('embed ' + r.status);
        return r.json();
      })
    ]).then(function (rs) {
      var vecs = rs[0], qv = new Float32Array(rs[1].vec);
      var scored = [];
      vecs.forEach(function (v, id) { scored.push([id, cosine(qv, v)]); });
      scored.sort(function (a, b) { return b[1] - a[1]; });
      var top1 = scored.length ? scored[0][1] : 0;
      var rank = new Map();
      if (top1 >= AI_TOP_GATE) {
        var cut = top1 - AI_REL_CUT;
        scored.slice(0, AI_TOP).forEach(function (pair) {
          if (pair[1] >= cut) rank.set(pair[0], pair[1]);
        });
      }
      state.aiRank = rank;
      if (!rank.size) {
        setAiNote('이 주제와 의미가 닿는 논문리뷰가 없다. 다른 표현으로 시도하거나 키워드 검색으로 전환해 보라.');
      } else {
        setAiNote('의미 기반 결과 <b>' + rank.size + '</b>편, 유사도순 정렬. 같은 질문을 <a href="/ask/?q=' + encodeURIComponent(q) + '">AI에게 묻기</a>');
      }
      render();
    }).catch(function (err) {
      console.error('AI search error:', err);
      state.aiRank = null;
      setAiNote('AI 검색이 응답하지 않아 키워드 검색으로 대신한다.');
      setQuery(q);
      render({ keepUrl: true });
    }).finally(function () { aiBusy = false; });
  }

  function setAiMode(on) {
    state.aiMode = on;
    aiToggle.classList.toggle('on', on);
    aiToggle.setAttribute('aria-pressed', on ? 'true' : 'false');
    searchEl.placeholder = on ? '질문하듯 검색해 보라 (Enter로 실행)…' : '제목·발견·태그 검색…';
    if (on) {
      setQuery('');
      if (searchEl.value.trim()) runAiSearch(); else render();
    } else {
      state.aiRank = null;
      setAiNote('');
      setQuery(searchEl.value);
      render();
    }
  }

  aiToggle.addEventListener('click', function () { setAiMode(!state.aiMode); });

  // 서비스 가용성 프로브 — 인증된 경우에만 AI UI 노출 (주인장 전용 모드)
  // 미배포·장애·미인증 방문자에게는 조용히 숨김 — 키워드 탐색은 전면 공개 유지
  // 백엔드 /api/health는 콜드스타트 시 데이터 로드 때문에 4초 이상 걸릴 수 있다 —
  // 타임아웃을 짧게 잡으면 응답이 오기 전에 abort돼 버튼이 영영 안 뜨는 것처럼 보인다
  // (실측: 콜드 4.4초, 워밍 후 0.3초 이내). 넉넉히 잡아 이 경합을 없앤다.
  (function probe() {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 9000) : null;
    fetch(ASK_API + '/api/health', { signal: ctrl ? ctrl.signal : undefined, headers: keyHeaders() })
      .then(function (r) { return r.json(); })
      .then(function (h) {
        if (h && h.ok && h.hasKey && (!h.authRequired || h.authorized)) {
          revealAiEl(aiToggle);
          revealAiEl($('rh-ask-cta'));
        } else if (h && h.ok && h.byok) {
          // 미인증 방문자도 /ask/에서 본인 Gemini 키로 이용 가능 — 입구는 열어 둔다
          revealAiEl($('rh-ask-cta'));
        }
      })
      .catch(function () { /* 서비스 없음 — AI UI 숨김 유지 */ })
      .finally(function () { if (timer) clearTimeout(timer); });
  })();

  // ── 이벤트 배선 ──
  var searchTimer = null;
  searchEl.addEventListener('input', function () {
    searchX.hidden = !searchEl.value;
    if (state.aiMode) return; // AI 모드는 Enter로만 실행 (API 절약)
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { setQuery(searchEl.value); render(); }, 160);
  });
  searchEl.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      if (state.aiMode) runAiSearch(); else if (isMobile()) searchEl.blur();   // 모바일: 키보드를 내려 결과를 보여 준다
    } else if (ev.key === 'Escape' && searchEl.value) {
      ev.preventDefault(); clearQuery();
    }
  });
  function clearQuery() {
    searchEl.value = '';
    setQuery('');
    state.aiRank = null;
    setAiNote('');
    render();
  }
  searchX.addEventListener('click', function () { clearQuery(); searchEl.focus(); });
  sortEl.addEventListener('change', function () { state.sort = sortEl.value; state.sortUser = true; render(); });
  yearsEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-year]'); if (!b) return;
    state.year = b.getAttribute('data-year'); render();
  });
  typesEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-type]'); if (!b) return;
    state.type = b.getAttribute('data-type'); render();
  });
  savedToggle.addEventListener('click', function () { state.saved = !state.saved; render(); });
  filterToggle.addEventListener('click', function () {
    var open = controlsEl.classList.toggle('rh-controls--open');
    filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  function clearAll() {
    searchEl.value = '';
    setQuery('');
    state.tags.clear(); state.year = 'all'; state.type = 'all'; state.saved = false; state.aiRank = null;
    state.sort = 'new'; state.sortUser = false;
    setAiNote('');
    render();
  }
  clearEl.addEventListener('click', clearAll);
  chipsEl.addEventListener('click', function (ev) {
    var c = ev.target.closest('.rh-chip'); if (!c) return;
    var kind = c.getAttribute('data-kind');
    if (kind === 'q') { clearQuery(); return; }
    if (kind === 'tag') state.tags.delete(c.getAttribute('data-val'));
    else if (kind === 'year') state.year = 'all';
    else if (kind === 'type') state.type = 'all';
    else if (kind === 'saved') state.saved = false;
    render();
  });
  emptyEl.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'clear') clearAll();
    else if (act === 'unsaved') { state.saved = false; render(); }
    else if (act === 'onlyq') { state.tags.clear(); state.year = 'all'; state.type = 'all'; state.saved = false; render(); }
  });
  tagbarEl.addEventListener('click', function (ev) {
    if (ev.target.closest('.rh-tag-more')) {
      showAllTags = !showAllTags;
      renderTagBar(); syncTagButtons();
      if (showAllTags && !isMobile()) tagFindEl.focus();
      return;
    }
    var b = ev.target.closest('.rh-tag-btn');
    if (b && !b.disabled) toggleTag(b.getAttribute('data-tag'));
  });
  tagFindEl.addEventListener('input', syncTagButtons);
  gridEl.addEventListener('click', function (ev) {
    var card = ev.target.closest('.rh-card'); if (!card) return;
    var rec = bySlug[card.getAttribute('data-slug')]; if (!rec) return;
    var mt = ev.target.closest('.rh-mini-tag');
    if (mt) { toggleTag(mt.getAttribute('data-tag')); return; }
    if (ev.target.closest('.rh-save')) { toggleSave(rec); return; }
    var link = ev.target.closest('.rh-card-link');
    if (link) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;   // 새 탭 열기는 브라우저에 맡긴다
      ev.preventDefault();
      openReader(rec);
    }
  });
  moreBtn.addEventListener('click', loadMore);
  if ('IntersectionObserver' in window) {
    // 끝에 가까워지면 다음 묶음을 미리 그린다 — 버튼은 관찰자가 없을 때의 대비책
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) loadMore();
    }, { rootMargin: '700px 0px' }).observe(moreEl);
    new IntersectionObserver(function (es) {
      controlsEl.classList.toggle('is-stuck', !es[0].isIntersecting && es[0].boundingClientRect.top < 0);
    }, { threshold: 0 }).observe(sentinelEl);
  }
  // 붙는 필터 바의 배경은 페이지 배경과 같아야 한다 — 테마(다크·라이트)가 바뀌면 다시 읽는다
  function syncBg() {
    var bg = getComputedStyle(document.body).backgroundColor;
    if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)') app.style.setProperty('--rh-bg', bg);
  }
  syncBg();
  if ('MutationObserver' in window) {
    new MutationObserver(function () { requestAnimationFrame(syncBg); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }

  // ── 로드 ──
  fetch('/assets/research-db.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (db) {
      META = db.meta || { tags: [], years: [] };
      var posts = db.posts || [];
      totalEl.textContent = (META.count || posts.length);
      // 글의 4분의 3 넘게 붙은 태그는 고르는 의미가 없다 — 태그바·카드에서 뺀다
      (META.tags || []).forEach(function (t) { if (posts.length && t.count / posts.length > 0.75) NOISE[t.name] = 1; });
      recs = posts.map(makeRec);
      recs.forEach(function (r) { bySlug[r.slug] = r; });
      renderYears();
      buildDots();
      var r0 = readUrl();
      renderTagBar();
      loadingEl.hidden = true;
      render({ keepUrl: true, keepScroll: true });
      if (r0.slug && bySlug[r0.slug]) openReader(bySlug[r0.slug], { fromUrl: true });
    })
    .catch(function (err) {
      console.error('research-db load error:', err);
      gridEl.textContent = '';
      emptyEl.hidden = false;
      emptyEl.innerHTML = '<p>리서치 데이터를 불러오지 못했다.</p><div class="rh-empty-acts"><button type="button" class="rh-btn rh-btn-primary" onclick="location.reload()">다시 시도</button></div>';
    });
})();
{% endraw %}
</script>
