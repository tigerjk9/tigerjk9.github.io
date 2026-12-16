/* ==========================================================================
   홈 지식그래프 배너 (#home-brain)
   - 뇌 점구름: KGBrain.drawStatic으로 한 번 그린다 (지식그래프와 같은 시점)
   - 그 위 캔버스에 겉면의 빛나는 뉴런과 그 사이를 흐르는 신호를 그린다
   - 화면 밖이거나 동작 줄이기 설정이면 멈춘다
   ========================================================================== */
(function () {
  var root = document.getElementById('home-brain');
  var KB = window.KGBrain;
  if (!root || !KB) return;
  var stage = root.querySelector('.home-brain__stage');
  var cloud = root.querySelector('.home-brain__cloud');
  var glow = root.querySelector('.home-brain__glow');
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NEURONS = 170;
  var W = 0, H = 0, dpr = 1, ctx = null, neurons = [], links = [], pulses = [], running = false, visible = true, t0 = 0;

  // 대뇌 겉면 위의 고정된 뉴런 자리 (시드 고정)
  var rnd = KB.rng(9001), dirs = [];
  while (dirs.length < NEURONS) {
    var u = rnd() * 2 - 1, ph = rnd() * 6.2832, r = Math.sqrt(1 - u * u);
    var d = [Math.cos(ph) * r, u, Math.sin(ph) * r];
    if (d[1] < -0.3) continue;
    dirs.push({ d: d, big: rnd() < 0.12, seed: rnd(), hue: rnd() });
  }

  function layout() {
    var rect = stage.getBoundingClientRect();
    W = Math.round(rect.width); H = Math.round(rect.height);
    if (W < 40 || H < 40) return false;
    var opts = { gain: 0.7, fill: 0.96 };
    var pj = KB.drawStatic(cloud, W, H, opts);
    if (!pj) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    glow.width = Math.round(W * dpr); glow.height = Math.round(H * dpr);
    ctx = glow.getContext('2d');
    neurons = dirs.map(function (n) {
      var p = KB.surfacePoint(n.d[0], n.d[1], n.d[2], 1.015);
      var q = pj.project(p[0], p[1], p[2]);
      return { x: q[0], y: q[1], f: q[2], p: p, big: n.big, seed: n.seed, hue: n.hue };
    }).filter(function (n) { return n.f > 0.35; });
    // 가까운 뉴런끼리 잇는다 (3D 거리 기준, 각 2개)
    links = [];
    neurons.forEach(function (a, i) {
      var near = neurons.map(function (b, j) {
        return { j: j, d: Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) };
      }).filter(function (o) { return o.j > i && o.d < 0.42; }).sort(function (x, y) { return x.d - y.d; }).slice(0, 2);
      near.forEach(function (o) { links.push([i, o.j]); });
    });
    var pr = KB.rng(77);
    pulses = [];
    for (var k = 0; k < Math.min(26, links.length); k++) {
      pulses.push({ l: Math.floor(pr() * links.length), t: pr(), sp: 0.25 + pr() * 0.45, rev: pr() < 0.5 });
    }
    return true;
  }

  var COLS = [[255, 226, 176], [255, 181, 71], [255, 143, 163], [214, 238, 106], [255, 122, 47]];
  function draw(time) {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    // 연결선
    ctx.lineWidth = 0.6;
    links.forEach(function (l) {
      var a = neurons[l[0]], b = neurons[l[1]];
      ctx.strokeStyle = 'rgba(255,160,100,' + (0.09 * Math.min(a.f, b.f)).toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });
    // 뉴런
    neurons.forEach(function (n) {
      var tw = REDUCED ? 1 : 0.72 + 0.28 * Math.sin(time * (0.6 + n.seed * 1.6) + n.seed * 40);
      var c = COLS[Math.floor(n.hue * COLS.length)];
      var R = (n.big ? 7.5 : 4.2) * (0.6 + 0.4 * n.f);
      var a = (0.35 + 0.65 * n.f) * tw;
      var g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, R);
      g.addColorStop(0, 'rgba(255,250,240,' + (0.95 * a).toFixed(3) + ')');
      g.addColorStop(0.28, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (0.55 * a).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(n.x, n.y, R, 0, 6.2832); ctx.fill();
    });
    // 신호
    if (!REDUCED) {
      pulses.forEach(function (p) {
        var l = links[p.l], a = neurons[l[p.rev ? 1 : 0]], b = neurons[l[p.rev ? 0 : 1]];
        var x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t, al = Math.sin(p.t * Math.PI);
        ctx.fillStyle = 'rgba(255,242,220,' + (0.85 * al).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, 6.2832); ctx.fill();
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

  function init() {
    if (!layout()) return;
    root.classList.add('is-ready');
    t0 = performance.now();
    draw(0);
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

  if ('requestIdleCallback' in window) requestIdleCallback(init, { timeout: 1500 });
  else setTimeout(init, 300);
})();
