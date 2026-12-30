---
layout: default
title: "스킬 라이브러리"
permalink: /skills/
description: "직접 만들었거나 써 보고 고른 에이전트 스킬, 플러그인, MCP를 모은 선반입니다. 교실과 교무실에서 어떤 때 쓰는지 함께 적었습니다."
---

<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap">
<style>
  /* ===== 스킬 라이브러리 — 리서치 허브와 같은 블루·앰버 토큰, 모든 셀렉터 #sl-app 스코프 ===== */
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
  }

  /* ── 머리 ── */
  #sl-app .sl-hero { padding: 1.4em 0 1.3em; }
  #sl-app .sl-hero h1 {
    font-family: var(--sl-serif); font-size: clamp(1.9rem, 3.4vw, 2.5rem); font-weight: 700;
    margin: 0 0 .5em; letter-spacing: -0.03em; line-height: 1.2; color: var(--sl-text); border: 0; padding: 0;
  }
  #sl-app .sl-sub { font-size: .98rem; color: var(--sl-muted); margin: 0; line-height: 1.75; max-width: 42em; text-wrap: pretty; }
  #sl-app .sl-sub + .sl-sub { margin-top: .7em; }
  #sl-app .sl-stats {
    display: flex; flex-wrap: wrap; gap: .5em 2.4em; margin-top: 1.5em; padding: .95em 0 .9em;
    border-bottom: 1px solid var(--sl-border); position: relative;
  }
  #sl-app .sl-stats::before { content: ""; position: absolute; left: 0; right: 0; top: 0; height: 2px; background: var(--sl-aurora); border-radius: 2px; }
  #sl-app .sl-stat { display: flex; align-items: baseline; gap: .45em; font-size: .86rem; color: var(--sl-muted); }
  #sl-app .sl-stat b { font-size: 1.3rem; font-weight: 700; color: var(--sl-text); font-variant-numeric: tabular-nums; }

  /* ── 찾기 ── */
  #sl-app .sl-controls { margin: 1.5em 0 .2em; }
  #sl-app .sl-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  #sl-app .sl-search {
    width: 100%; box-sizing: border-box; background: var(--sl-card); color: var(--sl-text);
    border: 1px solid var(--sl-border-strong); border-radius: 10px;
    padding: .7em .9em; font-size: 1rem; font-family: inherit; margin: 0 0 .9em; box-shadow: none;
  }
  #sl-app .sl-search::placeholder { color: var(--sl-faint); }
  #sl-app .sl-search:focus { outline: none; border-color: var(--sl-accent); }
  #sl-app .sl-pills { display: flex; flex-wrap: wrap; gap: .45em; }
  #sl-app .sl-pill {
    cursor: pointer; font-family: inherit; font-size: .86rem; line-height: 1.4;
    background: var(--sl-chip); color: var(--sl-muted);
    border: 1px solid var(--sl-border); border-radius: 999px; padding: .36em .85em; margin: 0;
    transition: border-color .12s ease, color .12s ease;
  }
  #sl-app .sl-pill:hover { border-color: var(--sl-accent-line); color: var(--sl-text); }
  #sl-app .sl-pill:focus-visible, #sl-app .sl-btn:focus-visible { outline: 2px solid var(--sl-accent); outline-offset: 2px; }
  #sl-app .sl-pill.is-on { background: var(--sl-accent); color: var(--sl-accent-ink); border-color: var(--sl-accent); font-weight: 600; }
  #sl-app .sl-pill span { opacity: .7; font-size: .9em; margin-left: .3em; }

  /* ── 선반 ── */
  #sl-app .sl-shelf { margin-top: 2.6em; }
  #sl-app .sl-shelf-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: .3em .9em; margin-bottom: 1em; }
  #sl-app .sl-shelf-head h2 {
    font-family: var(--sl-serif); font-size: 1.32rem; font-weight: 700; margin: 0; padding: 0; border: 0;
    color: var(--sl-text); letter-spacing: -0.02em;
  }
  #sl-app .sl-shelf-head h2 span { font-family: inherit; color: var(--sl-amber); font-size: .8em; margin-left: .35em; font-variant-numeric: tabular-nums; }
  #sl-app .sl-shelf-head p { margin: 0; font-size: .88rem; color: var(--sl-faint); }
  #sl-app .sl-grid { display: grid; gap: 1em; grid-template-columns: repeat(auto-fill, minmax(310px, 1fr)); }

  #sl-app .sl-card {
    background: var(--sl-card); border: 1px solid var(--sl-border); border-radius: 14px;
    padding: 1.1em 1.15em 1.05em; box-shadow: var(--sl-shadow);
    display: flex; flex-direction: column; transition: border-color .12s ease;
  }
  #sl-app .sl-card:hover { border-color: var(--sl-accent-line); }
  #sl-app .sl-top { display: flex; flex-wrap: wrap; gap: .4em; margin-bottom: .65em; }
  #sl-app .sl-kind {
    font-size: .74rem; font-weight: 600; color: var(--sl-accent); background: var(--sl-accent-soft);
    border: 1px solid var(--sl-accent-line); border-radius: 6px; padding: .16em .5em;
  }
  #sl-app .sl-cat { font-size: .74rem; color: var(--sl-muted); background: var(--sl-chip); border-radius: 6px; padding: .2em .5em; }
  #sl-app .sl-flag { font-size: .74rem; color: var(--sl-amber); border: 1px solid currentColor; border-radius: 6px; padding: .12em .45em; opacity: .9; }
  #sl-app .sl-card h3 { font-size: 1.1rem; font-weight: 700; margin: 0 0 .15em; line-height: 1.35; color: var(--sl-text); }
  #sl-app .sl-repo { font-family: var(--sl-mono); font-size: .76rem; color: var(--sl-faint); margin: 0 0 .7em; word-break: break-all; }
  #sl-app .sl-note { color: var(--sl-muted); font-size: .92rem; line-height: 1.62; margin: 0 0 .7em; }
  #sl-app .sl-use, #sl-app .sl-caution {
    font-size: .88rem; line-height: 1.55; margin: 0 0 .55em; padding-left: .75em;
    border-left: 2px solid var(--sl-accent-line); color: var(--sl-text);
  }
  #sl-app .sl-caution { border-left-color: var(--sl-amber); color: var(--sl-muted); }
  #sl-app .sl-use b, #sl-app .sl-caution b { font-weight: 600; font-size: .82em; color: var(--sl-faint); margin-right: .5em; }
  #sl-app .sl-meta {
    display: flex; flex-wrap: wrap; gap: .25em .85em; align-items: center;
    font-size: .8rem; color: var(--sl-faint); margin: auto 0 .85em; padding-top: .45em; font-variant-numeric: tabular-nums;
  }
  #sl-app .sl-meta .sl-star { color: var(--sl-amber); font-weight: 600; }
  #sl-app .sl-meta .sl-up { color: var(--sl-accent); }
  #sl-app .sl-actions { display: flex; flex-wrap: wrap; gap: .5em; align-items: center; }
  #sl-app .sl-btn, #sl-app .sl-btn:visited {
    display: inline-block; cursor: pointer; font-size: .85rem; font-family: inherit; font-weight: 600; line-height: 1.4;
    text-decoration: none; border-radius: 8px; padding: .42em .8em; margin: 0;
    border: 1px solid var(--sl-accent); background: var(--sl-accent); color: var(--sl-accent-ink);
    transition: filter .12s ease, background .12s ease;
  }
  #sl-app .sl-btn:hover { filter: brightness(1.08); color: var(--sl-accent-ink); text-decoration: none; }
  #sl-app .sl-btn.sl-ghost, #sl-app .sl-btn.sl-ghost:visited { background: transparent; color: var(--sl-accent); }
  #sl-app .sl-btn.sl-ghost:hover { background: var(--sl-accent-soft); color: var(--sl-accent); filter: none; }
  #sl-app .sl-more, #sl-app .sl-more:visited { font-size: .84rem; color: var(--sl-muted); text-decoration: underline; text-underline-offset: 3px; margin-left: .2em; }
  #sl-app .sl-more:hover { color: var(--sl-accent); }

  /* ── 틸더스 순위 ── */
  #sl-app .sl-rank { list-style: none; margin: 0; padding: 0; border: 1px solid var(--sl-border); border-radius: 14px; background: var(--sl-panel); }
  #sl-app .sl-rank li {
    display: grid; grid-template-columns: 2.2em minmax(0, 1fr) auto; gap: .2em 1em; align-items: baseline;
    padding: .78em 1.1em; margin: 0; border-top: 1px solid var(--sl-border);
  }
  #sl-app .sl-rank li:first-child { border-top: 0; }
  #sl-app .sl-rank .sl-no { font-family: var(--sl-serif); font-weight: 700; color: var(--sl-amber); font-variant-numeric: tabular-nums; }
  #sl-app .sl-rank a, #sl-app .sl-rank a:visited { color: var(--sl-text); text-decoration: none; font-weight: 600; font-size: .95rem; line-height: 1.45; }
  #sl-app .sl-rank a:hover { color: var(--sl-accent); text-decoration: underline; text-underline-offset: 3px; }
  #sl-app .sl-rank .sl-rk { display: block; font-size: .78rem; color: var(--sl-faint); font-weight: 400; margin-top: .15em; }
  #sl-app .sl-rank .sl-nums { font-size: .8rem; color: var(--sl-muted); white-space: nowrap; font-variant-numeric: tabular-nums; }
  #sl-app .sl-rank .sl-nums b { color: var(--sl-text); font-weight: 600; }

  #sl-app .sl-empty { color: var(--sl-muted); text-align: center; padding: 3em 1em; }
  #sl-app .sl-foot { margin-top: 2.8em; padding-top: 1.1em; border-top: 1px solid var(--sl-border); font-size: .86rem; color: var(--sl-faint); line-height: 1.8; }
  #sl-app .sl-foot p { margin: 0 0 .3em; }
  #sl-app .sl-foot a, #sl-app .sl-foot a:visited { color: var(--sl-accent); text-decoration: none; }
  #sl-app .sl-foot a:hover { text-decoration: underline; }

  @media (max-width: 600px) {
    #sl-app { padding: 1em 1em 3.5em; }
    #sl-app .sl-grid { grid-template-columns: 1fr; }
    #sl-app .sl-rank li { grid-template-columns: 1.8em minmax(0, 1fr); }
    #sl-app .sl-rank .sl-nums { grid-column: 2; }
  }
  @media (prefers-reduced-motion: reduce) { #sl-app * { transition: none !important; } }
</style>

<div id="sl-app">
  <header class="sl-hero">
    <h1>스킬 라이브러리</h1>
    <p class="sl-sub">직접 만들었거나 써 보고 고른 에이전트 스킬, 플러그인, MCP를 모았습니다.</p>
    <p class="sl-sub">교실과 교무실에서 어떤 때 쓰는지 한 줄씩 붙였고, 별 수와 갱신일은 GitHub에서 가져옵니다.</p>
    <div class="sl-stats">
      <span class="sl-stat"><b id="sl-n-mine">–</b>직접 만든 것</span>
      <span class="sl-stat"><b id="sl-n-pick">–</b>써 보고 고른 것</span>
      <span class="sl-stat"><b id="sl-date">–</b>기준일</span>
    </div>
  </header>

  <div class="sl-controls">
    <label class="sl-sr" for="sl-search">스킬 찾기</label>
    <input id="sl-search" class="sl-search" type="search" placeholder="이름, 설명, 쓰는 상황으로 찾기" autocomplete="off">
    <div id="sl-pills" class="sl-pills" role="group" aria-label="분류"></div>
  </div>

  <section class="sl-shelf" id="sl-shelf-mine">
    <div class="sl-shelf-head"><h2>직접 만든 것<span id="sl-c-mine"></span></h2><p>학교 일을 하며 다듬어 공개한 저장소</p></div>
    <div id="sl-grid-mine" class="sl-grid"></div>
  </section>

  <section class="sl-shelf" id="sl-shelf-pick">
    <div class="sl-shelf-head"><h2>써 보고 고른 것<span id="sl-c-pick"></span></h2><p>다른 분이 만든 공개 저장소. 만든 사람은 저장소 주소에 그대로 있습니다</p></div>
    <div id="sl-grid-pick" class="sl-grid"></div>
  </section>

  <div id="sl-empty" class="sl-empty" hidden>조건에 맞는 항목이 없습니다. 검색어나 분류를 바꿔 보세요.</div>

  <section class="sl-shelf" id="sl-shelf-tu" hidden>
    <div class="sl-shelf-head"><h2>틸더스에서 뜨는 것</h2><p id="sl-tu-sub"></p></div>
    <ol id="sl-rank" class="sl-rank"></ol>
  </section>

  <footer class="sl-foot">
    <p>설치하기 전에 저장소의 라이선스와 스킬이 요구하는 권한을 직접 확인해 주세요. 별 수는 관심의 크기일 뿐 안전을 보증하지 않습니다.</p>
    <p>붙여 넣어 바로 쓰는 프롬프트는 <a href="/prompts/">프롬프트 라이브러리</a>에 있습니다.</p>
  </footer>
</div>

{% raw %}
<script>
(function () {
  var app = document.getElementById('sl-app');
  if (!app) return;
  var $ = function (id) { return document.getElementById(id); };
  var DATA = [], TU = null, CATS = [], KINDS = {}, GEN = '', activeCat = '전체', query = '';
  var STALE_DAYS = 180;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // 링크는 https 절대 주소나 사이트 내부 경로만 허용한다
  function href(u) { return /^(https:\/\/|\/(?!\/))/.test(u || '') ? esc(u) : '#'; }
  function stars(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 10000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return Math.round(n / 1000) + 'k';
  }
  function daysBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 864e5); }

  function matches(p) {
    if (activeCat !== '전체' && p.category !== activeCat) return false;
    if (!query) return true;
    var hay = [p.title, p.repo, p.note, p.use, p.category, KINDS[p.kind]].join(' ').toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function cardHTML(p) {
    var flags = '';
    if (p.archived) flags += '<span class="sl-flag">보관됨</span>';
    else if (p.pushed_at && GEN && daysBetween(p.pushed_at, GEN) > STALE_DAYS) flags += '<span class="sl-flag">갱신 뜸</span>';
    var meta = '<span class="sl-star">★ ' + stars(p.stars) + '</span>';
    var up = (typeof p.stars_base === 'number') ? p.stars - p.stars_base : 0;
    if (up > 0) meta += '<span class="sl-up">▲ ' + stars(up) + ' (' + esc(String(p.stars_base_date).slice(5)) + ' 이후)</span>';
    if (p.license) meta += '<span>' + esc(p.license) + '</span>';
    if (p.pushed_at) meta += '<span>' + esc(p.pushed_at.slice(0, 7)) + ' 갱신</span>';
    var extra = '';
    if (p.post) extra += '<a class="sl-more" href="' + href(p.post.url) + '" title="' + esc(p.post.title) + '">다룬 글</a>';
    (p.links || []).forEach(function (l) {
      extra += '<a class="sl-more" href="' + href(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    });
    return '<article class="sl-card">' +
      '<div class="sl-top"><span class="sl-kind">' + esc(KINDS[p.kind] || p.kind) + '</span>' +
        '<span class="sl-cat">' + esc(p.category) + '</span>' + flags + '</div>' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p class="sl-repo">' + esc(p.repo) + '</p>' +
      '<p class="sl-note">' + esc(p.note) + '</p>' +
      (p.use ? '<p class="sl-use"><b>이럴 때</b>' + esc(p.use) + '</p>' : '') +
      (p.caution ? '<p class="sl-caution"><b>알아 둘 점</b>' + esc(p.caution) + '</p>' : '') +
      '<div class="sl-meta">' + meta + '</div>' +
      '<div class="sl-actions">' +
        '<a class="sl-btn" href="' + href(p.url) + '" target="_blank" rel="noopener">GitHub에서 보기</a>' +
        '<button type="button" class="sl-btn sl-ghost" data-copy="' + esc(p.url) + '">주소 복사</button>' +
        extra +
      '</div></article>';
  }

  function renderPills() {
    var counts = { '전체': DATA.length };
    DATA.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });
    var order = ['전체'].concat(CATS.filter(function (c) { return counts[c]; }));
    $('sl-pills').innerHTML = order.map(function (c) {
      var on = c === activeCat;
      return '<button type="button" class="sl-pill' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-cat="' + esc(c) + '">' +
        esc(c) + '<span>' + counts[c] + '</span></button>';
    }).join('');
  }

  function render() {
    var shown = 0;
    ['mine', 'pick'].forEach(function (shelf) {
      var list = DATA.filter(function (p) { return p.shelf === shelf && matches(p); });
      shown += list.length;
      $('sl-grid-' + shelf).innerHTML = list.map(cardHTML).join('');
      $('sl-c-' + shelf).textContent = list.length;
      $('sl-shelf-' + shelf).hidden = !list.length;
    });
    var filtering = !!query || activeCat !== '전체';
    $('sl-empty').hidden = shown > 0;
    // 틸더스 순위는 내 목록과 분류 체계가 달라, 걸러 보는 동안에는 숨긴다
    $('sl-shelf-tu').hidden = filtering || !(TU && TU.items && TU.items.length);
  }

  function renderTuilders(page) {
    if (!TU || !TU.items || !TU.items.length) return;
    $('sl-tu-sub').innerHTML = '교육 서비스 빌더 커뮤니티 <a class="sl-more" style="margin:0" href="' + href(page) +
      '" target="_blank" rel="noopener">틸더스 애셋·스킬</a>의 하이프 상위 · ' + esc(TU.fetched_at) + ' 기준';
    $('sl-rank').innerHTML = TU.items.map(function (t, i) {
      return '<li><span class="sl-no">' + (i + 1) + '</span>' +
        '<span><a href="' + href(t.url) + '" target="_blank" rel="noopener">' + esc(t.title) + '</a>' +
        '<span class="sl-rk">' + esc(t.kind_name) + (t.repo ? ' · ' + esc(t.repo) : '') + '</span></span>' +
        '<span class="sl-nums">하이프 <b>' + esc(t.hype) + '</b> · 추천 <b>' + esc(t.recommend) + '</b> · ★ ' + stars(t.stars) + '</span></li>';
    }).join('');
  }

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
    var pill = ev.target.closest('.sl-pill');
    if (pill) { activeCat = pill.getAttribute('data-cat'); renderPills(); render(); return; }
    var btn = ev.target.closest('[data-copy]');
    if (btn) copyText(btn.getAttribute('data-copy'), function () {
      btn.textContent = '복사됨';
      setTimeout(function () { btn.textContent = '주소 복사'; }, 1400);
    });
  });
  $('sl-search').addEventListener('input', function () {
    query = this.value.trim().toLowerCase();
    render();
  });

  fetch('/assets/skill-library.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (doc) {
      DATA = doc.items || [];
      TU = doc.tuilders || null;
      var meta = doc.meta || {};
      CATS = meta.categories || []; KINDS = meta.kinds || {};
      GEN = (meta.generated_at || '').slice(0, 10);
      $('sl-n-mine').textContent = DATA.filter(function (p) { return p.shelf === 'mine'; }).length;
      $('sl-n-pick').textContent = DATA.filter(function (p) { return p.shelf === 'pick'; }).length;
      $('sl-date').textContent = GEN || '–';
      renderPills(); renderTuilders(meta.tuilders_page); render();
    })
    .catch(function () {
      $('sl-shelf-mine').hidden = true; $('sl-shelf-pick').hidden = true;
      var e = $('sl-empty'); e.textContent = '목록을 불러오지 못했습니다. 잠시 뒤 새로 고쳐 주세요.'; e.hidden = false;
    });
})();
</script>
{% endraw %}
