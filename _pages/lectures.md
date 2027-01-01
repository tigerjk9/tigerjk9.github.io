---
title: "자료실"
permalink: /lectures/
layout: single
author_profile: false
toc: false
standalone: true
---

{%- assign P = site.data.published_books -%}
{%- assign L = site.data.lectures -%}
{%- assign R = site.data.resources -%}
{%- assign B = site.data.books -%}
{%- assign l_lock = 0 -%}{%- for x in L -%}{%- if x.locked -%}{%- assign l_lock = l_lock | plus: 1 -%}{%- endif -%}{%- endfor -%}
{%- assign r_lock = 0 -%}{%- for x in R -%}{%- if x.locked -%}{%- assign r_lock = r_lock | plus: 1 -%}{%- endif -%}{%- endfor -%}
{%- assign b_lock = 0 -%}{%- for x in B -%}{%- if x.locked -%}{%- assign b_lock = b_lock | plus: 1 -%}{%- endif -%}{%- endfor -%}
{%- assign total = P.size | plus: L.size | plus: R.size | plus: B.size -%}
{%- assign open_n = total | minus: l_lock | minus: r_lock | minus: b_lock -%}
<div id="lec-hub">

<header class="lh-hero">
<p class="lh-sub">책, 강의, 교실 자료, 원고 <b>{{ total }}</b>건. <b>{{ open_n }}</b>건은 바로 열립니다.</p>
<div class="lh-tiles" id="lh-tiles" role="group" aria-label="종류로 고르기">
<button type="button" class="lh-tile" data-shelf="pub" aria-pressed="false">
<span class="lh-fan lh-fan--tall" aria-hidden="true">{% for x in P limit: 3 %}<img src="{{ x.cover }}" alt="" decoding="async">{% endfor %}</span>
<span class="lh-tile-head"><span class="lh-tile-name">서재</span><b>{{ P.size }}</b></span>
<span class="lh-tile-note">서점에서 파는 책</span>
<span class="lh-bar"><i style="width:100%"></i></span>
</button>
<button type="button" class="lh-tile" data-shelf="lec" aria-pressed="false">
<span class="lh-fan" aria-hidden="true">{% for x in L limit: 3 %}<img src="{{ x.thumbnail }}" alt="" decoding="async">{% endfor %}</span>
<span class="lh-tile-head"><span class="lh-tile-name">강의</span><b>{{ L.size }}</b></span>
<span class="lh-tile-note">열림 {{ L.size | minus: l_lock }}{% if l_lock > 0 %} · 잠금 {{ l_lock }}{% endif %}</span>
<span class="lh-bar"><i style="width:{{ L.size | minus: l_lock | times: 100 | divided_by: L.size }}%"></i></span>
</button>
<button type="button" class="lh-tile" data-shelf="res" aria-pressed="false">
<span class="lh-fan" aria-hidden="true">{% for x in R limit: 3 %}<img src="{{ x.thumbnail }}" alt="" decoding="async">{% endfor %}</span>
<span class="lh-tile-head"><span class="lh-tile-name">교실 자료</span><b>{{ R.size }}</b></span>
<span class="lh-tile-note">열림 {{ R.size | minus: r_lock }}{% if r_lock > 0 %} · 잠금 {{ r_lock }}{% endif %}</span>
<span class="lh-bar"><i style="width:{{ R.size | minus: r_lock | times: 100 | divided_by: R.size }}%"></i></span>
</button>
<button type="button" class="lh-tile" data-shelf="book" aria-pressed="false">
<span class="lh-fan" aria-hidden="true">{% for x in B limit: 3 %}<img src="{{ x.cover }}" alt="" decoding="async">{% endfor %}</span>
<span class="lh-tile-head"><span class="lh-tile-name">원고</span><b>{{ B.size }}</b></span>
<span class="lh-tile-note">열림 {{ B.size | minus: b_lock }}{% if b_lock > 0 %} · 잠금 {{ b_lock }}{% endif %}</span>
<span class="lh-bar"><i style="width:{{ B.size | minus: b_lock | times: 100 | divided_by: B.size }}%"></i></span>
</button>
</div>
</header>

