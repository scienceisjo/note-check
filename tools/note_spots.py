"""답한 뒤 보여 줄 손글씨 단권화 조각(notes/cut/*.webp)과 문제마다 노트의 자리(src/spots.js)를 만든다.
    python -I tools/note_spots.py            → 조각 그림 + src/spots.js
    python -I tools/note_spots.py --report   → 문제마다 찾은 노트 줄을 글로 늘어놓는다(맞게 찾았는지 볼 때)
notes/ 의 단권화 PDF(공개용 사본)를 읽는다. 단권화가 바뀌어 notes/ 를 다시 복사했으면 이것도 다시 돌린 뒤 build.py 를 돌린다.
  조각: 전기·별·힘·동물(A4 두 칸)은 「1. 제목」부터 같은 칸의 다음 제목 앞까지, 태양계·기체(카드)는 한 장 전체.
        정리 쪽(전기·별 6쪽, 동물 7쪽 찐막 칸)은 조각으로 쓰지 않는다.
  자리: 문제 문장(정답을 넣은 문장)과 글자 두 개씩 겹치는 정도가 가장 큰 노트 줄(같은 높이의 칸, 바로 아래 줄까지 묶어 본다).
        토막마다 가장 많이 겹친 조각을 먼저 보고, 다른 조각이 훨씬 잘 맞으면 그쪽을 쓴다. 겹침이 약하면 자리 없이 토막의 조각만 보여 준다.
  고칠 것이 있으면 아래 FIX 에 문제 id → (조각 번호, 찾을 글자) 를 적는다.
"""
import json, pathlib, re, subprocess, sys
import fitz
from PIL import Image

sys.stdout.reconfigure(encoding='utf-8')
HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / 'notes' / 'cut'

