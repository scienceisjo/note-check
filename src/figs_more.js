/* 문제 그림(2026-11-29 문항 검토 때 더함) — 그림이 없으면 판단하기 어려운 토막에만 붙인다.
   약속은 figs.js 와 같다: 답이 보이는 것(성운 이름, 「더 밝다」, 온도 화살표 등)은 그리지 않고 조건만 보여 준다. */

/* 꼭짓점 다섯 개 별 */
function figStar(x, y, r, fill, stroke) {
  var p = [];
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    p.push((x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1));
  }
  return '<path d="M' + p.join('L') + 'Z" fill="' + (fill || '#f3d65a') + '" stroke="' + (stroke || '#a8821c') + '" stroke-width="1.2" stroke-linejoin="round"/>';
}
/* 보는 사람의 눈(위를 본다) */
function figEye(x, y) {
  return '<path d="M' + (x - 13) + ' ' + y + 'q13-11 26 0q-13 11-26 0z" fill="#fffefc" stroke="#121718" stroke-width="1.6"/>' +
    '<circle cx="' + x + '" cy="' + (y - 1) + '" r="3.6" fill="#121718"/>';
}
/* 손전등(오른쪽을 비춘다). n = 빛살 수 */
function figTorch(x, y, n) {
  var s = '<rect x="' + (x - 30) + '" y="' + (y - 6) + '" width="22" height="12" rx="2" fill="#dfe5e8" stroke="#121718" stroke-width="1.5"/>' +
    '<path d="M' + (x - 8) + ' ' + (y - 6) + 'L' + x + ' ' + (y - 11) + 'V' + (y + 11) + 'L' + (x - 8) + ' ' + (y + 6) + 'z" fill="#dfe5e8" stroke="#121718" stroke-width="1.5" stroke-linejoin="round"/>';
  for (var i = 0; i < n; i++) {
    var o = n === 1 ? 0 : (-9 + 18 * i / (n - 1));   /* 손전등 머리에서 바깥으로 벌어지는 빛살 */
    s += '<path d="M' + (x + 4) + ' ' + (y + o * 0.8).toFixed(1) + 'l20 ' + (o * 0.9).toFixed(1) + '" stroke="#e0a33a" stroke-width="2" stroke-linecap="round"/>';
  }
  return s;
}
/* 가스와 티끌 구름 */
function figCloud(cx, cy) {
  return '<path d="M' + (cx - 34) + ' ' + cy + 'c-5-14 9-22 19-18c5-11 21-12 27-3c11-6 25 2 22 13c12 4 10 20-3 22c-2 10-17 13-25 6c-9 8-24 6-29-3c-14 1-18-12-11-17z" fill="#c9d0d2" stroke="#7d898c" stroke-width="1.4"/>';
}

/* 전기 주전자와 표시판 */
function figKettle(x, y, label) {
  return '<path d="M' + (x + 26) + ' ' + (y - 14) + 'c16-2 18 22 4 30" fill="none" stroke="#121718" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M' + (x - 26) + ' ' + (y - 4) + 'l-16-12" stroke="#121718" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M' + (x - 28) + ' ' + (y + 30) + 'L' + (x - 22) + ' ' + (y - 20) + 'Q' + x + ' ' + (y - 32) + ' ' + (x + 22) + ' ' + (y - 20) + 'L' + (x + 28) + ' ' + (y + 30) + 'Z" fill="#e8eef0" stroke="#121718" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<rect x="' + (x - 32) + '" y="' + (y + 30) + '" width="64" height="8" rx="3" fill="#465154"/>' +
    '<circle cx="' + x + '" cy="' + (y - 28) + '" r="4" fill="#465154"/>' +
    '<rect x="' + (x - 40) + '" y="' + (y + 48) + '" width="80" height="20" rx="3" fill="#fffefc" stroke="#121718" stroke-width="1.3"/>' +
    '<text x="' + x + '" y="' + (y + 63) + '" text-anchor="middle" style="font-size:13px" fill="#121718">' + label + '</text>';
}