<div class="lh-controls">
<input type="search" class="lh-search" id="lh-search" placeholder="제목, 대상, 태그로 찾기" aria-label="자료 찾기" autocomplete="off">
<button type="button" class="lh-toggle" id="lh-open" aria-pressed="false"><i aria-hidden="true"></i>열린 자료만</button>
<p class="lh-status"><span id="lh-count" role="status" aria-live="polite"></span><button type="button" class="lh-chip" id="lh-chip" hidden></button></p>
</div>

<section class="lh-sec" id="닷커넥터의-서재" data-shelf="pub">
<h2>닷커넥터의 서재 <span class="lec-count">{{ P.size }}</span></h2>
<div class="pub-book-grid">
{% for pb in P %}
  {% if pb.url %}<a href="{{ pb.url }}" class="pub-book-card" target="_blank" rel="noopener">{% else %}<div class="pub-book-card">{% endif %}
    <div class="pub-cover"><img src="{{ pb.cover }}" alt="{{ pb.title }} 표지" loading="lazy"></div>
    {% if pb.badge %}<span class="pub-badge">{{ pb.badge }}</span>{% endif %}
    {% if pb.series %}<span class="pub-series">{{ pb.series }}</span>{% elsif pb.edition %}<span class="pub-series">{{ pb.edition }}</span>{% endif %}
    <div class="pub-body">
      <div class="pub-title">{{ pb.title }}</div>
      {% if pb.subtitle %}<div class="pub-sub">{{ pb.subtitle }}</div>{% endif %}
      <div class="pub-meta">{{ pb.authors }}{% if pb.publisher %} · {{ pb.publisher }}{% endif %}{% if pb.year %} · {{ pb.year }}{% endif %}</div>
    </div>
    {% if pb.url %}<div class="pub-buy">{{ pb.store }}에서 보기 <span aria-hidden="true">↗</span></div>{% endif %}
  {% if pb.url %}</a>{% else %}</div>{% endif %}
{% endfor %}
</div>
</section>

<section class="lh-sec" id="워크숍-강의" data-shelf="lec">
<h2>워크숍 강의 <span class="lec-count">{{ L.size }}</span></h2>
<div class="lecture-card-grid">
{% for lecture in L %}
  <a href="{% if lecture.locked %}#{% else %}{{ lecture.hub_url }}{% endif %}" class="lecture-card lecture-card--media{% if lecture.locked %} is-locked{% endif %}"{% if lecture.locked %} data-locked="{{ lecture.locked_payload }}"{% endif %} data-tags="{{ lecture.tags | join: ' ' | escape }}">
    {% if lecture.thumbnail %}<div class="card-thumb"><img src="{{ lecture.thumbnail }}" alt="{{ lecture.title }}" loading="lazy"></div>{% endif %}
    {% if lecture.curator %}<span class="card-badge">교육자 큐레이션</span>{% endif %}
    <div class="card-body">
      <div class="card-title">{{ lecture.title }}</div>
      {% if lecture.subtitle %}<div class="card-sub">{{ lecture.subtitle }}</div>{% endif %}
      <div class="card-meta">
        <span>{{ lecture.audience }}</span>{% if lecture.duration_min %} <span class="dot"></span> <span>{{ lecture.duration_min }}분</span>{% endif %}{% if lecture.feature_count %} <span class="dot"></span> <span>{{ lecture.feature_count }}개 기능</span>{% endif %}{% if lecture.slide_count %} <span class="dot"></span> <span>슬라이드 {{ lecture.slide_count }}장</span>{% endif %}{% if lecture.chapter_count %} <span class="dot"></span> <span>{{ lecture.chapter_count }}챕터</span>{% endif %}
      </div>
      {% if lecture.locked %}<div class="lock-note"><i class="fas fa-lock" aria-hidden="true"></i> 비밀번호 보호</div>{% endif %}
    </div>
    {% if lecture.curator %}
    <div class="card-credit">
      <div><span class="credit-label">원작</span> <span class="credit-name">{{ lecture.author }}</span></div>
      <div><span class="credit-label credit-curator">큐레이션</span> <span class="credit-name">{{ lecture.curator }}</span></div>
    </div>
    {% elsif lecture.author %}
    <div class="card-credit{% if lecture.author contains '닷커넥터' %} is-own{% endif %}"><div><span class="credit-label">원작</span> <span class="credit-name">{{ lecture.author }}</span></div></div>
    {% endif %}
  </a>
{% endfor %}
</div>
</section>

