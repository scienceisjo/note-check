"""노트 PDF 의 그림을 벡터(SVG)로 옮겨 src/figs_note.js 를 만든다.
    python tools/note_figs.py <전기와 자기 단권화.pdf> <별과 우주 단권화.pdf> <동물과 에너지 개념노트.pdf> <생물 단권화.pdf>
PDF 는 저장소에 넣지 않는다(선생님 컴퓨터의 원본을 인자로 준다). 어느 쪽·어느 자리를 가져올지는 아래 SPEC 에 적는다.
  clip  = 가져올 자리(PDF 좌표, 왼쪽·위·오른쪽·아래). parts 를 쓰면 여러 자리를 옆으로 나란히 붙인다.
  drop  = 빼는 글자(정규식). 그 토막 문제의 답이 그대로 적힌 글자는 뺀다.
  cut   = 빼는 선·도형이 들어 있는 자리(답을 알려 주는 화살표 등).
  lines = 빼는 직선 하나하나(시작점·끝점). 이름표를 뺐을 때 남는 지시선을 지운다.
  sub   = 글자 바꾸기(정규식, 바꿀 말). 이름표에 답이 같이 적혀 있을 때 답만 덜어 낸다.
모눈·종이 바탕·형광펜은 가져오지 않는다. 글자는 화면의 손글씨 글꼴로 다시 쓴다."""
import fitz, pathlib, re, sys

SPEC = [
    # ── 전기와 자기 (손글씨 단권화)
    ('rub',      'el', 1, dict(clip=[36, 334, 280, 392], drop=[r'이동'])),
    ('wire',     'el', 2, dict(clip=[30, 322, 300, 408], drop=[r'방향'], cut=[[40, 376, 300, 393]])),
    ('water',    'el', 2, dict(clip=[28, 566, 150, 652])),
    ('ohm',      'el', 2, dict(clip=[322, 420, 556, 545], drop=[r'가파른'])),
    ('magnet',   'el', 4, dict(clip=[40, 345, 292, 520], drop=[r'S극'])),
    ('coil',     'el', 4, dict(clip=[56, 638, 262, 752])),
    ('emagnet',  'el', 4, dict(clip=[326, 676, 414, 738])),
    ('force',    'el', 5, dict(clip=[30, 680, 162, 768])),
    ('palm',     'el', 5, dict(clip=[102, 462, 232, 580], drop=[r'.'])),
    ('motor',    'el', 5, dict(clip=[326, 176, 556, 318], drop=[r'회전', r'힘', r'^[↑↓]$'])),
    # ── 별과 우주 (손글씨 단권화)
    ('parallax', 'st', 1, dict(clip=[28, 244, 282, 410], drop=[r'시차'])),
    ('annual',   'st', 1, dict(clip=[314, 190, 560, 405], drop=[r'전체'])),
    ('spread',   'st', 2, dict(clip=[28, 440, 280, 524])),
    ('mag',      'st', 2, dict(clip=[312, 370, 560, 424])),
    ('galaxy',   'st', 4, dict(clip=[28, 188, 262, 350], drop=[r'나선팔', r'막대'], lines=[[65, 235, 93, 245], [225, 212, 157, 266]])),
    ('milkyway', 'st', 4, dict(clip=[30, 584, 268, 668])),
    ('clusters', 'st', 4, dict(clip=[308, 690, 526, 784])),
    ('balloon',  'st', 5, dict(clip=[44, 262, 274, 402], drop=[r'멀리'])),
    ('bigbang',  'st', 5, dict(clip=[50, 716, 266, 779])),
    # ── 동물과 에너지 (손글씨 개념노트)
    ('digest',   'bio', 3, dict(clip=[30, 140, 284, 392], lines=[[164, 157, 279, 146], [193, 232, 279, 203], [180, 311, 279, 267]])),
    ('enzyme',   'bio', 3, dict(parts=[[34, 418, 142, 488], [256, 440, 336, 488], [438, 418, 522, 488]])),
    ('circ',     'bio', 4, dict(clip=[58, 139, 512, 424], drop=[r'동맥$', r'정맥$', r'^산소$', r'이산화', r'^허파꽈리$', r'수가 많고', r'넓은 면', r'심방은 받고', r'판막'])),
    ('villi',    'an', 7, dict(clip=[56, 170, 480, 352], drop=[r'암죽관', r'소화된', r'융털을'], lines=[[403, 278, 344, 273]])),
    ('heart',    'an', 8, dict(clip=[108, 200, 456, 402], drop=[r'에서$', r'으로$'])),
    ('vessels',  'an', 9, dict(parts=[[86, 226, 196, 318], [296, 208, 444, 330], [548, 250, 664, 294]], drop=[r'.'])),
    ('blood',    'an', 10, dict(clip=[78, 204, 266, 392], lines=[[211, 231, 297, 190], [228, 273, 297, 264], [182, 297, 297, 338], [184, 339, 297, 412]])),
    ('gas',      'an', 12, dict(parts=[[84, 217, 298, 412], [442, 230, 656, 412]], drop=[r'^산소$', r'이산화'])),
    ('breath',   'an', 13, dict(parts=[[76, 196, 284, 356], [452, 204, 628, 344]], drop=[r'들숨', r'날숨'])),
    ('model',    'an', 14, dict(parts=[[108, 200, 250, 376], [474, 214, 632, 366]], drop=[r'모형'])),
    ('excrete',  'an', 15, dict(clip=[362, 190, 672, 398], drop=[r'오줌 생성', r'^저장$', r'^·$'], lines=[[584, 248, 566, 250]])),
    ('nephron',  'an', 17, dict(clip=[40, 164, 292, 436])),
]

