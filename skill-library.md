---
layout: default
title: "스킬 라이브러리"
permalink: /skills/
description: "직접 만들고, 포크하고, 골라 쓰는 에이전트 스킬, 플러그인, MCP 모음."
---

<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap">
<style>
  /* ===== 스킬 라이브러리 — 리서치 허브와 같은 토큰·카드·읽기 패널, 얼굴은 작업 흐름 지도, 모든 셀렉터 #sl-app 스코프 ===== */
  #sl-app {
    --sl-card: #262c37;
    --sl-border: rgba(240,246,252,0.09);
    --sl-border-strong: rgba(240,246,252,0.18);
    --sl-text: #e6edf3;
    --sl-muted: #9aa4b2;
    --sl-faint: #7c8593;
    --sl-accent: #58a6ff;
    --sl-accent-ink: #0b1524;
    --sl-amber: #e6b84a;
    --sl-accent-soft: rgba(88,166,255,0.13);
    --sl-accent-line: rgba(88,166,255,0.42);
    --sl-chip: rgba(255,255,255,0.055);
    --sl-panel: rgba(255,255,255,0.03);
    --sl-shadow: 0 10px 30px rgba(2,8,20,0.4);
    --sl-a1: 230,184,74; --sl-a2: 241,143,165; --sl-a3: 157,140,255; --sl-a4: 108,184,255;
    --sl-mine: #e6b84a; --sl-fork: #a99bff; --sl-pick: #6cb8ff; --sl-spine-ink: #0b1524; --sl-card-hover: #2b3240;
    --sl-serif: 'Noto Serif KR', 'Nanum Myeongjo', 'Apple SD Gothic Neo', serif;
    --sl-mono: "SFMono-Regular", Consolas, Menlo, monospace;
    --sl-aurora: linear-gradient(90deg, rgba(var(--sl-a1),.95), rgba(var(--sl-a2),.8) 34%, rgba(var(--sl-a3),.8) 66%, rgba(var(--sl-a4),.95));

    max-width: 1180px;
    margin: 0 auto;
    padding: 1.6em 1.4em 4em;
    color: var(--sl-text);
    font-family: 'Pretendard Variable', Pretendard, -apple-system, "Segoe UI", "Malgun Gothic", sans-serif;
    word-break: keep-all;
    overflow-wrap: break-word;
  }
  /* 저자 CSS의 display 지정이 UA의 [hidden]을 이기므로 강제한다 */
  #sl-app [hidden] { display: none !important; }
  html[data-theme="light"] #sl-app {
    --sl-card: #ffffff;
    --sl-border: #e4e8ee;
    --sl-border-strong: #c8d1dc;
    --sl-text: #1f2328;
    --sl-muted: #57606a;
    --sl-faint: #828b96;
    --sl-accent: #0969da;
    --sl-accent-ink: #ffffff;
    --sl-amber: #a8781a;
    --sl-accent-soft: rgba(9,105,218,0.08);
    --sl-accent-line: rgba(9,105,218,0.35);
    --sl-chip: #eef1f5;
    --sl-panel: #f7f9fb;
    --sl-shadow: 0 10px 26px rgba(30,40,60,0.1);
    --sl-a1: 176,125,24; --sl-a2: 209,86,124; --sl-a3: 109,79,216; --sl-a4: 9,105,218;
    --sl-mine: #966a12; --sl-fork: #6d4fd8; --sl-pick: #0969da; --sl-spine-ink: #ffffff; --sl-card-hover: #f7f9fc;
  }

  #sl-app button, #sl-app input, #sl-app select { font-family: inherit; }
  #sl-app .sl-vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  #sl-app mark { background: rgba(var(--sl-a1), .3); color: inherit; border-radius: 3px; padding: 0 1px; }

  /* ── 머리 ── */
  #sl-app .sl-hero { padding: 1.4em 0 1.5em; border-bottom: 1px solid var(--sl-border); }
  #sl-app .sl-hero-row { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 14px 40px; }
  #sl-app .sl-hero h1 {
    font-family: var(--sl-serif); font-size: clamp(1.9rem, 3.4vw, 2.5rem); font-weight: 700;
    margin: 0 0 .5em; letter-spacing: -0.03em; line-height: 1.2; color: var(--sl-text); border: 0; padding: 0;
  }
  #sl-app .sl-sub { font-size: .98rem; color: var(--sl-muted); margin: 0; line-height: 1.75; max-width: 34em; text-wrap: pretty; }
  #sl-app .sl-sub b { color: var(--sl-text); font-weight: 700; font-variant-numeric: tabular-nums; }
  #sl-app .sl-key { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; margin: 0; font-size: .76rem; color: var(--sl-faint); }
  #sl-app .sl-key i { display: inline-block; width: 18px; height: 11px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; box-sizing: border-box; }
  #sl-app .sl-key .sl-mine i { background: var(--sl-mine); }
  #sl-app .sl-key .sl-fork i { border: 1.5px solid var(--sl-fork); }
  #sl-app .sl-key .sl-pick i { border: 1px solid var(--sl-border-strong); background: var(--sl-chip); }

  /* ── 작업 흐름 지도 — 일의 순서대로 놓은 칸, 이름표 하나가 스킬 하나 ── */
  #sl-app .sl-flow { position: relative; display: grid; gap: 0 26px; margin-top: 26px; }
  /* 단계를 꿰는 오로라 실 */
  #sl-app .sl-flow::before { content: ''; position: absolute; left: 0; right: 0; top: 13px; height: 2px; background: var(--sl-aurora); border-radius: 2px; }
  #sl-app .sl-stage { position: relative; min-width: 0; }
  #sl-app .sl-stage-head { position: relative; display: inline-flex; align-items: center; gap: 9px; height: 28px; margin: 0 0 14px; padding-right: 12px; background: var(--sl-bg, #252a34); }
  #sl-app .sl-stage-no {
    flex: none; width: 28px; height: 28px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;
    background: rgb(var(--n)); color: var(--sl-spine-ink); font-size: .8rem; font-weight: 800; font-variant-numeric: tabular-nums;
  }
  #sl-app .sl-stage-name { font-family: var(--sl-serif); font-size: 1.06rem; font-weight: 700; letter-spacing: -0.02em; color: var(--sl-text); white-space: nowrap; }
  #sl-app .sl-lane + .sl-lane { margin-top: 13px; }
  #sl-app .sl-lane-label {
    display: inline-block; margin: 0 0 6px; padding: 2px 0; background: none; border: 0; border-radius: 0; cursor: pointer;
    font-size: .74rem; line-height: 1.4; color: var(--sl-faint); white-space: nowrap; box-shadow: inset 0 -1px 0 transparent; transition: color .15s, box-shadow .15s;
  }
  #sl-app .sl-lane-label:hover { color: var(--sl-text); }
  #sl-app .sl-lane-label.is-on { color: var(--sl-text); font-weight: 700; box-shadow: inset 0 -2px 0 var(--sl-accent); }
  #sl-app .sl-tiles { display: flex; flex-wrap: wrap; gap: 6px; }
  #sl-app .sl-stage.is-slim .sl-tiles { flex-direction: column; align-items: flex-start; }
  #sl-app .sl-tile {
    max-width: 100%; margin: 0; padding: .4em .72em; box-sizing: border-box; cursor: pointer; text-align: left;
    background: var(--sl-chip); color: var(--sl-muted); border: 1px solid var(--sl-border); border-radius: 7px;
    font-size: .84rem; font-weight: 500; line-height: 1.35; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    transition: transform .14s cubic-bezier(.16,1,.3,1), opacity .2s, border-color .15s, color .15s;
  }
  #sl-app .sl-tile.sl-fork { background: none; color: var(--sl-text); border: 1.5px solid var(--sl-fork); font-weight: 600; }
  #sl-app .sl-tile.sl-fork.is-mod { background: color-mix(in srgb, var(--sl-fork) 22%, transparent); }
  #sl-app .sl-tile.sl-mine { background: var(--sl-mine); color: var(--sl-spine-ink); border-color: transparent; font-size: .95rem; font-weight: 700; padding: .42em .8em; }
  #sl-app .sl-tile:hover, #sl-app .sl-tile.is-on { transform: translateY(-2px); color: var(--sl-text); border-color: var(--sl-accent); }
  #sl-app .sl-tile.sl-mine:hover, #sl-app .sl-tile.sl-mine.is-on { color: var(--sl-spine-ink); border-color: transparent; filter: brightness(1.08); }
  #sl-app .sl-tile.is-off { opacity: .2; }
  #sl-app .sl-cap { margin: 18px 0 0; min-height: 1.6em; font-size: .88rem; line-height: 1.6; color: var(--sl-faint); }
  #sl-app .sl-cap b { color: var(--sl-text); font-weight: 700; margin-right: .6em; }
  #sl-app .sl-cap span { color: var(--sl-muted); }
  #sl-app .sl-cap small { margin-left: .7em; font-size: .92em; color: var(--sl-amber); font-variant-numeric: tabular-nums; }
  @media (hover: none) { #sl-app .sl-cap { display: none; } }

  /* ── 찾기 ── */
  #sl-app .sl-controls {
    position: sticky; top: 0; z-index: 20; background: var(--sl-bg, #252a34);
    margin: 1.1em -0.8em 0; padding: .7em .8em .6em;
  }
  #sl-app .sl-toolbar { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; }
  #sl-app .sl-search {
    flex: 1 1 260px; width: auto; min-width: 0; box-sizing: border-box; background: var(--sl-panel); color: var(--sl-text);
    border: 1px solid var(--sl-border-strong); border-radius: 10px;
    padding: .72em .95em; font-size: .98rem; margin: 0; box-shadow: none; outline: none;
  }
  #sl-app .sl-search::placeholder { color: var(--sl-faint); }
  #sl-app .sl-search:focus { border-color: var(--sl-accent); background: var(--sl-card); box-shadow: 0 0 0 3px var(--sl-accent-soft); }
  #sl-app .sl-seg { display: inline-flex; gap: 2px; padding-left: 12px; border-left: 1px solid var(--sl-border); }
  #sl-app .sl-seg button {
    background: none; border: 0; border-radius: 0; margin: 0; color: var(--sl-faint); font-size: .88rem; line-height: 1.5; padding: .5em .55em; cursor: pointer; white-space: nowrap;
    box-shadow: inset 0 -2px 0 transparent; transition: color .15s, box-shadow .15s;
  }
  #sl-app .sl-seg button:hover { color: var(--sl-text); }
  #sl-app .sl-seg button.is-on { color: var(--sl-text); font-weight: 700; box-shadow: inset 0 -2px 0 var(--sl-accent); }
  #sl-app .sl-status { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin: .6em 0 0; font-size: .86rem; color: var(--sl-muted); min-height: 1.8em; }
  #sl-app .sl-status b { color: var(--sl-accent); font-weight: 800; font-variant-numeric: tabular-nums; }
  #sl-app .sl-sits { display: flex; flex-wrap: wrap; gap: 2px 4px; margin-left: auto; }
  #sl-app .sl-sit { background: none; border: 0; border-radius: 6px; margin: 0; padding: .2em .5em; color: var(--sl-faint); font-size: .84rem; line-height: 1.5; cursor: pointer; }
  #sl-app .sl-sit::before { content: '#'; opacity: .6; }
  #sl-app .sl-sit:hover { color: var(--sl-accent); }
  #sl-app .sl-sit.is-on { color: var(--sl-accent); font-weight: 700; }
  #sl-app .sl-chip {
    display: inline-flex; gap: 6px; background: var(--sl-accent-soft); border: 1px solid var(--sl-accent-line); color: var(--sl-accent);
    font-size: .79rem; font-weight: 600; line-height: 1.5; padding: .2em .7em; margin: 0; border-radius: 999px; cursor: pointer;
  }

  /* ── 선반 ── */
  #sl-app .sl-shelf { margin-top: 1.7em; }
  #sl-app .sl-shelf ~ .sl-shelf { margin-top: 2.8em; }
  #sl-app .sl-shelf-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: .3em .9em; margin-bottom: 1em; }
  #sl-app .sl-shelf-head h2, #sl-app .sl-shelf-head h3 {
    font-family: var(--sl-serif); font-size: 1.32rem; font-weight: 700; margin: 0; padding: 0; border: 0;
    color: var(--sl-text); letter-spacing: -0.02em;
  }
  #sl-app .sl-shelf-head h3 { font-size: 1.08rem; }
  #sl-app .sl-shelf-head span { font-family: 'Pretendard Variable', Pretendard, sans-serif; color: var(--c); font-size: .82em; margin-left: .4em; font-variant-numeric: tabular-nums; }
  #sl-app .sl-shelf-head p { margin: 0; font-size: .88rem; color: var(--sl-faint); }
  #sl-app .sl-forks { margin-top: 1.9em; }
  #sl-app .sl-grid { display: grid; gap: 14px; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); }

  #sl-app .sl-card {
    position: relative; overflow: hidden; display: flex; flex-direction: column;
    background: var(--sl-card); border: 1px solid var(--sl-border); border-radius: 10px;
    padding: 17px 20px 15px; transition: border-color .18s, background .18s;
  }
  #sl-app .sl-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: var(--sl-aurora); opacity: 0; transition: opacity .22s; pointer-events: none;
  }
  #sl-app .sl-card:hover { border-color: var(--sl-border-strong); background: var(--sl-card-hover); }
  #sl-app .sl-card:hover::before, #sl-app .sl-card.is-on::before { opacity: 1; }
  #sl-app .sl-card.is-on { border-color: var(--sl-accent-line); }
  #sl-app .sl-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; font-size: .76rem; color: var(--sl-faint); margin: 0 0 9px; }
  #sl-app .sl-kind { font-size: .7rem; font-weight: 700; padding: 1.5px 7px; border-radius: 5px; background: var(--sl-accent-soft); color: var(--sl-accent); }
  #sl-app .sl-flag { font-size: .7rem; font-weight: 600; padding: 1px 7px; border-radius: 5px; border: 1px solid var(--sl-border-strong); }
  #sl-app .sl-title { font-family: var(--sl-serif); font-size: 1.1rem; font-weight: 700; line-height: 1.45; margin: 0 0 8px; letter-spacing: -0.02em; }
  #sl-app .sl-link, #sl-app .sl-link:visited { color: var(--sl-text); text-decoration: none; transition: color .15s; }
  #sl-app .sl-link::after { content: ''; position: absolute; inset: 0; }
  #sl-app .sl-link:focus-visible { outline: none; }
  #sl-app .sl-card:has(.sl-link:focus-visible) { outline: 2px solid var(--sl-accent); outline-offset: 2px; }
  #sl-app .sl-card:hover .sl-link { color: var(--sl-accent); }
  #sl-app .sl-note {
    font-size: .89rem; color: var(--sl-muted); line-height: 1.64; margin: 0 0 13px;
    display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
  }
  #sl-app .sl-foot-row { display: flex; align-items: baseline; gap: 12px; margin-top: auto; font-size: .78rem; color: var(--sl-faint); font-variant-numeric: tabular-nums; }
  #sl-app .sl-foot-row .sl-by { margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  #sl-app .sl-star { color: var(--sl-amber); font-weight: 700; }
  #sl-app .sl-up { color: var(--sl-accent); }

  /* ── 틸더스 순위 — 막대가 하이프 ── */
  #sl-app .sl-rank { list-style: none; margin: 0; padding: 0; }
  #sl-app .sl-rank li {
    display: grid; grid-template-columns: 1.6em minmax(0, 1fr) minmax(90px, 26%) 5.2em; gap: 0 16px; align-items: center;
    padding: .72em 0; margin: 0; border-top: 1px solid var(--sl-border); font-size: .84rem; color: var(--sl-faint); font-variant-numeric: tabular-nums;
  }
  #sl-app .sl-rank .sl-no { font-weight: 700; color: var(--sl-muted); }
  #sl-app .sl-rank a, #sl-app .sl-rank a:visited { color: var(--sl-text); text-decoration: none; font-weight: 600; font-size: .95rem; line-height: 1.45; }
  #sl-app .sl-rank a:hover { color: var(--sl-accent); }
  #sl-app .sl-rank small { display: block; font-size: .78rem; margin-top: .1em; }
  #sl-app .sl-hype { display: flex; align-items: center; gap: 9px; }
  #sl-app .sl-hype i { display: block; height: 9px; border-radius: 2px; background: var(--sl-accent); flex: none; width: calc((100% - 32px) * var(--w)); }
  #sl-app .sl-hype b { color: var(--sl-text); font-weight: 700; }
  #sl-app .sl-shelf-head a, #sl-app .sl-shelf-head a:visited { color: var(--sl-muted); text-decoration: underline; text-underline-offset: 3px; }

  #sl-app .sl-empty { color: var(--sl-muted); text-align: center; padding: 3em 1em; margin-top: 1.7em; border: 1px dashed var(--sl-border-strong); border-radius: 10px; }
  #sl-app .sl-foot { margin-top: 2.8em; padding-top: 1.1em; border-top: 1px solid var(--sl-border); font-size: .86rem; color: var(--sl-faint); line-height: 1.8; }
  #sl-app .sl-foot p { margin: 0 0 .3em; }
  #sl-app .sl-foot a, #sl-app .sl-foot a:visited { color: var(--sl-accent); text-decoration: none; }
  #sl-app .sl-foot a:hover { text-decoration: underline; }

  /* ── 읽기 패널 (모바일은 전체 화면) ── */
  #sl-app .sl-reader { position: fixed; inset: 0; z-index: 1200; display: flex; justify-content: flex-end; }
  #sl-app .sl-backdrop { position: absolute; inset: 0; background: rgba(4,8,16,.58); opacity: 0; transition: opacity .2s; }
  #sl-app .sl-panel {
    position: relative; width: min(620px, 94vw); height: 100vh; height: 100dvh; background: var(--sl-card);
    border-left: 1px solid var(--sl-border-strong); box-shadow: -18px 0 40px rgba(2,8,20,.35);
    display: flex; flex-direction: column; outline: none;
    transform: translateX(28px); opacity: 0; transition: transform .24s cubic-bezier(.16,1,.3,1), opacity .2s;
  }
  #sl-app .sl-reader.is-in .sl-backdrop { opacity: 1; }
  #sl-app .sl-reader.is-in .sl-panel { transform: none; opacity: 1; }
  #sl-app .sl-bar { display: flex; align-items: center; gap: 6px; flex: none; padding: 9px 12px; border-bottom: 1px solid var(--sl-border); }
  #sl-app .sl-pos { font-size: .8rem; color: var(--sl-faint); font-variant-numeric: tabular-nums; margin: 0 auto 0 6px; }
  #sl-app .sl-ibtn {
    display: inline-flex; align-items: center; justify-content: center; min-width: 40px; height: 40px; padding: 0 9px; margin: 0; box-sizing: border-box;
    background: none; border: 0; border-radius: 10px; color: var(--sl-muted); font-size: .84rem; font-weight: 600; cursor: pointer;
  }
  #sl-app .sl-ibtn:hover { color: var(--sl-text); background: var(--sl-chip); }
  #sl-app .sl-ibtn:disabled { opacity: .3; cursor: default; background: none; }
  #sl-app .sl-scroll { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; padding: 24px 30px 44px; }
  #sl-app .sl-panel h2 { font-family: var(--sl-serif); font-size: clamp(1.4rem, 2.4vw, 1.75rem); font-weight: 700; line-height: 1.35; letter-spacing: -0.025em; margin: 0 0 4px; padding: 0; border: 0; color: var(--sl-text); }
  #sl-app .sl-repo { font-family: var(--sl-mono); font-size: .8rem; color: var(--sl-faint); margin: 0 0 14px; word-break: break-all; }
  #sl-app .sl-lede { font-size: 1rem; color: var(--sl-text); line-height: 1.8; margin: 0 0 18px; }
  #sl-app .sl-actions { display: flex; flex-wrap: wrap; gap: 8px; }
  #sl-app .sl-btn, #sl-app .sl-btn:visited {
    display: inline-flex; align-items: center; cursor: pointer; font-size: .86rem; font-weight: 700; line-height: 1.4; text-decoration: none;
    border-radius: 999px; padding: .55em 1.1em; margin: 0; border: 1px solid var(--sl-accent); background: var(--sl-accent); color: var(--sl-accent-ink);
  }
  #sl-app .sl-btn:hover { filter: brightness(1.08); }
  #sl-app .sl-btn.sl-ghost, #sl-app .sl-btn.sl-ghost:visited { background: none; border-color: var(--sl-border-strong); color: var(--sl-muted); }
  #sl-app .sl-btn.sl-ghost:hover { color: var(--sl-text); border-color: var(--sl-accent); filter: none; }
  #sl-app .sl-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 12px 18px; margin: 22px 0 0; padding: 15px 0; border-top: 1px solid var(--sl-border); border-bottom: 1px solid var(--sl-border); }
  #sl-app .sl-facts div { min-width: 0; }
  #sl-app .sl-facts dt { font-size: .74rem; font-weight: 500; color: var(--sl-faint); margin: 0; }
  #sl-app .sl-facts dd { font-size: .95rem; font-weight: 600; color: var(--sl-text); margin: 2px 0 0; font-variant-numeric: tabular-nums; }
  #sl-app .sl-facts dd small { display: block; font-size: .78rem; font-weight: 500; color: var(--sl-accent); }
  #sl-app .sl-sec { margin-top: 24px; }
  #sl-app .sl-sec h3 { font-family: var(--sl-serif); font-size: 1.04rem; font-weight: 700; margin: 0 0 7px; padding: 0; color: var(--sl-text); }
  #sl-app .sl-sec p { font-size: .95rem; line-height: 1.8; margin: 0; color: var(--sl-muted); }
  #sl-app .sl-sec p a, #sl-app .sl-sec p a:visited { color: var(--sl-accent); }
  #sl-app .sl-sec ul { margin: 0; padding: 0 0 0 1.15em; font-size: .95rem; line-height: 1.7; color: var(--sl-muted); }
  #sl-app .sl-sec li { margin: 0 0 5px; }
  #sl-app .sl-sec code { display: block; margin: 0 0 11px; padding: 9px 12px; font-size: .84rem; line-height: 1.5; color: var(--sl-text); background: transparent; border: 1px solid var(--sl-border-strong); border-radius: 6px; overflow-wrap: anywhere; }
  #sl-app .sl-sec code span { display: block; padding-left: 1.4em; text-indent: -1.4em; }
  #sl-app .sl-sec code span + span { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--sl-border); }
  #sl-app .sl-sec p + code { margin-top: 9px; }
  #sl-app .sl-sec figure { display: block; margin: 14px 0 0; }
  #sl-app .sl-sec figure img { display: block; width: 100%; height: auto; border: 1px solid var(--sl-border); }
  #sl-app .sl-sec figcaption { margin: 7px 0 0; font-size: .82rem; line-height: 1.6; color: var(--sl-muted); }
  #sl-app .sl-near { display: grid; gap: 0; }
  #sl-app .sl-near button {
    --c: var(--sl-pick);
    display: flex; align-items: center; gap: 11px; width: 100%; margin: 0; padding: 10px 2px; background: none; border: 0; border-top: 1px solid var(--sl-border); border-radius: 0;
    color: var(--sl-text); font-size: .92rem; font-weight: 600; line-height: 1.4; text-align: left; cursor: pointer;
  }
  #sl-app .sl-near button.sl-mine { --c: var(--sl-mine); }
  #sl-app .sl-near button.sl-fork { --c: var(--sl-fork); }
  #sl-app .sl-near i { width: 7px; height: 18px; border-radius: 2px; background: var(--c); flex: none; }
  #sl-app .sl-near small { margin-left: auto; color: var(--sl-faint); font-weight: 500; font-variant-numeric: tabular-nums; white-space: nowrap; }
  #sl-app .sl-near button:hover { color: var(--sl-accent); }

  #sl-app button:focus:not(:focus-visible) { outline: none; }
  #sl-app button:focus-visible, #sl-app .sl-btn:focus-visible { outline: 2px solid var(--sl-accent); outline-offset: 2px; }

  /* 좁은 화면에서는 실이 세로로 서고 단계가 아래로 쌓인다 */
  @media (max-width: 860px) {
    #sl-app .sl-flow { grid-template-columns: minmax(0, 1fr) !important; gap: 20px 0; }
    #sl-app .sl-flow::before { left: 13px; right: auto; top: 0; bottom: 0; width: 2px; height: auto; background: linear-gradient(180deg, rgba(var(--sl-a1),.95), rgba(var(--sl-a2),.8) 34%, rgba(var(--sl-a3),.8) 66%, rgba(var(--sl-a4),.95)); }
    #sl-app .sl-stage-head { background: none; margin-bottom: 10px; }
    #sl-app .sl-stage-no { box-shadow: 0 0 0 4px var(--sl-bg, #252a34); }
    #sl-app .sl-lane { padding-left: 40px; }
    #sl-app .sl-stage.is-slim .sl-tiles { flex-direction: row; }
  }
  @media (max-width: 600px) {
    #sl-app { padding: 1em .9em 3.5em; }
    #sl-app .sl-hero { padding: .6em 0 1.1em; }
    #sl-app .sl-hero h1 { font-size: 1.6rem; }
    #sl-app .sl-sub { font-size: .92rem; }
    #sl-app .sl-flow { margin-top: 18px; }
    #sl-app .sl-sits { margin-left: 0; flex-basis: 100%; }
    #sl-app .sl-controls { margin: .6em -.9em 0; padding: .6em .9em; }
    #sl-app .sl-search { flex-basis: 100%; font-size: 16px; }
    #sl-app .sl-seg { padding-left: 0; border-left: 0; }
    #sl-app .sl-grid { grid-template-columns: 1fr; }
    #sl-app .sl-rank li { grid-template-columns: 1.4em minmax(0, 1fr); gap: 6px 10px; }
    #sl-app .sl-rank .sl-hype { grid-column: 2; }
    #sl-app .sl-rank .sl-rstar { grid-column: 2; display: none; }
    #sl-app .sl-panel { width: 100vw; border-left: 0; }
    #sl-app .sl-scroll { padding: 20px 20px 40px; }
  }
  @media (prefers-reduced-motion: reduce) { #sl-app * { transition: none !important; } }
</style>

<div id="sl-app">
  <header class="sl-hero">
    <div class="sl-hero-row">
      <div>
        <h1>스킬 라이브러리</h1>
        <p class="sl-sub">직접 만들고, 포크하고, 골라 쓰는 에이전트 스킬 <b id="sl-total">…</b>개.</p>
      </div>
      <p class="sl-key" aria-hidden="true">
        <span class="sl-mine"><i></i>직접 만든 것</span><span class="sl-fork"><i></i>포크해 둔 것</span><span class="sl-pick"><i></i>써 보고 고른 것</span>
      </p>
    </div>
    <div class="sl-flow" id="sl-flow" role="group" aria-label="일의 순서대로 놓은 스킬 지도"></div>
    <p class="sl-cap" id="sl-cap" aria-hidden="true"></p>
  </header>

  <div class="sl-controls">
    <div class="sl-toolbar">
      <label class="sl-vh" for="sl-search">스킬 찾기</label>
      <input id="sl-search" class="sl-search" type="search" placeholder="이름, 설명, 쓰는 상황으로 찾기" autocomplete="off" enterkeyhint="search">
      <div class="sl-seg" id="sl-groups" role="group" aria-label="선반">
        <button type="button" data-group="" class="is-on" aria-pressed="true">전체</button>
        <button type="button" data-group="mine" aria-pressed="false">직접 만든 것</button>
        <button type="button" data-group="fork" aria-pressed="false">포크</button>
        <button type="button" data-group="pick" aria-pressed="false">고른 것</button>
      </div>
    </div>
    <div class="sl-status"><span id="sl-count" role="status" aria-live="polite"></span><button type="button" class="sl-chip" id="sl-chip" hidden></button><span class="sl-sits" id="sl-sits" role="group" aria-label="쓰는 상황으로 찾기"></span></div>
  </div>

  <section class="sl-shelf" id="sl-shelf-own">
    <div class="sl-mine" id="sl-box-mine">
      <div class="sl-shelf-head"><h2>직접 만든 것<span id="sl-c-mine"></span></h2></div>
      <div id="sl-grid-mine" class="sl-grid"></div>
    </div>
    <div class="sl-forks sl-fork" id="sl-box-fork">
      <div class="sl-shelf-head"><h3>포크해 둔 것<span id="sl-c-fork"></span></h3><p>별 수는 원본 기준</p></div>
      <div id="sl-grid-fork" class="sl-grid"></div>
    </div>
  </section>

  <section class="sl-shelf sl-pick" id="sl-box-pick">
    <div class="sl-shelf-head"><h2>써 보고 고른 것<span id="sl-c-pick"></span></h2></div>
    <div id="sl-grid-pick" class="sl-grid"></div>
  </section>

  <div id="sl-empty" class="sl-empty" hidden>맞는 항목이 없습니다.</div>

  <section class="sl-shelf" id="sl-shelf-tu" hidden>
    <div class="sl-shelf-head"><h2>틸더스에서 뜨는 것</h2><p id="sl-tu-sub"></p></div>
    <ol id="sl-rank" class="sl-rank"></ol>
  </section>

  <footer class="sl-foot">
    <p id="sl-date"></p>
    <p>설치 전에 라이선스와 요구 권한을 확인하세요.</p>
  </footer>

  <div class="sl-reader" id="sl-reader" hidden>
    <div class="sl-backdrop" id="sl-backdrop"></div>
    <aside class="sl-panel" id="sl-panel" role="dialog" aria-modal="true" aria-labelledby="sl-p-title" tabindex="-1">
      <div class="sl-bar">
        <button type="button" class="sl-ibtn" id="sl-close" aria-label="닫기 (Esc)" title="닫기 (Esc)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
        <span class="sl-pos" id="sl-pos"></span>
        <button type="button" class="sl-ibtn" id="sl-prev" aria-label="이전 스킬 (←)" title="이전 스킬 (←)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
        <button type="button" class="sl-ibtn" id="sl-next" aria-label="다음 스킬 (→)" title="다음 스킬 (→)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      </div>
      <div class="sl-scroll" id="sl-scroll"></div>
    </aside>
  </div>
</div>

{% raw %}
<script>
(function () {
  var app = document.getElementById('sl-app');
  if (!app) return;
  var $ = function (id) { return document.getElementById(id); };
  var GROUPS = ['mine', 'fork', 'pick'];
  var DATA = [], VIEW = [], BY = {}, TU = null, CATS = [], FLOW = [], KINDS = {}, GEN = '';
  var CAP0 = '이름표에 올리면 쓰는 상황이 보입니다.';
  var cat = '', group = '', query = '', current = null, pushed = false, lastFocus = null;
  var STALE_DAYS = 180;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // 링크는 https 절대 주소나 사이트 내부 경로만 허용한다
  function href(u) { return /^(https:\/\/|\/(?!\/))/.test(u || '') ? esc(u) : '#'; }
  function hl(s) {
    s = String(s == null ? '' : s);
    var i = query ? s.toLowerCase().indexOf(query) : -1;
    return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.substr(i, query.length)) + '</mark>' + esc(s.slice(i + query.length));
  }
  function known(n) { return typeof n === 'number'; }
  function stars(n) {
    if (n < 1000) return String(n);
    if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return Math.round(n / 1000) + 'k';
  }
  function owner(p) { return String(p.fork_of || p.repo).split('/')[0]; }
  function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }
  function flagOf(p) {
    if (p.archived) return '보관됨';
    // 포크는 내가 맞춰 둔 날짜라 원본이 멈췄다는 뜻이 아니다
    if (!p.fork_of && p.pushed_at && GEN && daysBetween(p.pushed_at, GEN) > STALE_DAYS) return '갱신 뜸';
    return '';
  }
  function metaHTML(p) {
    var f = flagOf(p);
    return '<span class="sl-kind">' + esc(KINDS[p.kind] || p.kind) + '</span><span>' + esc(p.category) + '</span>' +
      (f ? '<span class="sl-flag">' + f + '</span>' : '');
  }
  // 손대지 않은 포크는 떠 둔 때에 멈춰 있으므로 원본을 먼저 안내한다
  function forkFirst(p) { return !p.fork_of || !!p.fork_note || !!p.fork_keep; }
  function originUrl(p) { return p.fork_of_url || 'https://github.com/' + p.fork_of; }
  function linkOf(p) { return p ? '?s=' + encodeURIComponent(p.repo) : location.pathname; }

  // ── 작업 흐름 지도 ──
  function tileHTML(p) {
    return '<button type="button" class="sl-tile sl-' + p.group + (p.fork_note ? ' is-mod' : '') + '" data-open="' + esc(p.repo) + '">' + esc(p.title) + '</button>';
  }
  function buildFlow() {
    var used = {}, cols = [];
    var stages = FLOW.map(function (st) { return { name: st.name, cats: (st.categories || []).filter(function (c) { used[c] = 1; return true; }) }; });
    var rest = CATS.filter(function (c) { return !used[c]; });           // 단계에 안 넣은 분류도 빠뜨리지 않는다
    if (rest.length) stages.push({ name: FLOW.length ? '그 밖' : '전체', cats: rest });
    $('sl-flow').innerHTML = stages.map(function (st, i) {
      var n = 0;
      var lanes = st.cats.map(function (c) {
        var list = DATA.filter(function (p) { return p.category === c; });
        if (!list.length) return '';
        n += list.length;
        return '<div class="sl-lane"><button type="button" class="sl-lane-label" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + '</button>' +
          '<div class="sl-tiles">' + list.map(tileHTML).join('') + '</div></div>';
      }).join('');
      if (!n) return '';
      var slim = n <= 4;                          // 몇 개 안 되는 단계는 이름이 잘리지 않을 만큼만 차지한다
      cols.push(slim ? 'max-content' : 'minmax(0, ' + n + 'fr)');
      return '<section class="sl-stage' + (slim ? ' is-slim' : '') + '" style="--n:var(--sl-a' + ((cols.length - 1) % 4 + 1) + ')"><h2 class="sl-stage-head"><span class="sl-stage-no">' + cols.length +
        '</span><span class="sl-stage-name">' + esc(st.name) + '</span></h2>' + lanes + '</section>';
    }).join('');
    $('sl-flow').style.gridTemplateColumns = cols.join(' ');
  }
  function syncFlow() {
    app.querySelectorAll('.sl-tile').forEach(function (b) {
      var p = BY[b.getAttribute('data-open')];
      b.classList.toggle('is-off', VIEW.indexOf(p) < 0);
      b.classList.toggle('is-on', p === current);
    });
    app.querySelectorAll('.sl-lane-label').forEach(function (b) {
      var on = b.getAttribute('data-cat') === cat;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
    app.querySelectorAll('.sl-sit').forEach(function (b) {
      var on = b.getAttribute('data-q').toLowerCase() === query;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
  }
  // 이름표에 올리면 지도 아래 한 줄에 쓰는 상황이 뜬다
  function cap(p) {
    $('sl-cap').innerHTML = p ? '<b>' + esc(p.title) + '</b><span>' + esc(p.use || p.note) + '</span>' + (known(p.stars) ? '<small>★ ' + stars(p.stars) + '</small>' : '') : CAP0;
  }
  function hay(p) { return [p.title, p.repo, p.fork_of, p.note, p.use, p.category, KINDS[p.kind]].join(' ').toLowerCase(); }
  function buildSits(list) {
    $('sl-sits').innerHTML = list.filter(function (q) {
      q = String(q).toLowerCase();
      return DATA.some(function (p) { return hay(p).indexOf(q) !== -1; });
    }).map(function (q) { return '<button type="button" class="sl-sit" aria-pressed="false" data-q="' + esc(q) + '">' + esc(q) + '</button>'; }).join('');
  }

  // ── 카드 ──
  function cardHTML(p) {
    return '<article class="sl-card' + (p === current ? ' is-on' : '') + '" data-repo="' + esc(p.repo) + '">' +
      '<div class="sl-meta">' + metaHTML(p) + '</div>' +
      '<h3 class="sl-title"><a class="sl-link" href="' + linkOf(p) + '" data-open="' + esc(p.repo) + '">' + hl(p.title) + '</a></h3>' +
      '<p class="sl-note">' + hl(p.note) + '</p>' +
      '<div class="sl-foot-row">' + (known(p.stars) ? '<span class="sl-star">★ ' + stars(p.stars) + '</span>' : '') +
        (p.pushed_at && !p.fork_of ? '<span>' + esc(p.pushed_at.slice(0, 7).replace('-', '.')) + ' 갱신</span>' : '') +
        '<span class="sl-by">' + (p.fork_of ? (p.fork_note ? '고쳐 씀, 원본 ' : '원본 ') : '') + esc(owner(p)) + '</span></div></article>';
  }
  function matches(p) {
    if (cat && p.category !== cat) return false;
    if (group && p.group !== group) return false;
    if (!query) return true;
    return hay(p).indexOf(query) !== -1;
  }
  function render() {
    VIEW = [];
    GROUPS.forEach(function (g) {
      var list = DATA.filter(function (p) { return p.group === g && matches(p); });
      VIEW = VIEW.concat(list);
      $('sl-grid-' + g).innerHTML = list.map(cardHTML).join('');
      $('sl-c-' + g).textContent = list.length;
      $('sl-box-' + g).hidden = !list.length;
    });
    $('sl-shelf-own').hidden = $('sl-box-mine').hidden && $('sl-box-fork').hidden;
    $('sl-empty').hidden = VIEW.length > 0;
    $('sl-count').innerHTML = '<b>' + VIEW.length + '</b>개';
    $('sl-chip').hidden = !cat;
    $('sl-chip').innerHTML = esc(cat) + '<span aria-hidden="true">×</span>';
    $('sl-chip').setAttribute('aria-label', cat + ' 분류 풀기');
    app.querySelectorAll('#sl-groups button').forEach(function (b) {
      var on = b.getAttribute('data-group') === group;
      b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on);
    });
    // 틸더스 순위는 내 목록과 분류 체계가 달라, 걸러 보는 동안에는 숨긴다
    $('sl-shelf-tu').hidden = !!(query || cat || group) || !(TU && TU.items && TU.items.length);
    syncFlow();
  }

  function renderTuilders(page) {
    if (!TU || !TU.items || !TU.items.length) return;
    var max = Math.max.apply(null, TU.items.map(function (t) { return Number(t.hype) || 0; })) || 1;
    $('sl-tu-sub').innerHTML = '<a href="' + href(page) + '" target="_blank" rel="noopener">틸더스 애셋·스킬</a> 하이프 순, ' + esc(String(TU.fetched_at).replace(/-/g, '.')) + ' 기준';
    $('sl-rank').innerHTML = TU.items.map(function (t, i) {
      return '<li><span class="sl-no">' + (i + 1) + '</span>' +
        '<span><a href="' + href(t.url) + '" target="_blank" rel="noopener">' + esc(t.title) + '</a><small>' + esc(t.kind_name) + '</small></span>' +
        '<span class="sl-hype"><i style="--w:' + ((Number(t.hype) || 0) / max).toFixed(3) + '"></i><b><span class="sl-vh">하이프 </span>' + esc(t.hype) + '</b></span>' +
        '<span class="sl-rstar">★ ' + stars(Number(t.stars) || 0) + '</span></li>';
    }).join('');
  }

  // ── 읽기 패널 ──
  function fact(k, v) { return v ? '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>' : ''; }
  function detailHTML(d) {
    return '<section class="sl-sec"><h3>' + esc(d.title) + '</h3>' + (d.text ? '<p>' + esc(d.text) + '</p>' : '') + (d.code ? '<code>' + d.code.split('\n').map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('\n') + '</code>' : '') +
      (d.list ? '<ul>' + d.list.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      (d.image ? '<figure><img src="' + href(d.image.src) + '" alt="' + esc(d.image.alt) + '" loading="lazy">' + (d.image.caption ? '<figcaption>' + esc(d.image.caption) + '</figcaption>' : '') + '</figure>' : '') + '</section>';
  }
  function fill(p) {
    var up = known(p.stars) && known(p.stars_base) ? p.stars - p.stars_base : 0;
    var near = DATA.filter(function (q) { return q.category === p.category && q !== p; });
    var ghost = function (on) { return '<a class="sl-btn' + (on ? '' : ' sl-ghost') + '" target="_blank" rel="noopener" href="'; };
    var mineA = ghost(forkFirst(p)) + href(p.url) + '">내 포크 보기</a>', origA = p.fork_of ? ghost(!forkFirst(p)) + href(originUrl(p)) + '">원본 보기</a>' : '';
    $('sl-scroll').innerHTML =
      '<div class="sl-meta">' + metaHTML(p) + '</div><h2 id="sl-p-title">' + esc(p.title) + '</h2>' +
      '<p class="sl-repo">' + esc(p.repo) + '</p><p class="sl-lede">' + esc(p.note) + '</p>' +
      '<div class="sl-actions">' + (p.fork_of ? (forkFirst(p) ? mineA + origA : origA + mineA) : '<a class="sl-btn" href="' + href(p.url) + '" target="_blank" rel="noopener">GitHub에서 보기</a>') +
        '<button type="button" class="sl-btn sl-ghost" data-copy="' + esc(forkFirst(p) ? p.url : originUrl(p)) + '">주소 복사</button>' +
        (p.links || []).map(function (l) { return '<a class="sl-btn sl-ghost" href="' + href(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join('') + '</div>' +
      '<dl class="sl-facts">' +
        fact(p.fork_of ? '원본의 별' : '별', known(p.stars) ? p.stars.toLocaleString('ko-KR') + (up > 0 ? '<small>' + esc(String(p.stars_base_date).slice(5).replace('-', '.')) + ' 이후 +' + up.toLocaleString('ko-KR') + '</small>' : '') : '') +
        fact('만든 사람', esc(owner(p))) + fact('라이선스', esc(p.license)) + fact('언어', esc(p.language)) +
        fact(p.fork_of ? '포크 기준' : '마지막 갱신', esc(String(p.pushed_at || '').replace(/-/g, '.'))) + '</dl>' +
      (p.use ? '<section class="sl-sec"><h3>이럴 때 씁니다</h3><p>' + esc(p.use) + '</p></section>' : '') +
      (p.fork_of ? '<section class="sl-sec"><h3>내 포크</h3><p>' + (p.fork_note || p.fork_keep ? esc(p.fork_note || p.fork_keep) : '고치지 않은 사본입니다. 최신판은 원본에 있습니다.') + '</p></section>' : '') +
      (p.detail || []).map(detailHTML).join('') +
      (p.caution ? '<section class="sl-sec"><h3>알아 둘 점</h3><p>' + esc(p.caution) + '</p></section>' : '') +
      (p.post ? '<section class="sl-sec"><h3>이 블로그에서 다룬 글</h3><p><a href="' + href(p.post.url) + '">' + esc(p.post.title) + '</a></p></section>' : '') +
      (near.length ? '<section class="sl-sec"><h3>같은 칸에 꽂힌 스킬</h3><div class="sl-near">' + near.map(function (q) {
        return '<button type="button" class="sl-' + q.group + '" data-open="' + esc(q.repo) + '"><i></i>' + esc(q.title) + (known(q.stars) ? '<small>★ ' + stars(q.stars) + '</small>' : '') + '</button>';
      }).join('') + '</div></section>' : '');
    var i = VIEW.indexOf(p);
    $('sl-pos').textContent = i >= 0 ? (i + 1) + ' / ' + VIEW.length : '';
    $('sl-prev').disabled = i <= 0;
    $('sl-next').disabled = i < 0 || i >= VIEW.length - 1;
    $('sl-scroll').scrollTop = 0;
  }
  function lockScroll(on) {
    var de = document.documentElement, sw = window.innerWidth - de.clientWidth;
    de.style.overflow = on ? 'hidden' : '';
    document.body.style.paddingRight = on && sw > 0 ? sw + 'px' : '';
  }
  function mark() {
    app.querySelectorAll('.sl-card').forEach(function (c) { c.classList.toggle('is-on', !!current && c.getAttribute('data-repo') === current.repo); });
    syncFlow();
  }
  function open(p, fromUrl) {
    var was = !$('sl-reader').hidden;
    if (!was) lastFocus = document.activeElement;
    current = p; fill(p); mark();
    if (!was) {
      $('sl-reader').hidden = false; lockScroll(true);
      requestAnimationFrame(function () { requestAnimationFrame(function () { $('sl-reader').classList.add('is-in'); }); });
    }
    $('sl-panel').focus({ preventScroll: true });
    if (fromUrl) return;
    if (was) history.replaceState(history.state, '', linkOf(p));
    else { history.pushState({ slReader: 1 }, '', linkOf(p)); pushed = true; }
  }
  function close(fromUrl) {
    if ($('sl-reader').hidden) return;
    $('sl-reader').classList.remove('is-in'); $('sl-reader').hidden = true; lockScroll(false);
    current = null; mark();
    if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    if (fromUrl) { pushed = false; return; }
    if (pushed) { pushed = false; history.back(); } else history.replaceState(history.state, '', linkOf(null));
  }
  function step(d) { var i = VIEW.indexOf(current); if (i >= 0 && VIEW[i + d]) open(VIEW[i + d]); }
  function fromUrl() { return BY[new URLSearchParams(location.search).get('s') || '']; }

  function copyText(txt, done) {
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  }

  app.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('[data-open]'))) {
      if (b.tagName === 'A' && (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button)) return;
      ev.preventDefault(); open(BY[b.getAttribute('data-open')]); return;
    }
    if ((b = t.closest('.sl-lane-label'))) { var c = b.getAttribute('data-cat'); cat = c === cat ? '' : c; render(); return; }
    if (t.closest('#sl-chip')) { cat = ''; render(); $('sl-search').focus({ preventScroll: true }); return; }
    if ((b = t.closest('.sl-sit'))) {
      var q = b.getAttribute('data-q'); $('sl-search').value = q.toLowerCase() === query ? '' : q;
      query = $('sl-search').value.trim().toLowerCase(); render(); return;
    }
    if ((b = t.closest('#sl-groups button'))) { group = b.getAttribute('data-group'); render(); return; }
    if ((b = t.closest('[data-copy]'))) copyText(b.getAttribute('data-copy'), function () {
      b.textContent = '복사됨'; setTimeout(function () { b.textContent = '주소 복사'; }, 1400);
    });
  });
  $('sl-search').addEventListener('input', function () { query = this.value.trim().toLowerCase(); render(); });
  var flow = $('sl-flow');
  flow.addEventListener('mouseover', function (ev) { var b = ev.target.closest('.sl-tile'); cap(b ? BY[b.getAttribute('data-open')] : null); });
  flow.addEventListener('mouseleave', function () { cap(null); });
  flow.addEventListener('focusin', function (ev) { var b = ev.target.closest('.sl-tile'); cap(b ? BY[b.getAttribute('data-open')] : null); });
  $('sl-close').addEventListener('click', function () { close(); });
  $('sl-backdrop').addEventListener('click', function () { close(); });
  $('sl-prev').addEventListener('click', function () { step(-1); });
  $('sl-next').addEventListener('click', function () { step(1); });
  document.addEventListener('keydown', function (ev) {
    if ($('sl-reader').hidden) return;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); }
    else if (ev.key === 'ArrowLeft') step(-1);
    else if (ev.key === 'ArrowRight') step(1);
    else if (ev.key === 'Tab') {
      var f = [].filter.call($('sl-panel').querySelectorAll('a[href], button'), function (e) { return !e.disabled; });
      var a = document.activeElement, first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (a === first || a === $('sl-panel'))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && a === last) { ev.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('popstate', function () { var p = fromUrl(); if (p) open(p, true); else close(true); });

  // 붙는 찾기 줄의 배경은 페이지 배경과 같아야 한다. 테마가 바뀌면 다시 읽는다
  function syncBg() {
    var bg = getComputedStyle(document.body).backgroundColor;
    if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') bg = getComputedStyle(document.documentElement).backgroundColor;
    if (bg && bg !== 'rgba(0, 0, 0, 0)') app.style.setProperty('--sl-bg', bg);
  }
  syncBg();
  if ('MutationObserver' in window) {
    new MutationObserver(function () { requestAnimationFrame(syncBg); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }

  fetch('/assets/skill-library.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (doc) {
      var meta = doc.meta || {};
      DATA = doc.items || []; TU = doc.tuilders || null;
      CATS = meta.categories || []; KINDS = meta.kinds || {};
      GEN = (meta.generated_at || '').slice(0, 10);
      DATA.forEach(function (p) { p.group = p.fork_of ? 'fork' : p.shelf; BY[p.repo] = p; });
      $('sl-total').textContent = DATA.length;
      $('sl-date').textContent = GEN ? 'GitHub 수치는 ' + GEN.replace(/-/g, '.') + ' 기준.' : '';
      FLOW = meta.flow || []; buildFlow(); buildSits(meta.situations || []); cap(null); renderTuilders(meta.tuilders_page); render();
      var p = fromUrl(); if (p) open(p, true);
    })
    .catch(function () {
      $('sl-shelf-own').hidden = true; $('sl-box-pick').hidden = true;
      var e = $('sl-empty'); e.textContent = '목록을 불러오지 못했습니다. 잠시 뒤 새로 고쳐 주세요.'; e.hidden = false;
    });
})();
</script>
{% endraw %}
