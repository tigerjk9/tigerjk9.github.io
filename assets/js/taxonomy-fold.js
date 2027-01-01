/* 카테고리·태그 페이지 접기.
   글 목록은 HTML에 전부 있다(뇌 지도가 거기서 선을 센다). 여기서는 보이는 양만 줄인다.
   - 분류마다 글 몇 편만 보이고 나머지는 버튼으로 펼친다
   - 태그처럼 분류가 많으면 위 몇 개만 보이고, 색인·뇌 지도·주소(#이름)로 고른 분류는 바로 열린다
   - 색인이 길면 찾기 입력과 전체 보기 버튼을 붙인다 */
(function () {
  'use strict';
  var root = document.getElementById('tax-fold');
  if (!root) return;
  var word = root.getAttribute('data-word') || '분류';
  var nPosts = Math.min(5, Math.max(3, +root.getAttribute('data-posts') || 5));
  var capSec = +root.getAttribute('data-sections') || 0;
  var capIdx = +root.getAttribute('data-index') || 0;
  var index = root.querySelector('.taxonomy__index');
  var items = index ? [].slice.call(index.children) : [];
  var secs = [].slice.call(root.querySelectorAll('.taxonomy__section'));
  var shown = capSec ? Math.min(capSec, secs.length) : secs.length;
  var STEP = capSec || 24;
  function num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function btn(cls, text) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.textContent = text;
    return b;
  }

  // ── 분류마다 글 접기 ──
  secs.forEach(function (sec, i) {
    var list = sec.querySelector('.tax-list, .entries-list');
    var n = list ? list.children.length : 0;
    if (n > nPosts) {
      sec.classList.add('is-folded');
      var b = btn('tax-more', '나머지 ' + num(n - nPosts) + '편 보기');
      b.setAttribute('aria-expanded', 'false');
      b._rest = n - nPosts;
      list.parentNode.insertBefore(b, list.nextSibling);
    }
    if (i >= shown) sec.classList.add('is-away');
  });
  function setOpen(sec, open) {
    var b = sec.querySelector('.tax-more');
    sec.classList.toggle('is-open', open);
    if (!b) return;
    sec.classList.toggle('is-folded', !open);
    b.setAttribute('aria-expanded', open);
    b.textContent = open ? '접기' : '나머지 ' + num(b._rest) + '편 보기';
  }

  // ── 분류 더 보기 ──
  var next = null;
  function nextText() { return word + ' ' + Math.min(STEP, secs.length - shown) + '개 더 보기 · 남은 ' + num(secs.length - shown) + '개'; }
  if (shown < secs.length) {
    next = btn('tax-next', nextText());
    root.appendChild(next);
  }

  // ── 색인 줄이기와 찾기 ──
  var all = null, filter = null, none = null;
  if (capIdx && items.length > capIdx) {
    items.forEach(function (li, i) {
      var name = li.querySelector('strong');
      li._t = (name ? name.textContent : li.textContent).toLowerCase();
      if (i >= capIdx) li.classList.add('is-away');
    });
    filter = document.createElement('input');
    filter.type = 'search'; filter.className = 'tax-filter'; filter.autocomplete = 'off';
    filter.placeholder = word + ' 찾기'; filter.setAttribute('aria-label', word + ' 찾기');
    index.parentNode.insertBefore(filter, index);
    none = document.createElement('p');
    none.className = 'tax-none'; none.hidden = true; none.textContent = '맞는 ' + word + '가 없습니다.';
    all = btn('tax-all', '전체 ' + num(items.length) + '개 보기');
    all.setAttribute('aria-expanded', 'false');
    index.parentNode.insertBefore(all, index.nextSibling);
    index.parentNode.insertBefore(none, all);
    filter.addEventListener('input', function () {
      var q = filter.value.trim().toLowerCase(), hit = 0;
      root.classList.toggle('is-filtering', !!q);
      items.forEach(function (li) {
        var miss = !!q && li._t.indexOf(q) === -1;
        li.classList.toggle('is-miss', miss);
        if (q && !miss) hit++;
      });
      none.hidden = !q || hit > 0;
      all.hidden = !!q;
    });
    filter.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      var first = index.querySelector('li:not(.is-miss) a');
      if (filter.value.trim() && first) { ev.preventDefault(); first.click(); }
    });
  }

  root.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('.tax-more'))) {
      var sec = b.closest('.taxonomy__section'), open = !sec.classList.contains('is-open');
      setOpen(sec, open);
      if (!open && sec.getBoundingClientRect().top < 0) sec.scrollIntoView({ block: 'start' });
      return;
    }
    if (next && t.closest('.tax-next')) {
      var to = Math.min(secs.length, shown + STEP), first = secs[shown];
      for (var i = shown; i < to; i++) secs[i].classList.remove('is-away');
      shown = to;
      if (shown >= secs.length) { next.remove(); next = null; } else next.textContent = nextText();
      var h = first && first.querySelector('.archive__subtitle');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      return;
    }
    if (all && t.closest('.tax-all')) {
      var on = !root.classList.contains('is-all');
      root.classList.toggle('is-all', on);
      all.setAttribute('aria-expanded', on);
      all.textContent = on ? '접기' : '전체 ' + num(items.length) + '개 보기';
    }
  });

  // ── 주소의 #이름, 색인, 뇌 지도의 점으로 고른 분류는 바로 열어 보인다 ──
  function openHash() {
    var id = location.hash.slice(1);
    if (!id) return;
    try { id = decodeURIComponent(id); } catch (e) {}
    var sec = document.getElementById(id);
    if (!sec || !sec.classList.contains('taxonomy__section')) return;
    sec.classList.remove('is-away');
    setOpen(sec, true);
    sec.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', openHash);
  // 같은 #이름을 다시 누르면 hashchange가 안 온다
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href*="#"]');
    if (a && a.hash && a.hash === location.hash && a.pathname === location.pathname) setTimeout(openHash, 0);
  });
  root.classList.add('tax-ready', 'tax-fold--' + nPosts);
  openHash();
  window.addEventListener('load', function () { if (location.hash) openHash(); });
})();
