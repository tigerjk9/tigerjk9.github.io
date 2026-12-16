/* ============================================================
   지식 그래프 — 세컨드 브레인 (/knowledge-graph/)
   글 하나가 뉴런 하나다. 태그로 이어진 글들을 군집으로 묶고,
   군집마다 대뇌 겉면의 한 구역을 내주어 뇌 모양 점구름 위에 올린다.

   - 데이터: /knowledge-graph.json (노드만). 엣지·군집은 여기서 계산한다.
     buildEdges 점수식은 assets/js/post-graph.js(미니 그래프)와 같아야 한다.
   - 렌더: 의존성 없는 WebGL1 (점 스프라이트 + 선, 가산 블렌딩).
   - 라벨·툴팁·패널·검색은 DOM. WebGL이 없어도 검색과 패널은 동작한다.
   ============================================================ */
(function () {
  'use strict';

  // ─────────────────────────────────────────────────────────────
  // CONFIG
  // ─────────────────────────────────────────────────────────────
  var CONFIG = {
    TOP_K: 8,             // 노드당 유지할 최대 연결 수
    MIN_COMMUNITY: 5,     // 이 미만 크기 군집은 '기타'로 묶음
    LABEL_TAGS: 2,        // 군집 자동 라벨에 쓸 대표 태그 수
    FADE: 0.07,           // 비강조 노드 밝기
    OTHER: '기타',
    PALETTE: ['#ffe2b0', '#ff7a2f', '#ffb547', '#ff5140', '#ffe45e', '#ff8fa3',
              '#d6ee6a', '#ffa27a', '#f6f1e7', '#e9a23b', '#ff6f91', '#c4e3a2',
              '#ffc6dc', '#ffd07a', '#f29e6c', '#fff0a8'],
    OTHER_COLOR: '#8f867c',
    FOV: 36 * Math.PI / 180,
    DIST: 3.25, DIST_MIN: 1.35, DIST_MAX: 6.2,
    YAW0: -0.62, PITCH0: 0.2,
    CEREBRUM_POINTS: 30000,
    CEREBELLUM_POINTS: 7000,
    STEM_POINTS: 1100,
    PULSES: 90
  };

  var REDUCED = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var $ = function (id) { return document.getElementById(id); };
  var root = $('kg-container');
  if (!root) return;
  var stage = $('kg-stage'), canvas = $('kg-canvas'), labelLayer = $('kg-labels');
  var loader = $('kg-loader'), panel = $('kg-panel'), tooltip = $('kg-tooltip');
  var legendEl = $('kg-legend'), legendList = $('kg-legend-list');
  var searchInput = $('kg-search'), resultsEl = $('kg-results');
  var hint = $('kg-hint');

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function hexRgb(h) {
    return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  }
  // 결정적 난수 — 새로고침해도 같은 뇌, 같은 배치
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ─────────────────────────────────────────────────────────────
  // 그래프 구성: 태그 IDF 가중 + 노드당 top-K (post-graph.js와 동일 점수식)
  // ─────────────────────────────────────────────────────────────
  function buildEdges(nodes) {
    var N = nodes.length, df = new Map();
    nodes.forEach(function (n) {
      new Set(n.tags || []).forEach(function (t) { df.set(t, (df.get(t) || 0) + 1); });
    });
    var idf = new Map();
    df.forEach(function (c, t) { idf.set(t, Math.log(N / c)); });

    var tag2idx = new Map(), cat2idx = new Map();
    nodes.forEach(function (n, i) {
      new Set(n.tags || []).forEach(function (t) {
        if (!tag2idx.has(t)) tag2idx.set(t, []);
        tag2idx.get(t).push(i);
      });
      if (!cat2idx.has(n.group)) cat2idx.set(n.group, []);
      cat2idx.get(n.group).push(i);
    });

    var kept = new Map();
    for (var a = 0; a < N; a++) {
      var cand = new Map();
      new Set(nodes[a].tags || []).forEach(function (t) {
        var w = idf.get(t);
        tag2idx.get(t).forEach(function (b) {
          if (b !== a) cand.set(b, (cand.get(b) || 0) + w);
        });
      });
      if (cand.size === 0) {
        // 카테고리 fallback — 공유 태그가 없는 글의 고립 방지
        (cat2idx.get(nodes[a].group) || [])
          .filter(function (b) { return b !== a; }).slice(0, 2)
          .forEach(function (b) { cand.set(b, 0.01); });
      }
      Array.from(cand.entries()).sort(function (x, y) { return y[1] - x[1]; })
        .slice(0, CONFIG.TOP_K)
        .forEach(function (e) {
          var b = e[0], w = e[1];
          var key = a < b ? a + '-' + b : b + '-' + a;
          if (!kept.has(key) || kept.get(key) < w) kept.set(key, w);
        });
    }
    var edges = [];
    kept.forEach(function (w, key) {
      var p = key.split('-');
      edges.push({ source: +p[0], target: +p[1], weight: w });
    });
    return { idf: idf, edges: edges };
  }

  // 끊긴 컴포넌트를 본체의 가장 비슷한 글에 얇게 잇는다
  function bridgeComponents(nodes, edges) {
    var N = nodes.length;
    if (!N) return;
    var adj = Array.from({ length: N }, function () { return []; });
    edges.forEach(function (e) { adj[e.source].push(e.target); adj[e.target].push(e.source); });
    var comp = new Array(N).fill(-1), nc = 0;
    for (var s = 0; s < N; s++) {
      if (comp[s] !== -1) continue;
      var stack = [s]; comp[s] = nc;
      while (stack.length) {
        var v = stack.pop();
        for (var q = 0; q < adj[v].length; q++) {
          var u = adj[v][q];
          if (comp[u] === -1) { comp[u] = nc; stack.push(u); }
        }
      }
      nc++;
    }
    if (nc <= 1) return;
    var size = new Array(nc).fill(0);
    comp.forEach(function (c) { size[c]++; });
    var giant = 0;
    for (var c = 1; c < nc; c++) if (size[c] > size[giant]) giant = c;
    var giantIdx = [];
    for (var i = 0; i < N; i++) if (comp[i] === giant) giantIdx.push(i);
    var done = new Set();
    for (i = 0; i < N; i++) {
      var ci = comp[i];
      if (ci === giant || done.has(ci)) continue;
      done.add(ci);
      var rep = i;
      for (var j = 0; j < N; j++)
        if (comp[j] === ci && (nodes[j].tags || []).length > (nodes[rep].tags || []).length) rep = j;
      var repTags = new Set(nodes[rep].tags || []);
      var best = giantIdx[0], bestScore = -1;
      for (var g = 0; g < giantIdx.length; g++) {
        var gI = giantIdx[g], shared = 0;
        (nodes[gI].tags || []).forEach(function (t) { if (repTags.has(t)) shared++; });
        var score = shared * 10 + (nodes[gI].group === nodes[rep].group ? 3 : 0);
        if (score > bestScore) { bestScore = score; best = gI; }
      }
      edges.push({ source: rep, target: best, weight: 0.02 });
    }
  }

  // Louvain 군집 탐지 (가중 모듈러리티, 노드 순서 고정이라 결정적)
  function louvain(N, edges, passes) {
    passes = passes || 10;
    var adj0 = Array.from({ length: N }, function () { return []; });
    var k0 = new Array(N).fill(0), m2 = 0;
    edges.forEach(function (e) {
      adj0[e.source].push([e.target, e.weight]);
      adj0[e.target].push([e.source, e.weight]);
      k0[e.source] += e.weight; k0[e.target] += e.weight; m2 += 2 * e.weight;
    });
    if (m2 === 0) return Array.from({ length: N }, function (_, i) { return i; });

    function runLevel(n, adj, k) {
      var comm = Array.from({ length: n }, function (_, i) { return i; });
      var commTot = k.slice(), improved = true, guard = 0;
      while (improved && guard++ < 50) {
        improved = false;
        for (var v = 0; v < n; v++) {
          var cv = comm[v];
          commTot[cv] -= k[v];
          var neigh = new Map();
          for (var q = 0; q < adj[v].length; q++) {
            var u = adj[v][q][0], w = adj[v][q][1];
            if (u !== v) neigh.set(comm[u], (neigh.get(comm[u]) || 0) + w);
          }
          var bestC = cv, bestGain = 0;
          neigh.forEach(function (wIn, c) {
            var gain = wIn - commTot[c] * k[v] / m2;
            if (gain > bestGain + 1e-12) { bestGain = gain; bestC = c; }
          });
          comm[v] = bestC; commTot[bestC] += k[v];
          if (bestC !== cv) improved = true;
        }
      }
      return comm;
    }

    var curN = N, curAdj = adj0, curK = k0;
    var mapping = Array.from({ length: N }, function (_, i) { return i; });
    for (var p = 0; p < passes; p++) {
      var comm = runLevel(curN, curAdj, curK);
      var uniq = new Map();
      comm.forEach(function (c) { if (!uniq.has(c)) uniq.set(c, uniq.size); });
      var comm2 = comm.map(function (c) { return uniq.get(c); });
      var newN = uniq.size;
      mapping = mapping.map(function (m) { return comm2[m]; });
      if (newN === curN) break;
      var sAdj = Array.from({ length: newN }, function () { return new Map(); });
      for (var a = 0; a < curN; a++) {
        var ca = comm2[a];
        for (var q = 0; q < curAdj[a].length; q++) {
          var b = curAdj[a][q][0], w = curAdj[a][q][1];
          sAdj[ca].set(comm2[b], (sAdj[ca].get(comm2[b]) || 0) + w);
        }
      }
      var nAdj = Array.from({ length: newN }, function () { return []; });
      var sK = new Array(newN).fill(0);
      for (var c2 = 0; c2 < newN; c2++) {
        sAdj[c2].forEach(function (w, cb) { nAdj[c2].push([cb, w]); sK[c2] += w; });
      }
      curN = newN; curAdj = nAdj; curK = sK;
    }
    return mapping;
  }

  // ─────────────────────────────────────────────────────────────
  // 뇌 형태 — 좌표계: +x 이마 쪽, +y 정수리 쪽, ±z 좌우 반구
  //   대뇌는 중심에서 방향별 반지름 R(d)로 정의한 별꼴 곡면이다.
  //   점구름과 글 노드가 같은 R(d)를 쓰므로 노드는 늘 겉면에 얹힌다.
  // ─────────────────────────────────────────────────────────────
  var CEN = [0.04, 0.06, 0];
  var TEMPORAL = [[0.34, -0.40, 0.85], [0.34, -0.40, -0.85]].map(function (v) {
    var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
    return [v[0] / l, v[1] / l, v[2] / l];
  });

  function cerebrumR(dx, dy, dz) {
    var a = 1.02, b = 0.74, c = 0.80 * (1 - 0.10 * dx);   // 이마 쪽이 조금 좁다
    var R = 1 / Math.sqrt(dx * dx / (a * a) + dy * dy / (b * b) + dz * dz / (c * c));
    if (dy < -0.02) {                                       // 납작한 밑면
      var lim = 0.33 / (-dy);
      if (lim < R * 1.6) { var k = 8; R = -Math.log(Math.exp(-k * R) + Math.exp(-k * lim)) / k; }
    }
    // 정중선 세로 틈 (두 반구 사이)
    R *= 1 - 0.14 * smooth(-0.3, 0.2, dy) * Math.exp(-(dz * dz) / 0.010);
    // 측두엽
    for (var s = 0; s < 2; s++) {
      var t = TEMPORAL[s];
      var ang2 = 2 * (1 - (dx * t[0] + dy * t[1] + dz * t[2]));
      R *= 1 + 0.26 * Math.exp(-ang2 / 0.13);
    }
    // 뒤통수 쪽을 살짝 치켜올린다 (소뇌 자리)
    R *= 1 - 0.10 * smooth(0.2, 0.9, -dx) * smooth(0.1, 0.7, -dy);
    return R;
  }
  function surfacePoint(dx, dy, dz, scale) {
    var R = cerebrumR(dx, dy, dz) * (scale || 1);
    return [CEN[0] + dx * R, CEN[1] + dy * R, CEN[2] + dz * R];
  }
  function insideCerebrum(x, y, z, margin) {
    var vx = x - CEN[0], vy = y - CEN[1], vz = z - CEN[2];
    var r = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1e-6;
    return r < cerebrumR(vx / r, vy / r, vz / r) * (margin || 1);
  }

  // 이랑·고랑 무늬: 뒤틀린 자이로이드의 0-등위면이 겉면과 만나 구불구불한 선이 된다
  function sulcus(x, y, z) {
    var f = 15.5;
    var wx = x * f + 2.1 * Math.sin(y * 5.3 + 1.1) + 1.5 * Math.sin(z * 7.1 + 0.3);
    var wy = y * f + 2.1 * Math.sin(z * 4.9 + 2.2) + 1.5 * Math.sin(x * 6.7 + 1.9);
    var wz = z * f + 2.1 * Math.sin(x * 5.1 + 0.7) + 1.5 * Math.sin(y * 7.3 + 2.6);
    return Math.sin(wx) * Math.cos(wy) + Math.sin(wy) * Math.cos(wz) + Math.sin(wz) * Math.cos(wx);
  }
  // 가쪽 고랑(실비우스열): 측두엽 위를 비스듬히 지나는 큰 고랑
  function sylvian(dx, dy, dz) {
    if (Math.abs(dz) < 0.45 || dx < -0.35 || dx > 0.78) return 1;
    var line = -0.30 + 0.34 * (0.78 - dx) / 1.13;
    return Math.abs(dy - line) / 0.035;
  }

  function buildBrain() {
    var rnd = rng(20260711);
    var pos = [], col = [], size = [], seed = [], inten = [];
    var cTop = hexRgb('#ffdcae'), cMid = hexRgb('#ffa858'), cLow = hexRgb('#ff5a2a'), cDeep = hexRgb('#c8321c');
    function shade(y, x, warm) {
      var t = smooth(-0.62, 0.62, y + 0.10 * x + warm);
      var a, b, u;
      if (t > 0.55) { a = cMid; b = cTop; u = (t - 0.55) / 0.45; }
      else if (t > 0.2) { a = cLow; b = cMid; u = (t - 0.2) / 0.35; }
      else { a = cDeep; b = cLow; u = t / 0.2; }
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
    }
    function push(p, c, s, i) {
      pos.push(p[0], p[1], p[2]); col.push(c[0], c[1], c[2]);
      size.push(s); seed.push(rnd()); inten.push(i);
    }

    // 대뇌: 피보나치 격자(고른 점 줄무늬) 위에서 고랑 자리를 비운다
    var N = CONFIG.CEREBRUM_POINTS, GA = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), th = i * GA;
      var dx = Math.cos(th) * r, dy = y, dz = Math.sin(th) * r;
      var p = surfacePoint(dx, dy, dz, 1);
      var s = Math.abs(sulcus(p[0], p[1], p[2]));
      var sy = sylvian(dx, dy, dz);
      var groove = Math.min(s / 0.34, sy);
      var under = smooth(-0.15, -0.55, dy);          // 밑면은 성기게
      if (groove < 1) {
        if (rnd() > 0.10) continue;
        p = surfacePoint(dx, dy, dz, 0.955);
        push(p, shade(p[1], p[0], -0.25), 0.007 + rnd() * 0.004, 0.35);
        continue;
      }
      if (rnd() < under * 0.6) continue;
      var crown = smooth(1, 2.6, groove);            // 이랑 마루일수록 밝고 굵게
      var big = rnd() < 0.035;
      p = surfacePoint(dx, dy, dz, 1 + 0.012 * crown + (rnd() - 0.5) * 0.006);
      push(p, shade(p[1], p[0], (rnd() - 0.5) * 0.25),
        (big ? 0.022 : 0.0085) + rnd() * 0.006 + crown * 0.004,
        (0.6 + 0.5 * crown) * (big ? 1.2 : 1.0));
    }
    // 속을 살짝 채워 부피감을 준다
    for (i = 0; i < 2600; i++) {
      var u = rnd() * 2 - 1, ph = rnd() * 6.2832, rr = Math.sqrt(1 - u * u);
      var q = surfacePoint(Math.cos(ph) * rr, u, Math.sin(ph) * rr, 0.35 + 0.5 * Math.cbrt(rnd()));
      push(q, shade(q[1], q[0], -0.2), 0.006 + rnd() * 0.004, 0.22);
    }

    // 소뇌: 가로 주름(엽)이 촘촘한 타원체
    var CB = [-0.56, -0.47, 0], cr = [0.40, 0.27, 0.52];
    N = CONFIG.CEREBELLUM_POINTS;
    for (i = 0; i < N; i++) {
      y = 1 - 2 * (i + 0.5) / N; r = Math.sqrt(1 - y * y); th = i * GA;
      dx = Math.cos(th) * r; dy = y; dz = Math.sin(th) * r;
      var vz = 1 - 0.16 * Math.exp(-(dz * dz) / 0.02);     // 가운데 벌레부 홈
      var px = CB[0] + dx * cr[0] * vz, py = CB[1] + dy * cr[1] * vz, pz = CB[2] + dz * cr[2];
      if (insideCerebrum(px, py, pz, 0.99)) continue;
      var fol = Math.sin(py * 74 + 2.2 * Math.sin(pz * 5) + px * 9);
      if (fol < 0.05 && rnd() > 0.06) continue;
      push([px, py, pz], shade(py - 0.12, px, (rnd() - 0.5) * 0.2), 0.0085 + rnd() * 0.006, 0.6 + 0.3 * fol);
    }
    // 뇌줄기
    N = CONFIG.STEM_POINTS;
    for (i = 0; i < N; i++) {
      var t = rnd(), ang = rnd() * 6.2832;
      var rad = 0.135 - 0.05 * t + 0.02 * Math.sin(t * 9);
      var sx = -0.24 - 0.17 * t + Math.cos(ang) * rad, syy = -0.30 - 0.72 * t, sz = Math.sin(ang) * rad * 1.1;
      if (insideCerebrum(sx, syy, sz, 0.99)) continue;
      if (Math.sin(ang * 9 + t * 4) < -0.2 && rnd() > 0.1) continue;
      push([sx, syy, sz], shade(syy + 0.25, sx, 0), 0.009 + rnd() * 0.005, 0.9 * (1 - 0.45 * t));
    }
    return {
      count: size.length,
      pos: new Float32Array(pos), col: new Float32Array(col),
      size: new Float32Array(size), seed: new Float32Array(seed), inten: new Float32Array(inten)
    };
  }

  // ─────────────────────────────────────────────────────────────
  // 배치: 군집마다 겉면의 한 자리를 주고, 겉면 위에서 힘 시뮬레이션
  // ─────────────────────────────────────────────────────────────
  function layoutNodes(nodes, edges, communities) {
    var N = nodes.length, rnd = rng(7919);
    var K = communities.filter(function (c) { return c !== CONFIG.OTHER; }).length;

    // 후보 자리: 밑면을 뺀 겉면 방향들 → 가장 멀리 떨어진 K개
    var cand = [], M = 900, GA = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < M; i++) {
      var y = 1 - 2 * (i + 0.5) / M, r = Math.sqrt(1 - y * y), th = i * GA;
      var d = [Math.cos(th) * r, y, Math.sin(th) * r];
      if (d[1] < -0.22 || Math.abs(d[2]) < 0.16) continue;
      cand.push({ d: d, p: surfacePoint(d[0], d[1], d[2], 1) });
    }
    function dist2(a, b) {
      var x = a[0] - b[0], yy = a[1] - b[1], z = a[2] - b[2];
      return x * x + yy * yy + z * z;
    }
    var anchors = [];
    if (K > 0) {
      var first = 0, bestY = -9;
      cand.forEach(function (c, ci) { var s = c.d[1] * 0.4 + Math.abs(c.d[2]); if (s > bestY) { bestY = s; first = ci; } });
      anchors.push(cand[first]);
      var minD = cand.map(function (c) { return dist2(c.p, cand[first].p); });
      while (anchors.length < K) {
        var bi = 0, bd = -1;
        for (i = 0; i < cand.length; i++) if (minD[i] > bd) { bd = minD[i]; bi = i; }
        anchors.push(cand[bi]);
        for (i = 0; i < cand.length; i++) minD[i] = Math.min(minD[i], dist2(cand[i].p, cand[bi].p));
      }
    }

    // 군집 간 연결 무게 → 서로 많이 이어진 군집끼리 이웃한 자리에 놓는다
    var cw = new Map();
    edges.forEach(function (e) {
      var a = nodes[e.source].comm, b = nodes[e.target].comm;
      if (a === b || a === CONFIG.OTHER || b === CONFIG.OTHER) return;
      var key = a < b ? a + '|' + b : b + '|' + a;
      cw.set(key, (cw.get(key) || 0) + e.weight);
    });
    function w(a, b) { return cw.get(a < b ? a + '|' + b : b + '|' + a) || 0; }
    var anchorOf = new Map(), free = anchors.map(function (_, ai) { return ai; });
    for (var c = 0; c < K; c++) {
      var pick = 0, bestCost = Infinity;
      for (var f = 0; f < free.length; f++) {
        var A = anchors[free[f]], cost = 0, any = false;
        anchorOf.forEach(function (pa, pc) {
          var ww = w(c, pc);
          if (ww > 0) { any = true; cost += ww * Math.sqrt(dist2(A.p, pa.p)); }
        });
        if (!any) cost = -A.d[1];
        if (cost < bestCost) { bestCost = cost; pick = f; }
      }
      anchorOf.set(c, anchors[free[pick]]);
      free.splice(pick, 1);
    }

    // 초기 위치
    var px = new Float32Array(N), py = new Float32Array(N), pz = new Float32Array(N);
    var vx = new Float32Array(N), vy = new Float32Array(N), vz = new Float32Array(N);
    var ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N);
    function project(i) {
      var x = px[i] - CEN[0], y2 = py[i] - CEN[1], z = pz[i] - CEN[2];
      var l = Math.sqrt(x * x + y2 * y2 + z * z) || 1e-6;
      x /= l; y2 /= l; z /= l;
      var p = surfacePoint(x, y2, z, 1.015);
      px[i] = p[0]; py[i] = p[1]; pz[i] = p[2];
    }
    for (i = 0; i < N; i++) {
      var an = anchorOf.get(nodes[i].comm);
      var base = an ? an.p : [CEN[0], CEN[1] + 0.5, (rnd() < 0.5 ? -0.5 : 0.5)];
      px[i] = base[0] + (rnd() - 0.5) * 0.3; py[i] = base[1] + (rnd() - 0.5) * 0.3; pz[i] = base[2] + (rnd() - 0.5) * 0.3;
      ax[i] = an ? an.p[0] : NaN; ay[i] = an ? an.p[1] : 0; az[i] = an ? an.p[2] : 0;
      project(i);
    }

    var ITER = 160, REP = 0.0011;
    for (var it = 0; it < ITER; it++) {
      var alpha = Math.pow(1 - it / ITER, 1.4);
      // 반발 (근거리)
      for (i = 0; i < N; i++) {
        var xi = px[i], yi = py[i], zi = pz[i];
        for (var j = i + 1; j < N; j++) {
          var dx = xi - px[j], dy = yi - py[j], dz = zi - pz[j];
          var d2 = dx * dx + dy * dy + dz * dz;
          var fr = REP * alpha / (d2 + 0.0008);
          dx *= fr; dy *= fr; dz *= fr;
          vx[i] += dx; vy[i] += dy; vz[i] += dz;
          vx[j] -= dx; vy[j] -= dy; vz[j] -= dz;
        }
      }
      // 링크 스프링
      for (var e = 0; e < edges.length; e++) {
        var s = edges[e].source, t = edges[e].target;
        var lx = px[t] - px[s], ly = py[t] - py[s], lz = pz[t] - pz[s];
        var l = Math.sqrt(lx * lx + ly * ly + lz * lz) || 1e-6;
        var L = Math.max(0.06, 0.2 - edges[e].weight * 0.014);
        var k = (l - L) / l * (nodes[s].comm === nodes[t].comm ? 0.09 : 0.02) * alpha;
        lx *= k; ly *= k; lz *= k;
        vx[s] += lx; vy[s] += ly; vz[s] += lz;
        vx[t] -= lx; vy[t] -= ly; vz[t] -= lz;
      }
      for (i = 0; i < N; i++) {
        if (ax[i] === ax[i]) {                        // 군집 자리로 약하게
          vx[i] += (ax[i] - px[i]) * 0.075 * alpha;
          vy[i] += (ay[i] - py[i]) * 0.075 * alpha;
          vz[i] += (az[i] - pz[i]) * 0.075 * alpha;
        }
        if (py[i] < CEN[1] - 0.16) vy[i] += 0.012 * alpha;   // 밑면으로 숨지 않게
        vx[i] *= 0.62; vy[i] *= 0.62; vz[i] *= 0.62;
        px[i] += vx[i]; py[i] += vy[i]; pz[i] += vz[i];
        project(i);
      }
    }
    for (i = 0; i < N; i++) { nodes[i].x = px[i]; nodes[i].y = py[i]; nodes[i].z = pz[i]; }
  }

  // ─────────────────────────────────────────────────────────────
  // 행렬 (열 우선)
  // ─────────────────────────────────────────────────────────────
  function perspective(fov, aspect, near, far) {
    var f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function lookAt(e, c) {
    var zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2];
    var l = Math.sqrt(zx * zx + zy * zy + zz * zz); zx /= l; zy /= l; zz /= l;
    var xx = zz, xy = 0, xz = -zx;                    // up(0,1,0) × z
    l = Math.sqrt(xx * xx + xz * xz) || 1; xx /= l; xz /= l;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0,
      -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1];
  }

  // ─────────────────────────────────────────────────────────────
  // WebGL
  // ─────────────────────────────────────────────────────────────
  var VS_POINT = [
    'attribute vec3 aPos; attribute vec3 aCol; attribute float aSize; attribute float aSeed; attribute float aInt;',
    'uniform mat4 uProj, uView; uniform float uScale, uTime, uForm, uDim, uTwinkle, uNear, uFar, uMaxSize;',
    'varying vec3 vCol; varying float vA;',
    'void main(){',
    '  float f = clamp(uForm * 1.5 - aSeed * 0.5, 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);',
    '  vec3 jit = vec3(sin(aSeed * 91.7), cos(aSeed * 57.3), sin(aSeed * 33.1 + 1.3));',
    '  vec3 scatter = normalize(aPos + jit * 0.8) * (2.0 + aSeed * 2.6);',
    '  vec3 p = mix(scatter, aPos, f);',
    '  vec4 mv = uView * vec4(p, 1.0);',
    '  gl_Position = uProj * mv;',
    '  float depth = -mv.z;',
    '  float fade = clamp((uFar - depth) / (uFar - uNear), 0.0, 1.0);',
    '  fade = 0.10 + 0.90 * fade * fade;',
    '  float tw = 1.0 + uTwinkle * 0.32 * sin(uTime * (0.5 + aSeed * 1.9) + aSeed * 40.0);',
    '  gl_PointSize = clamp(aSize * uScale / depth * (0.7 + 0.3 * fade), 1.0, uMaxSize);',
    '  vCol = aCol; vA = aInt * fade * tw * (0.15 + 0.85 * f) * uDim;',
    '}'].join('\n');
  var FS_POINT = [
    'precision mediump float;',
    'uniform float uMode; varying vec3 vCol; varying float vA;',
    'void main(){',
    '  vec2 c = gl_PointCoord * 2.0 - 1.0; float r = length(c);',
    '  if (r > 1.0) discard;',
    '  float a; vec3 col = vCol;',
    '  if (uMode < 0.5) { a = smoothstep(1.0, 0.25, r); }',
    '  else if (uMode < 1.5) {',
    '    float core = smoothstep(0.40, 0.30, r);',
    '    float halo = pow(1.0 - r, 2.4) * 0.5;',
    '    a = core + halo; col = mix(vCol, vec3(1.0, 0.97, 0.92), core * 0.42);',
    '  } else { a = smoothstep(0.09, 0.02, abs(r - 0.88)); }',
    '  gl_FragColor = vec4(col * a * vA, a * vA);',
    '}'].join('\n');
  var VS_LINE = [
    'attribute vec3 aPos; attribute float aAlpha;',
    'uniform mat4 uProj, uView; uniform float uNear, uFar, uForm;',
    'varying float vA;',
    'void main(){',
    '  vec4 mv = uView * vec4(aPos, 1.0); gl_Position = uProj * mv;',
    '  float fade = clamp((uFar + mv.z) / (uFar - uNear), 0.0, 1.0);',
    '  vA = aAlpha * (0.12 + 0.88 * fade * fade) * smoothstep(0.75, 1.0, uForm);',
    '}'].join('\n');
  var FS_LINE = [
    'precision mediump float; uniform vec3 uColor; varying float vA;',
    'void main(){ gl_FragColor = vec4(uColor * vA, vA); }'].join('\n');

  function createGL() {
    var opts = { antialias: true, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' };
    var gl = null;
    try { gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
    if (!gl) return null;
    function shader(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    }
    function program(vs, fs, attrs, unis) {
      var p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var out = { p: p, a: {}, u: {} };
      attrs.forEach(function (n) { out.a[n] = gl.getAttribLocation(p, n); });
      unis.forEach(function (n) { out.u[n] = gl.getUniformLocation(p, n); });
      return out;
    }
    var api = { gl: gl };
    try {
      api.point = program(VS_POINT, FS_POINT, ['aPos', 'aCol', 'aSize', 'aSeed', 'aInt'],
        ['uProj', 'uView', 'uScale', 'uTime', 'uForm', 'uDim', 'uTwinkle', 'uNear', 'uFar', 'uMaxSize', 'uMode']);
      api.line = program(VS_LINE, FS_LINE, ['aPos', 'aAlpha'], ['uProj', 'uView', 'uNear', 'uFar', 'uForm', 'uColor']);
    } catch (err) { console.error('KG shader error:', err); return null; }
    api.buf = function (data, dynamic) {
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, data, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      return b;
    };
    api.set = function (b, data) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); };
    api.attr = function (loc, b, n) {
      if (loc < 0) return;
      gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
    };
    var range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE);
    api.maxPoint = Math.min(range ? range[1] : 64, 220);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0.018, 0.016, 0.016, 1);
    return api;
  }

  // ─────────────────────────────────────────────────────────────
  // 시작
  // ─────────────────────────────────────────────────────────────
  fetch('/knowledge-graph.json')
    .then(function (r) { return r.json(); })
    .then(function (data) { init(data); })
    .catch(function (err) {
      console.error('Graph load error:', err);
      loader.innerHTML = '<p>그래프를 불러오지 못했습니다.</p>';
    });

  function init(data) {
    var nodes = (data.nodes || []).map(function (n, i) {
      var o = { idx: i }; for (var k in n) o[k] = n[k]; return o;
    });
    if (!nodes.length) { loader.innerHTML = '<p>표시할 글이 없습니다.</p>'; return; }
    var N = nodes.length;

    // ── 엣지·차수 ──
    var built = buildEdges(nodes), idf = built.idf, edges = built.edges;
    bridgeComponents(nodes, edges);
    var adj = nodes.map(function () { return []; });
    edges.forEach(function (e, ei) { adj[e.source].push(ei); adj[e.target].push(ei); });
    nodes.forEach(function (n, i) { n.degree = adj[i].length; });
    var maxDeg = 1; nodes.forEach(function (n) { if (n.degree > maxDeg) maxDeg = n.degree; });
    nodes.forEach(function (n) { n.r = 0.0075 + 0.021 * Math.pow(n.degree / maxDeg, 0.75); });

    // ── 군집 ──
    var rawComm = louvain(N, edges), rawSize = new Map();
    rawComm.forEach(function (c) { rawSize.set(c, (rawSize.get(c) || 0) + 1); });
    var bigComms = Array.from(rawSize.entries())
      .filter(function (e) { return e[1] >= CONFIG.MIN_COMMUNITY; })
      .sort(function (a, b) { return b[1] - a[1]; }).map(function (e) { return e[0]; });
    var commId = new Map();
    bigComms.forEach(function (c, i) { commId.set(c, i); });
    nodes.forEach(function (n, i) { n.comm = commId.has(rawComm[i]) ? commId.get(rawComm[i]) : CONFIG.OTHER; });

    var commTags = new Map(), commSize = new Map();
    nodes.forEach(function (n) {
      commSize.set(n.comm, (commSize.get(n.comm) || 0) + 1);
      var m = commTags.get(n.comm); if (!m) { m = new Map(); commTags.set(n.comm, m); }
      new Set(n.tags || []).forEach(function (t) { m.set(t, (m.get(t) || 0) + (idf.get(t) || 0)); });
    });
    var commLabel = new Map();
    commTags.forEach(function (m, c) {
      if (c === CONFIG.OTHER) { commLabel.set(c, CONFIG.OTHER); return; }
      var top = Array.from(m.entries()).sort(function (a, b) { return b[1] - a[1]; })
        .slice(0, CONFIG.LABEL_TAGS).map(function (e) { return e[0]; });
      commLabel.set(c, top.join(' · ') || ('군집 ' + (c + 1)));
    });
    var communities = bigComms.map(function (_, i) { return i; });
    if (commSize.has(CONFIG.OTHER)) communities.push(CONFIG.OTHER);
    function color(c) { return c === CONFIG.OTHER ? CONFIG.OTHER_COLOR : CONFIG.PALETTE[c % CONFIG.PALETTE.length]; }

    // ── 배치 ──
    layoutNodes(nodes, edges, communities);

    // 군집 표지(고리 + 이름): 군집 무게중심 방향의 겉면 바로 위
    var markers = communities.filter(function (c) { return c !== CONFIG.OTHER; }).map(function (c) {
      var sx = 0, sy = 0, sz = 0;
      nodes.forEach(function (n) { if (n.comm === c) { sx += n.x - CEN[0]; sy += n.y - CEN[1]; sz += n.z - CEN[2]; } });
      var l = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1;
      var p = surfacePoint(sx / l, sy / l, sz / l, 1.05);
      return { comm: c, x: p[0], y: p[1], z: p[2], label: commLabel.get(c), count: commSize.get(c) };
    });
    var markerOf = new Map(); markers.forEach(function (m) { markerOf.set(m.comm, m); });
    var byDegree = nodes.slice().sort(function (a, b) { return b.degree - a.degree; });

    // ── 통계 ──
    $('kg-stat').innerHTML =
      '<span>글 <b>' + N.toLocaleString() + '</b></span><span>연결 <b>' + edges.length.toLocaleString() +
      '</b></span><span>군집 <b>' + communities.length + '</b></span>';

    // ── 상태 ──
    var state = { sel: null, selNbr: null, filter: null, hoverComm: null, search: null, hover: null };
    var W = 1, H = 1, DPR = 1;
    var cam = { yaw: CONFIG.YAW0, pitch: CONFIG.PITCH0, dist: CONFIG.DIST * 1.25,
      tYaw: CONFIG.YAW0, tPitch: CONFIG.PITCH0, tDist: CONFIG.DIST, ox: 0, oy: 0, tOx: 0, tOy: 0 };
    var auto = !REDUCED, lastInteract = -1e9, form = REDUCED ? 1 : 0, t0 = performance.now();
    var proj = null, view = null;
    var sx = new Float32Array(N), sy = new Float32Array(N), sw = new Float32Array(N), sfade = new Float32Array(N);

    // ── GL 자원 ──
    var G = createGL(), B = null, brain = null;
    var nodeInt = new Float32Array(N), nodeIntT = new Float32Array(N).fill(1);
    var edgeA = new Float32Array(edges.length * 2), edgeAT = new Float32Array(edges.length).fill(0.075);
    var animating = true;
    if (G) {
      brain = buildBrain();
      var nPos = new Float32Array(N * 3), nCol = new Float32Array(N * 3), nSize = new Float32Array(N), nSeed = new Float32Array(N);
      var r2 = rng(99);
      nodes.forEach(function (n, i) {
        nPos[i * 3] = n.x; nPos[i * 3 + 1] = n.y; nPos[i * 3 + 2] = n.z;
        var c = hexRgb(color(n.comm)); nCol[i * 3] = c[0]; nCol[i * 3 + 1] = c[1]; nCol[i * 3 + 2] = c[2];
        nSize[i] = n.r * 2 / 0.36; nSeed[i] = r2();
      });
      var ePos = new Float32Array(edges.length * 6);
      edges.forEach(function (e, i) {
        var a = nodes[e.source], b = nodes[e.target];
        ePos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
      });
      B = {
        bPos: G.buf(brain.pos), bCol: G.buf(brain.col), bSize: G.buf(brain.size), bSeed: G.buf(brain.seed), bInt: G.buf(brain.inten),
        nPos: G.buf(nPos), nCol: G.buf(nCol), nSize: G.buf(nSize), nSeed: G.buf(nSeed), nInt: G.buf(nodeInt, true),
        ePos: G.buf(ePos), eA: G.buf(edgeA, true),
        hPos: G.buf(new Float32Array(6), true), hA: G.buf(new Float32Array(2), true),
        xPos: G.buf(new Float32Array(3), true), xCol: G.buf(new Float32Array(3), true), xSize: G.buf(new Float32Array(1), true),
        xSeed: G.buf(new Float32Array(1), true), xInt: G.buf(new Float32Array(1), true)
      };
    } else {
      root.classList.add('kg-nogl');
      $('kg-nogl').hidden = false;
    }

    // ── 강조 목표값 계산 ──
    function focused() { return !!(state.sel || state.filter !== null || state.search || state.hoverComm !== null); }
    function recompute() {
      var i, F = CONFIG.FADE;
      for (i = 0; i < N; i++) {
        var n = nodes[i], v = 1;
        if (state.sel) v = state.selNbr.has(i) ? 1 : F * 0.7;
        else {
          if (state.filter !== null && n.comm !== state.filter) v = F;
          if (state.search && !state.search.has(i)) v = F;
          if (state.hoverComm !== null && state.filter === null && !state.search)
            v = n.comm === state.hoverComm ? 1 : 0.16;
        }
        nodeIntT[i] = v;
      }
      var foc = focused();
      for (i = 0; i < edges.length; i++) {
        var e = edges[i], both = nodeIntT[e.source] > 0.5 && nodeIntT[e.target] > 0.5;
        edgeAT[i] = state.sel ? 0.006 : (both ? (foc ? 0.2 : 0.075) : 0.006);
      }
      animating = true;
      updateHighlightEdges();
    }
    var hCount = 0, hColor = [1, 0.6, 0.3];
    function updateHighlightEdges() {
      if (!G) return;
      if (!state.sel) { hCount = 0; return; }
      var list = adj[state.sel.idx], p = new Float32Array(list.length * 6), a = new Float32Array(list.length * 2);
      list.forEach(function (ei, k) {
        var e = edges[ei], s = nodes[e.source], t = nodes[e.target];
        p.set([s.x, s.y, s.z, t.x, t.y, t.z], k * 6);
        var w = 0.35 + Math.min(e.weight, 8) * 0.07; a[k * 2] = w; a[k * 2 + 1] = w;
      });
      G.set(B.hPos, p); G.set(B.hA, a); hCount = list.length * 2;
      var c = hexRgb(color(state.sel.comm)); hColor = [c[0] * 0.5 + 0.5, c[1] * 0.5 + 0.45, c[2] * 0.5 + 0.4];
    }

    // ── 신호 펄스: 엣지를 따라 흐르는 빛 ──
    var pulses = [], pr = rng(4242);
    function spawnPulse(p) {
      var ei;
      if (state.sel && adj[state.sel.idx].length) {
        ei = adj[state.sel.idx][Math.floor(pr() * adj[state.sel.idx].length)];
        p.rev = edges[ei].target === state.sel.idx;
      } else {
        ei = Math.floor(pr() * edges.length); p.rev = pr() < 0.5;
        for (var tries = 0; tries < 6 && edgeAT[ei] < 0.02; tries++) ei = Math.floor(pr() * edges.length);
      }
      p.e = ei; p.t = 0; p.speed = 0.35 + pr() * 0.6;
    }
    if (!REDUCED) for (var pi = 0; pi < CONFIG.PULSES; pi++) { var pp = {}; spawnPulse(pp); pp.t = pr(); pulses.push(pp); }

    // ── 크기·투영 ──
    function resize() {
      W = stage.clientWidth || 1; H = stage.clientHeight || 1;
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
      if (G) G.gl.viewport(0, 0, canvas.width, canvas.height);
      layoutOffsets();
    }
    // 범례·패널이 가리는 만큼 뇌의 중심을 옆으로 민다
    function layoutOffsets() {
      var mobile = W <= 720;
      var left = (!mobile && !legendEl.classList.contains('is-collapsed')) ? legendEl.offsetWidth + 16 : 0;
      var right = (!mobile && panel.classList.contains('is-open')) ? panel.offsetWidth + 16 : 0;
      cam.tOx = (left - right) / W;
      cam.tOy = (mobile && panel.classList.contains('is-open')) ? panel.offsetHeight / H : (mobile ? 0.05 : 0.04);
      // 뇌 너비(약 2.2)가 남은 폭에 들어오도록 카메라를 물린다
      var avail = Math.max(160, W - left - right);
      cam.fit = Math.max(1, (mobile ? 3.3 : 3.6) * H / avail / CONFIG.DIST);
    }
    function eyePos() {
      var cp = Math.cos(cam.pitch);
      return [cam.dist * cp * Math.sin(cam.yaw), cam.dist * Math.sin(cam.pitch) - 0.08, cam.dist * cp * Math.cos(cam.yaw)];
    }
    function updateMatrices() {
      proj = perspective(CONFIG.FOV, W / H, 0.1, 30);
      proj[8] = -cam.ox; proj[9] = -cam.oy;
      view = lookAt(eyePos(), [0, -0.08, 0]);
    }
    function projectNodes() {
      var m = view, p = proj, near = cam.dist - 1.05, far = cam.dist + 1.05;
      for (var i = 0; i < N; i++) {
        var n = nodes[i];
        var vx = m[0] * n.x + m[4] * n.y + m[8] * n.z + m[12];
        var vy = m[1] * n.x + m[5] * n.y + m[9] * n.z + m[13];
        var vz = m[2] * n.x + m[6] * n.y + m[10] * n.z + m[14];
        var w = -vz;
        sx[i] = ((p[0] * vx + p[8] * vz) / w * 0.5 + 0.5) * W;
        sy[i] = (1 - ((p[5] * vy + p[9] * vz) / w * 0.5 + 0.5)) * H;
        sw[i] = w; sfade[i] = clamp((far - w) / (far - near), 0, 1);
      }
    }
    function projectPoint(x, y, z) {
      var m = view, p = proj;
      var vx = m[0] * x + m[4] * y + m[8] * z + m[12];
      var vy = m[1] * x + m[5] * y + m[9] * z + m[13];
      var vz = m[2] * x + m[6] * y + m[10] * z + m[14];
      var w = -vz, near = cam.dist - 1.05, far = cam.dist + 1.05;
      return { x: ((p[0] * vx + p[8] * vz) / w * 0.5 + 0.5) * W, y: (1 - ((p[5] * vy + p[9] * vz) / w * 0.5 + 0.5)) * H,
        w: w, fade: clamp((far - w) / (far - near), 0, 1) };
    }
    function pxScale() { return H / (2 * Math.tan(CONFIG.FOV / 2)); }   // 깊이 1에서 월드 1단위의 CSS px

    // ── 라벨 ──
    var labelPool = [];
    function getLabel(k) {
      if (!labelPool[k]) { var el = document.createElement('div'); el.className = 'kg-label'; labelLayer.appendChild(el); labelPool[k] = { el: el, text: null, cls: null }; }
      return labelPool[k];
    }
    // 글자 폭 어림: 한글·한자는 1em, 나머지는 0.56em
    function textEm(s) {
      var w = 0;
      for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 0x2e7f ? 1 : 0.56;
      return w;
    }
    function short(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
    function updateLabels() {
      var items = [], i, ps = pxScale();
      // 군집 이름
      markers.forEach(function (m) {
        var q = projectPoint(m.x, m.y, m.z);
        var on = state.filter === null ? (state.hoverComm === null || state.hoverComm === m.comm) : state.filter === m.comm;
        if (state.sel) on = false;
        var op = smooth(0.42, 0.62, q.fade) * (on ? 1 : 0.18) * smooth(0.8, 1, form);
        m.sx = q.x; m.sy = q.y; m.op = op;
        if (op > 0.05) items.push({ x: q.x + 15, y: q.y, text: m.label, sub: m.count, cls: 'kg-label--comm', op: op, pri: 3 });
      });
      // 선택 글과 이웃
      if (state.sel) {
        var s = state.sel.idx;
        items.push({ x: sx[s] + nodes[s].r * ps / sw[s] + 12, y: sy[s], text: short(nodes[s].label, 30), cls: 'kg-label--sel', op: 1, pri: 5 });
        state.selNbr.forEach(function (j) {
          if (j === s || sfade[j] < 0.3) return;
          items.push({ x: sx[j] + nodes[j].r * ps / sw[j] + 8, y: sy[j], text: short(nodes[j].label, 22), cls: 'kg-label--node', op: 0.9, pri: 2 + nodes[j].degree / 1000 });
        });
      } else {
        // 가까이 볼수록 허브 글 제목을 더 드러낸다
        var z = clamp((CONFIG.DIST - cam.dist) / (CONFIG.DIST - CONFIG.DIST_MIN), 0, 1);
        var count = form < 1 ? 0 : Math.round(6 + z * 46), shown = 0;
        for (i = 0; i < byDegree.length && shown < count; i++) {
          var n = byDegree[i], j2 = n.idx;
          if (nodeIntT[j2] < 0.5 || sfade[j2] < 0.55) continue;
          if (sx[j2] < 0 || sx[j2] > W || sy[j2] < 0 || sy[j2] > H) continue;
          shown++;
          items.push({ x: sx[j2] + n.r * ps / sw[j2] + 7, y: sy[j2], text: short(n.label, 20), cls: 'kg-label--node',
            op: 0.55 + 0.35 * z, pri: 1 + n.degree / 1000 });
        }
      }
      // 겹침 제거 (우선순위 순으로 자리 차지)
      items.sort(function (a, b) { return b.pri - a.pri; });
      var placed = [], k = 0;
      for (i = 0; i < items.length; i++) {
        var it = items[i];
        var fs = it.cls === 'kg-label--node' ? 11.5 : 12.5;
        var wpx = textEm(it.text) * fs + (it.sub ? 30 : 4) + (it.cls === 'kg-label--node' ? 0 : 18), hpx = it.cls === 'kg-label--node' ? 16 : 24;
        var x0 = it.x, y0 = it.y - hpx / 2, hit = false;
        if (x0 + wpx > W - 6) x0 = it.x - wpx - 26;   // 오른쪽이 모자라면 왼쪽으로
        if (it.pri >= 5) x0 = clamp(x0, 6, Math.max(6, W - wpx - 6));
        else if (x0 < 6 || y0 < 50) continue;
        for (var q2 = 0; q2 < placed.length; q2++) {
          var pl = placed[q2];
          if (x0 < pl[0] + pl[2] && x0 + wpx > pl[0] && y0 < pl[1] + pl[3] && y0 + hpx > pl[1]) { hit = true; break; }
        }
        if (hit && it.pri < 5) continue;
        placed.push([x0, y0, wpx, hpx]);
        var L = getLabel(k++);
        var key = it.text + '|' + (it.sub || '');
        if (L.text !== key) {
          L.el.textContent = it.text;
          if (it.sub) { var sp = document.createElement('span'); sp.textContent = it.sub; L.el.appendChild(sp); }
          L.text = key;
        }
        if (L.cls !== it.cls) { L.el.className = 'kg-label ' + it.cls; L.cls = it.cls; }
        L.el.style.color = it.color || '';
        L.el.style.opacity = it.op.toFixed(2);
        L.el.style.transform = 'translate(' + x0.toFixed(1) + 'px,' + (y0 + hpx / 2).toFixed(1) + 'px) translateY(-50%)';
      }
      for (; k < labelPool.length; k++) if (labelPool[k].text !== null || labelPool[k].el.style.opacity !== '0') {
        labelPool[k].el.style.opacity = '0';
      }
    }

    // ── 그리기 ──
    var ringPos = new Float32Array(64 * 3), ringCol = new Float32Array(64 * 3), ringSize = new Float32Array(64),
      ringSeed = new Float32Array(64), ringInt = new Float32Array(64);
    var pPos = new Float32Array(CONFIG.PULSES * 3), pCol = new Float32Array(CONFIG.PULSES * 3), pSize = new Float32Array(CONFIG.PULSES),
      pSeed = new Float32Array(CONFIG.PULSES), pInt = new Float32Array(CONFIG.PULSES);
    function bindPoints(pos, col, size, seed, inten) {
      var a = G.point.a;
      G.attr(a.aPos, pos, 3); G.attr(a.aCol, col, 3); G.attr(a.aSize, size, 1); G.attr(a.aSeed, seed, 1); G.attr(a.aInt, inten, 1);
    }
    function draw(time, dt) {
      var gl = G.gl, u, i;
      gl.clear(gl.COLOR_BUFFER_BIT);
      var near = cam.dist - 1.05, far = cam.dist + 1.05, scale = pxScale() * DPR;
      var foc = focused();
      brainDim += ((foc ? 0.42 : 1) - brainDim) * Math.min(1, dt * 6);

      // 엣지
      gl.useProgram(G.line.p); u = G.line.u;
      gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniform1f(u.uNear, near); gl.uniform1f(u.uFar, far); gl.uniform1f(u.uForm, form);
      gl.uniform3f(u.uColor, 1.0, 0.62, 0.34);
      G.attr(G.line.a.aPos, B.ePos, 3); G.attr(G.line.a.aAlpha, B.eA, 1);
      gl.drawArrays(gl.LINES, 0, edges.length * 2);
      if (hCount) {
        gl.uniform3f(u.uColor, hColor[0], hColor[1], hColor[2]);
        G.attr(G.line.a.aPos, B.hPos, 3); G.attr(G.line.a.aAlpha, B.hA, 1);
        gl.drawArrays(gl.LINES, 0, hCount);
      }

      // 점
      gl.useProgram(G.point.p); u = G.point.u;
      gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniformMatrix4fv(u.uView, false, view);
      gl.uniform1f(u.uScale, scale); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uForm, form);
      gl.uniform1f(u.uNear, near); gl.uniform1f(u.uFar, far); gl.uniform1f(u.uMaxSize, G.maxPoint);
      gl.uniform1f(u.uTwinkle, REDUCED ? 0 : 1);
      // 뇌 점구름
      gl.uniform1f(u.uMode, 0); gl.uniform1f(u.uDim, brainDim);
      bindPoints(B.bPos, B.bCol, B.bSize, B.bSeed, B.bInt);
      gl.drawArrays(gl.POINTS, 0, brain.count);
      // 글 노드
      gl.uniform1f(u.uMode, 1); gl.uniform1f(u.uDim, 1); gl.uniform1f(u.uTwinkle, REDUCED ? 0 : 0.35);
      bindPoints(B.nPos, B.nCol, B.nSize, B.nSeed, B.nInt);
      gl.drawArrays(gl.POINTS, 0, N);
      // 펄스
      if (pulses.length && form >= 1) {
        for (i = 0; i < pulses.length; i++) {
          var p = pulses[i]; p.t += dt * p.speed;
          if (p.t >= 1) spawnPulse(p);
          var e = edges[p.e], a = nodes[p.rev ? e.target : e.source], b = nodes[p.rev ? e.source : e.target], t = p.t;
          pPos[i * 3] = a.x + (b.x - a.x) * t; pPos[i * 3 + 1] = a.y + (b.y - a.y) * t; pPos[i * 3 + 2] = a.z + (b.z - a.z) * t;
          var sel = state.sel ? 1 : edgeAT[p.e] / (foc ? 0.2 : 0.075);
          pCol[i * 3] = 1; pCol[i * 3 + 1] = 0.9; pCol[i * 3 + 2] = 0.72;
          pSize[i] = state.sel ? 0.03 : 0.02; pSeed[i] = 0; pInt[i] = Math.sin(t * Math.PI) * (state.sel ? 1 : 0.75) * clamp(sel, 0, 1);
        }
        G.set(B.xPos, pPos); G.set(B.xCol, pCol); G.set(B.xSize, pSize); G.set(B.xSeed, pSeed); G.set(B.xInt, pInt);
        gl.uniform1f(u.uMode, 0); gl.uniform1f(u.uTwinkle, 0); gl.uniform1f(u.uForm, 1);
        bindPoints(B.xPos, B.xCol, B.xSize, B.xSeed, B.xInt);
        gl.drawArrays(gl.POINTS, 0, pulses.length);
      }
      // 고리: 군집 표지 + 선택·호버
      var rc = 0;
      function ring(x, y, z, c, s, a) {
        if (rc >= 64) return;
        ringPos[rc * 3] = x; ringPos[rc * 3 + 1] = y; ringPos[rc * 3 + 2] = z;
        ringCol[rc * 3] = c[0]; ringCol[rc * 3 + 1] = c[1]; ringCol[rc * 3 + 2] = c[2];
        ringSize[rc] = s; ringSeed[rc] = 0; ringInt[rc] = a; rc++;
      }
      var white = [1, 0.97, 0.92];
      markers.forEach(function (m) { if (m.op > 0.03) ring(m.x, m.y, m.z, white, 0.085, 0.95 * Math.min(1, m.op * 1.4)); });
      var pulse = REDUCED ? 1 : 1 + 0.08 * Math.sin(time * 3.2);
      if (state.sel) ring(state.sel.x, state.sel.y, state.sel.z, white, state.sel.r * 6.2 * pulse, 1.6);
      if (state.hover && state.hover !== state.sel) ring(state.hover.x, state.hover.y, state.hover.z, white, state.hover.r * 5.4, 1.2);
      if (rc) {
        G.set(B.xPos, ringPos.subarray(0, rc * 3)); G.set(B.xCol, ringCol.subarray(0, rc * 3)); G.set(B.xSize, ringSize.subarray(0, rc));
        G.set(B.xSeed, ringSeed.subarray(0, rc)); G.set(B.xInt, ringInt.subarray(0, rc));
        gl.uniform1f(u.uTwinkle, 0); gl.uniform1f(u.uForm, form);
        // 표지 중심의 밝은 점
        gl.uniform1f(u.uMode, 1);
        var mk = markers.length;
        bindPoints(B.xPos, B.xCol, B.xSize, B.xSeed, B.xInt);
        gl.drawArrays(gl.POINTS, 0, Math.min(mk, rc));
        gl.uniform1f(u.uMode, 2);
        gl.drawArrays(gl.POINTS, 0, rc);
      }
    }
    var brainDim = 1;

    // ── 프레임 ──
    var last = performance.now();
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var time = (now - t0) / 1000;
      if (form < 1) form = Math.min(1, Math.max(form, (now - t0) / 2400));   // 느린 기기에서도 2.4초 안에 끝낸다
      if (auto && !state.sel && !dragging && now - lastInteract > 2600) cam.tYaw += dt * 0.085;
      var k = Math.min(1, dt * 7);
      cam.yaw += (cam.tYaw - cam.yaw) * k; cam.pitch += (cam.tPitch - cam.pitch) * k;
      cam.dist += (cam.tDist * (cam.fit || 1) - cam.dist) * Math.min(1, dt * 5);
      cam.ox += (cam.tOx - cam.ox) * k; cam.oy += (cam.tOy - cam.oy) * k;
      updateMatrices(); projectNodes();
      if (animating) {
        var moving = false, i, k2 = Math.min(1, dt * 9);
        for (i = 0; i < N; i++) {
          var d = nodeIntT[i] - nodeInt[i];
          if (Math.abs(d) > 0.004) { nodeInt[i] += d * k2; moving = true; } else nodeInt[i] = nodeIntT[i];
        }
        for (i = 0; i < edges.length; i++) {
          var d2 = edgeAT[i] - edgeA[i * 2];
          if (Math.abs(d2) > 0.0008) { edgeA[i * 2] += d2 * k2; moving = true; } else edgeA[i * 2] = edgeAT[i];
          edgeA[i * 2 + 1] = edgeA[i * 2];
        }
        if (G) { G.set(B.nInt, nodeInt); G.set(B.eA, edgeA); }
        animating = moving;
      }
      if (G) draw(time, dt);
      updateLabels();
      requestAnimationFrame(frame);
    }

    // ── 선택·필터·검색 ──
    function neighborsOf(node) {
      var ids = new Set([node.idx]);
      adj[node.idx].forEach(function (ei) { ids.add(edges[ei].source); ids.add(edges[ei].target); });
      return ids;
    }
    function shortestYaw(target) {
      var d = (target - cam.tYaw) % (2 * Math.PI);
      if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      return cam.tYaw + d;
    }
    function lookAtPoint(x, y, z, dist) {
      var vx = x, vy = y + 0.08, vz = z, l = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      cam.tYaw = shortestYaw(Math.atan2(vx, vz));
      cam.tPitch = clamp(Math.asin(vy / l) * 0.85, -0.5, 1.15);
      if (dist) cam.tDist = dist;
    }
    function select(node, fly) {
      state.sel = node; state.selNbr = neighborsOf(node); state.hover = null;
      showPanel(node); recompute();
      if (fly) lookAtPoint(node.x, node.y, node.z, Math.min(cam.tDist, 2.7));
      try { history.replaceState(null, '', '?post=' + encodeURIComponent(node.id)); } catch (e) {}
      if (hint) hint.classList.add('is-hidden');
    }
    function deselect() {
      if (!state.sel) return;
      state.sel = null; state.selNbr = null;
      panel.classList.remove('is-open'); layoutOffsets(); recompute();
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
    }
    function setFilter(c, fly) {
      state.filter = (c === null || state.filter === c) ? null : c;
      if (state.sel) { state.sel = null; state.selNbr = null; panel.classList.remove('is-open'); layoutOffsets(); }
      legendList.querySelectorAll('.kg-legend-item').forEach(function (el) {
        var on = state.filter === null ? el.dataset.comm === 'all' : el.dataset.comm === String(state.filter);
        el.classList.toggle('is-active', on); el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      recompute();
      if (state.filter === null) { cam.tDist = CONFIG.DIST; cam.tPitch = CONFIG.PITCH0; }
      else if (fly !== false) {
        var m = markerOf.get(state.filter);
        if (m) lookAtPoint(m.x, m.y, m.z, 3.0);
      }
    }

    function showPanel(node) {
      var col = color(node.comm);
      $('kg-panel-title').textContent = node.label;
      var catEl = $('kg-panel-cat');
      catEl.textContent = commLabel.get(node.comm) || CONFIG.OTHER;
      catEl.style.color = col; catEl.style.borderColor = col + '66'; catEl.style.background = col + '1c';
      $('kg-panel-date').textContent = (node.date || '') + (node.group ? ' · ' + node.group : '');
      $('kg-panel-tags').innerHTML = (node.tags || []).map(function (t) {
        return '<button type="button" class="kg-tag" data-tag="' + esc(t) + '">' + esc(t) + '</button>';
      }).join('');
      $('kg-panel-excerpt').textContent = node.excerpt || '';
      var rel = adj[node.idx].map(function (ei) {
        var e = edges[ei], other = nodes[e.source === node.idx ? e.target : e.source];
        var shared = (node.tags || []).filter(function (t) { return (other.tags || []).indexOf(t) !== -1; });
        return { other: other, weight: e.weight, shared: shared };
      }).sort(function (a, b) { return b.weight - a.weight; }).slice(0, 7);
      var relEl = $('kg-panel-related');
      relEl.innerHTML = rel.length ? '<div class="kg-related-title">이어진 글 <span>' + adj[node.idx].length + '</span></div>' + rel.map(function (r) {
        return '<button type="button" class="kg-related-item" data-idx="' + r.other.idx + '">' +
          '<span class="kg-related-dot" style="background:' + color(r.other.comm) + '"></span>' +
          '<span class="kg-related-text">' + esc(r.other.label) +
          (r.shared.length ? '<span class="kg-related-shared">' + esc(r.shared.slice(0, 4).join(' · ')) + '</span>' : '') +
          '</span></button>';
      }).join('') : '';
      $('kg-panel-link').href = node.url;
      panel.classList.add('is-open'); panel.scrollTop = 0;
      layoutOffsets();
    }
    panel.addEventListener('click', function (ev) {
      var rel = ev.target.closest('.kg-related-item');
      if (rel) { select(nodes[+rel.dataset.idx], true); return; }
      var tag = ev.target.closest('.kg-tag');
      if (tag) { searchInput.value = tag.dataset.tag; deselect(); runSearch(true); }
    });
    $('kg-panel-close').addEventListener('click', deselect);

    // 범례
    function legendItem(key, label, count, col) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'kg-legend-item'; b.dataset.comm = key; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="kg-legend-dot" style="background:' + col + ';color:' + col + '"></span>' +
        '<span class="kg-legend-name">' + esc(label) + '</span><span class="kg-legend-count">' + count + '</span>';
      legendList.appendChild(b);
      return b;
    }
    var allBtn = legendItem('all', '전체', N, '#fff3e0');
    allBtn.classList.add('is-active'); allBtn.setAttribute('aria-pressed', 'true');
    communities.forEach(function (c) { legendItem(String(c), commLabel.get(c), commSize.get(c), color(c)); });
    function commFromKey(k) { return k === 'all' ? null : (k === CONFIG.OTHER ? CONFIG.OTHER : +k); }
    legendList.addEventListener('click', function (ev) {
      var b = ev.target.closest('.kg-legend-item'); if (!b) return;
      state.hoverComm = null;
      var c = commFromKey(b.dataset.comm);
      if (c === null) setFilter(null); else setFilter(c);
    });
    legendList.addEventListener('mouseover', function (ev) {
      var b = ev.target.closest('.kg-legend-item'); if (!b) return;
      var c = commFromKey(b.dataset.comm);
      if (state.hoverComm !== c) { state.hoverComm = c; recompute(); }
    });
    legendList.addEventListener('mouseleave', function () {
      if (state.hoverComm !== null) { state.hoverComm = null; recompute(); }
    });
    $('kg-legend-toggle').addEventListener('click', function () {
      var c = legendEl.classList.toggle('is-collapsed');
      this.setAttribute('aria-expanded', c ? 'false' : 'true');
      layoutOffsets();
    });

    // 검색
    var searchTimer = null, results = [], resIdx = -1;
    function runSearch(fly) {
      var q = searchInput.value.trim().toLowerCase();
      if (!q) { state.search = null; results = []; renderResults(); recompute(); return; }
      var hits = [];
      nodes.forEach(function (n) {
        var inTitle = n.label.toLowerCase().indexOf(q) !== -1;
        var inTag = (n.tags || []).some(function (t) { return t.toLowerCase().indexOf(q) !== -1; });
        if (inTitle || inTag) hits.push({ n: n, score: (inTitle ? 2 : 0) + (inTag ? 1 : 0) + n.degree / 1000 });
      });
      hits.sort(function (a, b) { return b.score - a.score || (a.n.date < b.n.date ? 1 : -1); });
      state.search = new Set(hits.map(function (h) { return h.n.idx; }));
      results = hits.map(function (h) { return h.n; });
      resIdx = -1; renderResults(); recompute();
      // 결과가 한곳에 모여 있을 때만 그쪽으로 돈다 (흩어져 있으면 평균 방향이 무의미)
      if (fly && results.length) {
        var mx = 0, my = 0, mz = 0; results.forEach(function (n) { mx += n.x; my += n.y; mz += n.z; });
        mx /= results.length; my /= results.length; mz /= results.length;
        var spread = 0; results.forEach(function (n) { spread += Math.hypot(n.x - mx, n.y - my, n.z - mz); });
        if (results.length === 1) lookAtPoint(mx, my, mz, 2.7);
        else if (spread / results.length < 0.45) lookAtPoint(mx, my, mz, CONFIG.DIST);
      }
    }
    function renderResults() {
      var q = searchInput.value.trim();
      if (!q) { resultsEl.hidden = true; resultsEl.innerHTML = ''; return; }
      var head = '<div class="kg-results-head">' + (results.length ? results.length + '편' : '맞는 글이 없습니다') + '</div>';
      resultsEl.innerHTML = head + results.slice(0, 40).map(function (n, i) {
        return '<button type="button" class="kg-result' + (i === resIdx ? ' is-cur' : '') + '" data-idx="' + n.idx + '">' +
          '<span class="kg-legend-dot" style="background:' + color(n.comm) + ';color:' + color(n.comm) + '"></span>' +
          '<span class="kg-result-title">' + esc(n.label) + '</span><span class="kg-result-date">' + esc((n.date || '').slice(2)) + '</span></button>';
      }).join('');
      resultsEl.hidden = false;
    }
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer); searchTimer = setTimeout(function () { deselect(); runSearch(true); }, 160);
    });
    searchInput.addEventListener('focus', function () { if (searchInput.value.trim()) renderResults(); });
    searchInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        if (!results.length) return;
        ev.preventDefault();
        var max = Math.min(results.length, 40);
        resIdx = (resIdx + (ev.key === 'ArrowDown' ? 1 : -1) + max) % max;
        renderResults();
        var cur = resultsEl.querySelector('.is-cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
      } else if (ev.key === 'Enter' && results.length) {
        ev.preventDefault(); resultsEl.hidden = true; select(results[Math.max(0, resIdx)], true); searchInput.blur();
      }
    });
    resultsEl.addEventListener('click', function (ev) {
      var b = ev.target.closest('.kg-result'); if (!b) return;
      resultsEl.hidden = true; select(nodes[+b.dataset.idx], true);
    });
    document.addEventListener('pointerdown', function (ev) {
      if (!ev.target.closest('#kg-searchbox')) resultsEl.hidden = true;
    });

    function resetAll() {
      searchInput.value = ''; state.search = null; results = []; renderResults();
      deselect(); state.filter = 'x'; setFilter(null);
      cam.tYaw = shortestYaw(CONFIG.YAW0); cam.tPitch = CONFIG.PITCH0; cam.tDist = CONFIG.DIST;
    }
    $('kg-reset-btn').addEventListener('click', resetAll);
    var autoBtn = $('kg-auto-btn');
    function syncAuto() { autoBtn.classList.toggle('is-on', auto); autoBtn.setAttribute('aria-pressed', auto ? 'true' : 'false'); }
    autoBtn.addEventListener('click', function () { auto = !auto; lastInteract = -1e9; syncAuto(); });
    syncAuto();

    // ── 포인터: 회전·확대·호버·클릭 ──
    var dragging = false, pointers = new Map(), downX = 0, downY = 0, moved = 0, pinch0 = 0, dist0 = 0;
    function pick(mx, my) {
      var best = null, bestScore = Infinity, ps = pxScale();
      for (var i = 0; i < N; i++) {
        if (nodeIntT[i] < 0.5 || sfade[i] < 0.22) continue;
        var dx = sx[i] - mx, dy = sy[i] - my, d = Math.sqrt(dx * dx + dy * dy);
        var rad = Math.max(9, nodes[i].r * ps / sw[i] * 1.5 + 4);
        if (d > rad) continue;
        var score = d - sfade[i] * 14;          // 앞쪽 노드를 우선
        if (score < bestScore) { bestScore = score; best = nodes[i]; }
      }
      return best;
    }
    function pickMarker(mx, my) {
      for (var i = 0; i < markers.length; i++) {
        var m = markers[i]; if (m.op < 0.4) continue;
        var dx = m.sx - mx, dy = m.sy - my;
        if (dx * dx + dy * dy < 14 * 14) return m;
      }
      return null;
    }
    function local(ev) { var r = stage.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }
    stage.addEventListener('pointerdown', function (ev) {
      if (ev.target.closest('.kg-ui')) return;
      pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
      try { stage.setPointerCapture(ev.pointerId); } catch (e) {}
      if (pointers.size === 1) { dragging = true; downX = ev.clientX; downY = ev.clientY; moved = 0; }
      else if (pointers.size === 2) {
        var pts = Array.from(pointers.values());
        pinch0 = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]); dist0 = cam.tDist; moved = 99;
      }
      lastInteract = performance.now(); stage.classList.add('is-dragging');
    });
    stage.addEventListener('pointermove', function (ev) {
      var prev = pointers.get(ev.pointerId);
      if (prev && pointers.size === 2) {
        pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
        var pts = Array.from(pointers.values());
        var d = Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]);
        if (pinch0 > 0) cam.tDist = clamp(dist0 * pinch0 / d, CONFIG.DIST_MIN, CONFIG.DIST_MAX);
        lastInteract = performance.now(); return;
      }
      if (prev && dragging) {
        var dx = ev.clientX - prev[0], dy = ev.clientY - prev[1];
        pointers.set(ev.pointerId, [ev.clientX, ev.clientY]);
        moved += Math.abs(dx) + Math.abs(dy);
        var sp = 0.0052 * clamp(cam.dist / CONFIG.DIST, 0.45, 1.2);
        cam.tYaw -= dx * sp; cam.tPitch = clamp(cam.tPitch + dy * sp, -0.75, 1.25);
        lastInteract = performance.now(); tooltip.hidden = true;
        return;
      }
      if (ev.pointerType === 'touch' || ev.target.closest('.kg-ui')) return;
      var p = local(ev), n = pick(p[0], p[1]);
      if (n !== state.hover) { state.hover = n; }
      var m = n ? null : pickMarker(p[0], p[1]);
      stage.style.cursor = (n || m) ? 'pointer' : '';
      if (n) {
        tooltip.innerHTML = '<b>' + esc(n.label) + '</b><span>' + esc(commLabel.get(n.comm)) + ' · ' + esc(n.date || '') + '</span>';
        tooltip.hidden = false;
        var tx = Math.min(ev.clientX + 16, window.innerWidth - tooltip.offsetWidth - 8);
        tooltip.style.transform = 'translate(' + tx + 'px,' + (ev.clientY + 14) + 'px)';
      } else tooltip.hidden = true;
    });
    function up(ev) {
      var had = pointers.has(ev.pointerId);
      pointers.delete(ev.pointerId);
      if (pointers.size === 0) { dragging = false; stage.classList.remove('is-dragging'); pinch0 = 0; }
      if (!had || ev.type === 'pointercancel') return;
      if (moved < 7 && pointers.size === 0 && !ev.target.closest('.kg-ui')) {
        var p = local(ev), n = pick(p[0], p[1]);
        if (n) { if (state.sel === n) deselect(); else select(n, false); return; }
        var m = pickMarker(p[0], p[1]);
        if (m) { setFilter(m.comm); return; }
        if (state.sel) deselect();
      }
    }
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerleave', function () { state.hover = null; tooltip.hidden = true; });
    stage.addEventListener('wheel', function (ev) {
      if (ev.target.closest('.kg-ui')) return;
      ev.preventDefault();
      var d = ev.deltaMode === 1 ? ev.deltaY * 30 : ev.deltaY;
      cam.tDist = clamp(cam.tDist * Math.exp(d * 0.0011), CONFIG.DIST_MIN, CONFIG.DIST_MAX);
      lastInteract = performance.now();
    }, { passive: false });
    stage.addEventListener('dblclick', function (ev) {
      if (ev.target.closest('.kg-ui')) return;
      var p = local(ev), n = pick(p[0], p[1]);
      if (n) window.open(n.url, '_blank', 'noopener');
    });

    // ── 키보드 ──
    document.addEventListener('keydown', function (ev) {
      var typing = document.activeElement === searchInput;
      if (ev.key === 'Escape') {
        if (!resultsEl.hidden) { resultsEl.hidden = true; }
        else if (state.sel) deselect();
        else if (searchInput.value) { searchInput.value = ''; runSearch(false); searchInput.blur(); }
        else if (state.filter !== null) setFilter(null);
      } else if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) {
        return;
      } else if (ev.key === 'r' || ev.key === 'R') { resetAll(); }
      else if (ev.key === '/') { ev.preventDefault(); searchInput.focus(); searchInput.select(); }
      else if (ev.key === ' ') { ev.preventDefault(); auto = !auto; lastInteract = -1e9; syncAuto(); }
      else if (ev.key === 'ArrowLeft') { cam.tYaw -= 0.25; lastInteract = performance.now(); }
      else if (ev.key === 'ArrowRight') { cam.tYaw += 0.25; lastInteract = performance.now(); }
      else if (ev.key === 'ArrowUp') { cam.tPitch = clamp(cam.tPitch + 0.15, -0.75, 1.25); lastInteract = performance.now(); }
      else if (ev.key === 'ArrowDown') { cam.tPitch = clamp(cam.tPitch - 0.15, -0.75, 1.25); lastInteract = performance.now(); }
      else if (ev.key === '+' || ev.key === '=') { cam.tDist = clamp(cam.tDist * 0.85, CONFIG.DIST_MIN, CONFIG.DIST_MAX); }
      else if (ev.key === '-') { cam.tDist = clamp(cam.tDist / 0.85, CONFIG.DIST_MIN, CONFIG.DIST_MAX); }
    });

    // ── 가동 ──
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
    resize();
    if (W <= 720) legendEl.classList.add('is-collapsed'), layoutOffsets();
    recompute();
    loader.hidden = true;
    root.classList.add('is-ready');
    if (hint) setTimeout(function () { hint.classList.add('is-hidden'); }, 6500);

    // 글에서 넘어온 경우(?post=id) 그 글을 바로 짚는다
    var want = null;
    try { want = new URLSearchParams(location.search).get('post'); } catch (e) {}
    if (want) {
      var norm = function (u) { try { u = decodeURIComponent(u); } catch (e) {} return u.replace(/\/+$/, ''); };
      var target = nodes.filter(function (n) { return n.id === want || norm(n.url) === norm(want); })[0];
      if (target) { form = Math.max(form, 0.6); select(target, true); cam.yaw = cam.tYaw; cam.pitch = cam.tPitch; }
    }
    requestAnimationFrame(frame);

    // 검증용 훅 (헤드리스 점검에서 상태 확인)
    window.__kg = { nodes: nodes, edges: edges, communities: communities, select: select, setFilter: setFilter, cam: cam, state: state,
      screen: function (i) { return [sx[i], sy[i], sfade[i]]; } };
  }
})();