def is_bg(g, pr):
    """모눈 줄·종이 바탕·형광펜 띠·쪽 구분선처럼 그림이 아닌 것."""
    r = g['rect']
    if r.width > pr.width * 0.9 and r.height > pr.height * 0.9: return True
    col, fill = g.get('color'), g.get('fill')
    light = lambda c: c is not None and min(c) > 0.86
    if g['type'] == 's' and light(col): return True
    if g['type'] == 'f' and fill is not None:
        if light(fill) and (r.width > pr.width * 0.5 or r.height > pr.height * 0.5): return True
        if fill[1] > 0.85 and fill[2] < 0.75 and r.height < 22 and r.width > r.height * 2: return True
    if r.width > pr.width * 0.6 and r.height < 3: return True
    return False

def hexc(c):
    if c is None: return 'none'
    return '#%02x%02x%02x' % tuple(max(0, min(255, round(v * 255))) for v in c[:3])

def n(v): return ('%.1f' % v).rstrip('0').rstrip('.')

def path_of(g, ox, oy):
    d, cur = [], None
    def pt(p): return n(p.x - ox) + ' ' + n(p.y - oy)
    def move(p):
        nonlocal cur
        if cur is None or abs(cur.x - p.x) > 0.05 or abs(cur.y - p.y) > 0.05: d.append('M' + pt(p))
    for it in g['items']:
        k = it[0]
        if k == 'l':
            move(it[1]); d.append('L' + pt(it[2])); cur = it[2]
        elif k == 'c':
            move(it[1]); d.append('C' + pt(it[2]) + ' ' + pt(it[3]) + ' ' + pt(it[4])); cur = it[4]
        elif k == 're':
            r = it[1]; d.append('M%s %sH%sV%sH%sZ' % (n(r.x0 - ox), n(r.y0 - oy), n(r.x1 - ox), n(r.y1 - oy), n(r.x0 - ox))); cur = None
        elif k == 'qu':
            q = it[1]; d.append('M' + pt(q.ul) + 'L' + pt(q.ur) + 'L' + pt(q.lr) + 'L' + pt(q.ll) + 'Z'); cur = None
    if g.get('closePath') and d and not d[-1].endswith('Z'): d.append('Z')
    a = ['d="%s"' % ''.join(d)]
    t = g['type']
    a.append('fill="%s"' % (hexc(g.get('fill')) if 'f' in t else 'none'))
    if 'f' in t and g.get('even_odd'): a.append('fill-rule="evenodd"')
    if 'f' in t and g.get('fill_opacity') not in (None, 1, 1.0): a.append('fill-opacity="%s"' % n(g['fill_opacity']))
    if 's' in t:
        a.append('stroke="%s"' % hexc(g.get('color')))
        a.append('stroke-width="%s"' % n(g.get('width') or 1))
        cap = (g.get('lineCap') or (0,))[0]; join = g.get('lineJoin') or 0
        if cap: a.append('stroke-linecap="%s"' % ('round' if cap == 1 else 'square'))
        if join: a.append('stroke-linejoin="%s"' % ('round' if join == 1 else 'bevel'))
        dash = re.findall(r'[\d.]+', (g.get('dashes') or '').split(']')[0])
        if dash: a.append('stroke-dasharray="%s"' % ' '.join(n(float(x)) for x in dash))
        if g.get('stroke_opacity') not in (None, 1, 1.0): a.append('stroke-opacity="%s"' % n(g['stroke_opacity']))
    return '<path %s/>' % ' '.join(a)

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def is_line(g, lines):
    its = g['items']
    if not lines or any(it[0] != 'l' for it in its): return False
    a, b = its[0][1], its[-1][2]
    near = lambda p, x, y: abs(p.x - x) < 1.6 and abs(p.y - y) < 1.6
    return any(near(a, l[0], l[1]) and near(b, l[2], l[3]) for l in lines)