# 단원 id → PDF · 짜임 · 쓰는 쪽 · 그림 배율(PDF 1pt 를 몇 화소로) · 화면에서 1pt 를 몇 px 로 볼지(0 = 칸 폭에 맞춤)
UNITS_CFG = {
    'elec':  dict(pdf='electric.pdf', kind='cols', pages=range(1, 6), wide={3}, scale=2.8, z=0),
    'star':  dict(pdf='stars.pdf',    kind='cols', pages=range(1, 6), wide=set(), scale=2.8, z=0),
    # 동물: 2026-12-07 카드 20장 → 2열 단권화 7쪽. cont = 칸 맨 위가 앞 칸에서 이어지는 글이면 그것도 조각으로(5쪽 오른쪽),
    #       skip = 이 글자가 든 제목의 칸은 조각으로 쓰지 않는다(7쪽 찐막 정리). 다른 단원은 조각 번호가 밀리지 않게 그대로 둔다
    'anim':  dict(pdf='animal.pdf',   kind='cols', pages=range(1, 8), wide=set(), scale=2.8, z=0, cont=True, skip='찐막'),
    'solar': dict(pdf='solar.pdf',    kind='page', pages=range(2, 18), scale=1.65, z=0.82),
    'force': dict(pdf='force.pdf',    kind='cols', pages=range(1, 6), wide=set(), scale=2.8, z=0),
    'gas':   dict(pdf='gas.pdf',      kind='page', pages=range(2, 15), scale=1.65, z=0.82),
}
# 자동으로 고른 조각이 틀린 토막: 토막 key → 조각 번호(1부터. --report 의 [번호]와 같다)
SEC_FIX = {
    'c3.2': 18,   # 오른손으로 자기장의 방향 찾기 → 4쪽 「3. 오른손 규칙」(낱말이 달라 5쪽 코일 칸으로 잡혔다)
    't2.9': 15,   # 일식과 월식 더 보기 → 「15 보름달과 월식에 관한 자주 묻는 질문」(겹침이 약해 노트에 없는 것으로 나왔다)
    'g2.0': 5,    # 압력과 부피 → 6쪽 주사기 실험(입자 모형 문제가 많아 8쪽으로 잡혔다)
}
# 자동으로 찾은 자리가 틀린 문제: 문제 id → (조각 번호(1부터), 노트에서 찾을 글자).
#   글자가 None 이면 자리 표시 없이 그 조각만, 값이 None 이면 그 문제는 노트를 띄우지 않는다(노트에 없는 내용).
FIX = {
    'c3.2.5': (18, '엄지 = N극 쪽'),          # 「엄지가 가리키는 쪽이 N극」 → 나침반 N극 줄로 잡혔다
    'c3.4.5': (21, '둘 다 반대'),             # 전류·자기장 둘 다 반대 → 전자석 칸으로 잡혔다
    't2.3.2': (8, '태양이 서 → 동으로 옮겨'),  # 공전과 연주 운동 → 자전(일주 운동) 쪽으로 잡혔다
    't2.9.0': (15, '약 5° 기울어져'),
    't2.9.1': (12, '희고 옅은 코로나'),
    't2.9.2': None, 't2.9.3': None,          # 일식·월식이 가려지는 쪽은 노트에 없다
    't2.9.4': (16, '일식과 월식도'),
    't2.9.5': (12, '삭 무렵'),
    # 힘의 작용: 같은 조각 안의 비슷한 줄로 잡힌 것
    'f2.3.4': (8, '1 cm → 2 N'),
    'f2.3.7': (8, '늘어난 전체 길이 − 원래 길이'),
    'f2.6.2': (11, '중력과 반대 방향(위쪽)'),
    'f2.6.4': (11, '헬륨 풍선, 풍등'),
    'f2.7.5': (12, '잠긴 물체의 부피가 클수록'),
    'f3.0.4': (13, '운동 상태가 변하지 않는다'),   # 알짜힘 0 → 「0이 아닐 때」 줄로 잡혔다
    'f3.1.5': (14, '비스듬히 위로 던진 농구공'),
    'f3.2.3': (15, '평형, 알짜힘 = 0'),
    'f3.2.4': (15, '탁자가 화분을 떠받치는 힘'),
    # 기체의 성질: 2쪽 「면적이 같다면 / 힘 ↑ → 압력 ↑」 같은 짧은 줄은 글자가 적어 잘 안 잡힌다
    'g1.0.1': (1, '힘 ↑ → 압력 ↑'),
    'g1.0.2': (1, '면적 ↓ → 압력 ↑'),
    'g1.0.3': (1, '압력 = 힘 ÷ 면적'),
    'g1.0.4': (1, '힘 ↑ → 압력 ↑'),
    'g1.0.5': (1, '면적 ↓ → 압력 ↑'),
    'g1.0.6': (1, '면적 ↓ → 압력 ↑'),
    'g1.0.7': (1, '세우면 커지고'),
    'g1.2.9': (11, '위로 갈수록 바깥 공기의 압력'),
    'g2.0.0': (5, '온도 일정 · 기체의 양 일정'),
    'g2.0.1': (5, '기체에 작용하는 압력 ↑'),
    'g2.0.3': (5, '부피 ↓ · 기체의 압력 ↑'),
    'g2.0.4': (5, '피스톤을 당기면'),          # 화살표는 비교에서 빠져 「부피 ↑ · 기체의 압력 ↓」로 찾으면 ↓ · ↑ 줄이 잡힌다
    'g2.0.5': (5, '피스톤을 당기면'),
    'g2.0.6': (7, '입자의 수 · 크기 · 빠르기는 그대로'),
    'g2.2.3': (7, '→ 기체의 압력 ↑'),
    'g2.2.4': (7, '입자의 수 · 크기 · 빠르기는 그대로'),
    'g2.2.7': (7, '당기면 반대로'),                  # 당기면 → 「누르면」 줄로 잡혔다
    'g2.2.8': (7, '당기면 반대로'),
    'g2.3.0': (8, '압력 일정 · 기체의 양 일정'),
    'g2.3.1': (8, '데우면 늘고'),
    'g2.3.4': (8, '물의 온도 ↑ → 물방울이 위로'),
    'g2.4.1': (9, '더 강하게 충돌'),
    'g2.4.2': (9, '식히면: 운동이 둔해짐'),
    'g2.6.1': (11, '위로 갈수록 바깥 공기의 압력'),
    'g2.6.4': (11, '몸무게로 누르는 압력'),
    'g1.1.10': (2, '갯벌 널빤지'),
    'g1.1.11': (2, '압력을 작게: 면적을 넓게'),
    'g1.1.12': (2, '압력을 작게: 면적을 넓게'),
    'g1.3.11': (4, '에어백 · 풍선 놀이 틀 · 축구공'),
    'g2.6.9': (11, '내려오면 반대'),
    'g2.7.12': (12, '입자 운동 활발'),
    'g2.5.1': (10, '압력 · 기체의 양'),
    # 동물과 에너지(2026-12-07 2열 단권화 7쪽, 조각 24개): 옆 조각 · 표 제목 · 비슷한 줄로 잡혔거나 자리를 못 찾은 것
    'a1.1.18': (2, '증류수의 색과 비교해'),
    'a1.2.2': (4, '입 · 식도 · 위 · 작은창자'),
    'a1.2.6': (5, '쓸개즙 자체는 영양소를 분해하지'),   # 검출 결과 「그 영양소가 없다」 줄로 잡혔다
    'a1.3.9': (6, '포도당'),
    'a1.3.10': (6, '소화가 시작되는 곳'),
    'a1.3.11': (6, '소화가 시작되는 곳'),
    'a1.3.14': (5, '위액 속 염산'),
    'a1.4.7': (7, '35~40 ℃ = 체온과'),
    'a1.5.0': (7, '(가) 녹말 + 증류수'),
    'a1.5.1': (7, '(나) 녹말 + 침 희석액'),
    'a1.5.2': (7, '(가) 녹말 + 증류수'),
    'a1.5.3': (7, '(나) 녹말 + 침 희석액'),
    'a1.5.6': (7, '(가) 증류수, (나) 침 희석액'),
    'a1.6.5': (9, '주로 물이 흡수되고'),
    'a1.6.7': (8, '포도당 · 아미노산처럼 물에 녹는'),
    'a2.0.2': (11, '심실: 혈액을 심장에서 내보내는'),
    'a2.0.13': (11, 'D의 근육이 가장 두껍다'),
    'a2.0.18': (10, '심장은 끊임없이 운동해'),
    'a2.0.19': (11, 'D의 근육이 가장 두껍다'),
    'a2.0.20': (11, '규칙적인 수축과 이완'),
    'a2.1.15': (12, '혈관벽이 하나의'),
    'a2.2.1': (13, '대부분 물, 영양소'),
    'a2.2.3': (13, '혈구의 대부분, 헤모글로빈'),
    'a2.2.10': (13, '혈구의 대부분, 헤모글로빈'),
    'a2.2.11': (13, '혈구 중 가장 크다'),
    'a2.3.14': (14, '산소를 받아 좌심방으로'),
    'a2.3.17': (14, '그림의 빨강 = 산소가 많은'),
    'a2.3.20': (14, '산소를 받아 좌심방으로'),
    'a2.3.21': (14, '주변의 세포에 산소와 영양소를'),
    'a2.3.23': (14, '그림의 파랑 = 산소가 적은'),
    'a3.0.0': (15, '공기: 콧속 → 숨관'),
    'a3.0.6': (15, '폐는 수많은 허파꽈리로'),
    'a3.0.7': (23, '세포호흡: 세포에서 영양소와 산소가'),
    'a3.0.12': (18, '허파꽈리 속 공기는 모세혈관 속 혈액보다'),
    'a3.1.1': (17, '갈비뼈'),             # 표 제목 「숨을 들이쉴 때와 내쉴 때」로 잡혀서 표의 그 줄 머리 칸으로
    'a3.1.2': (17, '가로막'),
    'a3.1.4': (17, '폐의 압력'),
    'a3.1.5': (17, '갈비뼈'),
    'a3.1.6': (17, '가로막'),
    'a3.1.7': (17, '폐의 부피'),
    'a3.1.10': (16, '폐는 근육이 없어'),
    'a3.1.12': (17, '폐의 압력이 대기압보다 낮아지면'),
    'a3.1.14': (16, '흉강: 갈비뼈, 가로막'),
    'a3.1.15': (16, '폐를 둘러싼 갈비뼈와 가로막이'),
    'a3.2.1': (17, '고무풍선 = 폐'),     # 컵 모형 문장 → 노트의 페트병 모형 줄
    'a3.2.2': (17, '고무풍선 = 폐'),
    'a3.2.3': (17, '장갑을 당기면 페트병 속'),
    'a3.2.5': (17, '장갑을 놓으면'),
    'a3.2.7': (17, '장갑을 당기면 페트병 속'),
    'a4.0.2': (19, '간에서 독성이 약한 요소로'),
    'a4.0.3': (19, '콩팥에서 물과 함께 오줌으로'),
    'a4.0.6': (20, '구성: 콩팥 + 오줌관'),
    'a4.0.7': (20, '구성: 콩팥 + 오줌관'),
    'a4.0.8': (20, '구성: 콩팥 + 오줌관'),
    'a4.0.9': (9, '남은 물질은 항문에서'),
    'a4.0.12': (19, '간에서 독성이 약한 요소로'),
    'a4.1.1': (21, '토리 (모세혈관이 뭉친'),   # 「③ 분비 모세혈관」 줄로 잡혔다
    'a4.1.9': (22, '혈구 · 단백질처럼 크기가 큰'),
    'a4.1.11': (22, '포도당 · 아미노산은 모두'),
    'a4.1.15': (22, '혈구 · 단백질처럼 크기가 큰'),
    'a4.1.16': (22, '② 재흡수'),
    'a4.1.21': (22, '세뇨관에 남은 요소'),
    'a4.1.22': (22, '혈구 · 단백질처럼 크기가 큰'),   # 「오줌에는 포도당이 없다」 줄로 잡혔다
    'a4.2.1': (23, '영양소 + 산소 → 물'),
    'a4.2.3': (23, '분해되면서 에너지가 발생하는'),
    'a4.2.7': (13, '대부분 물, 영양소'),
    'a4.2.8': (13, '혈구의 대부분, 헤모글로빈'),
    'a4.2.11': (23, '세포호흡: 세포에서 영양소와 산소가'),
    'a4.2.12': (24, '기관계가 주고받는 물질'),
    'a4.2.14': (24, '호흡계: 산소를 받아들이고'),
    'a4.3.1': (23, '운동할 때처럼'),
    'a4.3.2': (23, '운동할 때처럼'),
    'a4.3.3': (23, '쓰이는 곳: 체온 유지'),
}
WEAK = 0.3      # 이보다 덜 겹치면 자리를 표시하지 않는다(0.2~0.3 은 엉뚱한 줄이 많았다)

