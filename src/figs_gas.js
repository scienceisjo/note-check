/* 문제 그림 — 중1 기체의 성질(2026-12-02). 약속은 figs.js 와 같다: 답이 되는 말(어느 쪽 압력이 큰지, 온도가 높은지 등)은
   적지 않고 (가) · (나) 기호와 조건만 보여 준다. 입자 화살표 길이 = 입자의 빠르기(온도가 같으면 같은 길이). fzN · fzText 는 figs_force.js. */

/* 늘 같은 자리에 찍히는 흩어진 수 */
function gzRnd(seed) { return function () { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }; }
/* 기체 입자 하나와 움직이는 쪽 화살표(len 0 이면 화살표 없음) */
function gzMol(x, y, a, len) {
  var c = Math.cos(a), d = Math.sin(a), s = '<circle cx="' + fzN(x) + '" cy="' + fzN(y) + '" r="4.4" fill="#79b0d3" stroke="#2f5f80" stroke-width="1"/>';
  if (!len) return s;
  var x0 = x + c * 6, y0 = y + d * 6, x1 = x + c * (7 + len), y1 = y + d * (7 + len), bx = x1 - c * 4.5, by = y1 - d * 4.5;
  return s + '<path d="M' + fzN(x0) + ' ' + fzN(y0) + 'L' + fzN(bx) + ' ' + fzN(by) + '" fill="none" stroke="#2f5f80" stroke-width="1.3" stroke-linecap="round"/>' +
    '<path d="M' + fzN(x1) + ' ' + fzN(y1) + 'L' + fzN(bx - d * 2.6) + ' ' + fzN(by + c * 2.6) + 'L' + fzN(bx + d * 2.6) + ' ' + fzN(by - c * 2.6) + 'Z" fill="#2f5f80"/>';
}
/* 칸(x, y, w, h)에 입자 n 개를 cols 줄로 흩어 놓는다. 화살표가 벽 밖으로 나가면 방향을 90°씩 돌린다 */
function gzFill(x, y, w, h, cols, rows, n, len, seed) {
  var r = gzRnd(seed), cw = w / cols, ch = h / rows, s = '', k = 0;
  for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
    if (k++ >= n) break;
    var jx = Math.max(0, cw / 2 - 8), jy = Math.max(0, ch / 2 - 8);
    var px = x + cw * (i + 0.5) + (r() * 2 - 1) * jx, py = y + ch * (j + 0.5) + (r() * 2 - 1) * jy, a = r() * Math.PI * 2;
    for (var t = 0; t < 4; t++) {
      var tx = px + Math.cos(a) * (8 + len), ty = py + Math.sin(a) * (8 + len);
      if (tx > x + 2 && tx < x + w - 2 && ty > y + 2 && ty < y + h - 2) break;
      a += Math.PI / 2;
    }
    s += gzMol(px, py, a, len);
  }
  return s;
}
/* 페트병(바닥 y 에 선 모습). full 이면 물이 차 있다 */
function gzBottle(cx, y, full) {
  return '<path d="M' + (cx - 18) + ' ' + (y - 4) + 'V' + (y - 60) + 'Q' + (cx - 18) + ' ' + (y - 72) + ' ' + (cx - 7) + ' ' + (y - 80) + 'V' + (y - 88) + 'H' + (cx + 7) + 'V' + (y - 80) +
    'Q' + (cx + 18) + ' ' + (y - 72) + ' ' + (cx + 18) + ' ' + (y - 60) + 'V' + (y - 4) + 'Q' + (cx + 18) + ' ' + y + ' ' + (cx + 14) + ' ' + y + 'H' + (cx - 14) + 'Q' + (cx - 18) + ' ' + y + ' ' + (cx - 18) + ' ' + (y - 4) + 'Z" fill="' +
    (full ? '#bfdff0' : '#f4f9fb') + '" stroke="#121718" stroke-width="1.6"/>' +
    '<rect x="' + (cx - 8) + '" y="' + (y - 97) + '" width="16" height="10" rx="2" fill="#3f7a62" stroke="#121718" stroke-width="1.2"/>';
}
/* 가로 주사기: y 위 끝(높이 48), px 피스톤 자리, 1 mL = 4 px(0 mL 는 x = 50). 손잡이는 늘 통 밖으로 나온다 */
function gzSyringe(y, px) {
  var s = '<rect x="50" y="' + y + '" width="180" height="48" fill="#f7fafb"/>' +
    '<rect x="38" y="' + (y + 17) + '" width="12" height="14" rx="2" fill="#3d474c"/>' +
    '<path d="M50 ' + y + 'H230M50 ' + (y + 48) + 'H230M50 ' + y + 'V' + (y + 48) + '" fill="none" stroke="#121718" stroke-width="1.7"/>';
  [10, 20, 30, 40].forEach(function (m) { s += '<path d="M' + (50 + m * 4) + ' ' + y + 'v7" class="k"/>' + fzText(50 + m * 4, y - 5, m, '', 'middle', 'ts'); });
  return s + fzText(226, y - 5, 'mL', '', 'start', 'ts') +
    '<rect x="' + px + '" y="' + (y + 2) + '" width="8" height="44" rx="1.5" fill="#5f6d74"/>' +
    '<path d="M' + (px + 8) + ' ' + (y + 24) + 'H' + (px + 102) + '" fill="none" stroke="#5f6d74" stroke-width="5"/>' +
    '<rect x="' + (px + 102) + '" y="' + (y - 2) + '" width="6" height="52" rx="1.5" fill="#5f6d74"/>';
}
/* 세운 주사기(바닥 막힘) — 피스톤 위에 같은 추 */
function gzStand(cx, py) {
  return '<rect x="' + (cx - 34) + '" y="40" width="68" height="136" fill="#f7fafb"/>' +
    '<path d="M' + (cx - 34) + ' 36V176H' + (cx + 34) + 'V36" fill="none" stroke="#121718" stroke-width="1.8"/>' +
    '<rect x="' + (cx - 33) + '" y="' + (py - 8) + '" width="66" height="8" rx="1.5" fill="#5f6d74"/>' +
    '<rect x="' + (cx - 16) + '" y="' + (py - 30) + '" width="32" height="22" rx="2" fill="#b7bfc4" stroke="#121718" stroke-width="1.4"/>' +
    fzText(cx, py - 13, '추', '', 'middle', 'ts');
}