def part_svg(page, clip, drop, cut, lines, sub, log):
    clip = fitz.Rect(clip); out = []
    for g in page.get_drawings():
        box = g['rect'] + (-0.6, -0.6, 0.6, 0.6)                      # 가로·세로 직선은 넓이가 0 이라 조금 부풀려서 잰다
        if is_bg(g, page.rect) or not box.intersects(clip): continue
        if any(fitz.Rect(c).contains(g['rect']) for c in cut) or is_line(g, lines): continue
        out.append(path_of(g, clip.x0, clip.y0))
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            if abs(l['dir'][0] - 1) > 0.01: continue                  # 세워 쓴 글자는 건너뜀
            for sp in l['spans']:
                t = sp['text'].strip()
                if not t: continue
                bb = fitz.Rect(sp['bbox']); c = fitz.Point((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2)
                if not clip.contains(c): continue
                if any(re.search(p, t) for p in drop): log['drop'].append(t); continue
                for pat, to in sub: t = re.sub(pat, to, t)
                log['keep'].append(t)
                x0 = sp['origin'][0] + (len(sp['text']) - len(sp['text'].lstrip())) * sp['size'] * 0.3
                out.append('<text x="%s" y="%s" font-size="%s" fill="#%06x">%s</text>' % (n(x0 - clip.x0), n(sp['origin'][1] - clip.y0), n(sp['size']), sp['color'], esc(t)))
    return ''.join(out), clip.width, clip.height

def main():
    docs = dict(zip(('el', 'st', 'an', 'bio'), (fitz.open(p) for p in sys.argv[1:5])))
    for k, d in docs.items(): print(k, '글꼴', sorted({f[3].split('+')[-1] for p in d for f in p.get_fonts()}))
    figs = []
    for name, src, pno, o in SPEC:
        page = docs[src][pno - 1]; log = {'keep': [], 'drop': []}
        clips = o.get('parts') or [o['clip']]
        parts = [part_svg(page, c, o.get('drop', []), o.get('cut', []), o.get('lines', []), o.get('sub', []), log) for c in clips]
        gap = 14; H = max(h for _, _, h in parts); W = sum(w for _, w, _ in parts) + gap * (len(parts) - 1)
        x = 0; body = []
        for inner, w, h in parts:
            # 조각마다 제 틀 안에서만 보이게(틀 밖으로 걸친 선은 잘린다)
            body.append('<svg x="%s" y="%s" width="%s" height="%s" viewBox="0 0 %s %s">%s</svg>' % (n(x), n((H - h) / 2), n(w), n(h), n(w), n(h), inner))
            x += w + gap
        svg = '<svg viewBox="0 0 %s %s" role="img" aria-label="%s 그림">%s</svg>' % (n(W), n(H), name, ''.join(body))
        figs.append((name, svg))
        print('%-9s %s p%-2d %3d×%-3d %5.1fKB  남김: %s  |  뺌: %s' % (name, src, pno, W, H, len(svg.encode('utf-8')) / 1024, ' · '.join(log['keep']) or '-', ' · '.join(log['drop']) or '-'))
    js = ['/* 노트 PDF 에서 옮긴 그림 — tools/note_figs.py 가 만든 파일이다. 손으로 고치지 않는다(고치려면 SPEC 을 고치고 다시 돌린다). */',
          'Object.assign(FIGS, {']
    for name, svg in figs:
        js.append('  %s:\n    \'%s\',' % (name, svg.replace('\\', '\\\\').replace("'", "\\'")))
    js.append('});\n')
    out = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'figs_note.js'
    out.write_text('\n'.join(js), encoding='utf-8')
    print('→', out.name, '%.0f KB · 그림 %d장' % (out.stat().st_size / 1024, len(figs)))

main()