def units_ver():
    """단원 파일 묶음의 지문. build.py 가 같은 값을 셈해서, 단원을 고친 뒤 이 도구를 다시 안 돌렸으면 알려 준다."""
    import hashlib
    return hashlib.sha1(''.join(p.read_text(encoding='utf-8') for p in sorted((HERE / 'src' / 'units').glob('*.js'))).encode('utf-8')).hexdigest()[:12]

def load_units():
    js = 'var UNITS = [];\n' + '\n'.join(p.read_text(encoding='utf-8') for p in sorted((HERE / 'src' / 'units').glob('*.js')))
    js += '\nprocess.stdout.write(JSON.stringify(UNITS));'
    r = subprocess.run(['node', '-'], input=js.encode('utf-8'), capture_output=True, check=True)
    return json.loads(r.stdout.decode('utf-8'))

NORM = re.compile(r'[\s·・.,:;!?\'"“”‘’()\[\]{}<>〈〉「」『』|/\\~\-–—=+*→←↑↓⇒①②③④⑤⑥⑦⑧⑨…]+')
def norm(s): return NORM.sub('', s)
def grams(s):
    s = norm(s)
    return {s[i:i + 2] for i in range(len(s) - 1)} if len(s) > 1 else ({s} if s else set())

def page_lines(page):
    """노트 한 쪽의 글줄: (x0, y0, x1, y1, 글, 글자 크기)."""
    out = []
    for b in page.get_text('dict')['blocks']:
        for l in b.get('lines', []):
            t = ''.join(s['text'] for s in l['spans']).strip()
            if t: out.append((*l['bbox'], t, max(s['size'] for s in l['spans'])))
    return out

