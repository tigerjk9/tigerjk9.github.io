---
layout: default
title: "AI에게 묻기"
permalink: /ask/
description: "AI·교육 논문 리뷰·아티클을 근거로 답하는 리서치 어시스턴트. 질문하면 관련 연구의 발견과 시사점을 출처와 함께 알려준다."
---

<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@600;700&display=swap">
<style>
  #ask-app {
    --ak-card: #2c313d;
    --ak-border: rgba(255,255,255,0.11);
    --ak-border-strong: rgba(255,255,255,0.2);
    --ak-text: #eaeaea;
    --ak-muted: #9aa4b2;
    --ak-faint: #7c8593;
    --ak-accent: #2ec4cc;
    --ak-accent-ink: #1a2a2b;
    --ak-accent-soft: rgba(46,196,204,0.14);
    --ak-user-bubble: rgba(46,196,204,0.16);
    --ak-panel: rgba(255,255,255,0.03);
    --ak-shadow: 0 6px 20px rgba(0,0,0,0.35);

    max-width: 780px;
    margin: 0 auto;
    padding: 1.6em 1.2em 2em;
    color: var(--ak-text);
    font-family: -apple-system, "Pretendard", "Segoe UI", "Malgun Gothic", sans-serif;
    display: flex; flex-direction: column;
    min-height: calc(100vh - 220px);
    min-height: calc(100dvh - 220px); /* 모바일 주소창 수축 대응 */
    /* 한국어 어절 단위 줄바꿈 — 단어 중간에서 끊기지 않게. 긴 URL 등은 break-word로 방어 */
    word-break: keep-all;
    overflow-wrap: break-word;
  }
  /* hidden 속성 강제 — display를 지정한 컴포넌트가 [hidden]을 이기는 것 차단 */
  #ask-app [hidden] { display: none !important; }
  html[data-theme="light"] #ask-app {
    --ak-card: #ffffff;
    --ak-border: #e4e8ee;
    --ak-border-strong: #cdd4de;
    --ak-text: #252a34;
    --ak-muted: #5a6472;
    --ak-faint: #838d9b;
    --ak-accent: #0078c8;
    --ak-accent-ink: #ffffff;
    --ak-accent-soft: rgba(0,120,200,0.08);
    --ak-user-bubble: rgba(0,120,200,0.09);
    --ak-panel: #f7f9fb;
    --ak-shadow: 0 6px 20px rgba(30,40,60,0.09);
  }

  #ask-app .ak-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-bottom: 0.5em; }
  #ask-app .ak-head h1 { font-family: "Noto Serif KR", "Nanum Myeongjo", serif; font-size: 1.9rem; font-weight: 700; margin: 0; letter-spacing: -0.02em; color: var(--ak-text); }
  #ask-app .ak-head-act { display: flex; align-items: baseline; gap: 16px; }
  #ask-app .ak-new { background: none; border: none; padding: 0; font: inherit; font-size: 0.85rem; color: var(--ak-muted); cursor: pointer; white-space: nowrap; }
  #ask-app .ak-new:hover { color: var(--ak-accent); text-decoration: underline; }
  #ask-app .ak-back { font-size: 0.85rem; color: var(--ak-accent); text-decoration: none; white-space: nowrap; }
  /* 연결 중 표시 */
  #ask-app .ak-status { display: flex; align-items: center; gap: 9px; font-size: 0.86rem; color: var(--ak-muted); margin: 0.6em 0 1em; }
  #ask-app .ak-spin { width: 13px; height: 13px; flex: none; border-radius: 50%; border: 2px solid var(--ak-border-strong); border-top-color: var(--ak-accent); animation: ak-spin .8s linear infinite; }
  @keyframes ak-spin { to { transform: rotate(360deg); } }
  /* 답변 아래 도구(복사) · 오류의 다시 시도 */
  #ask-app .ak-tools { display: flex; gap: 14px; margin-top: 8px; padding-left: 2px; }
  #ask-app .ak-tool, #ask-app .ak-retry { background: none; border: none; padding: 0; font: inherit; font-size: 0.78rem; color: var(--ak-faint); cursor: pointer; }
  #ask-app .ak-tool:hover { color: var(--ak-accent); }
  #ask-app .ak-retry { color: var(--ak-accent); text-decoration: underline; margin-left: 8px; font-size: inherit; }
  #ask-app .ak-src-head { font-size: 0.74rem; font-weight: 700; color: var(--ak-faint); letter-spacing: 0.02em; margin: 12px 2px 0; }
  #ask-app .ak-src.is-hot { border-color: var(--ak-accent); background: var(--ak-accent-soft); }
  #ask-app .ak-msg { scroll-margin-top: 84px; }
  #ask-app .ak-loadtext { font-size: 0.84rem; color: var(--ak-muted); margin-left: 10px; }
  #ask-app .ak-count { align-self: center; font-size: 0.74rem; color: var(--ak-faint); white-space: nowrap; }
  #ask-app .ak-count.is-max { color: #e07a6a; }
  #ask-app #ak-send.is-stop { background: none; color: var(--ak-muted); box-shadow: inset 0 0 0 1px var(--ak-border-strong); }
  #ask-app .ak-back:hover { text-decoration: underline; color: var(--ak-accent); }
  #ask-app .ak-desc { font-size: 0.9rem; color: var(--ak-muted); line-height: 1.6; margin: 0 0 1.1em; }
  #ask-app .ak-desc b { color: var(--ak-accent); font-weight: 700; }

  /* ── 대화 영역 ── */
  #ak-thread { flex: 1; display: flex; flex-direction: column; gap: 14px; margin-bottom: 1em; }
  #ask-app .ak-msg { max-width: 92%; line-height: 1.7; font-size: 0.93rem; }
  #ask-app .ak-msg-user {
    align-self: flex-end; background: var(--ak-user-bubble);
    border-radius: 14px 14px 3px 14px; padding: 10px 15px; color: var(--ak-text);
    white-space: pre-wrap;
  }
  #ask-app .ak-msg-bot { align-self: flex-start; width: 100%; }
  #ask-app .ak-bot-body {
    background: var(--ak-card); border: 1px solid var(--ak-border);
    border-radius: 3px 14px 14px 14px; padding: 13px 16px; color: var(--ak-text);
  }
  #ask-app .ak-bot-body p { margin: 0 0 0.65em; }
  #ask-app .ak-bot-body p:last-child { margin-bottom: 0; }
  #ask-app .ak-bot-body ul { margin: 0.2em 0 0.7em; padding-left: 1.2em; }
  #ask-app .ak-bot-body li { margin-bottom: 0.35em; }
  #ask-app .ak-bot-body strong { font-weight: 700; }
  #ask-app .ak-cite {
    font-size: 0.72em; font-weight: 700; color: var(--ak-accent);
    text-decoration: none; vertical-align: super; margin: 0 1px;
  }
  #ask-app .ak-cite:hover { text-decoration: underline; color: var(--ak-accent); }

  /* ── 출처 카드 ── */
  #ask-app .ak-sources { display: flex; flex-direction: column; gap: 6px; margin-top: 9px; }
  #ask-app .ak-src {
    display: flex; gap: 9px; align-items: flex-start;
    background: var(--ak-panel); border: 1px solid var(--ak-border);
    border-radius: 9px; padding: 8px 11px; text-decoration: none;
    transition: border-color .15s;
  }
  #ask-app .ak-src:hover { border-color: var(--ak-accent); }
  #ask-app .ak-src-n {
    flex-shrink: 0; font-size: 0.72rem; font-weight: 700;
    background: var(--ak-accent-soft); color: var(--ak-accent);
    border-radius: 5px; padding: 2px 7px; margin-top: 1px;
  }
  #ask-app .ak-src-t { font-size: 0.82rem; color: var(--ak-text); line-height: 1.45; font-weight: 600; }
  #ask-app .ak-src-m { display: block; font-size: 0.72rem; color: var(--ak-faint); font-weight: 400; margin-top: 2px; }

  /* ── 로딩 ── */
  #ask-app .ak-dots { display: inline-flex; gap: 4px; padding: 12px 16px; }
  #ask-app .ak-dots span {
    width: 7px; height: 7px; border-radius: 50%; background: var(--ak-accent);
    animation: ak-bounce 1.2s infinite ease-in-out;
  }
  #ask-app .ak-dots span:nth-child(2) { animation-delay: 0.15s; }
  #ask-app .ak-dots span:nth-child(3) { animation-delay: 0.3s; }
  @keyframes ak-bounce { 0%, 70%, 100% { transform: translateY(0); opacity: .45; } 35% { transform: translateY(-5px); opacity: 1; } }

  /* ── 예시 질문 ── */
  #ak-start { margin-bottom: 1.1em; }
  #ask-app .ak-start-label { font-size: 0.8rem; font-weight: 700; color: var(--ak-faint); margin: 0 0 9px; }
  #ak-examples { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  #ask-app .ak-ex {
    background: var(--ak-panel); border: 1px solid var(--ak-border);
    border-radius: 11px; color: var(--ak-text); font-size: 0.88rem; line-height: 1.45;
    padding: 0.8em 1em; cursor: pointer; font-family: inherit; text-align: left;
    transition: border-color .15s, color .15s;
  }
  #ask-app .ak-ex:hover { color: var(--ak-accent); border-color: var(--ak-accent); }

  /* ── 입력바 ── */
  #ak-inputbar {
    display: flex; gap: 8px; align-items: flex-end;
    background: var(--ak-card); border: 1px solid var(--ak-border-strong);
    border-radius: 14px; padding: 9px 10px 9px 15px;
    position: sticky; bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    box-shadow: var(--ak-shadow);
  }
  #ak-inputbar:focus-within { border-color: var(--ak-accent); }
  #ak-input {
    flex: 1; background: none; border: none; outline: none; resize: none;
    color: var(--ak-text); font-size: 0.95rem; font-family: inherit;
    line-height: 1.55; max-height: 7.5em; padding: 4px 0;
  }
  /* 테마가 textarea에 테두리·그림자·포커스 링을 건다. 입력바 안에서 상자가 겹쳐 보이므로 끈다 */
  #ask-app #ak-input, #ask-app #ak-input:focus { border: 0; box-shadow: none; background: none; margin: 0; outline: none; }
  #ask-app .ak-tool:focus:not(:focus-visible), #ask-app .ak-new:focus:not(:focus-visible), #ask-app .ak-ex:focus:not(:focus-visible) { outline: none; }
  #ak-input::placeholder { color: var(--ak-faint); }
  #ak-send {
    flex-shrink: 0; background: var(--ak-accent); color: var(--ak-accent-ink);
    border: none; border-radius: 10px; font-size: 0.9rem; font-weight: 700;
    padding: 0.55em 1.1em; cursor: pointer; font-family: inherit; transition: filter .15s;
  }
  #ak-send:hover:not(:disabled) { filter: brightness(1.08); }
  #ak-send:disabled { opacity: 0.45; cursor: default; }

  #ask-app .ak-notice {
    background: var(--ak-panel); border: 1px solid var(--ak-border);
    border-radius: 11px; padding: 14px 16px; font-size: 0.88rem;
    color: var(--ak-muted); line-height: 1.65;
  }
  /* 안내 상자: 제목 · 한 줄 설명 · 번호 단계 · 입력 · 항목별 설명 */
  #ask-app .ak-lock { padding: 22px 22px 20px; }
  #ask-app .ak-lock-title { font-family: "Noto Serif KR", "Nanum Myeongjo", serif; font-size: 1.18rem; font-weight: 700; color: var(--ak-text); margin: 0; letter-spacing: -0.01em; border: 0; padding: 0; }
  #ask-app .ak-lock-lead { margin: 6px 0 0; font-size: 0.88rem; color: var(--ak-muted); }
  #ask-app .ak-steps { list-style: none; counter-reset: akstep; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 18px 0 0; padding: 0; }
  #ask-app .ak-steps li { counter-increment: akstep; margin: 0; padding: 12px 13px 13px; background: var(--ak-card); border: 1px solid var(--ak-border); border-radius: 10px; }
  #ask-app .ak-steps li::before { content: counter(akstep); display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; border-radius: 50%; background: var(--ak-accent-soft); color: var(--ak-accent); font-size: 0.72rem; font-weight: 700; margin-bottom: 8px; }
  #ask-app .ak-steps b { display: block; font-size: 0.9rem; font-weight: 700; color: var(--ak-text); }
  #ask-app .ak-steps span { display: block; font-size: 0.8rem; line-height: 1.5; color: var(--ak-muted); margin-top: 2px; }
  #ask-app .ak-lock .ak-keyform { margin-top: 16px; }
  #ask-app .ak-facts { list-style: none; margin: 18px 0 0; padding: 0; border-top: 1px solid var(--ak-border); }
  #ask-app .ak-facts li { display: grid; grid-template-columns: 6.2em minmax(0, 1fr); gap: 12px; margin: 0; padding: 10px 0; border-bottom: 1px solid var(--ak-border); font-size: 0.82rem; line-height: 1.55; }
  #ask-app .ak-facts b { font-weight: 700; color: var(--ak-text); }
  #ask-app .ak-facts span { color: var(--ak-muted); }
  #ask-app .ak-lock a { color: var(--ak-accent); }
  /* 입력창 아래: 내 키 사용 표시 */
  #ask-app .ak-keybar { display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 0.74rem; color: var(--ak-faint); margin: 0.8em 0 0; }
  #ask-app .ak-keybar span { display: inline-flex; align-items: center; gap: 6px; }
  #ask-app .ak-keybar i { width: 6px; height: 6px; border-radius: 50%; background: #3fb27f; }
  #ask-app .ak-keybar + .ak-disclaim { margin-top: 0.3em; }
  #ask-app .ak-error { color: #e07a6a; font-size: 0.85rem; padding: 8px 2px; }
  #ask-app .ak-error.is-quiet { color: var(--ak-muted); }
  #ask-app .ak-keyform { display: flex; gap: 7px; margin-top: 11px; flex-wrap: wrap; }
  #ask-app .ak-keyform input {
    flex: 1 1 180px; background: var(--ak-card); border: 1px solid var(--ak-border-strong);
    border-radius: 8px; color: var(--ak-text); font-size: 0.88rem;
    padding: 0.5em 0.8em; outline: none; font-family: inherit;
  }
  #ask-app .ak-keyform input:focus { border-color: var(--ak-accent); }
  #ask-app .ak-keyform button {
    background: var(--ak-accent); color: var(--ak-accent-ink); border: none;
    border-radius: 8px; font-size: 0.86rem; font-weight: 700; padding: 0.5em 1em;
    cursor: pointer; font-family: inherit;
  }
  #ask-app .ak-keyerr { color: #e07a6a; font-size: 0.8rem; margin: 6px 0 0; display: none; }
  #ask-app .ak-disclaim { font-size: 0.72rem; color: var(--ak-faint); text-align: center; margin: 0.7em 0 0; }
  #ask-app .ak-notice strong { color: var(--ak-text); }
  #ask-app .ak-lock-meta { font-size: 0.78rem; color: var(--ak-faint); line-height: 1.6; margin: 10px 0 0; }
  #ask-app .ak-lock-meta a, #ask-app .ak-notice a { color: var(--ak-accent); }
  #ask-app .ak-owner-link {
    background: none; border: none; color: var(--ak-faint); font-size: 0.76rem;
    text-decoration: underline; cursor: pointer; padding: 0; margin-top: 13px; font-family: inherit;
  }
  #ask-app .ak-owner-link:hover { color: var(--ak-muted); }
  #ask-app .ak-linkbtn {
    background: none; border: none; color: var(--ak-accent); font-size: inherit;
    text-decoration: underline; cursor: pointer; padding: 0; font-family: inherit;
  }
  #ask-app .ak-keyform button:disabled { opacity: 0.5; cursor: default; }

  @media (max-width: 600px) {
    #ask-app { padding: 0.9em 0.85em 1.2em; }
    #ask-app .ak-head h1 { font-size: 1.55rem; }
    #ak-examples { grid-template-columns: 1fr; }
    #ask-app .ak-lock { padding: 18px 16px 16px; }
    #ask-app .ak-steps { grid-template-columns: 1fr; gap: 7px; }
    #ask-app .ak-steps li { display: grid; grid-template-columns: 20px minmax(0, 1fr); column-gap: 10px; align-items: start; padding: 10px 12px; }
    #ask-app .ak-steps li::before { grid-row: 1 / 3; margin: 1px 0 0; }
    #ask-app .ak-facts li { grid-template-columns: 1fr; gap: 1px; }
    #ask-app .ak-desc { font-size: 0.85rem; }
    #ask-app .ak-msg { max-width: 100%; }
    #ask-app .ak-bot-body { padding: 12px 13px; }
    /* iOS Safari는 입력 폰트가 16px 미만이면 포커스 시 강제 줌 */
    #ak-input, #ask-app .ak-keyform input { font-size: 16px; }
    #ak-inputbar { bottom: calc(8px + env(safe-area-inset-bottom, 0px)); border-radius: 12px; padding: 8px 8px 8px 13px; }
    #ak-send { padding: 0.6em 1em; }
    #ask-app .ak-src { padding: 9px 10px; }
  }
  @media (prefers-reduced-motion: reduce) {
    #ask-app .ak-dots span, #ask-app .ak-spin { animation: none; }
  }
