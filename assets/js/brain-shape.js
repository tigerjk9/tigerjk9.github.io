/* ============================================================
   뇌 형태 — 지식 그래프(/knowledge-graph/)와 글의 미니 그래프가 함께 쓴다.
   knowledge-graph.js, post-graph.js보다 먼저 실어야 한다 (window.KGBrain).
   ============================================================ */
(function () {
  'use strict';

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

  function buildBrain(density) {
    density = density || 1;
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
    var N = Math.round(30000 * density), GA = Math.PI * (3 - Math.sqrt(5));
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
    for (i = 0; i < Math.round(2600 * density); i++) {
      var u = rnd() * 2 - 1, ph = rnd() * 6.2832, rr = Math.sqrt(1 - u * u);
      var q = surfacePoint(Math.cos(ph) * rr, u, Math.sin(ph) * rr, 0.35 + 0.5 * Math.cbrt(rnd()));
      push(q, shade(q[1], q[0], -0.2), 0.006 + rnd() * 0.004, 0.22);
    }

    // 소뇌: 가로 주름(엽)이 촘촘한 타원체
    var CB = [-0.56, -0.47, 0], cr = [0.40, 0.27, 0.52];
    N = Math.round(7000 * density);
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
    N = Math.round(1100 * density);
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


  // ── 2D 정사영 렌더 (미니 그래프·홈 배너) ──
  // 지식그래프 기본 시점(YAW -0.62, PITCH 0.2)에서 본 뇌를 캔버스에 한 번 그린다.
  // 반환값 project(x,y,z) → [캔버스 css px x, y, 앞쪽일수록 1에 가까운 fade]
  var cache = {};
  function projector(W, H, o) {
    var yaw = o.yaw == null ? -0.62 : o.yaw, pitch = o.pitch == null ? 0.2 : o.pitch, cp = Math.cos(pitch);
    var zx = cp * Math.sin(yaw), zy = Math.sin(pitch), zz = cp * Math.cos(yaw);
    var xl = Math.sqrt(zz * zz + zx * zx), xx = zz / xl, xz = -zx / xl;
    var yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
    // 뇌가 상자에 들어차도록 맞춘다 (대략 가로 2.25 × 세로 1.95 단위)
    var scale = Math.min((W - 14) / 2.25, (H - 10) / 1.95) * (o.fill || 1);
    var ox = W / 2 + 0.02 * scale + (o.dx || 0), oy = H / 2 - 0.16 * scale + (o.dy || 0);
    return {
      scale: scale,
      project: function (px, py, pz) {
        var depth = px * zx + py * zy + pz * zz;
        return [ox + (px * xx + pz * xz) * scale, oy - (px * yx + py * yy + pz * yz) * scale,
          Math.max(0, Math.min(1, (depth + 1.05) / 2.1))];
      }
    };
  }
  function drawStatic(canvas, W, H, o) {
    o = o || {};
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    var density = o.density || 1;
    var b = cache[density] || (cache[density] = buildBrain(density));
    var pj = projector(W, H, o), gain = o.gain == null ? 0.62 : o.gain, sizeMul = o.sizeMul || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < b.count; i++) {
      var q = pj.project(b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2]);
      var a = b.inten[i] * (0.08 + 0.92 * q[2] * q[2]) * gain;
      if (a < 0.03) continue;
      var r = Math.max(0.5, b.size[i] * pj.scale * 0.55 * sizeMul);
      ctx.fillStyle = 'rgba(' + Math.round(b.col[i * 3] * 255) + ',' + Math.round(b.col[i * 3 + 1] * 255) + ',' +
        Math.round(b.col[i * 3 + 2] * 255) + ',' + Math.min(1, a).toFixed(3) + ')';
      if (r < 1.2) ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
      else { ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.2832); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over';
    return pj;
  }

  window.KGBrain = {
    CEN: CEN, cerebrumR: cerebrumR, surfacePoint: surfacePoint, insideCerebrum: insideCerebrum,
    buildBrain: buildBrain, drawStatic: drawStatic, projector: projector, rng: rng, hexRgb: hexRgb, smooth: smooth, clamp: clamp
  };
})();