<section class="lh-sec" id="교실-자료" data-shelf="res">
<h2>교실 자료 <span class="lec-count">{{ R.size }}</span></h2>
<div class="lecture-card-grid">
{% for res in R %}
  <a href="{% if res.locked %}#{% else %}{{ res.url }}{% endif %}" class="lecture-card lecture-card--media{% if res.locked %} is-locked{% endif %}"{% if res.locked %} data-locked="{{ res.locked_payload }}"{% endif %} data-tags="{{ res.tags | join: ' ' | escape }}">
    {% if res.thumbnail %}<div class="card-thumb"><img src="{{ res.thumbnail }}" alt="{{ res.title }}" loading="lazy"></div>{% endif %}
    {% if res.curator %}<span class="card-badge">교육자 큐레이션</span>{% endif %}
    <div class="card-body">
      <div class="card-title">{{ res.title }}</div>
      {% if res.subtitle %}<div class="card-sub">{{ res.subtitle }}</div>{% endif %}
      <div class="card-meta">
        <span>{{ res.audience }}</span>{% if res.meta %} <span class="dot"></span> <span>{{ res.meta }}</span>{% endif %}
      </div>
      {% if res.locked %}<div class="lock-note"><i class="fas fa-lock" aria-hidden="true"></i> 비밀번호 보호</div>{% endif %}
    </div>
    {% if res.curator %}
    <div class="card-credit">
      <div><span class="credit-label">자료</span> <span class="credit-name">{{ res.author }}</span></div>
      <div><span class="credit-label credit-curator">아카이빙</span> <span class="credit-name">{{ res.curator }}</span></div>
    </div>
    {% elsif res.author %}
    <div class="card-credit{% if res.author contains '닷커넥터' %} is-own{% endif %}"><div><span class="credit-label">자료</span> <span class="credit-name">{{ res.author }}</span></div></div>
    {% endif %}
  </a>
{% endfor %}
</div>
</section>

<section class="lh-sec" id="도서-원고" data-shelf="book">
<h2>도서 원고 <span class="lec-count">{{ B.size }}</span></h2>
<div class="lecture-card-grid">
{% for book in B %}
  <a href="{% if book.locked %}#{% else %}{{ book.url }}{% endif %}" class="lecture-card lecture-card--media book-card{% if book.locked %} is-locked{% endif %}"{% if book.locked %} data-locked="{{ book.locked_payload }}"{% elsif book.external %} target="_blank" rel="noopener"{% endif %}>
    <div class="card-thumb"><img src="{{ book.cover }}" alt="{{ book.title }} 표지" loading="lazy"></div>
    {% if book.status == "최신" %}<span class="card-badge">최신</span>
    {% elsif book.status %}<span class="card-badge badge-muted">{{ book.status }}</span>{% endif %}
    <div class="card-body">
      <div class="card-id">제{{ book.volume }}권{% if book.external %} <span class="dot"></span> 웹 도서 ↗{% endif %}</div>
      <div class="card-title">{{ book.title }}</div>
      <div class="card-meta">{{ book.audience }}</div>
      <div class="card-meta">{{ book.structure }}</div>
      {% if book.locked %}<div class="lock-note"><i class="fas fa-lock" aria-hidden="true"></i> 비밀번호 보호</div>{% endif %}
    </div>
    {% if book.author %}
    <div class="card-credit{% if book.author contains '닷커넥터' %} is-own{% endif %}"><div><span class="credit-label">저자</span> <span class="credit-name">{{ book.author }}</span></div></div>
    {% endif %}
  </a>
{% endfor %}
</div>
</section>