</style>

<div id="ask-app">
  <div class="ak-head">
    <h1>AI에게 묻기</h1>
    <div class="ak-head-act">
      <button class="ak-new" id="ak-new" type="button" hidden>새 대화</button>
      <a class="ak-back" href="/research/">리서치 허브</a>
    </div>
  </div>
  <p class="ak-desc">AI·교육 논문 리뷰와 아티클<span id="ak-total-wrap" hidden> <b id="ak-total"></b>편</span>을 근거로 답한다. 답변에는 근거가 된 글이 붙고, 근거가 없으면 없다고 말한다.</p>

  <p class="ak-status" id="ak-status" role="status"><span class="ak-spin" aria-hidden="true"></span>어시스턴트에 연결하는 중이다. 처음에는 몇 초 걸릴 수 있다.</p>

  <div id="ak-thread" aria-live="polite"></div>

  <div id="ak-start" hidden>
    <p class="ak-start-label">이런 질문으로 시작할 수 있다</p>
    <div id="ak-examples"></div>
  </div>

  <div id="ak-inputbar" hidden>
    <textarea id="ak-input" rows="1" maxlength="500" placeholder="궁금한 것을 물어본다" aria-label="질문 입력"></textarea>
    <span class="ak-count" id="ak-count" hidden></span>
    <button id="ak-send" type="button" disabled>보내기</button>
  </div>
  <p class="ak-disclaim" id="ak-disclaim" hidden>블로그의 논문리뷰 범위 안에서만 답한다. 중요한 판단에는 원문을 확인한다.</p>
