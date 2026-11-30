/* 문제 그림 — 중1 태양계(2026-11-30). 약속은 figs.js 와 같다: 답이 되는 이름(어느 쪽 하늘인지, 무슨 위상인지,
   일식인지 월식인지 등)은 적지 않고 (가) · (나) 기호와 조건만 보여 준다. */

/* 태양(빛살 여덟 가닥) */
function figSunBall(x, y, r) {
  var s = '';
  for (var i = 0; i < 8; i++) {
    var a = i * Math.PI / 4, c = Math.cos(a), d = Math.sin(a);
    s += '<path d="M' + (x + c * (r + 3)).toFixed(1) + ' ' + (y + d * (r + 3)).toFixed(1) + 'L' + (x + c * (r + 8)).toFixed(1) + ' ' + (y + d * (r + 8)).toFixed(1) + '" stroke="#e0a33a" stroke-width="2" stroke-linecap="round"/>';
  }
  return s + '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#f6cf4f" stroke="#b9871d" stroke-width="1.5"/>';
}
/* 지구 */
function figEarth(x, y, r) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#cfe3f3" stroke="#345f8b" stroke-width="1.6"/>' +
    '<path d="M' + (x - r * 0.5) + ' ' + (y - r * 0.3) + 'q' + (r * 0.3) + ' ' + (-r * 0.3) + ' ' + (r * 0.6) + ' 0t' + (r * 0.4) + ' ' + (r * 0.5) + '" fill="none" stroke="#5f8f6a" stroke-width="1.3" stroke-linecap="round"/>';
}
/* 달: 햇빛이 오는 쪽(side=+1 오른쪽, -1 왼쪽) 반쪽만 밝다. 북극 위에서 내려다본 모습 */
function figMoonLit(x, y, r, side) {
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#4b5457" stroke="#121718" stroke-width="1.3"/>' +
    '<path d="M' + x + ' ' + (y - r) + 'A' + r + ' ' + r + ' 0 0 ' + (side > 0 ? 1 : 0) + ' ' + x + ' ' + (y + r) + 'Z" fill="#f5f0d8" stroke="#121718" stroke-width="1.3"/>';
}
/* 화살촉: (x, y) 끝, (dx, dy) 나아가는 쪽 */
function figHead(x, y, dx, dy, color) {
  var l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l;
  var bx = x - dx * 7, by = y - dy * 7, px = -dy * 4, py = dx * 4;
  return '<path d="M' + (bx + px).toFixed(1) + ' ' + (by + py).toFixed(1) + 'L' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + (bx - px).toFixed(1) + ' ' + (by - py).toFixed(1) + '" fill="none" stroke="' + (color || '#121718') + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>';
}
/* 별자리 표시(작은 별 몇 개를 선으로 잇는다) */
function figConst(x, y, pts) {
  var xy = pts.map(function (p) { return [x + p[0], y + p[1]]; });
  var dots = xy.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#c99a1e"/>'; }).join('');
  return '<path d="M' + xy.map(String).join('L').replace(/,/g, ' ') + '" fill="none" stroke="#8a9598" stroke-width="1"/>' + dots;
}
/* 하늘 한 칸: 땅(언덕 선)과 기호 */
function figSky(x, y, w, h, mark) {
  return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="#eef3f6" stroke="#8a9598" stroke-width="1"/>' +
    '<path d="M' + x + ' ' + (y + h - 12) + 'q' + (w * 0.2) + ' -7 ' + (w * 0.4) + ' -2t' + (w * 0.35) + ' 1t' + (w * 0.25) + ' -2V' + (y + h) + 'H' + x + 'Z" fill="#cfd8c4" stroke="#7d8c72" stroke-width="1"/>' +
    '<text class="t" x="' + (x + 6) + '" y="' + (y + 19) + '">' + mark + '</text>';
}
/* 하늘 칸 안의 별 궤적(이차 곡선) + 끝 화살촉 + 처음 자리의 별 */
function figTrail(x0, y0, cx, cy, x1, y1) {
  return '<path d="M' + x0 + ' ' + y0 + 'Q' + cx + ' ' + cy + ' ' + x1 + ' ' + y1 + '" fill="none" stroke="#345f8b" stroke-width="1.6"/>' +
    figHead(x1, y1, x1 - cx, y1 - cy, '#345f8b') + figStar(x0, y0, 4);
}
/* 이름표 줄과 기호 */
function figTag(x0, y0, x1, y1, mark, anchor) {
  return '<path class="kd" d="M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1 + '"/>' +
    '<text class="t" x="' + (x1 + (anchor === 'end' ? -3 : 3)) + '" y="' + (y1 + 6) + '" text-anchor="' + (anchor || 'start') + '">' + mark + '</text>';
}

