/* 움직이는 그림 — 움직임이 곧 개념인 그림은 노트 그림을 같은 짜임으로 다시 그려 움직이게 한다.
   약속: 푸는 동안에는 멈춰 있고, 답이 나온 뒤(다 찾았을 때 · 고친 문장을 보여 줄 때)에 움직인다. 화면 코드의 figPlay 가 시작시킨다.
         svg 에 class="mv" 를 단다. data-auto 가 있으면 답과 상관없는 움직임이라 처음부터 움직인다(물의 흐름 모형).
         class op = 움직일 때만 보이는 것(힘 화살표, 혈액 점, 혈관 이름), os = 멈춰 있을 때만 보이는 것.
         움직임은 모두 begin="indefinite" 로 써 둔다(같은 그림이 화면에 둘 있어도 되도록 id 는 쓰지 않는다). */

/* 길 d 를 따라 같은 간격으로 흐르는 점 n 개 */
function figDots(d, n, dur, fill) {
  var s = '';
  for (var j = 0; j < n; j++) {
    var f = (j / n).toFixed(3), g = (1 - j / n).toFixed(3);
    s += '<circle class="op" r="4.2" fill="' + fill + '" stroke="#fffefc" stroke-width="1"><animateMotion path="' + d + '" dur="' + dur + 's" begin="indefinite" repeatCount="indefinite" calcMode="linear"' +
      (j ? ' keyPoints="' + f + ';1;0;' + f + '" keyTimes="0;' + g + ';' + g + ';1"' : ' keyPoints="0;1" keyTimes="0;1"') + '/></circle>';
  }
  return s;
}
/* 들숨(0~절반)·날숨(절반~끝) 가운데 한쪽에서만 보이게 하는 깜빡이 */
function figPhase(first) {
  return '<animate attributeName="opacity" values="' + (first ? '1;0' : '0;1') + '" keyTimes="0;0.5" calcMode="discrete" dur="5s" begin="indefinite" repeatCount="indefinite"/>';
}
/* 날숨 꼴 ex 와 들숨 꼴 inn 사이를 오가는 선 */
function figBreath(ex, inn) {
  return '<animate attributeName="d" values="' + ex + ';' + inn + ';' + inn + ';' + ex + ';' + ex + '" keyTimes="0;0.4;0.5;0.9;1" calcMode="spline" keySplines=".4 0 .6 1;0 0 1 1;.4 0 .6 1;0 0 1 1" dur="5s" begin="indefinite" repeatCount="indefinite"/>';
}

/* 풍선이 부풀었다 줄어드는 5초 박자에 맞춰 값 a 와 b 사이를 오간다 */
var FIG_GROW = ' keyTimes="0;0.45;0.55;1" calcMode="spline" keySplines=".4 0 .6 1;0 0 1 1;.4 0 .6 1" dur="5s" begin="indefinite" repeatCount="indefinite"/>';
function figGrow(attr, a, b) { return '<animate attributeName="' + attr + '" values="' + a + ';' + b + ';' + b + ';' + a + '"' + FIG_GROW; }
function figSlide(a, b) { return '<animateTransform attributeName="transform" type="translate" values="' + a + ';' + b + ';' + b + ';' + a + '"' + FIG_GROW; }
/* 은하 딱지: 자리는 옮겨 가도 크기는 그대로다 */
function figSticker(name, a, b) {
  return '<g transform="translate(' + a + ')">' + figSlide(a, b) + '<circle r="6.500" fill="#fffefc" stroke="#3f7a62" stroke-width="1.8"/>' +
    '<path d="M-3 0q3-4 6 0" fill="none" stroke="#3f7a62" stroke-width="1.3" stroke-linecap="round"/><text x="0" y="-10" text-anchor="middle" font-size="14" fill="#121718">' + name + '</text></g>';
}