def is_head(l, kind, H):
    """자리로 잡지 않을 줄: 토막 제목(「1. …」), 카드·쪽 제목(큰 글자), 맨 위 머리줄."""
    if kind == 'cols': return bool(re.match(r'^\d+\s*\.\s*\S', l[4])) and l[5] >= 14
    return l[5] >= 26 or l[3] < H * 0.07

def footer_top(lines, h):
    ys = [l[1] for l in lines if l[1] > h * 0.93]
    return min(ys) - 4 if ys else h - 20

def regions(cfg, doc):
    """조각 목록: dict(page, rect, lines)."""
    regs = []
    for pno in cfg['pages']:
        page = doc[pno - 1]; W, H = page.rect.width, page.rect.height
        lines = page_lines(page); bottom = footer_top(lines, H)
        if cfg['kind'] == 'page':
            rects = [fitz.Rect(0, 0, W, bottom)]
        else:
            heads = sorted((l[0], l[1], l[4]) for l in lines if is_head(l, 'cols', H))
            top = min((y for _, y, _ in heads), default=None)
            wide = pno in cfg['wide']
            cols = [(18, W - 18)] if wide else [(18, W / 2), (W / 2, W - 18)]
            rects = []
            for cx0, cx1 in cols:
                hs = sorted((y0, t) for x0, y0, t in heads if cx0 - 6 <= x0 < cx1)
                ys = [y for y, _ in hs]
                if cfg.get('cont') and top is not None and (not ys or ys[0] > top + 20) and any(
                        cx0 - 6 <= l[0] < cx1 and top - 2 <= l[1] < (ys[0] - 7 if ys else bottom) for l in lines):
                    hs.insert(0, (top, ''))   # 앞 칸에서 이어지는 글
                    ys.insert(0, top)
                for i, (y, t) in enumerate(hs):
                    if cfg.get('skip') and cfg['skip'] in t: continue
                    rects.append(fitz.Rect(cx0, y - 7, cx1, (ys[i + 1] - 7) if i + 1 < len(ys) else bottom))
        for r in rects:
            inside = [l for l in lines if r.contains(fitz.Point((l[0] + l[2]) / 2, (l[1] + l[3]) / 2))]
            regs.append(dict(page=pno, rect=r, lines=[l + (is_head(l, cfg['kind'], H),) for l in inside]))
    return regs