</div>

<script>
{% raw %}
(function () {
  'use strict';

  var ASK_API = 'https://dotconnector-ask.vercel.app';
  var EXAMPLES = [
    'AI 피드백이 학습에 효과가 있나?',
    '챗GPT가 학생의 비판적 사고를 해치나?',
    'AI 시대 교사의 역할은 어떻게 달라지나?',
    '자기조절학습을 돕는 AI 설계 원칙은?',
    'AI에 지나치게 기대면 학습에 어떤 문제가 생기나?',
    '초등학생에게 생성형 AI를 쓰게 할 때 주의할 점은?'
  ];

  var thread = document.getElementById('ak-thread');
  var examplesEl = document.getElementById('ak-examples');
  var inputbar = document.getElementById('ak-inputbar');
  var input = document.getElementById('ak-input');
  var sendBtn = document.getElementById('ak-send');
  var disclaim = document.getElementById('ak-disclaim');

  var startEl = document.getElementById('ak-start');
  var statusEl = document.getElementById('ak-status');
  var newBtn = document.getElementById('ak-new');
  var countEl = document.getElementById('ak-count');

  var history = [];   // {role: 'user'|'bot', text}
  var busy = false;
  var askCtrl = null;     // 진행 중인 질문의 AbortController (중지 버튼)
  var lastHealth = null;  // 마지막 /api/health 응답 (키가 만료되면 잠금 화면을 다시 그릴 때 쓴다)
  var restored = false;

  // 대화는 탭이 열려 있는 동안 sessionStorage에 둔다. 근거 글을 읽고 돌아와도 대화가 남는다.
  var THREAD_STORE = 'dc_ask_thread';
  var turns = [];         // {q, a, s}
  function saveTurns() { try { sessionStorage.setItem(THREAD_STORE, JSON.stringify(turns.slice(-20))); } catch (e) {} }
  function loadTurns() { try { var v = JSON.parse(sessionStorage.getItem(THREAD_STORE) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function showStart(on) { startEl.hidden = !on; }
  function syncNew() { newBtn.hidden = !thread.querySelector('.ak-msg'); }

  // 접근 키(주인장) + Gemini API 키(방문자 BYOK) — localStorage, 기기당 1회 입력
  var KEY_STORE = 'dc_ask_key';
  var GKEY_STORE = 'dc_gemini_key';
  var GKEY_RE = /^AIza[0-9A-Za-z_-]{30,80}$/;
  function getKey() { try { return localStorage.getItem(KEY_STORE) || ''; } catch (e) { return ''; } }
  function setKey(v) { try { localStorage.setItem(KEY_STORE, v); } catch (e) {} }
  function getGKey() { try { return localStorage.getItem(GKEY_STORE) || ''; } catch (e) { return ''; } }
  function setGKey(v) { try { localStorage.setItem(GKEY_STORE, v); } catch (e) {} }
  function dropGKey() { try { localStorage.removeItem(GKEY_STORE); } catch (e) {} }
  function keyHeaders(extra) {
    var h = extra || {};
    var k = getKey();
    if (k) h['X-Ask-Key'] = k;
    var g = getGKey();
    if (g) h['X-Gemini-Key'] = g;
    return h;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // 답변 렌더: 볼드·불릿 + [n] 인용을 출처 링크로
  function renderAnswer(text, sources) {
    var byN = {};
    (sources || []).forEach(function (s) { byN[s.n] = s; });
    function inline(s) {
      var h = esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
      // [1, 2] → [1][2] 정규화 후 각 [n]을 출처 링크로
      h = h.replace(/\[(\d+(?:\s*,\s*\d+)+)\]/g, function (m, nums) {
        return nums.split(/\s*,\s*/).map(function (n) { return '[' + n + ']'; }).join('');
      });
      h = h.replace(/\[(\d+)\]/g, function (m, n) {
        var src = byN[+n];
        return src ? '<a class="ak-cite" href="' + esc(src.url) + '" title="' + esc(src.title) + '">[' + n + ']</a>' : m;
      });
      return h;
    }
    var lines = text.split('\n'), out = [], listOpen = false;
    function closeList() { if (listOpen) { out.push('</ul>'); listOpen = false; } }
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) { closeList(); continue; }
      var ml = line.match(/^[*\-]\s+(.+)$/);
      if (ml) { if (!listOpen) { out.push('<ul>'); listOpen = true; } out.push('<li>' + inline(ml[1]) + '</li>'); continue; }
      closeList();
      out.push('<p>' + inline(line) + '</p>');
    }
    closeList();
    return out.join('');
  }

  function addUserMsg(q, quiet) {
    var el = document.createElement('div');
    el.className = 'ak-msg ak-msg-user';
    el.textContent = q;
    thread.appendChild(el);
    syncNew();
    if (!quiet) el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function plainAnswer(answer, sources) {
    var t = String(answer || '').replace(/\*\*(.+?)\*\*/g, '$1');
    if (sources && sources.length) {
      t += '\n\n근거\n' + sources.map(function (s) {
        return '[' + s.n + '] ' + s.title + ' ' + location.origin + s.url;
      }).join('\n');
    }
    return t;
  }

  function addBotMsg(answer, sources, quiet) {
    var el = document.createElement('div');
    el.className = 'ak-msg ak-msg-bot';
    var srcHtml = '';
    if (sources && sources.length) {
      srcHtml = '<p class="ak-src-head">근거가 된 글 ' + sources.length + '편</p><div class="ak-sources">' + sources.map(function (s) {
        return '<a class="ak-src" data-n="' + esc(s.n) + '" href="' + esc(s.url) + '">' +
          '<span class="ak-src-n">[' + s.n + ']</span>' +
          '<span class="ak-src-t">' + esc(s.title) +
          '<span class="ak-src-m">' + esc(s.date) + ' · ' + esc((s.secs || []).join(' · ')) + '</span></span></a>';
      }).join('') + '</div>';
    }
    el.innerHTML = '<div class="ak-bot-body">' + renderAnswer(answer, sources) + '</div>' + srcHtml +
      '<div class="ak-tools"><button class="ak-tool" type="button">답변 복사</button></div>';
    // 본문의 [n]에 올리면 아래 근거 카드가 강조된다
    [].forEach.call(el.querySelectorAll('.ak-cite'), function (c) {
      var n = c.textContent.replace(/[^0-9]/g, '');
      var card = el.querySelector('.ak-src[data-n="' + n + '"]');
      if (!card) return;
      var on = function () { card.classList.add('is-hot'); }, off = function () { card.classList.remove('is-hot'); };
      c.addEventListener('mouseenter', on); c.addEventListener('focus', on);
      c.addEventListener('mouseleave', off); c.addEventListener('blur', off);
    });
    var copyBtn = el.querySelector('.ak-tool');
    copyBtn.addEventListener('click', function () {
      var text = plainAnswer(answer, sources);
      var done = function () { copyBtn.textContent = '복사했다'; setTimeout(function () { copyBtn.textContent = '답변 복사'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () {});
      else {
        var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        ta.remove();
      }
    });
    thread.appendChild(el);
    syncNew();
    if (!quiet) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function addLoading() {
    var el = document.createElement('div');
    el.className = 'ak-msg ak-msg-bot ak-loading';
    el.innerHTML = '<div class="ak-bot-body ak-dots"><span></span><span></span><span></span>' +
      '<em class="ak-loadtext" style="font-style:normal">관련 논문리뷰를 찾는 중</em></div>';
    // 검색 뒤 생성까지 몇 초 걸린다. 무엇을 하는 중인지 단계로 알린다
    el._t = setTimeout(function () {
      var t = el.querySelector('.ak-loadtext'); if (t) t.textContent = '찾은 글을 읽고 답변을 쓰는 중';
    }, 3200);
    thread.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return el;
  }
  function dropLoading(el) { clearTimeout(el._t); el.remove(); }

  // q를 주면 '다시 시도' 버튼이 붙는다
  function addError(msg, q, quiet) {
    var el = document.createElement('div');
    el.className = 'ak-error' + (quiet ? ' is-quiet' : '');
    el.textContent = msg;
    if (q) {
      var b = document.createElement('button');
      b.className = 'ak-retry'; b.type = 'button'; b.textContent = '다시 시도';
      b.addEventListener('click', function () { if (busy) return; el.remove(); ask(q); });
      el.appendChild(b);
    }
    thread.appendChild(el);
    el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function setBusy(on) {
    busy = on;
    sendBtn.classList.toggle('is-stop', on);
    sendBtn.textContent = on ? '중지' : '보내기';
    sendBtn.disabled = on ? false : !input.value.trim();
  }

  function send(q) {
    q = (q || input.value).trim();
    if (!q || busy) return;
    input.value = '';
    autosize();
    syncCount();
    showStart(false);
    addUserMsg(q);
    ask(q);
  }

  function ask(q) {
    setBusy(true);
    var loader = addLoading();
    askCtrl = ('AbortController' in window) ? new AbortController() : null;

    fetch(ASK_API + '/api/ask', {
      method: 'POST',
      signal: askCtrl ? askCtrl.signal : undefined,
      headers: keyHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        q: q,
        history: history.slice(-6).map(function (h) { return { role: h.role === 'bot' ? 'model' : 'user', text: h.text.slice(0, 500) }; })
      })
    }).then(function (r) {
      return r.json().then(function (data) { return { status: r.status, data: data }; });
    }).then(function (res) {
      dropLoading(loader);
      if (res.status === 401) {
        // 키가 만료됐다. 새로고침을 시키지 않고 그 자리에서 키 입력 화면을 다시 연다
        if (res.data && res.data.error === 'bad_gemini_key') {
          dropGKey();
          addError('Gemini API 키가 더 이상 유효하지 않다. 아래에 키를 다시 입력해 달라.');
        } else {
          try { localStorage.removeItem(KEY_STORE); } catch (e) {}
          addError('접근 키가 더 이상 유효하지 않다. 아래에 키를 다시 입력해 달라.');
        }
        inputbar.hidden = true; disclaim.hidden = true;
        var gbar = document.getElementById('ak-gkey-bar'); if (gbar) gbar.remove();
        lockedUi(lastHealth || { byok: true });
        return;
      }
      if (res.status === 429) {
        addError(res.data.message || '요청이 너무 잦다. 잠시 후 다시 시도해 달라.', q);
        return;
      }
      if (res.status !== 200 || !res.data.answer) {
        addError(res.data.message || '답변 생성에 실패했다.', q);
        return;
      }
      addBotMsg(res.data.answer, res.data.sources);
      history.push({ role: 'user', text: q });
      history.push({ role: 'bot', text: res.data.answer });
      turns.push({ q: q, a: res.data.answer, s: res.data.sources || [] });
      saveTurns();
    }).catch(function (err) {
      dropLoading(loader);
      if (err && err.name === 'AbortError') { addError('답변을 중지했다.', q, true); return; }
      console.error(err);
      addError('네트워크 오류가 발생했다.', q);
    }).finally(function () {
      askCtrl = null;
      setBusy(false);
      // 터치 기기에서는 답변이 올 때마다 자판이 올라오지 않게 한다
      if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) input.focus();
    });
  }

  function syncCount() {
    var n = input.value.length;
    countEl.hidden = n < 400;
    countEl.textContent = n + ' / 500';
    countEl.classList.toggle('is-max', n >= 500);
  }

  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 140) + 'px';
  }

  input.addEventListener('input', function () {
    if (!busy) sendBtn.disabled = !input.value.trim();
    autosize();
    syncCount();
  });
  input.addEventListener('keydown', function (ev) {
    // 한글 조합 중 Enter는 글자 확정이다. 이때 보내면 마지막 글자가 한 번 더 전송된다
    if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.keyCode !== 229) { ev.preventDefault(); send(); }
  });
  sendBtn.addEventListener('click', function () {
    if (busy) { if (askCtrl) askCtrl.abort(); return; }
    send();
  });
  newBtn.addEventListener('click', function () {
    if (busy && askCtrl) askCtrl.abort();
    history = []; turns = []; saveTurns();
    [].slice.call(thread.querySelectorAll('.ak-msg, .ak-error')).forEach(function (el) { el.remove(); });
    syncNew();
    if (!inputbar.hidden) { showStart(true); input.focus(); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 예시 질문 칩
  EXAMPLES.forEach(function (q) {
    var b = document.createElement('button');
    b.className = 'ak-ex';
    b.type = 'button';
    b.textContent = q;
    b.addEventListener('click', function () { send(q); });
    examplesEl.appendChild(b);
  });

  // 서비스 프로브 — 인증되면 채팅 UI, 키 필요하면 잠금 UI, 서비스 없으면 안내
  function unlockUi(h) {
    lastHealth = h || lastHealth;
    statusEl.hidden = true;
    inputbar.hidden = false;
    disclaim.hidden = false;
    // 같은 탭에서 하던 대화를 되살린다 (근거 글을 읽고 돌아온 경우)
    if (!restored) {
      restored = true;
      turns = loadTurns();
      turns.forEach(function (t) {
        addUserMsg(t.q, true); addBotMsg(t.a, t.s, true);
        history.push({ role: 'user', text: t.q }); history.push({ role: 'bot', text: t.a });
      });
      if (turns.length) {
        var last = thread.querySelectorAll('.ak-msg-user');
        last[last.length - 1].scrollIntoView({ block: 'start' });
      }
    }
    showStart(!thread.querySelector('.ak-msg'));
    if (h && h.posts) { document.getElementById('ak-total').textContent = h.posts; document.getElementById('ak-total-wrap').hidden = false; }
    // 방문자 본인 키로 이용 중이면 표시 + 키 삭제 수단 제공
    if (getGKey() && !document.getElementById('ak-gkey-bar')) {
      var bar = document.createElement('p');
      bar.className = 'ak-disclaim';
      bar.id = 'ak-gkey-bar';
      bar.className = 'ak-keybar';
      bar.innerHTML = '<span><i aria-hidden="true"></i>내 Gemini 키로 이용 중</span><button class="ak-linkbtn" id="ak-gkey-del" type="button">키 삭제</button>';
      disclaim.parentNode.insertBefore(bar, disclaim);
      document.getElementById('ak-gkey-del').addEventListener('click', function () {
        dropGKey();
        location.reload();
      });
    }
    // ?q=질문 으로 들어오면 바로 묻는다 (리서치 허브 AI 검색에서 넘어오는 길)
    var pq = '';
    try { pq = (new URLSearchParams(location.search).get('q') || '').trim().slice(0, 500); } catch (e) {}
    if (pq) {
      try { window.history.replaceState(null, '', location.pathname); } catch (e) {}
      send(pq);
      return;
    }
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) input.focus({ preventScroll: true });
  }

  function lockedUi(h) {
    lastHealth = h || lastHealth;
    statusEl.hidden = true;
    showStart(false);
    if (h && h.posts) { document.getElementById('ak-total').textContent = h.posts; document.getElementById('ak-total-wrap').hidden = false; }
    var byok = Boolean(h && h.byok); // 백엔드가 방문자 키 모드를 지원할 때만 키 입력 UI 노출
    var n = document.createElement('div');
    n.className = 'ak-notice';
    var ownerForm =
      '<div class="ak-keyform" id="ak-owner-form"' + (byok ? ' hidden' : '') + '><input type="password" id="ak-key-in" placeholder="접근 키" aria-label="접근 키 입력">' +
      '<button id="ak-key-btn">확인</button></div>' +
      '<p class="ak-keyerr" id="ak-key-err">키가 일치하지 않는다.</p>';
    var altRow = '<li><b>키 없이 읽기</b><span><a href="/research/">리서치 허브</a>에서 태그와 키워드로 같은 논문리뷰를 찾아 읽을 수 있다.</span></li>';
    if (byok) {
      n.className = 'ak-notice ak-lock';
      n.innerHTML = '<h2 class="ak-lock-title">Gemini API 키를 넣으면 바로 쓸 수 있다</h2>' +
        '<p class="ak-lock-lead">서버 비용 때문에 각자 자기 키로 쓰는 방식이다. 키는 무료로 받는다.</p>' +
        '<ol class="ak-steps">' +
        '<li><b>키 받기</b><span><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio</a>에서 무료로 만든다.</span></li>' +
        '<li><b>붙여 넣기</b><span>아래 칸에 넣고 시작하기를 누른다.</span></li>' +
        '<li><b>질문하기</b><span>논문리뷰를 근거로 한 답을 받는다.</span></li>' +
        '</ol>' +
        '<div class="ak-keyform"><input type="password" id="ak-gkey-in" placeholder="Gemini API 키 (AIza&#8230;)" aria-label="Gemini API 키 입력">' +
        '<button id="ak-gkey-btn">시작하기</button></div>' +
        '<p class="ak-keyerr" id="ak-gkey-err"></p>' +
        '<ul class="ak-facts">' +
        '<li><b>키 보관</b><span>지금 쓰는 브라우저에만 저장된다. 서버에는 남지 않는다.</span></li>' +
        '<li><b>키 사용</b><span>질문할 때 Gemini를 부르는 데만 쓴다. 호출량은 내 키의 무료 할당량에서 빠진다.</span></li>' +
        altRow +
        '</ul>' +
        '<button class="ak-owner-link" id="ak-owner-link" type="button">블로그 주인장이라면 접근 키로 입장</button>' + ownerForm;
    } else {
      n.className = 'ak-notice ak-lock';
      n.innerHTML = '<h2 class="ak-lock-title">지금은 블로그 주인장만 쓸 수 있다</h2>' +
        '<p class="ak-lock-lead">API 비용 때문에 접근 키가 있어야 답변을 받는다.</p>' +
        '<ul class="ak-facts">' + altRow + '</ul>' + ownerForm;
    }
    thread.appendChild(n);

    // 주인장 접근 키
    var keyIn = document.getElementById('ak-key-in');
    var tryKey = function () {
      var v = keyIn.value.trim();
      if (!v) return;
      setKey(v);
      fetch(ASK_API + '/api/health', { headers: { 'X-Ask-Key': v } })
        .then(function (r) { return r.json(); })
        .then(function (h2) {
          if (h2 && h2.authorized) { n.remove(); unlockUi(h2); }
          else {
            try { localStorage.removeItem(KEY_STORE); } catch (e) {}
            document.getElementById('ak-key-err').style.display = 'block';
          }
        });
    };
    document.getElementById('ak-key-btn').addEventListener('click', tryKey);
    keyIn.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') tryKey(); });

    if (!byok) return;

    document.getElementById('ak-owner-link').addEventListener('click', function () {
      var f = document.getElementById('ak-owner-form');
      f.hidden = !f.hidden;
      if (!f.hidden) keyIn.focus();
    });

    // 방문자 Gemini API 키 — Google에 직접 유효성 확인 (이 확인 요청은 우리 서버를 거치지 않는다)
    var gIn = document.getElementById('ak-gkey-in');
    var gErr = document.getElementById('ak-gkey-err');
    var gBtn = document.getElementById('ak-gkey-btn');
    function gFail(msg) { gErr.textContent = msg; gErr.style.display = 'block'; }
    var tryGKey = function () {
      var v = gIn.value.trim();
      if (!v || gBtn.disabled) return;
      gErr.style.display = 'none';
      if (!GKEY_RE.test(v)) { gFail('Gemini API 키 형식이 아니다. AIza로 시작하는 키를 넣어 달라.'); return; }
      gBtn.disabled = true;
      gBtn.textContent = '확인 중…';
      fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1&key=' + encodeURIComponent(v))
        .then(function (r) {
          if (!r.ok) throw new Error('invalid');
          setGKey(v);
          return fetch(ASK_API + '/api/health', { headers: keyHeaders() }).then(function (r2) { return r2.json(); });
        })
        .then(function (h2) {
          if (h2 && h2.authorized) { n.remove(); unlockUi(h2); }
          else { throw new Error('server'); }
        })
        .catch(function (err) {
          dropGKey();
          gFail(err && err.message === 'invalid'
            ? '키가 유효하지 않다. Google AI Studio에서 발급한 키인지 확인해 달라.'
            : '키 확인에 실패했다. 네트워크 상태를 확인하고 다시 시도해 달라.');
        })
        .finally(function () { gBtn.disabled = false; gBtn.textContent = '시작하기'; });
    };
    gBtn.addEventListener('click', tryGKey);
    gIn.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') tryGKey(); });
  }

  // /api/health는 콜드스타트 시 데이터 로드 때문에 4초 이상 걸릴 수 있다 (실측 4.4초) —
  // 타임아웃이 이보다 짧으면 응답 전에 abort돼 "아직 준비되지 않았다"는 오탐 메시지가 뜬다.
  function probe() {
    statusEl.hidden = false;
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 9000) : null;
    fetch(ASK_API + '/api/health', { signal: ctrl ? ctrl.signal : undefined, headers: keyHeaders() })
      .then(function (r) { return r.json(); })
      .then(function (h) {
        if (h && h.ok && h.hasKey && (!h.authRequired || h.authorized)) unlockUi(h);
        else if (h && h.ok && h.authRequired) lockedUi(h);
        else throw new Error('not ready');
      })
      .catch(function () {
        statusEl.hidden = true;
        showStart(false);
        var n = document.createElement('div');
        n.className = 'ak-notice';
        n.className = 'ak-notice ak-lock';
        n.innerHTML = '<h2 class="ak-lock-title">AI 어시스턴트에 연결하지 못했다</h2>' +
          '<p class="ak-lock-lead">잠시 뒤 다시 시도해 본다. <button class="ak-linkbtn" type="button">다시 연결</button></p>' +
          '<ul class="ak-facts"><li><b>그동안</b><span><a href="/research/">리서치 허브</a>에서 태그와 키워드로 같은 논문리뷰를 찾아 읽을 수 있다.</span></li></ul>';
        n.querySelector('button').addEventListener('click', function () { n.remove(); probe(); });
        thread.appendChild(n);
      })
      .finally(function () { if (timer) clearTimeout(timer); });
  }
  probe();
})();
{% endraw %}
</script>