Object.assign(FIGS, {
  /* 태양계 천체 나누기 — 교과서 순서도. 끝 칸에는 (가)~(라) 기호만 */
  sortflow:
    (function fig_sortflow() {
    var q = function (y, h, lines) {
      return '<rect x="4" y="' + y + '" width="196" height="' + h + '" rx="6" fill="#fffefc" stroke="#121718" stroke-width="1.4"/>' +
        lines.map(function (t, i) { return '<text class="ts" x="102" y="' + (y + 19 + i * 18) + '" text-anchor="middle" style="fill:#121718">' + t + '</text>'; }).join('');
    };
    var no = function (y, mark) {
      return '<path d="M200 ' + y + 'H248" fill="none" stroke="#121718" stroke-width="1.4"/>' + figHead(251, y, 1, 0) +
        '<text class="ts" x="225" y="' + (y - 5) + '" text-anchor="middle">아니요</text>' +
        '<rect x="252" y="' + (y - 13) + '" width="60" height="26" rx="5" fill="#eef3f6" stroke="#121718" stroke-width="1.4"/>' +
        '<text class="t" x="282" y="' + (y + 6) + '" text-anchor="middle">' + mark + '</text>';
    };
    var yes = function (y0, y1) {
      return '<path d="M102 ' + y0 + 'V' + (y1 - 1) + '" fill="none" stroke="#121718" stroke-width="1.4"/>' + figHead(102, y1, 0, 1) +
        '<text class="ts" x="110" y="' + ((y0 + y1) / 2 + 5) + '">예</text>';
    };
    return '<svg viewBox="0 0 320 188" role="img" aria-label="태양계 천체를 나누는 순서도. 「태양 둘레를 공전하는가?」에서 아니요면 (가), 예면 「모양이 둥근가?」로 간다. 여기서 아니요면 (나), 예면 「궤도 주변의 다른 천체들에게 지배적인 역할을 하는가?」로 간다. 예면 (다), 아니요면 (라)이다.">' +
      q(4, 28, ['태양 둘레를 공전하는가?']) + no(18, '(가)') + yes(32, 52) +
      q(52, 28, ['모양이 둥근가?']) + no(66, '(나)') + yes(80, 100) +
      q(100, 46, ['궤도 주변의 다른 천체들에게', '지배적인 역할을 하는가?']) + no(123, '(라)') + yes(146, 162) +
      '<rect x="72" y="162" width="60" height="24" rx="5" fill="#eef3f6" stroke="#121718" stroke-width="1.4"/>' +
      '<text class="t" x="102" y="180" text-anchor="middle">(다)</text>' +
      '</svg>';
  })(),

  /* 태양의 표면과 대기 — 광구 위의 어두운 점, 알갱이 무늬, 얇은 붉은 층, 넓고 희미한 층, 솟아오른 고리. 이름은 적지 않는다 */
  sunparts:
    (function fig_sunparts() {
    var cells = '';
    for (var i = 0; i < 30; i++) {   /* 알갱이 무늬: 광구 왼쪽 아래 한 구역 */
      var cx = 60 + (i % 6) * 9 + (Math.floor(i / 6) % 2) * 4.5, cy = 110 + Math.floor(i / 6) * 8;
      cells += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="4" ry="3.3" fill="#f2c24a" stroke="#d49a2a" stroke-width="0.9"/>';
    }
    return '<svg viewBox="0 0 320 200" role="img" aria-label="태양을 옆에서 본 모식도. 밝은 원반 위에 어두운 점 (가)와 쌀알 같은 알갱이 무늬 (나)가 있다. 원반 바로 바깥을 얇은 붉은 층 (다)가 둘러싸고, 그 바깥으로 넓고 희미한 층 (라)가 퍼져 있다. 가장자리에서 고리 모양으로 솟아오른 것이 (마)이다.">' +
      '<defs><radialGradient id="crnG" cx="50%" cy="50%" r="50%"><stop offset="60%" stop-color="#e9e2cf"/><stop offset="100%" stop-color="#e9e2cf" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="spcG"><circle cx="110" cy="100" r="57"/></clipPath></defs>' +
      '<circle cx="110" cy="100" r="98" fill="url(#crnG)"/>' +
      '<circle cx="110" cy="100" r="64" fill="#e0574a" opacity=".85"/>' +
      '<circle cx="110" cy="100" r="59" fill="#f6cf4f" stroke="#c9922a" stroke-width="1"/>' +
      '<g clip-path="url(#spcG)">' + cells + '</g>' +
      '<ellipse cx="128" cy="80" rx="11" ry="8" fill="#a8742e" opacity=".55"/><ellipse cx="128" cy="80" rx="6.5" ry="4.6" fill="#4e3626"/>' +
      '<ellipse cx="145" cy="94" rx="4" ry="3" fill="#4e3626"/>' +
      '<path d="M151 49c3-19 22-26 31-11" fill="none" stroke="#d2463a" stroke-width="5" stroke-linecap="round"/>' +
      figTag(136, 76, 244, 26, '(가)') + figTag(176, 34, 244, 60, '(마)') + figTag(170, 109, 244, 108, '(다)') +
      figTag(182, 148, 244, 152, '(라)') + figTag(70, 142, 30, 182, '(나)', 'end') +
      '</svg>';
  })(),

  /* 우리나라에서 네 방향의 하늘을 정면으로 본 별의 움직임. 어느 쪽 하늘인지는 적지 않는다 */
  diurnal4:
    '<svg viewBox="0 0 320 196" role="img" aria-label="우리나라에서 네 방향의 하늘을 하나씩 바라보고 별이 움직이는 길을 그린 그림. (가)는 별이 왼쪽에서 오른쪽으로 거의 수평하게 지나간다. (나)는 별이 왼쪽 아래에서 오른쪽 위로 비스듬히 올라간다. (다)는 별 하나를 중심으로 다른 별들이 시계 반대 방향으로 돈다. (라)는 별이 왼쪽 위에서 오른쪽 아래로 비스듬히 내려간다.">' +
      figSky(4, 4, 152, 90, '(가)') + figTrail(22, 64, 80, 30, 140, 62) + figTrail(30, 76, 80, 50, 130, 74) +
      figSky(164, 4, 152, 90, '(나)') + figTrail(184, 74, 230, 58, 288, 22) + figTrail(200, 80, 246, 66, 300, 38) +
      figSky(4, 102, 152, 90, '(다)') + figStar(80, 142, 5, '#f3d65a', '#a8821c') +
      '<path d="M108 136A28 28 0 0 0 54 132" fill="none" stroke="#345f8b" stroke-width="1.6"/>' + figHead(54, 132, -4, 6, '#345f8b') +
      '<path d="M54 150A28 28 0 0 0 106 152" fill="none" stroke="#345f8b" stroke-width="1.6"/>' + figHead(106, 152, 4, -6, '#345f8b') +
      '<path d="M115 134A36 36 0 0 0 45 132" fill="none" stroke="#345f8b" stroke-width="1.6"/>' + figHead(45, 132, -4, 7, '#345f8b') +
      figSky(164, 102, 152, 90, '(라)') + figTrail(186, 128, 236, 136, 286, 172) + figTrail(200, 118, 250, 124, 300, 160) +
      '</svg>',

  /* 지구의 공전과 계절별 별자리 — 계절마다 지구의 자리와 궤도 바깥 별자리 넷 */
  seasons4:
    '<svg viewBox="0 0 320 214" role="img" aria-label="북극 위에서 본 지구의 공전 궤도. 가운데 태양이 있고, 지구는 봄에 왼쪽, 여름에 아래쪽, 가을에 오른쪽, 겨울에 위쪽에 있다. 궤도 바깥 왼쪽에 처녀자리, 아래쪽에 궁수자리, 오른쪽에 물고기자리, 위쪽에 쌍둥이자리가 있다.">' +
      '<ellipse cx="160" cy="107" rx="82" ry="62" fill="none" stroke="#8a9598" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      figSunBall(160, 107, 13) +
      figEarth(78, 107, 8) + '<text class="t" x="94" y="114">봄</text>' +
      figEarth(160, 169, 8) + '<text class="t" x="160" y="153" text-anchor="middle">여름</text>' +
      figEarth(242, 107, 8) + '<text class="t" x="226" y="114" text-anchor="end">가을</text>' +
      figEarth(160, 45, 8) + '<text class="t" x="160" y="76" text-anchor="middle">겨울</text>' +
      figConst(10, 106, [[0, 0], [8, -8], [14, 2], [22, -4]]) + '<text class="ts" x="34" y="90" text-anchor="middle">처녀자리</text>' +
      figConst(282, 102, [[0, 0], [8, 8], [16, 2], [24, 10]]) + '<text class="ts" x="282" y="90" text-anchor="middle">물고기자리</text>' +
      figConst(146, 6, [[0, 0], [0, 10], [10, 12], [10, 2]]) + '<text class="ts" x="210" y="16" text-anchor="middle">쌍둥이자리</text>' +
      figConst(146, 194, [[0, 0], [10, 4], [18, -2], [26, 6]]) + '<text class="ts" x="214" y="204" text-anchor="middle">궁수자리</text>' +
      '</svg>',

  /* 달의 공전과 위상 — 북극 위에서 본 모습. 햇빛은 오른쪽에서, 달은 시계 반대 방향으로 돈다. 위상 이름은 적지 않는다 */
  moon4:
    (function fig_moon4() {
    var cx = 150, cy = 100, R = 64, pt = function (deg) { var a = deg * Math.PI / 180; return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; };
    var a0 = pt(18), a1 = pt(62), t = [-Math.sin(62 * Math.PI / 180), -Math.cos(62 * Math.PI / 180)];
    var rays = '';
    [36, 70, 100, 130, 164].forEach(function (y) { rays += '<path d="M314 ' + y + 'H274" stroke="#e0a33a" stroke-width="1.8" stroke-linecap="round"/>' + figHead(272, y, -1, 0, '#e0a33a'); });
    return '<svg viewBox="0 0 320 200" role="img" aria-label="북극 위에서 내려다본 달의 공전 궤도. 가운데 지구가 있고 햇빛은 오른쪽에서 온다. 달은 지구 둘레를 시계 반대 방향으로 돈다. 달의 자리는 오른쪽 (가), 위쪽 (나), 왼쪽 (다), 아래쪽 (라)이다.">' +
      rays + '<text class="ts" x="294" y="192" text-anchor="middle">햇빛</text>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#8a9598" stroke-width="1.3" stroke-dasharray="4 3"/>' +
      '<path d="M' + a0[0].toFixed(1) + ' ' + a0[1].toFixed(1) + 'A' + R + ' ' + R + ' 0 0 0 ' + a1[0].toFixed(1) + ' ' + a1[1].toFixed(1) + '" fill="none" stroke="#121718" stroke-width="1.6"/>' + figHead(a1[0], a1[1], t[0], t[1]) +
      figEarth(cx, cy, 13) + '<text class="ts" x="' + cx + '" y="' + (cy + 30) + '" text-anchor="middle">지구</text>' +
      figMoonLit(cx + R, cy, 10, 1) + '<text class="t" x="' + (cx + R + 4) + '" y="' + (cy + 30) + '" text-anchor="middle">(가)</text>' +
      figMoonLit(cx, cy - R, 10, 1) + '<text class="t" x="' + (cx - 16) + '" y="' + (cy - R + 6) + '" text-anchor="end">(나)</text>' +
      figMoonLit(cx - R, cy, 10, 1) + '<text class="t" x="' + (cx - R) + '" y="' + (cy + 30) + '" text-anchor="middle">(다)</text>' +
      figMoonLit(cx, cy + R, 10, 1) + '<text class="t" x="' + (cx - 16) + '" y="' + (cy + R + 6) + '" text-anchor="end">(라)</text>' +
      '</svg>';
  })(),

  /* 태양 · 지구 · 달이 한 줄로 늘어선 두 경우. 일식인지 월식인지는 적지 않는다 */
  eclipse2:
    (function fig_eclipse2() {
    var row = function (y, mark, mid, end) {
      var midName = mid === 'm' ? '달' : '지구', endName = end === 'm' ? '달' : '지구';
      var midR = mid === 'm' ? 7 : 13, endR = end === 'm' ? 7 : 13;
      return '<text class="t" x="4" y="' + (y + 6) + '">' + mark + '</text>' +
        figSunBall(66, y, 20) + '<text class="ts" x="66" y="' + (y + 44) + '" text-anchor="middle">태양</text>' +
        '<path d="M178 ' + (y - midR) + 'L276 ' + (y - midR * 0.35) + 'L276 ' + (y + midR * 0.35) + 'L178 ' + (y + midR) + 'Z" fill="#9aa4a7" opacity=".45"/>' +
        (mid === 'm' ? figMoonLit(178, y, midR, -1) : figEarth(178, y, midR)) + '<text class="ts" x="178" y="' + (y + 30) + '" text-anchor="middle">' + midName + '</text>' +
        (end === 'm' ? figMoonLit(276, y, endR, -1) : figEarth(276, y, endR)) + '<text class="ts" x="276" y="' + (y + 30) + '" text-anchor="middle">' + endName + '</text>';
    };
    return '<svg viewBox="0 0 320 196" role="img" aria-label="태양, 지구, 달이 한 줄로 늘어선 두 경우. (가)는 태양, 지구, 달 순서이고 달이 지구의 그림자 쪽에 있다. (나)는 태양, 달, 지구 순서이고 달의 그림자가 지구 쪽으로 뻗는다.">' +
      row(44, '(가)', 'e', 'm') + '<path class="kd" d="M4 98H316"/>' + row(146, '(나)', 'm', 'e') +
      '<text class="ts" x="316" y="194" text-anchor="end">크기와 거리는 실제 비율이 아니다</text>' +
      '</svg>';
  })(),
});