Object.assign(FIGS, {
  /* 저항을 정하는 요인 — 같은 물질의 선 두 쌍. 어느 쪽 저항이 큰지는 적지 않는다 */
  wires4:
    '<svg viewBox="0 0 320 128" role="img" aria-label="같은 물질로 만든 선 두 쌍. 왼쪽은 굵기가 같고 길이가 다른 짧은 선과 긴 선, 오른쪽은 길이가 같고 굵기가 다른 가는 선과 굵은 선.">' +
    '<path class="kd" d="M160 6V122"/>' +
    '<text class="ts" x="80" y="20" text-anchor="middle">굵기가 같을 때</text>' +
    '<path d="M24 54H76M24 94H136" stroke="#7d6b5d" stroke-width="4.5" stroke-linecap="round"/>' +
    '<circle class="dot" cx="24" cy="54" r="3"/><circle class="dot" cx="76" cy="54" r="3"/><circle class="dot" cx="24" cy="94" r="3"/><circle class="dot" cx="136" cy="94" r="3"/>' +
    '<text class="ts" x="96" y="59">짧은 선</text><text class="ts" x="80" y="118" text-anchor="middle">긴 선</text>' +
    '<text class="ts" x="240" y="20" text-anchor="middle">길이가 같을 때</text>' +
    '<path d="M186 54H294" stroke="#7d6b5d" stroke-width="2.2" stroke-linecap="round"/>' +
    '<path d="M186 94H294" stroke="#7d6b5d" stroke-width="10" stroke-linecap="round"/>' +
    '<text class="ts" x="240" y="42" text-anchor="middle">가는 선</text><text class="ts" x="240" y="118" text-anchor="middle">굵은 선</text>' +
    '</svg>',

  /* 소비 전력 — 교과서 해 보기 장면: 물을 끓이는 성능이 같은 전기 주전자 두 개 */
  kettles:
    '<svg viewBox="0 0 320 152" role="img" aria-label="전기 주전자 두 개. (가)에는 220 V-1500 W, (나)에는 220 V-1600 W라고 적혀 있다. 같은 양의 물을 넣고 동시에 켰더니 동시에 끓기 시작했다.">' +
    figKettle(92, 46, '220 V-1500 W') + figKettle(232, 46, '220 V-1600 W') +
    '<text class="t" x="92" y="12" text-anchor="middle">(가)</text><text class="t" x="232" y="12" text-anchor="middle">(나)</text>' +
    '<text class="ts" x="160" y="140" text-anchor="middle">같은 양의 물을 넣고 함께 켰더니 동시에 끓었다.</text>' +
    '</svg>',

  /* 코일 주위의 자기장 — 전류가 흐르는 코일과 한쪽 끝의 나침반 자리. 극 이름 · 자기장 화살표 · 바늘은 그리지 않는다 */
  coilcomp:
    '<svg viewBox="0 0 320 140" role="img" aria-label="전지에 이은 코일. 코일 양 끝을 ㉠, ㉡이라 하고, ㉡ 끝 바로 바깥에 바늘을 그리지 않은 나침반이 있다.">' +
    '<path class="k" d="M84 62V112H150M166 112H232V62"/>' +
    '<path class="k" d="M150 100v24"/><path class="kb" d="M166 105v14"/>' +
    '<text class="ts" x="142" y="98" text-anchor="end">+</text><text class="ts" x="176" y="98">-</text>' +
    '<g fill="none" stroke="#9aa4a7" stroke-width="2">' +
    '<path d="M96 36a8 26 0 0 0 0 52M120 36a8 26 0 0 0 0 52M144 36a8 26 0 0 0 0 52M168 36a8 26 0 0 0 0 52M192 36a8 26 0 0 0 0 52M216 36a8 26 0 0 0 0 52"/></g>' +
    '<g fill="none" stroke="#121718" stroke-width="2.4" stroke-linecap="round">' +
    '<path d="M84 62Q84 36 96 36M96 36a8 26 0 0 1 0 52L120 36M120 36a8 26 0 0 1 0 52L144 36M144 36a8 26 0 0 1 0 52L168 36M168 36a8 26 0 0 1 0 52L192 36M192 36a8 26 0 0 1 0 52L216 36M216 36a8 26 0 0 1 0 52Q232 88 232 62"/></g>' +
    '<path class="r" d="M127 56v14M122 64l5 7 5-7M175 56v14M170 64l5 7 5-7"/>' +
    '<text class="t" x="72" y="44" text-anchor="middle">㉠</text><text class="t" x="244" y="44" text-anchor="middle">㉡</text>' +
    '<circle cx="280" cy="62" r="17" fill="#fffefc" stroke="#121718" stroke-width="1.6"/><circle class="dot" cx="280" cy="62" r="2.4"/>' +
    '<text class="ts" x="280" y="98" text-anchor="middle">나침반</text>' +
    '</svg>',

  /* 침의 소화 작용 실험 — 35~40 ℃ 물에 담근 시험관 두 개. 검사 뒤의 색은 그리지 않는다 */
  saliva:
    '<svg viewBox="0 0 320 176" role="img" aria-label="35~40 ℃ 물이 든 비커에 시험관 두 개가 담겨 있다. (가)는 녹말 용액과 증류수, (나)는 녹말 용액과 침 용액이다. 비커에는 온도계가 꽂혀 있다.">' +
    '<path d="M70 52V128q0 8 8 8H226q8 0 8-8V52" fill="#e3eef6" stroke="#345f8b" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M70 40V128q0 8 8 8H226q8 0 8-8V40" fill="none" stroke="#121718" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M70 52H234" stroke="#345f8b" stroke-width="1.2"/>' +
    '<g fill="#fffefc" stroke="#121718" stroke-width="1.8"><path d="M112 14V110a13 13 0 0 0 26 0V14"/><path d="M168 14V110a13 13 0 0 0 26 0V14"/></g>' +
    '<g fill="#f2ecd9" stroke="none"><path d="M113 70V110a12 12 0 0 0 24 0V70z"/><path d="M169 70V110a12 12 0 0 0 24 0V70z"/></g>' +
    '<text class="t" x="125" y="10" text-anchor="middle">(가)</text><text class="t" x="181" y="10" text-anchor="middle">(나)</text>' +
    '<path d="M216 26V112" stroke="#121718" stroke-width="1.6"/><circle cx="216" cy="117" r="5" fill="#d63a2f" stroke="#121718" stroke-width="1.4"/>' +
    '<text class="ts" x="246" y="96">35~40 ℃</text><text class="ts" x="246" y="114">물</text>' +
    '<g class="ts" text-anchor="middle"><text x="96" y="156">녹말 용액 + 증류수</text><text x="232" y="156">녹말 용액 + 침 용액</text></g>' +
    '<g class="t" text-anchor="middle"><text x="96" y="174" style="font-size:14px">(가)</text><text x="232" y="174" style="font-size:14px">(나)</text></g>' +
    '</svg>',

  /* 네 기관계와 세포호흡 — 기관 그림과 세포, 그리고 그 사이를 잇는 빈 화살표. 기관계 이름 · 물질 이름은 적지 않는다 */
  systems4:
    '<svg viewBox="0 0 320 196" role="img" aria-label="가운데 심장, 왼쪽 위 허파, 오른쪽 위 위와 작은창자, 오른쪽 아래 콩팥과 방광, 아래 가운데 조직세포가 있고, 심장과 다른 기관·세포가 화살표로 이어져 있다.">' +
    /* 화살표: 허파 ↔ 심장, 위·작은창자 → 심장, 심장 ↔ 세포, 심장 → 콩팥 */
    '<g fill="none" stroke="#8b9698" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M100 54L134 76M134 76l-9-1M134 76l-3-8M100 54l9 1M100 54l3 8"/>' +
    '<path d="M222 56L186 76M186 76l4-8M186 76l9 0"/>' +
    '<path d="M160 112V138M160 138l-5-8M160 138l5-8M160 112l-5 8M160 112l5 8"/>' +
    '<path d="M186 104L222 128M222 128l-3-8M222 128l-9-1"/></g>' +
    /* 허파 */
    '<path d="M72 12V30M72 26l-9 8M72 26l9 8" stroke="#345f8b" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
    '<path d="M68 30C48 24 40 50 44 62C52 68 64 64 68 52Z" fill="#f7d5cb" stroke="#a44c44" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M76 30C96 24 104 50 100 62C92 68 80 64 76 52Z" fill="#f7d5cb" stroke="#a44c44" stroke-width="1.8" stroke-linejoin="round"/>' +
    /* 위와 작은창자 */
    '<path d="M236 14C254 10 266 20 262 34C258 44 244 46 236 40C230 36 236 28 244 30" fill="#f3c9bd" stroke="#a44c44" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M232 50q6-6 12 0t12 0t12 0M232 60q6 6 12 0t12 0t12 0M232 70q6-6 12 0t12 0t12 0" fill="none" stroke="#a44c44" stroke-width="2" stroke-linecap="round"/>' +
    /* 심장 */
    '<path d="M160 112C134 96 136 74 148 72C154 71 158 75 160 79C162 75 166 71 172 72C184 74 186 96 160 112Z" fill="#e7ac9e" stroke="#a44c44" stroke-width="2" stroke-linejoin="round"/>' +
    /* 콩팥과 방광 */
    '<path d="M236 124c-10-2-14 12-8 20c4 5 10 3 10-2c0-4-4-6-2-10c2-4 4-7 0-8z" fill="#e8b4a4" stroke="#a44c44" stroke-width="1.6"/>' +
    '<path d="M268 124c10-2 14 12 8 20c-4 5-10 3-10-2c0-4 4-6 2-10c-2-4-4-7 0-8z" fill="#e8b4a4" stroke="#a44c44" stroke-width="1.6"/>' +
    '<path d="M236 140q8 14 14 22M268 140q-8 14-14 22" fill="none" stroke="#c49a3c" stroke-width="1.8"/>' +
    '<ellipse cx="252" cy="168" rx="11" ry="8" fill="#f5e6b8" stroke="#a8821c" stroke-width="1.6"/>' +
    /* 조직세포 */
    '<ellipse cx="160" cy="166" rx="40" ry="22" fill="#e8f3ee" stroke="#3f7a62" stroke-width="2"/>' +
    '<circle cx="146" cy="164" r="8" fill="#cfe3d6" stroke="#3f7a62" stroke-width="1.4"/>' +
    '<path d="M168 166c0-6 18-6 18 0s-18 6-18 0z" fill="#f7d5cb" stroke="#a44c44" stroke-width="1.2"/>' +
    '<path d="M171 166q2-3 4 0t4 0t4 0" fill="none" stroke="#a44c44" stroke-width="1"/>' +
    '<text class="ts" x="114" y="172" text-anchor="end">조직세포</text>' +
    '</svg>',

  /* 등급으로 거리 판단하기 — 지구를 둘러싼 10 pc 원과 별 세 개. 별마다 m · M 은 적지 않는다 */
  tenpc:
    '<svg viewBox="0 0 320 186" role="img" aria-label="지구를 가운데 두고 반지름 10 pc인 원을 그린 그림. 별 (가)는 원 안, (나)는 원 위, (다)는 원 밖에 있다.">' +
    '<circle cx="150" cy="96" r="70" fill="none" stroke="#465154" stroke-width="1.4" stroke-dasharray="5 4"/>' +
    '<path class="kd" d="M150 96L220 96"/>' +
    '<text class="ts" x="186" y="112" text-anchor="middle">10 pc</text>' +
    '<circle cx="150" cy="96" r="9" fill="#cfe3f3" stroke="#345f8b" stroke-width="1.6"/>' +
    '<text class="ts" x="150" y="126" text-anchor="middle">지구</text>' +
    figStar(122, 60, 9) + '<text class="t" x="106" y="56" text-anchor="end">(가)</text>' +
    figStar(80, 96, 9) + '<text class="t" x="64" y="102" text-anchor="end">(나)</text>' +
    figStar(272, 38, 9) + '<text class="t" x="288" y="30" text-anchor="start">(다)</text>' +
    '<path d="M262 43L225 61" fill="none" stroke="#465154" stroke-width="1.3" stroke-dasharray="3 3"/>' +
    '<path d="M224 54l-4 9 10 1" fill="none" stroke="#465154" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/>' +
    '</svg>',

  /* 성운 세 가지 — 별 · 구름 · 보는 사람의 자리와 빛의 길만. 성운 이름과 색은 적지 않는다 */
  nebula3:
    '<svg viewBox="0 0 320 162" role="img" aria-label="성운 세 가지를 빛의 길로 나타낸 그림. (가) 구름 속 별 둘레의 구름에서 빛이 사방으로 나온다. (나) 옆에 있는 별의 빛이 구름에 부딪혀 보는 사람 쪽으로 온다. (다) 구름 뒤쪽 먼 별들의 빛이 구름에서 끊긴다.">' +
    '<path class="kd" d="M107 8V150M213 8V150"/>' +
    /* (가) 구름 속 별, 구름이 사방으로 빛을 낸다 */
    figCloud(54, 62) + figStar(54, 62, 8) +
    '<path d="M54 92V112M30 84l-12 10M78 84l12 10M24 54H10M84 54h14" stroke="#e0a33a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M49 106l5 7 5-7" fill="none" stroke="#e0a33a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    figEye(54, 128) + '<text class="t" x="54" y="156" text-anchor="middle">(가)</text>' +
    /* (나) 옆의 별빛이 구름에서 꺾여 보는 사람에게 */
    figCloud(166, 66) + figStar(126, 24, 8) +
    '<path d="M133 31L156 54M164 94V112" stroke="#e0a33a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M148 52l8 2-1-8M159 106l5 7 5-7" fill="none" stroke="#e0a33a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
    figEye(164, 128) + '<text class="t" x="160" y="156" text-anchor="middle">(나)</text>' +
    /* (다) 뒤쪽 먼 별빛이 구름에서 끊긴다 */
    figStar(240, 16, 5) + figStar(266, 10, 5) + figStar(292, 18, 5) +
    '<path d="M240 23V42M266 17V38M292 25V43" stroke="#e0a33a" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 3"/>' +
    figCloud(268, 66) +
    figEye(266, 128) + '<text class="t" x="266" y="156" text-anchor="middle">(다)</text>' +
    '</svg>',

  /* 보이는 밝기를 정하는 것 — (가) 같은 거리, 내는 빛의 양이 다른 손전등 (나) 같은 손전등, 거리가 다름 */
  flash2:
    '<svg viewBox="0 0 320 140" role="img" aria-label="(가) 보는 사람에게서 같은 거리에 빛살이 많은 손전등과 적은 손전등이 있다. (나) 똑같은 손전등 두 개가 보는 사람에게서 가까운 곳과 먼 곳에 있다.">' +
    '<path class="kd" d="M160 6V134"/>' +
    figTorch(62, 40, 5) + figTorch(62, 92, 2) +
    figEye(136, 66) +
    '<path d="M90 40L122 60M90 92L122 72" stroke="#8b9698" stroke-width="1.1" stroke-dasharray="3 3"/>' +
    '<text class="ts" x="80" y="122" text-anchor="middle">같은 거리</text>' +
    '<text class="t" x="80" y="140" text-anchor="middle">(가)</text>' +
    figTorch(218, 40, 3) + figTorch(262, 92, 3) +
    figEye(300, 66) +
    '<text class="ts" x="240" y="122" text-anchor="middle">같은 손전등</text>' +
    '<text class="t" x="240" y="140" text-anchor="middle">(나)</text>' +
    '</svg>',

  /* 별의 색 — 색 이름을 함께 적은 띠와 교과서에 나온 별 넷. 온도 화살표·숫자는 적지 않는다 */
  starcolor:
    '<svg viewBox="0 0 320 112" role="img" aria-label="별의 색을 청색, 청백색, 백색, 황백색, 황색, 주황색, 적색 차례로 늘어놓은 띠. 리겔은 청백색, 시리우스는 백색, 태양은 황색, 베텔게우스는 적색 칸에 표시되어 있다.">' +
    '<rect x="11" y="14" width="43" height="26" fill="#5b7fd6"/><rect x="54" y="14" width="43" height="26" fill="#a9c4f0"/>' +
    '<rect x="97" y="14" width="43" height="26" fill="#f7f8fb"/><rect x="140" y="14" width="43" height="26" fill="#f5eec2"/>' +
    '<rect x="183" y="14" width="43" height="26" fill="#f3d65a"/><rect x="226" y="14" width="43" height="26" fill="#f0a24a"/>' +
    '<rect x="269" y="14" width="43" height="26" fill="#d9573f"/>' +
    '<rect x="11" y="14" width="301" height="26" fill="none" stroke="#121718" stroke-width="1.4"/>' +
    '<g style="font-size:13px" text-anchor="middle" fill="#465154"><text x="32.5" y="56">청색</text><text x="75.5" y="56">청백색</text><text x="118.5" y="56">백색</text>' +
    '<text x="161.5" y="56">황백색</text><text x="204.5" y="56">황색</text><text x="247.5" y="56">주황색</text><text x="290.5" y="56">적색</text></g>' +
    '<path d="M75.5 62v12M118.5 62v28M204.5 62v12M290.5 62v28" stroke="#8b9698" stroke-width="1.1"/>' +
    '<circle cx="75.5" cy="62" r="2.6" fill="#121718"/><circle cx="118.5" cy="62" r="2.6" fill="#121718"/>' +
    '<circle cx="204.5" cy="62" r="2.6" fill="#121718"/><circle cx="290.5" cy="62" r="2.6" fill="#121718"/>' +
    '<g class="t" text-anchor="middle"><text x="75.5" y="90">리겔</text><text x="204.5" y="90">태양</text></g>' +
    '<g class="t"><text x="118.5" y="108" text-anchor="middle">시리우스</text><text x="306" y="108" text-anchor="end">베텔게우스</text></g>' +
    '</svg>',
});
