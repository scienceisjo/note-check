/* 문제 그림 — 중1 힘의 작용(2026-12-02). 약속은 figs.js 와 같다: 답이 되는 말은 적지 않고 (가) · (나) 기호와 조건만 보여 준다.
   한 물체에 작용하는 힘은 물체 가운데 한 점(작용점)에서 시작한다(비상 교사용: 질량 중심). 힘 화살표 색은 손글씨 노트와 같다. */

function fzN(n) { return (+n).toFixed(1).replace(/\.0$/, ''); }
/* 힘 화살표: (x0, y0) 에서 (x1, y1) 까지, 끝에 꽉 찬 화살촉 */
function fzArr(x0, y0, x1, y1, c, w) {
  c = c || '#a44c44'; w = w || 2.6;
  var dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l;
  var hl = 9 + w * 1.4, hw = 3.6 + w, bx = x1 - dx * hl, by = y1 - dy * hl;
  return '<path d="M' + fzN(x0) + ' ' + fzN(y0) + 'L' + fzN(bx + dx * 2) + ' ' + fzN(by + dy * 2) + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
    '<path d="M' + fzN(x1) + ' ' + fzN(y1) + 'L' + fzN(bx - dy * hw) + ' ' + fzN(by + dx * hw) + 'L' + fzN(bx + dy * hw) + ' ' + fzN(by - dx * hw) + 'Z" fill="' + c + '"/>';
}
function fzDot(x, y, c) { return '<circle cx="' + fzN(x) + '" cy="' + fzN(y) + '" r="3.6" fill="' + (c || '#121718') + '"/>'; }
function fzText(x, y, s, c, anchor, cls) {
  return '<text class="' + (cls || 't') + '" x="' + fzN(x) + '" y="' + fzN(y) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + (c ? ' style="fill:' + c + '"' : '') + '>' + s + '</text>';
}
/* 나무 판(rough 면 사포) */
function fzBoard(x, y, w, rough) {
  var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="12" rx="2" fill="' + (rough ? '#cdb37a' : '#ead6ae') + '" stroke="#8a6a3b" stroke-width="1.3"/>';
  if (rough) for (var i = 0; i < 18; i++) s += '<circle cx="' + fzN(x + 4 + i * (w - 8) / 17) + '" cy="' + fzN(y + 3 + (i * 7 % 3) * 3) + '" r="1.1" fill="#6f5a2c"/>';
  else s += '<path d="M' + (x + 6) + ' ' + (y + 5) + 'q' + (w * 0.25) + ' -3 ' + (w * 0.5) + ' 0t' + (w * 0.42) + ' 0M' + (x + 14) + ' ' + (y + 9) + 'q' + (w * 0.2) + ' 2 ' + (w * 0.4) + ' 0" fill="none" stroke="#b08d5a" stroke-width="1"/>';
  return s;
}
function fzBlock(x, y) { return '<rect x="' + x + '" y="' + y + '" width="40" height="26" rx="2" fill="#f3e2c2" stroke="#121718" stroke-width="1.6"/>'; }

