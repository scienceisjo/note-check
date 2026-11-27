/* 문제 그림 — 토막에 fig: '이름' 을 적으면 그 토막의 문제(틀린 설명 고르기 · 스피드 OX퀴즈) 위에 붙는다.
   약속: 답이 보이는 것(전하 표시, 켜진 전구 등)은 그리지 않는다. 글자는 선 위에 얹지 않는다.
         저항 = 지그재그, 전지 = 긴 얇은 선(+) · 짧고 굵은 선(-), 병렬은 마지막 갈래가 오른쪽 변(맨 도선으로 닫지 않는다).
   선 종류: class k = 먹색 선, f = 종이색을 채운 도형, r = 빨간 펜(전류), t = 글자, ts = 작은 글자, tr = 빨간 글자 */
var FIGS = {
  /* 대전체와 금속 막대(정전기 유도) — 대전체의 부호는 줄마다 달라서 적지 않는다 */
  induction:
    '<svg viewBox="0 0 320 112" role="img" aria-label="대전체를 금속 막대의 한쪽 끝에 가까이 한 그림">' +
    '<rect class="f" x="14" y="44" width="64" height="24" rx="12"/>' +
    '<text class="t" x="46" y="34" text-anchor="middle">대전체</text>' +
    '<rect class="f" x="112" y="38" width="190" height="36" rx="6"/>' +
    '<text class="t" x="207" y="28" text-anchor="middle">금속 막대</text>' +
    '<path class="k" d="M207 74v14M190 88h34"/>' +
    '<text class="ts" x="132" y="96" text-anchor="middle">가까운 쪽</text>' +
    '<text class="ts" x="282" y="96" text-anchor="middle">먼 쪽</text>' +
    '</svg>',

  /* 붙여 놓은 두 금속 구 — (+)대전체를 A 쪽에 가까이 */
  spheres:
    '<svg viewBox="0 0 320 118" role="img" aria-label="(+)대전체를 금속 구 A 쪽에 가까이 한 그림. 금속 구 A와 B는 서로 붙어 있다.">' +
    '<rect class="f" x="18" y="42" width="66" height="24" rx="12"/>' +
    '<text class="tr" x="51" y="60" text-anchor="middle">+ + +</text>' +
    '<text class="t" x="51" y="32" text-anchor="middle">(+)대전체</text>' +
    '<path class="k" d="M146 86v24M130 110h32M210 86v24M194 110h32"/>' +
    '<circle class="f" cx="146" cy="54" r="32"/><circle class="f" cx="210" cy="54" r="32"/>' +
    '<text class="t" x="146" y="62" text-anchor="middle">A</text>' +
    '<text class="t" x="210" y="62" text-anchor="middle">B</text>' +
    '</svg>',

  /* 저항의 직렬연결 */
  series:
    '<svg viewBox="0 0 320 150" role="img" aria-label="전지에 저항 R1과 R2를 한 줄로 이은 직렬 회로. 전체 전압 V, 각 저항에 걸리는 전압 V1과 V2, 전류 I가 표시되어 있다.">' +
    '<path class="k" d="M50 72V36h56l5-9 10 18 10-18 10 18 10-18 5 9h36l5-9 10 18 10-18 10 18 10-18 5 9h36v84H50V84"/>' +
    '<path class="k" d="M36 72h28"/><path class="kb" d="M42 84h16"/>' +
    '<text class="ts" x="30" y="70" text-anchor="end">+</text><text class="ts" x="30" y="92" text-anchor="end">-</text>' +
    '<text class="t" x="16" y="56" text-anchor="middle">V</text>' +
    '<path class="r" d="M66 36h22M82 31l7 5-7 5"/>' +
    '<text class="tr" x="76" y="24" text-anchor="middle">I</text>' +
    '<text class="t" x="131" y="17" text-anchor="middle">R₁</text><text class="t" x="217" y="17" text-anchor="middle">R₂</text>' +
    '<path class="kd" d="M106 52v8h50v-8M192 52v8h50v-8"/>' +
    '<text class="t" x="131" y="82" text-anchor="middle">V₁</text><text class="t" x="217" y="82" text-anchor="middle">V₂</text>' +
    '</svg>',

  /* 저항의 병렬연결 — 갈래 1 은 가운데, 갈래 2 는 오른쪽 변 */
  parallel:
    '<svg viewBox="0 0 320 162" role="img" aria-label="전지에 저항 R1과 R2를 나란히 이은 병렬 회로. 전체 전류 I가 갈래 전류 I1과 I2로 나뉘고, 각 저항에 전압 V1과 V2가 걸린다.">' +
    '<path class="k" d="M50 78V30h216v36l-9 5 18 10-18 10 18 10-18 10 9 5v30H50V90"/>' +
    '<path class="k" d="M166 30v36l-9 5 18 10-18 10 18 10-18 10 9 5v30"/>' +
    '<circle class="dot" cx="166" cy="30" r="3.2"/><circle class="dot" cx="166" cy="146" r="3.2"/>' +
    '<path class="k" d="M36 78h28"/><path class="kb" d="M42 90h16"/>' +
    '<text class="ts" x="30" y="76" text-anchor="end">+</text><text class="ts" x="30" y="98" text-anchor="end">-</text>' +
    '<text class="t" x="16" y="60" text-anchor="middle">V</text>' +
    '<path class="r" d="M74 30h24M92 25l7 5-7 5M166 38v16M161 49l5 7 5-7M266 38v16M261 49l5 7 5-7"/>' +
    '<text class="tr" x="86" y="19" text-anchor="middle">I</text>' +
    '<text class="tr" x="182" y="52">I₁</text><text class="tr" x="282" y="52">I₂</text>' +
    '<text class="t" x="148" y="96" text-anchor="end">R₁</text><text class="t" x="248" y="96" text-anchor="end">R₂</text>' +
    '<text class="t" x="184" y="112">V₁</text><text class="t" x="284" y="112">V₂</text>' +
    '</svg>'
};