Object.assign(FIGS, {
  /* 물의 흐름 모형 — 물이 돌고 물레방아가 돈다. 무엇이 회로의 무엇에 해당하는지는 적지 않는다 */
  water:
    '<svg class="mv" data-auto viewBox="0 0 320 178" role="img" aria-label="펌프, 수도관, 물레방아, 수도꼭지로 된 물의 흐름 모형">' +
    '<path d="M84 66V40H262V66M262 110V138H173M147 138H84V110" fill="none" stroke="#345f8b" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path class="op" d="M84 66V40H262V66M262 110V138H173M147 138H84V110" fill="none" stroke="#d6e8f6" stroke-width="2.2" stroke-dasharray="7 9" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="0" to="-32" dur="0.9s" begin="indefinite" repeatCount="indefinite"/></path>' +
    '<path class="os" d="M196 33l11 7l-11 7M255 119l7 11l7-11" fill="none" stroke="#345f8b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="84" cy="88" r="22" fill="#fffefc" stroke="#345f8b" stroke-width="2.4"/>' +
    '<text x="84" y="96" text-anchor="middle" font-size="24" fill="#345f8b">P</text>' +
    '<g transform="translate(262,88)"><circle r="22" fill="#fffefc" stroke="#3f7a62" stroke-width="2.4"/>' +
    '<g fill="none" stroke="#3f7a62" stroke-width="2.2" stroke-linecap="round"><path d="M-18 0H18M0-18V18M-12.700-12.700L12.700 12.700M-12.700 12.700L12.700-12.700"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="2.4s" begin="indefinite" repeatCount="indefinite"/></g></g>' +
    '<rect x="147" y="127" width="26" height="22" rx="3" fill="#fffefc" stroke="#121718" stroke-width="1.8"/>' +
    '<path class="k" d="M160 127V112M148 112H172"/>' +
    '<text class="ts" x="40" y="93" text-anchor="middle">펌프</text>' +
    '<text class="ts" x="128" y="29" text-anchor="middle">수도관</text>' +
    '<text class="ts" x="160" y="169" text-anchor="middle">수도꼭지</text>' +
    '<text class="ts" x="262" y="161" text-anchor="middle">물레방아</text>' +
    '</svg>',

  /* 전동기 — 자석 사이의 코일. 답이 나오면 코일이 돌고, 두 변이 받는 힘이 보인다 */
  motor:
    '<svg class="mv" viewBox="0 0 320 170" role="img" aria-label="N극과 S극 사이에 놓인 전동기의 코일">' +
    '<path d="M16 62l14-12h50l-14 12z" fill="#f2b3a3" stroke="#a54b3c" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M66 62l14-12v50l-14 12z" fill="#c8705e" stroke="#a54b3c" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<rect x="16" y="62" width="50" height="50" fill="#e58f7b" stroke="#a54b3c" stroke-width="1.3"/>' +
    '<text x="41" y="97" text-anchor="middle" font-size="29" fill="#fffefc">N</text>' +
    '<path d="M240 62l14-12h50l-14 12z" fill="#b3c7ea" stroke="#3d5f96" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<path d="M290 62l14-12v50l-14 12z" fill="#5f80bb" stroke="#3d5f96" stroke-width="1.3" stroke-linejoin="round"/>' +
    '<rect x="240" y="62" width="50" height="50" fill="#86a6dd" stroke="#3d5f96" stroke-width="1.3"/>' +
    '<text x="265" y="97" text-anchor="middle" font-size="29" fill="#fffefc">S</text>' +
    '<path d="M86 86H230M222 81l8 5l-8 5" fill="none" stroke="#345f8b" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>' +
    '<text class="ts" x="266" y="134" text-anchor="middle" style="fill:#345f8b">자기장 →</text>' +
    '<path class="kd" d="M200 53L113 128"/>' +
    '<path class="k" d="M97 132H88V154H104M112 154H128V132H119"/><path class="k" d="M104 147V161"/><path class="kb" d="M112 150V158"/>' +
    '<g fill="none" stroke="#5f696e" stroke-width="3.6" stroke-linecap="butt"><path d="M101 127.500a8.200 8.200 0 0 1 14 0"/><path d="M115 136.500a8.200 8.200 0 0 1 -14 0"/>' +
    '<animateTransform attributeName="transform" type="rotate" from="0 108 132" to="-360 108 132" dur="3s" begin="indefinite" repeatCount="indefinite"/></g>' +
    '<g fill="none" stroke="#5f696e" stroke-width="5.5" stroke-linecap="round">' +
    '<g transform="translate(190,62)"><line x1="-40" y1="0" x2="40" y2="0"><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="3s" begin="indefinite" repeatCount="indefinite"/></line></g>' +
    '<g transform="translate(134,110)"><line x1="-40" y1="0" x2="40" y2="0"><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="3s" begin="indefinite" repeatCount="indefinite"/></line></g>' +
    '<g><animateMotion path="M0,0a40,40 0 1,0 -80,0a40,40 0 1,0 80,0" dur="3s" begin="indefinite" repeatCount="indefinite"/><line x1="230" y1="62" x2="174" y2="110"/></g>' +
    '<g><animateMotion path="M0,0a40,40 0 1,0 80,0a40,40 0 1,0 -80,0" dur="3s" begin="indefinite" repeatCount="indefinite"/><line x1="150" y1="62" x2="94" y2="110"/></g>' +
    '</g>' +
    '<text class="ts os" x="140" y="46" text-anchor="middle">코일</text>' +
    '<g class="op" fill="none" stroke="#3f7a62" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M98 58V92M93 84l5 8l5-8"/><path d="M226 114V80M221 88l5-8l5 8"/></g>' +
    '<text class="ts op" x="98" y="50" text-anchor="middle" style="fill:#3f7a62">힘</text>' +
    '<text class="ts op" x="226" y="130" text-anchor="middle" style="fill:#3f7a62">힘</text>' +
    '</svg>',

  /* 들숨과 날숨 — 멈춰 있을 때는 숨을 내쉰 모습. 답이 나오면 갈비뼈·가로막·허파가 들숨과 날숨을 오간다 */
  breath:
    '<svg class="mv" viewBox="0 0 320 190" role="img" aria-label="갈비뼈와 가로막에 둘러싸인 폐">' +
    '<path d="M155.200 33V72M164.800 33V72M160 67l-20.800 17.500M160 67l20.800 17.500" fill="none" stroke="#345f8b" stroke-width="2" stroke-linecap="round"/>' +
    '<path fill="#f7d5cb" stroke="#a44c44" stroke-width="2" stroke-linejoin="round" d="M168 70C193.600 70 214.400 105.200 212.800 126C172.800 95.600 166.400 108.400 168 70Z">' +
    figBreath('M168 70C193.600 70 214.400 105.200 212.800 126C172.800 95.600 166.400 108.400 168 70Z', 'M168 70C212.800 70 233.600 105.200 232 143.600C172.800 148.400 166.400 108.400 168 70Z') + '</path>' +
    '<path fill="#f7d5cb" stroke="#a44c44" stroke-width="2" stroke-linejoin="round" d="M152 70C126.400 70 105.600 105.200 107.200 126C147.200 95.600 153.600 108.400 152 70Z">' +
    figBreath('M152 70C126.400 70 105.600 105.200 107.200 126C147.200 95.600 153.600 108.400 152 70Z', 'M152 70C107.200 70 86.400 105.200 88 143.600C147.200 148.400 153.600 108.400 152 70Z') + '</path>' +
    '<path fill="none" stroke="#121718" stroke-width="2.2" stroke-linecap="round" d="M169.600 55.600C216 39.600 235.200 89.200 228.800 140.400">' +
    figBreath('M169.600 55.600C216 39.600 235.200 89.200 228.800 140.400', 'M169.600 55.600C235.200 39.600 254.400 89.200 248 158') + '</path>' +
    '<path fill="none" stroke="#121718" stroke-width="2.2" stroke-linecap="round" d="M150.400 55.600C104 39.600 84.800 89.200 91.200 140.400">' +
    figBreath('M150.400 55.600C104 39.600 84.800 89.200 91.200 140.400', 'M150.400 55.600C84.800 39.600 65.600 89.200 72 158') + '</path>' +
    '<path fill="none" stroke="#3f7a62" stroke-width="3.8" stroke-linecap="round" d="M91.200 140.400C120 103.600 200 103.600 228.800 140.400">' +
    figBreath('M91.200 140.400C120 103.600 200 103.600 228.800 140.400', 'M72 158C120 156.400 200 156.400 248 158') + '</path>' +
    '<text class="ts" x="286" y="76" text-anchor="middle">갈비뼈</text>' +
    '<text class="ts" x="286" y="150" text-anchor="middle" style="fill:#3f7a62">가로막</text>' +
    '<g class="op">' +
    '<g>' + figPhase(true) + '<text x="34" y="34" text-anchor="middle" font-size="24" fill="#345f8b">들숨</text>' +
    '<g fill="none" stroke="#345f8b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M160 5V27M155 20l5 7l5-7"/><path d="M48 122V88M43 96l5-8l5 8"/></g>' +
    '<path d="M160 164V184M155 177l5 7l5-7" fill="none" stroke="#3f7a62" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '<g opacity="0">' + figPhase(false) + '<text x="34" y="34" text-anchor="middle" font-size="24" fill="#a44c44">날숨</text>' +
    '<g fill="none" stroke="#a44c44" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M160 27V5M155 12l5-7l5 7"/><path d="M48 88V122M43 114l5 8l5-8"/></g>' +
    '<path d="M160 184V164M155 171l5-7l5 7" fill="none" stroke="#3f7a62" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '</g>' +
    '</svg>',

  /* 온몸순환과 허파순환 — 노트의 길 그림과 같은 자리. 답이 나오면 혈액 점이 돌고 혈관 이름이 보인다 */
  circ:
    '<svg class="mv" viewBox="0 0 320 212" role="img" aria-label="심장의 네 방과 폐의 모세혈관, 온몸의 모세혈관을 잇는 혈액의 길">' +
    '<path d="M112 173H14V83H30M59 96V110M88 123H100V33H112" fill="none" stroke="#345f8b" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<path d="M208 33H261V70M261 96V110M261 136V173H208" fill="none" stroke="#c0473a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<g stroke="#345f8b" stroke-width="1.6" fill="#e3eef6"><rect x="30" y="70" width="58" height="26" rx="3"/><rect x="30" y="110" width="58" height="26" rx="3"/></g>' +
    '<g stroke="#c0473a" stroke-width="1.6" fill="#fbe5dc"><rect x="232" y="70" width="58" height="26" rx="3"/><rect x="232" y="110" width="58" height="26" rx="3"/></g>' +
    '<g stroke="#3f7a62" stroke-width="1.6" fill="#e8f3ee"><rect x="112" y="20" width="96" height="26" rx="3"/><rect x="112" y="160" width="96" height="26" rx="3"/></g>' +
    '<g font-size="14.500" text-anchor="middle" fill="#121718"><text x="59" y="88">우심방</text><text x="59" y="128">우심실</text><text x="261" y="88">좌심방</text><text x="261" y="128">좌심실</text>' +
    '<text x="160" y="38">폐의 모세혈관</text><text x="160" y="178">온몸의 모세혈관</text></g>' +
    '<text class="ts" x="160" y="80" text-anchor="middle">허파순환</text>' +
    '<text class="ts" x="160" y="134" text-anchor="middle">온몸순환</text>' +
    '<text x="160" y="207" text-anchor="middle" font-size="13" fill="#465154">파랑: 산소가 적은 혈액 · 빨강: 산소가 많은 혈액</text>' +
    figDots('M112 173H14V83H59V123H100V33H112', 5, 5, '#345f8b') +
    figDots('M208 33H261V173H208', 3, 3, '#c0473a') +
    '<g class="op" font-size="14" text-anchor="middle"><text x="126" y="64" fill="#345f8b">폐동맥</text><text x="236" y="25" fill="#c0473a">폐정맥</text>' +
    '<text x="236" y="192" fill="#c0473a">대동맥</text><text x="62" y="192" fill="#345f8b">대정맥</text></g>' +
    '</svg>',

  /* 풍선으로 보는 우주 팽창 — 멈춰 있을 때는 부풀기 전. 답이 나오면 부풀면서 딱지 사이가 벌어진다(딱지 크기는 그대로) */
  balloon:
    '<svg class="mv" viewBox="0 0 320 200" role="img" aria-label="은하 딱지 A, B, C 를 붙인 풍선">' +
    '<circle cx="160" cy="92" r="50" fill="#eef5fb" stroke="#345f8b" stroke-width="2.2">' + figGrow('r', 50, 78) + '</circle>' +
    '<ellipse cx="160" cy="92" rx="50" ry="8" fill="none" stroke="#9fb6cf" stroke-width="1.1">' + figGrow('rx', 50, 78) + figGrow('ry', 8, 12.5) + '</ellipse>' +
    '<ellipse cx="160" cy="92" rx="15" ry="50" fill="none" stroke="#9fb6cf" stroke-width="1.1">' + figGrow('rx', 15, 23) + figGrow('ry', 50, 78) + '</ellipse>' +
    '<g>' + figSlide('0 0', '0 28') + '<path d="M154 142h12l3 10h-18z" fill="#dbe8f3" stroke="#345f8b" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M160 152q7 9 0 18" fill="none" stroke="#345f8b" stroke-width="1.4" stroke-linecap="round"/></g>' +
    '<line class="op" x1="124" y1="94.500" x2="152.500" y2="86" stroke="#8b9698" stroke-width="1.3" stroke-dasharray="3 3">' +
    figGrow('x1', 124, 103.8) + figGrow('y1', 94.5, 95.9) + figGrow('x2', 152.5, 148.3) + figGrow('y2', 86, 82.6) + '</line>' +
    '<line class="op" x1="152.500" y1="86" x2="191" y2="96" stroke="#8b9698" stroke-width="1.3" stroke-dasharray="3 3">' +
    figGrow('x1', 152.5, 148.3) + figGrow('y1', 86, 82.6) + figGrow('x2', 191, 208.4) + figGrow('y2', 96, 98.2) + '</line>' +
    figSticker('A', '124 94.500', '103.800 95.900') + figSticker('B', '152.500 86', '148.300 82.600') + figSticker('C', '191 96', '208.400 98.200') +
    '</svg>',
});
