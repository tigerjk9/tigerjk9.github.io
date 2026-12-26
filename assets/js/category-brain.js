/* ==========================================================================
   카테고리 뇌 지도 (#cat-brain)
   - 뇌 점구름: KGBrain.drawStatic (지식그래프와 같은 시점)
   - 글이 많은 카테고리를 뇌 겉면의 허브로 올리고 이름표(링크)를 붙인다
   - 선: 한 글에 함께 붙은 카테고리. 아래 글 목록(.taxonomy__section)에서 센다
   - 화면 밖이거나 동작 줄이기 설정이면 움직임을 멈춘다
   ========================================================================== */
(function () {
  var root = document.getElementById('cat-brain');
  var KB = window.KGBrain;
  if (root && !KB) root.classList.add('is-idle'); // 뇌 모양 스크립트가 없으면 로딩 고리를 끈다
  if (!root || !KB) return;
  var stage = root.querySelector('.cat-brain__stage');
  var cloud = root.querySelector('.cat-brain__cloud');
  var glow = root.querySelector('.cat-brain__glow');
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var COLS = [[255, 226, 176], [255, 181, 71], [255, 143, 163], [214, 238, 106], [255, 122, 47], [255, 200, 120]];

  // ── 카테고리 목록 (글 많은 순) ──
  var cats = [].slice.call(root.querySelectorAll('.cat-brain__hub')).map(function (el) {
    var b = el.querySelector('b');
    return { el: el, slug: el.getAttribute('data-slug'), name: b ? b.textContent : '', n: +el.getAttribute('data-n') || 0 };
  }).sort(function (a, b) { return b.n - a.n; });
  // 태그처럼 수가 많으면 위 60개만 쓴다
  cats.slice(60).forEach(function (c) { c.el.hidden = true; });
  cats = cats.slice(0, 60);
  if (!cats.length) return;
  var maxN = cats[0].n, bySlug = {};
  var byName = {};
  cats.forEach(function (c, i) { c.i = i; c.col = COLS[i % COLS.length]; bySlug[c.slug] = c; byName[c.name] = c; });

  // ── 함께 붙은 횟수: 아래 목록에서 글 주소별 카테고리를 모은다 ──
  var co = {};
  (function () {
    var lists = [], data = document.getElementById('cat-brain-data');
    if (data) {
      // 홈: 글마다 카테고리 이름 배열
      try {
        JSON.parse(data.textContent).forEach(function (names) {
          var l = [];
          (names || []).forEach(function (nm) { var c = byName[nm]; if (c && l.indexOf(c.i) < 0) l.push(c.i); });
          lists.push(l);
        });
      } catch (e) { lists = []; }
    } else {
      var byPost = {};
      [].forEach.call(document.querySelectorAll('.taxonomy__section'), function (sec) {
        var c = bySlug[sec.id];
        if (!c) return;
        [].forEach.call(sec.querySelectorAll('.archive__item-title a, .tax-list a'), function (a) {
          var h = a.getAttribute('href');
          (byPost[h] || (byPost[h] = [])).push(c.i);
        });
      });
      Object.keys(byPost).forEach(function (h) { lists.push(byPost[h]); });
    }
    lists.forEach(function (l) {
      for (var x = 0; x < l.length; x++) for (var y = x + 1; y < l.length; y++) {
        var k = Math.min(l[x], l[y]) + '_' + Math.max(l[x], l[y]);
        co[k] = (co[k] || 0) + 1;
      }
    });
  })();
  function coCount(a, b) { return co[Math.min(a, b) + '_' + Math.max(a, b)] || 0; }

  // 겉면 후보 자리 (시드 고정)
  var rnd = KB.rng(4242), dirs = [];
  while (dirs.length < 900) {
    var u = rnd() * 2 - 1, ph = rnd() * 6.2832, r = Math.sqrt(1 - u * u);
    if (u < -0.25) continue;
    dirs.push([Math.cos(ph) * r, u, Math.sin(ph) * r]);
  }

  var W = 0, H = 0, dpr = 1, ctx = null, links = [], pulses = [], shown = [], active = -1;
  var running = false, visible = true, t0 = 0;

  function layout() {
    var rect = stage.getBoundingClientRect();
    W = Math.round(rect.width); H = Math.round(rect.height);
    if (W < 40 || H < 40) return false;
    var small = W < 560;
    var pj = KB.drawStatic(cloud, W, H, { gain: 0.5, fill: small ? 1 : 0.97 });
    if (!pj) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    glow.width = Math.round(W * dpr); glow.height = Math.round(H * dpr);
    ctx = glow.getContext('2d');

    // 이름표 수는 칸 폭이 아니라 그려진 뇌의 폭으로 정한다 (칸이 넓어도 뇌는 높이에 묶인다)
    var bw = pj.scale * 2.25;
    var LABELS = Math.min(cats.length, bw < 360 ? 8 : bw < 560 ? 10 : 14);
    var padX = small ? 34 : 46;
    var cand = dirs.map(function (d) {
      var p = KB.surfacePoint(d[0], d[1], d[2], 1.02), q = pj.project(p[0], p[1], p[2]);
      return { x: q[0], y: q[1], f: q[2] };
    }).filter(function (c) { return c.f > 0.55 && c.x > padX && c.x < W - padX && c.y > 22 && c.y < H - 44; });
    if (cand.length < cats.length) return false;

    // 가장 멀리 떨어진 자리부터 고른다. 이름표가 가로로 길어서 가로 간격을 더 쳐준다
    var cx = 0, cy = 0;
    cand.forEach(function (c) { cx += c.x; cy += c.y; });
    cx /= cand.length; cy /= cand.length;
    function dist(a, b) { return Math.hypot((a.x - b.x) * 0.6, a.y - b.y); }
    var picked = [], best = cand.map(function () { return Infinity; });
    var first = 0, fd = Infinity;
    cand.forEach(function (c, i) { var d = Math.hypot(c.x - cx, c.y - cy); if (d < fd) { fd = d; first = i; } });
    var cur = first;
    for (var k = 0; k < cats.length; k++) {
      picked.push(cand[cur]);
      var far = -1, nxt = 0;
      for (var i = 0; i < cand.length; i++) {
        var d = dist(cand[i], cand[cur]);
        if (d < best[i]) best[i] = d;
        if (best[i] > far) { far = best[i]; nxt = i; }
      }
      cur = nxt;
    }
    // 이름표 자리: 가운데에 가까운 자리에 큰 카테고리
    var main = picked.slice(0, LABELS).sort(function (a, b) {
      return Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy);
    });
    var rest = picked.slice(LABELS);
    var unit = small ? 0.8 : 1;
    cats.forEach(function (c, i) {
      var s = i < LABELS ? main[i] : rest[i - LABELS];
      c.x = s.x; c.y = s.y; c.f = s.f; c.labeled = i < LABELS;
      c.r = c.labeled ? (5 + 11 * Math.sqrt(c.n / maxN)) * unit : 2.6 * unit;
      if (c.labeled) {
        c.el.hidden = false;
        c.el.style.setProperty('--d', Math.round(c.r * 2 + 8) + 'px');
        c.el.style.left = c.x.toFixed(1) + 'px';
        c.el.style.top = c.y.toFixed(1) + 'px';
      } else c.el.hidden = true;
    });
    shown = cats.filter(function (c) { return c.labeled; });
    // 이름표가 무대 밖으로 나가면 글자만 안쪽으로 민다 (점은 제자리)
    shown.forEach(function (c) {
      var half = c.el.offsetWidth / 2, sx = 0;
      if (c.x - half < 6) sx = 6 - (c.x - half);
      else if (c.x + half > W - 6) sx = W - 6 - (c.x + half);
      c.el.style.setProperty('--sx', sx.toFixed(1) + 'px');
    });

    // 선: 이름표 있는 카테고리끼리는 상대 셋까지, 작은 점은 가장 많이 겹친 허브 하나
    var seen = {}; links = [];
    var maxCo = 1;
    Object.keys(co).forEach(function (k2) { if (co[k2] > maxCo) maxCo = co[k2]; });
    function add(a, b, n) {
      var key = Math.min(a, b) + '_' + Math.max(a, b);
      if (seen[key] || !n) return;
      seen[key] = 1;
      links.push({ a: a, b: b, w: 0.25 + 0.75 * Math.log(1 + n) / Math.log(1 + maxCo) });
    }
    cats.forEach(function (c) {
      var partners = shown.filter(function (o) { return o.i !== c.i; }).map(function (o) {
        return { i: o.i, n: coCount(c.i, o.i) };
      }).filter(function (o) { return o.n >= (c.labeled ? 2 : 1); }).sort(function (x, y) { return y.n - x.n; });
      partners.slice(0, c.labeled ? 3 : 1).forEach(function (o) { add(c.i, o.i, o.n); });
    });
    var pr = KB.rng(31);
    pulses = [];
    for (var m = 0; m < Math.min(22, links.length); m++) {
      pulses.push({ l: Math.floor(pr() * links.length), t: pr(), sp: 0.22 + pr() * 0.4, rev: pr() < 0.5 });
    }
    return true;
  }

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }

  function draw(time) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    links.forEach(function (l) {
      var a = cats[l.a], b = cats[l.b];
      var on = active < 0 ? 1 : (l.a === active || l.b === active ? 2.4 : 0.25);
      ctx.lineWidth = (0.5 + 1.3 * l.w) * (on > 1 ? 1.4 : 1);
      ctx.strokeStyle = 'rgba(255,164,102,' + Math.min(0.9, (0.1 + 0.22 * l.w) * on).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    cats.forEach(function (c) {
      var tw = REDUCED ? 1 : 0.8 + 0.2 * Math.sin(time * (0.7 + (c.i % 7) * 0.17) + c.i * 2.1);
      var dim = active < 0 || c.i === active || coCount(c.i, active) > 0 ? 1 : 0.35;
      var a = tw * dim, R = c.r * (c.labeled ? 2.6 : 2.2);
      var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, R);
      g.addColorStop(0, rgba([255, 250, 240], 0.95 * a));
      g.addColorStop(0.3, rgba(c.col, 0.6 * a));
      g.addColorStop(1, rgba(c.col, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, 6.2832); ctx.fill();
      if (c.labeled) {
        ctx.lineWidth = c.i === active ? 2 : 1.2;
        ctx.strokeStyle = rgba(c.col, (c.i === active ? 1 : 0.7) * dim);
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r + 3, 0, 6.2832); ctx.stroke();
      }
    });
    if (!REDUCED) {
      pulses.forEach(function (p) {
        var l = links[p.l];
        if (!l) return;
        var a = cats[p.rev ? l.b : l.a], b = cats[p.rev ? l.a : l.b];
        var x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
        ctx.fillStyle = 'rgba(255,242,220,' + (0.9 * Math.sin(p.t * Math.PI)).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 6.2832); ctx.fill();
      });
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  var last = 0;
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    var pr = KB.rng(Math.floor(now));
    pulses.forEach(function (p) {
      p.t += dt * p.sp;
      if (p.t >= 1) { p.t = 0; p.l = Math.floor(pr() * links.length); p.rev = pr() < 0.5; }
    });
    draw((now - t0) / 1000);
    requestAnimationFrame(frame);
  }
  function start() {
    if (running || REDUCED || !visible || document.hidden) return;
    running = true; last = 0; requestAnimationFrame(frame);
  }
  function stop() { running = false; }
  function setActive(i) {
    active = i;
    cats.forEach(function (c) {
      c.el.classList.toggle('is-active', c.i === i);
      c.el.classList.toggle('is-dim', i >= 0 && c.i !== i && !coCount(c.i, i));
    });
    if (!running) draw((performance.now() - t0) / 1000);
  }

  function init() {
    if (!layout()) { root.classList.add('is-idle'); return; } // 그릴 수 없으면 로딩 고리를 끈다
    root.classList.add('is-ready');
    t0 = performance.now();
    draw(0);
    cats.forEach(function (c) {
      c.el.addEventListener('mouseenter', function () { setActive(c.i); });
      c.el.addEventListener('mouseleave', function () { setActive(-1); });
      c.el.addEventListener('focus', function () { setActive(c.i); });
      c.el.addEventListener('blur', function () { setActive(-1); });
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else stop();
      }).observe(root);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
    var rt = null, lastW = W;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (Math.abs(stage.getBoundingClientRect().width - lastW) < 2) return;
        if (layout()) { lastW = W; draw((performance.now() - t0) / 1000); }
      }, 200);
    });
  }

  init();
})();