Object.assign(FIGS, {
  /* 스펀지 위 페트병 — (가) 빈 병, (나) 물을 채운 병, (다) 물을 채워 거꾸로 세운 병. 눌린 깊이는 그리지 않는다 */
  sponge3:
    (function fig_sponge3() {
    var s = '';
    [[4, '(가)', false, false], [110, '(나)', true, false], [216, '(다)', true, true]].forEach(function (p) {
      var x = p[0], cx = x + 50;
      s += '<rect x="' + (x + 6) + '" y="140" width="88" height="26" rx="3" fill="#f2d86b" stroke="#b08d1e" stroke-width="1.3"/>';
      for (var i = 0; i < 6; i++) s += '<ellipse cx="' + (x + 16 + i * 14) + '" cy="' + (148 + (i % 2) * 9) + '" rx="3" ry="2" fill="#d9b93f"/>';
      s += p[3] ? '<g transform="translate(0 183) scale(1 -1)">' + gzBottle(cx, 140, p[2]) + '</g>' : gzBottle(cx, 140, p[2]);
      s += fzText(x + 2, 24, p[1]);
    });
    return '<svg viewBox="0 0 320 172" role="img" aria-label="스펀지 위에 같은 페트병을 올린 세 경우. (가)는 빈 페트병을 바로 세웠다. (나)는 물을 가득 채운 페트병을 바로 세웠다. (다)는 물을 가득 채운 페트병을 뚜껑이 아래로 가게 거꾸로 세웠다.">' + s + '</svg>';
  })(),

  /* 크기가 같은 두 용기 — (가) 입자 15개, (나) 입자 30개. 화살표 길이는 같다 */
  particles2:
    '<svg viewBox="0 0 320 160" role="img" aria-label="크기가 같은 두 용기에 기체 입자를 그린 입자 모형. (가)에는 입자가 15개, (나)에는 입자가 30개 있다. 입자마다 붙은 화살표의 길이는 모두 같다.">' +
      fzText(20, 22, '(가)') + fzText(170, 22, '(나)') +
      '<rect x="20" y="32" width="130" height="122" rx="3" fill="#f7fafb" stroke="#121718" stroke-width="2"/>' +
      '<rect x="170" y="32" width="130" height="122" rx="3" fill="#f7fafb" stroke="#121718" stroke-width="2"/>' +
      gzFill(20, 32, 130, 122, 5, 3, 15, 7, 11) + gzFill(170, 32, 130, 122, 6, 5, 30, 7, 23) +
      '</svg>',

  /* 끝을 막은 주사기 — (가) 40 mL, (나) 피스톤을 눌러 20 mL. 입자 수 · 화살표 길이는 같다 */
  syringe2:
    '<svg viewBox="0 0 320 184" role="img" aria-label="끝을 막은 주사기 속 공기를 입자 모형으로 그린 그림. (가)는 피스톤이 40 mL 눈금에 있고 입자 10개가 넓게 퍼져 있다. (나)는 피스톤을 눌러 20 mL 눈금에 있고 같은 입자 10개가 좁은 공간에 있다. 입자에 붙은 화살표 길이는 두 그림에서 같다.">' +
      fzText(2, 56, '(가)') + gzSyringe(26, 210) + gzFill(50, 26, 160, 48, 5, 2, 10, 5, 5) +
      fzText(2, 152, '(나)') + gzSyringe(122, 130) + gzFill(50, 122, 80, 48, 4, 3, 10, 5, 7) +
      '<path d="M296 146H252" fill="none" stroke="#3d474c" stroke-width="1.6"/>' + figHead(248, 146, -1, 0, '#3d474c') +
      fzText(274, 134, '누른다', '', 'middle', 'ts') +
      '</svg>',

  /* 압력과 부피 그래프 — (1, 40) (2, 20) (4, 10) (5, 8). 모눈만 깔고 답 쪽 보조선은 따로 긋지 않는다 */
  pvgraph:
    (function fig_pvgraph() {
    var ox = 58, oy = 178, X = function (p) { return ox + p * 46; }, Y = function (v) { return oy - v * 3.4; }, s = '', i;
    for (i = 1; i <= 5; i++) s += '<path d="M' + X(i) + ' ' + oy + 'V' + Y(42) + '" fill="none" stroke="#dbe3e6" stroke-width="1"/>' + fzText(X(i), oy + 21, i, '', 'middle', 'ts');
    for (i = 10; i <= 40; i += 10) s += '<path d="M' + ox + ' ' + fzN(Y(i)) + 'H' + X(5.3) + '" fill="none" stroke="#dbe3e6" stroke-width="1"/>' + fzText(ox - 8, Y(i) + 5, i, '', 'end', 'ts');
    var c = [];
    for (i = 0; i <= 43; i++) { var p = 1 + i * 0.1; c.push(fzN(X(p)) + ' ' + fzN(Y(40 / p))); }
    s += '<path d="M' + ox + ' ' + oy + 'H302M' + ox + ' ' + oy + 'V24" class="k"/>' + figHead(304, oy, 1, 0) + figHead(ox, 22, 0, -1) +
      '<path d="M' + c.join('L') + '" fill="none" stroke="#345f8b" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>' +
      [[1, 40], [2, 20], [4, 10], [5, 8]].map(function (q) { return fzDot(X(q[0]), Y(q[1]), '#345f8b'); }).join('');
    return '<svg viewBox="0 0 320 228" role="img" aria-label="끝을 막은 주사기 속 공기의 압력(기압)을 가로축, 부피(mL)를 세로축으로 한 그래프. 1기압 40 mL, 2기압 20 mL, 4기압 10 mL, 5기압 8 mL인 점을 잇는 곡선이 오른쪽 아래로 휘어지며 내려간다.">' +
      s + fzText(50, oy + 21, '0', '', 'end', 'ts') + fzText(173, 222, '압력(기압)', '', 'middle', 'ts') + fzText(68, 20, '부피(mL)', '', '', 'ts') + '</svg>';
  })(),

  /* 피스톤 위에 같은 추를 올린 세운 주사기 두 개 — (가) 입자 화살표 짧고 부피 작음, (나) 화살표 길고 부피 큼. 온도는 적지 않는다 */
  heat2:
    '<svg viewBox="0 0 320 200" role="img" aria-label="바닥이 막힌 주사기 두 개를 세우고 피스톤 위에 같은 추를 하나씩 올렸다. 두 주사기 속 기체 입자는 8개로 같다. (가)는 입자의 화살표가 짧고 피스톤이 낮다. (나)는 입자의 화살표가 길고 피스톤이 높다.">' +
      gzStand(95, 100) + gzFill(61, 100, 68, 76, 3, 3, 8, 4, 3) +
      gzStand(225, 58) + gzFill(191, 58, 68, 118, 3, 3, 8, 13, 3) +
      fzText(95, 197, '(가)', '', 'middle') + fzText(225, 197, '(나)', '', 'middle') +
      '</svg>',
});