Object.assign(FIGS, {
  /* 힘의 표현 — 화살표 하나의 세 부분에 기호만 */
  arrow3:
    '<svg viewBox="0 0 320 140" role="img" aria-label="상자에 작용하는 힘을 화살표로 나타낸 그림. 화살표는 상자 가운데의 점에서 시작해 오른쪽으로 뻗는다. 화살표가 시작하는 점이 (가), 화살촉이 (나), 화살표의 길이가 (다)이다.">' +
      '<rect x="30" y="46" width="84" height="54" rx="3" class="f"/>' +
      fzArr(72, 73, 262, 73) + fzDot(72, 73, '#a44c44') +
      figTag(72, 69, 92, 24, '(가)') + figTag(264, 69, 280, 34, '(나)') +
      '<path d="M72 112H262M72 106V118M262 106V118" fill="none" stroke="#3d474c" stroke-width="1.3"/>' +
      fzText(167, 136, '(다)', '', 'middle') +
      '</svg>',

  /* 나란한 두 힘 — (가) 같은 방향, (나) 반대 방향. 합력은 적지 않는다 */
  resultant2:
    (function fig_resultant2() {
    var row = function (y, mark, left) {
      var s = fzText(6, y + 7, mark) + '<rect x="124" y="' + (y - 17) + '" width="44" height="34" rx="3" class="f"/>' + fzArr(146, y, 212, y);
      if (left) s += fzArr(146, y, 102, y, '#345f8b') + fzText(96, y + 6, '2 N', '#345f8b', 'end');
      else s += fzArr(146, y, 190, y, '#345f8b') + fzText(188, y + 28, '2 N', '#345f8b', 'middle');
      return s + fzText(218, y + 6, '3 N', '#a44c44') + fzDot(146, y);
    };
    return '<svg viewBox="0 0 320 150" role="img" aria-label="상자 하나에 두 힘이 작용하는 두 경우. (가)는 3 N인 힘과 2 N인 힘이 모두 오른쪽으로 작용한다. (나)는 3 N인 힘이 오른쪽으로, 2 N인 힘이 왼쪽으로 작용한다. 두 힘 모두 상자 가운데 점에서 시작한다.">' +
      row(42, '(가)', false) + row(116, '(나)', true) + '</svg>';
  })(),

  /* 용수철이 늘어난 길이와 탄성력 — 1 cm 에 2 N */
  springgraph:
    (function fig_springgraph() {
    var ox = 62, oy = 166, X = function (cm) { return ox + cm * 52; }, Y = function (n) { return oy - n * 16; }, s = '';
    [1, 2, 3, 4].forEach(function (c) { s += '<path d="M' + X(c) + ' ' + oy + 'v5" class="k"/>' + fzText(X(c), oy + 22, c, '', 'middle', 'ts'); });
    [2, 4, 6, 8].forEach(function (n) { s += '<path d="M' + ox + ' ' + Y(n) + 'h-5" class="k"/>' + fzText(ox - 9, Y(n) + 5, n, '', 'end', 'ts'); });
    [[1, 2], [2, 4], [3, 6]].forEach(function (p) {
      s += '<path class="kd" d="M' + X(p[0]) + ' ' + oy + 'V' + Y(p[1]) + 'H' + ox + '"/>';
    });
    s += '<path d="M' + ox + ' ' + oy + 'L' + fzN(X(3.7)) + ' ' + fzN(Y(7.4)) + '" fill="none" stroke="#345f8b" stroke-width="2.4" stroke-linecap="round"/>';
    [[1, 2], [2, 4], [3, 6]].forEach(function (p) { s += fzDot(X(p[0]), Y(p[1]), '#345f8b'); });
    return '<svg viewBox="0 0 320 216" role="img" aria-label="용수철이 늘어난 길이(cm)를 가로축, 탄성력(N)을 세로축으로 한 그래프. 원점에서 시작하는 직선 위에 1 cm일 때 2 N, 2 cm일 때 4 N, 3 cm일 때 6 N인 점이 있다.">' +
      '<path d="M' + ox + ' ' + oy + 'H294M' + ox + ' ' + oy + 'V28" class="k"/>' + figHead(296, oy, 1, 0) + figHead(ox, 26, 0, -1) +
      fzText(56, oy + 22, '0', '', 'end', 'ts') + fzText(170, 210, '늘어난 길이(cm)', '', 'middle', 'ts') + fzText(72, 24, '탄성력(N)', '', '', 'ts') +
      s + '</svg>';
  })(),

  /* 마찰력의 크기 — (가) 나무 면, (나) 사포 면, (다) 나무 면에 도막 두 개 */
  friction3:
    (function fig_friction3() {
    var s = '';
    [[4, '(가)', false, 1], [110, '(나)', true, 1], [216, '(다)', false, 2]].forEach(function (p) {
      var x = p[0];
      s += fzText(x + 2, 24, p[1]) + fzBoard(x + 4, 104, 94, p[2]) + fzBlock(x + 26, 78);
      if (p[3] === 2) s += fzBlock(x + 26, 52);
      s += '<path d="M' + (x + 66) + ' 91H' + (x + 92) + '" fill="none" stroke="#3d474c" stroke-width="1.4"/>' + figHead(x + 95, 91, 1, 0, '#3d474c') +
        fzText(x + 51, 138, p[2] ? '사포 면' : '나무 면', '', 'middle', 'ts');
    });
    return '<svg viewBox="0 0 320 146" role="img" aria-label="나무 도막을 끈으로 당기는 세 경우. (가)는 나무 판 위의 도막 한 개, (나)는 사포를 붙인 판 위의 도막 한 개, (다)는 나무 판 위에 도막 두 개를 겹쳐 놓았다.">' + s + '</svg>';
  })(),

  /* 부력의 크기 — 힘 센서에 매단 추: (가) 공기 중, (나) 절반쯤 잠김, (다) 모두 잠김 */
  buoy3:
    (function fig_buoy3() {
    var s = '';
    [[4, '(가)', '5 N', 50], [110, '(나)', '4 N', 96], [216, '(다)', '3 N', 120]].forEach(function (p, i) {
      var x = p[0], cx = x + 50, top = p[3];
      s += '<rect x="' + (cx - 26) + '" y="6" width="52" height="26" rx="4" fill="#eef3f6" stroke="#121718" stroke-width="1.5"/>' + fzText(cx, 26, p[2], '', 'middle') +
        '<path d="M' + cx + ' 32V' + top + '" fill="none" stroke="#121718" stroke-width="1.3"/>' +
        '<rect x="' + (x + 17) + '" y="112" width="66" height="47" fill="#d6ebf5"/>' +
        '<path d="M' + (x + 17) + ' 112H' + (x + 83) + '" fill="none" stroke="#345f8b" stroke-width="1.3"/>' +
        '<rect x="' + (cx - 12) + '" y="' + top + '" width="24" height="30" rx="3" fill="#b7bfc4" stroke="#121718" stroke-width="1.5"/>' +
        '<path d="M' + (x + 16) + ' 86V160H' + (x + 84) + 'V86" fill="none" stroke="#121718" stroke-width="1.6"/>' +
        fzText(cx, 184, p[1], '', 'middle');
      if (i === 0) s += fzText(cx - 30, 25, '힘 센서', '', 'end', 'ts');
    });
    return '<svg viewBox="-30 0 350 190" role="img" aria-label="힘 센서에 같은 추를 매단 세 경우. (가)는 추가 물 밖 공기 중에 있고 힘 센서 값이 5 N이다. (나)는 추가 절반쯤 물에 잠겼고 4 N이다. (다)는 추가 모두 물에 잠겼고 3 N이다.">' + s + '</svg>';
  })(),

  /* 운동 모습 — 같은 시간 간격으로 찍은 위치. (가) 아래로 떨어짐, (나) 원을 따라 돎, (다) 비스듬히 던짐 */
  motion3:
    (function fig_motion3() {
    var s = fzText(6, 24, '(가)') + fzText(110, 24, '(나)') + fzText(214, 24, '(다)');
    [14, 26, 40, 58, 82, 112, 148].forEach(function (y) { s += '<circle cx="62" cy="' + y + '" r="4.2" fill="#345f8b"/>'; });
    s += '<path d="M84 40V128" fill="none" stroke="#3d474c" stroke-width="1.4"/>' + figHead(84, 131, 0, 1, '#3d474c');
    s += '<circle cx="162" cy="96" r="52" class="kd"/>';
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4, x = 162 + 52 * Math.cos(a), y = 96 + 52 * Math.sin(a);
      s += '<path d="M162 96L' + fzN(x) + ' ' + fzN(y) + '" fill="none" stroke="#b9c4c7" stroke-width="1"/><circle cx="' + fzN(x) + '" cy="' + fzN(y) + '" r="4.2" fill="#345f8b"/>';
    }
    s += '<path d="M' + fzN(162 + 64 * Math.cos(-1.2)) + ' ' + fzN(96 + 64 * Math.sin(-1.2)) + 'A64 64 0 0 1 ' + fzN(162 + 64 * Math.cos(-0.45)) + ' ' + fzN(96 + 64 * Math.sin(-0.45)) + '" fill="none" stroke="#3d474c" stroke-width="1.4"/>' +
      figHead(162 + 64 * Math.cos(-0.45), 96 + 64 * Math.sin(-0.45), -Math.sin(-0.45), Math.cos(-0.45), '#3d474c') + '<circle cx="162" cy="96" r="3" fill="#8a9598"/>';
    var pts = [], path = [];
    for (var i = 0; i <= 8; i++) pts.push([222 + 11.5 * i, 164 - (40 * i - 5 * i * i) * 1.3]);
    pts.forEach(function (p) { path.push(fzN(p[0]) + ',' + fzN(p[1])); });
    s += '<path class="kd" d="M' + path.join('L') + '"/>' +
      pts.map(function (p) { return '<circle cx="' + fzN(p[0]) + '" cy="' + fzN(p[1]) + '" r="4.2" fill="#345f8b"/>'; }).join('') +
      '<path d="M214 170H318" fill="none" stroke="#8a9598" stroke-width="1.3"/>';
    return '<svg viewBox="0 0 320 196" role="img" aria-label="같은 시간 간격으로 물체의 위치를 점으로 찍은 세 경우. (가)는 물체가 아래로 내려가며 점 사이 간격이 점점 넓어진다. (나)는 물체가 원을 따라 돌며 점 사이 간격이 모두 같다. (다)는 비스듬히 던진 물체가 휘어진 길을 따라 올라갔다가 내려오며, 가장 높은 곳 근처에서 간격이 좁다.">' +
      s + fzText(160, 192, '같은 시간 간격으로 찍은 위치', '', 'middle', 'ts') + '</svg>';
  })(),
});