def candidates(reg):
    """한 줄 · 같은 높이의 줄 전부(표의 한 줄) · 그중 칸 사이가 70pt 안으로 이어진 줄들 · 바로 아래 줄과 묶은 두 줄."""
    L = sorted(reg['lines'], key=lambda l: (round(l[1]), l[0]))
    out = [[l] for l in L]
    same = lambda a, b: min(a[3], b[3]) - max(a[1], b[1]) > 0.45 * min(a[3] - a[1], b[3] - b[1])
    for l in L:
        row = sorted([m for m in L if same(l, m)], key=lambda m: m[0])
        if len(row) > 1: out.append(row)
        i = row.index(l); a = b = i
        while a > 0 and row[a][0] - row[a - 1][2] < 70: a -= 1
        while b < len(row) - 1 and row[b + 1][0] - row[b][2] < 70: b += 1
        if 0 < b - a < len(row) - 1: out.append(row[a:b + 1])
        below = [m for m in L if 0 < m[1] - l[3] < 9 and min(l[2], m[2]) - max(l[0], m[0]) > 10]
        if below: out.append([l, min(below, key=lambda m: m[1])])
    return out

def score(sent_g, ans, cand):
    text = ' '.join(l[4] for l in cand)
    g = grams(text)
    if not g or not sent_g: return 0
    dice = 2 * len(sent_g & g) / (len(sent_g) + len(g))
    a = norm(ans)
    s = dice + (0.22 if len(a) >= 2 and a in norm(text) else 0)
    return s * 0.8 if any(l[6] for l in cand) else s   # 제목 줄은 덜 맞는 것으로 친다(그 제목이 곧 답일 때만 잡히게)

def best_in(reg, sent_g, ans):
    best = (0, None)
    for c in candidates(reg):
        s = score(sent_g, ans, c)
        if s > best[0]: best = (s, c)
    return best