<p class="lh-empty" id="lh-empty" hidden>맞는 자료가 없습니다.</p>
</div>

<script>
(function () {
  // 자료실 찾기: 종류(타일), 검색어, 열린 자료만. 카드는 서버에서 그려 두고 여기서는 가리기만 한다.
  var hub = document.getElementById('lec-hub');
  if (!hub) return;
  var NAMES = { pub: '서재', lec: '강의', res: '교실 자료', book: '원고' };
  var secs = [].slice.call(hub.querySelectorAll('.lh-sec'));
  var cards = [];
  secs.forEach(function (sec) {
    [].forEach.call(sec.querySelectorAll('.pub-book-card, .lecture-card'), function (el) {
      cards.push({ el: el, sec: sec, shelf: sec.getAttribute('data-shelf'), locked: el.hasAttribute('data-locked'),
        text: (el.textContent + ' ' + (el.getAttribute('data-tags') || '')).replace(/\s+/g, ' ').toLowerCase() });
    });
  });
  var shelf = '', query = '', openOnly = false;
  var $ = function (id) { return document.getElementById(id); };
  function apply() {
    var n = 0;
    secs.forEach(function (sec) { sec._n = 0; });
    cards.forEach(function (c) {
      var ok = (!shelf || c.shelf === shelf) && (!openOnly || !c.locked) && (!query || c.text.indexOf(query) !== -1);
      c.el.hidden = !ok;
      if (ok) { n++; c.sec._n++; }
    });
    secs.forEach(function (sec) {
      sec.hidden = !sec._n;
      sec.querySelector('.lec-count').textContent = sec._n;
    });
    $('lh-empty').hidden = n > 0;
    $('lh-count').innerHTML = '<b>' + n + '</b>건';
    $('lh-chip').hidden = !shelf;
    if (shelf) { $('lh-chip').textContent = NAMES[shelf] + ' ×'; $('lh-chip').setAttribute('aria-label', NAMES[shelf] + ' 고르기 풀기'); }
    [].forEach.call(hub.querySelectorAll('.lh-tile'), function (b) {
      var on = b.getAttribute('data-shelf') === shelf;
      b.classList.toggle('is-on', on); b.classList.toggle('is-off', !!shelf && !on); b.setAttribute('aria-pressed', on);
    });
    $('lh-open').classList.toggle('is-on', openOnly); $('lh-open').setAttribute('aria-pressed', openOnly);
    var qs = [];
    if (shelf) qs.push('shelf=' + shelf);
    if (openOnly) qs.push('open=1');
    try { history.replaceState(null, '', location.pathname + (qs.length ? '?' + qs.join('&') : '') + location.hash); } catch (e) {}
  }
  $('lh-tiles').addEventListener('click', function (ev) {
    var b = ev.target.closest('.lh-tile'); if (!b) return;
    var s = b.getAttribute('data-shelf'); shelf = s === shelf ? '' : s; apply();
  });
  $('lh-chip').addEventListener('click', function () { shelf = ''; apply(); });
  $('lh-open').addEventListener('click', function () { openOnly = !openOnly; apply(); });
  $('lh-search').addEventListener('input', function () { query = this.value.trim().toLowerCase(); apply(); });
  var m = /[?&]shelf=(pub|lec|res|book)\b/.exec(location.search);
  if (m) shelf = m[1];
  openOnly = /[?&]open=1\b/.test(location.search);
  apply();
})();
</script>

{% raw %}
<script>
(function () {
  // 잠금 카드 복호화: PBKDF2-HMAC-SHA256(20만회) + AES-256-GCM.
  // payload(base64) = [ver=2][salt:16][iv:12][ciphertext+tag]. 카드마다 salt/iv가 달라
  // 동일 URL이라도 암호문이 다르며, 틀린 비번은 GCM 인증 실패로 복호화 자체가 거부된다.
  function b64ToBytes(b64) {
    var bin = atob(b64);
    var a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  async function unlock(payloadB64, pw) {
    var raw = b64ToBytes(payloadB64);
    if (raw[0] !== 2) throw new Error('format');
    var salt = raw.slice(1, 17), iv = raw.slice(17, 29), ct = raw.slice(29);
    var pwKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: salt, iterations: 200000, hash: 'SHA-256' },
      pwKey, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct);
    return new TextDecoder().decode(pt);
  }
  // window.prompt는 모바일에서 비율·타이포가 깨져 보여 커스텀 모달로 교체 (스타일: _sass/_lectures.scss)
  var overlay = null, dialog, nameEl, input, errEl, submitBtn, pendingPayload = null, busy = false;

  function buildModal() {
    overlay = document.createElement('div');
    overlay.className = 'lec-pw-overlay';
    overlay.innerHTML =
      '<form class="lec-pw-dialog" role="dialog" aria-modal="true" aria-labelledby="lec-pw-title">' +
        '<div class="lec-pw-icon"><i class="fas fa-lock" aria-hidden="true"></i></div>' +
        '<h2 class="lec-pw-title" id="lec-pw-title">비공개 자료</h2>' +
        '<p class="lec-pw-name" hidden></p>' +
        '<p class="lec-pw-desc">비밀번호를 입력하세요.</p>' +
        '<input class="lec-pw-input" type="password" autocomplete="off" placeholder="비밀번호" aria-label="비밀번호">' +
        '<p class="lec-pw-error" hidden>비밀번호가 올바르지 않습니다.</p>' +
        '<div class="lec-pw-actions">' +
          '<button type="button" class="lec-pw-btn lec-pw-cancel">취소</button>' +
          '<button type="submit" class="lec-pw-btn lec-pw-submit">열기</button>' +
        '</div>' +
      '</form>';
    document.body.appendChild(overlay);
    dialog = overlay.querySelector('.lec-pw-dialog');
    nameEl = overlay.querySelector('.lec-pw-name');
    input = overlay.querySelector('.lec-pw-input');
    errEl = overlay.querySelector('.lec-pw-error');
    submitBtn = overlay.querySelector('.lec-pw-submit');
    overlay.querySelector('.lec-pw-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
    overlay.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    dialog.addEventListener('submit', function (e) { e.preventDefault(); tryUnlock(); });
  }

  function openModal(payload, title) {
    if (!overlay) buildModal();
    pendingPayload = payload;
    nameEl.textContent = title || '';
    nameEl.hidden = !title;
    input.value = '';
    errEl.hidden = true;
    overlay.classList.add('open');
    document.body.classList.add('lec-pw-lock');
    setTimeout(function () { input.focus(); }, 60);
  }

  function closeModal() {
    if (busy) return;
    overlay.classList.remove('open');
    document.body.classList.remove('lec-pw-lock');
    pendingPayload = null;
  }

  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.textContent = on ? '확인 중…' : '열기';
  }

  function showError() {
    errEl.hidden = false;
    dialog.classList.remove('shake');
    void dialog.offsetWidth; // reflow로 shake 애니메이션 재시작
    dialog.classList.add('shake');
    input.select();
    input.focus();
  }

  function tryUnlock() {
    if (busy || !pendingPayload) return;
    var pw = input.value.replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).trim();
    if (!pw) { input.focus(); return; }
    setBusy(true);
    errEl.hidden = true;
    unlock(pendingPayload, pw).then(function (url) {
      setBusy(false);
      if (/^https:\/\/[\x21-\x7e]+$/.test(url)) {
        closeModal();
        // features에 'noopener'를 주면 성공해도 null이 와서 팝업 차단 폴백 판정이 불가 → 핸들로 opener만 끊는다
        var w = window.open(url, '_blank');
        if (w) { w.opener = null; } else { window.location.href = url; }
      } else {
        showError();
      }
    }, function () {
      setBusy(false);
      showError();
    });
  }

  document.querySelectorAll('.lecture-card[data-locked]').forEach(function (card) {
    card.addEventListener('click', function (e) {
      e.preventDefault();
      var titleEl = card.querySelector('.card-title');
      openModal(card.getAttribute('data-locked'), titleEl ? titleEl.textContent.trim() : '');
    });
  });
})();
</script>
{% endraw %}