def main():
    report = '--report' in sys.argv
    units = load_units()
    OUT.mkdir(parents=True, exist_ok=True)
    spots = {'ver': units_ver(), 'cut': {}, 'sec': {}, 'line': {}}
    for u in units:
        cfg = UNITS_CFG.get(u['id'])
        if not cfg: print('조각 설정이 없는 단원:', u['id']); continue
        doc = fitz.open(HERE / 'notes' / cfg['pdf'])
        regs = regions(cfg, doc)
        # 조각 그림
        cut = []
        for i, r in enumerate(regs):
            name = '%s-%d.webp' % (u['id'], i + 1)
            if not report:   # 보고서만 볼 때는 그림을 다시 만들지 않는다
                pm = doc[r['page'] - 1].get_pixmap(clip=r['rect'], matrix=fitz.Matrix(cfg['scale'], cfg['scale']))
                Image.frombytes('RGB', (pm.width, pm.height), pm.samples).save(OUT / name, 'WEBP', quality=74, method=6)
            # 화면 배율: 두 칸 노트에서 쪽 전체 폭을 쓰는 칸(전기 3쪽 표)은 칸 폭에 맞추면 글자가 너무 작아 카드처럼 키워 옆으로 밀어 본다
            z = cfg['z'] or (1.25 if r['rect'].width > 400 else 0)
            cut.append([name, round(r['rect'].width), round(r['rect'].height), z, r['page']])
        spots['cut'][u['id']] = cut
        for ch in u['chapters']:
            for si, sec in enumerate(ch['secs']):
                key = '%s.%d' % (ch['id'], si)
                items = []
                for li, ln in enumerate(sec['lines']):
                    if not ln: continue
                    text = ln[0] if isinstance(ln, list) else ln
                    m = re.search(r'\{([^}]+)\}', text)
                    if not m: continue
                    ans = m.group(1).split('|')[0]
                    sent = text[:m.start()] + ans + text[m.end():]
                    items.append(('%s.%d' % (key, li), sent, ans, [best_in(r, grams(sent), ans) for r in regs]))
                if not items: continue
                # 토막의 조각: 문제들이 가장 잘 맞은 조각(토막 이름도 한 표)
                tally = [sum(it[3][k][0] for it in items) + best_in(regs[k], grams(sec['t']), '')[0] for k in range(len(regs))]
                home = SEC_FIX[key] - 1 if key in SEC_FIX else max(range(len(regs)), key=lambda k: tally[k])
                # 토막의 어느 문제도 노트 줄과 맞지 않으면 노트에 없는 내용이다(예: 천체 망원경) → 노트를 띄우지 않는다
                if key not in SEC_FIX and max(max(it[3][k][0] for k in range(len(regs)) if abs(k - home) <= 2) for it in items) < WEAK:
                    if report: print('\n■ %s %s → 노트에 없음' % (key, sec['t']))
                    continue
                spots['sec'][key] = home
                if report: print('\n■ %s %s → 조각 %d (%d쪽)' % (key, sec['t'], home + 1, regs[home]['page']))
                for lid, sent, ans, res in items:
                    # 다른 조각으로는 앞뒤 두 조각 안에서, 더 잘 맞을 때만 옮긴다
                    # (멀리 있는 조각은 낱말만 같고 다른 이야기인 경우가 많았다: 「엄지 = 전류의 방향」 → 전류 칸)
                    near = [k for k in range(len(regs)) if abs(k - home) <= 2]
                    k_best = max(near, key=lambda k: res[k][0])
                    k = k_best if res[k_best][0] >= max(0.4, res[home][0] * 1.4) else home
                    s, c = res[k]
                    if lid in FIX and FIX[lid] is None:
                        if report: print('   %-10s (노트에 없음) %s' % (lid, sent))
                        continue
                    if lid in FIX:
                        k, find = FIX[lid]; k -= 1
                        c = [l for l in regs[k]['lines'] if find and norm(find) in norm(l[4])][:1] or None
                        s = 1 if c else 0
                    if s < WEAK or not c:
                        spots['line'][lid] = [k]
                        if report: print('   %-10s %.2f  (자리 없음) %s' % (lid, s, sent))
                        continue
                    R = regs[k]['rect']
                    x0 = min(l[0] for l in c); y0 = min(l[1] for l in c); x1 = max(l[2] for l in c); y1 = max(l[3] for l in c)
                    pct = lambda v, a, w: round(max(0, min(100, (v - a) / w * 100)), 1)
                    spots['line'][lid] = [k, pct(x0 - 3, R.x0, R.width), pct(y0 - 2, R.y0, R.height),
                                          round((x1 - x0 + 6) / R.width * 100, 1), round((y1 - y0 + 4) / R.height * 100, 1)]
                    if report: print('   %-10s %.2f  %s\n              ↳ [%d] %s' % (lid, s, sent, k + 1, ' / '.join(l[4] for l in c)))
    body = json.dumps(spots, ensure_ascii=False, separators=(',', ':'))
    (HERE / 'src' / 'spots.js').write_text(
        '/* 답한 뒤 보여 줄 손글씨 단권화 조각과 문제마다 노트의 자리. tools/note_spots.py 가 만든다(손으로 고치지 않는다).\n'
        '   ver = 만들 때의 단원 파일 지문(build.py 가 비교) · cut[단원] =[[그림 파일(notes/cut/), 폭 pt, 높이 pt, 화면 배율(0 = 칸 폭에 맞춤), 노트 쪽], …]\n'
        '   sec[토막 key] = 조각 번호(0부터) · line[문제 id] = [조각 번호, 왼쪽 %, 위 %, 폭 %, 높이 %] (자리를 못 찾으면 [조각 번호]만) */\n'
        'var SPOTS = ' + body + ';\n', encoding='utf-8')
    n_line = len(spots['line']); n_hit = sum(1 for v in spots['line'].values() if len(v) > 1)
    size = sum(f.stat().st_size for f in OUT.glob('*.webp'))
    print('조각 %d장(%.1f MB) · 토막 %d · 문제 %d (자리 찾음 %d)' % (sum(len(v) for v in spots['cut'].values()), size / 1e6, len(spots['sec']), n_line, n_hit))

if __name__ == '__main__':
    main()
