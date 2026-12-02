"""Handy Note(옛 이름 쌤 노트 채점) — 한 파일로 묶기.
    python build.py
src/app.html(화면) + src/figs.js · src/figs_note.js · src/figs_anim.js(문제 그림. 둘째는 tools/note_figs.py 가 노트 PDF 에서 옮긴 것, 셋째는 움직이는 그림) + src/units/*.js(단원마다 파일 하나) + font/NanumBaReunHiPi.ttf(쓰인 글자만 잘라 넣음)
  → index.html     : 그대로 올리면 되는 완성 파일(GitHub Pages 등)
  → artifact.html  : 머리·몸통 꼬리표 없는 판(Claude 아티팩트로 올릴 때)
내용을 고치거나 단원을 더하면 다시 돌린다(새 글자가 글꼴에 들어가야 한다).
src/spots.js(답한 뒤 보여 줄 손글씨 노트 조각과 자리)는 tools/note_spots.py 가 만든다. 단원 파일이나 notes/ 의 PDF 를 바꾸면 그것부터 돌린다.
글꼴: 네이버 나눔손글씨 바른히피 — font/NanumBaReunHiPi_README.md
"""
import base64, io, pathlib, re, sys
from fontTools import subset
from fontTools.ttLib import TTFont

sys.stdout.reconfigure(encoding='utf-8')
HERE = pathlib.Path(__file__).resolve().parent
app = (HERE / 'src' / 'app.html').read_text(encoding='utf-8')
units = sorted((HERE / 'src' / 'units').glob('*.js'))
figs = '\n'.join((HERE / 'src' / f).read_text(encoding='utf-8') for f in ('figs.js', 'figs_note.js', 'figs_anim.js', 'figs_more.js', 'figs_solar.js', 'figs_force.js', 'figs_gas.js'))   # 뒤 파일이 같은 이름을 덮는다
units_js = '\n'.join(u.read_text(encoding='utf-8') for u in units)
news = (HERE / 'src' / 'news.js').read_text(encoding='utf-8')   # 바뀐 내용 알림
spots = (HERE / 'src' / 'spots.js').read_text(encoding='utf-8')   # 답한 뒤 보여 줄 노트 조각과 자리(tools/note_spots.py 가 만든다)
content = 'var UNITS = [];\n' + figs + '\n' + units_js + '\n' + news + '\n' + spots

# 1) 내용 점검: 중괄호 짝, 정답·오답 개수, 같은 말 겹침
bad = []
for m in re.finditer(r"'([^'\n]*\{[^'\n]*)'", content):
    line = m.group(1)
    slots = re.findall(r'\{([^}]*)\}', line)
    if len(slots) != 1 or line.count('{') != 1 or line.count('}') != 1:
        bad.append(('중괄호는 한 줄에 하나', line)); continue
    alts = slots[0].split('|')
    if len(alts) < 2 or any(not a.strip() for a in alts) or len(set(alts)) != len(alts):
        bad.append(('정답|오답 꼴이 아님', line))
if bad:
    for why, line in bad: print('고칠 줄:', why, '→', line)
    sys.exit(1)
# 단원에 적은 단권화 PDF 가 notes/ 에 있는지
for f in re.findall(r"note: \['([^']+)'", units_js):
    if not (HERE / 'notes' / f).is_file():
        print('고칠 곳: notes/ 에 없는 파일', f); sys.exit(1)

# 노트 조각: 그림 파일이 notes/cut/ 에 다 있는지, 단원을 고친 뒤 tools/note_spots.py 를 다시 돌렸는지
import hashlib, json
sp = json.loads(spots[spots.index('var SPOTS = ') + 12:spots.rindex(';')])
lost_cut = [c[0] for cs in sp['cut'].values() for c in cs if not (HERE / 'notes' / 'cut' / c[0]).is_file()]
if lost_cut:
    print('고칠 곳: notes/cut/ 에 없는 노트 조각', lost_cut[:5], '→ python -I tools/note_spots.py'); sys.exit(1)
if sp.get('ver') != hashlib.sha1(''.join(u.read_text(encoding='utf-8') for u in units).encode('utf-8')).hexdigest()[:12]:
    print('알림: 단원 파일이 노트 자리를 만든 뒤에 바뀌었다. 새 문제·바뀐 문장은 노트 자리가 어긋날 수 있다 → python -I tools/note_spots.py 를 돌리고 다시 묶는다.')

# 토막에 적은 그림 이름이 figs.js 에 있는지
have_figs = set(re.findall(r"^  (\w+):\s*$", figs, flags=re.M))
lost = sorted(set(re.findall(r"\bfig: '(\w+)'", units_js)) - have_figs)   # 단원 파일에 적힌 이름만 본다
if lost:
    print('고칠 곳: figs.js 에 없는 그림 이름', lost); sys.exit(1)
# 랭킹 별명 낱말: 화면(ADJ · NOUN)과 서버 SQL(nc_nick)이 순서까지 같아야 한다
sql = (HERE / 'server' / 'rank_setup.sql').read_text(encoding='utf-8')
words = lambda t: re.findall(r"'([^']+)'", t)
js_adj, js_noun = (words(re.search(r'var %s = \[([^\]]+)\]' % k, app).group(1)) for k in ('ADJ', 'NOUN'))
sql_adj, sql_noun = (words(x) for x in re.findall(r'array\[([^\]]+)\]', sql)[:2])
if (js_adj, js_noun) != (sql_adj, sql_noun) or len(js_adj) != 20 or len(js_noun) != 20:
    print('고칠 곳: 별명 낱말이 화면과 SQL 에서 다르다'); sys.exit(1)
n_lines = len(re.findall(r"^\s*\['[^'\n]*\{[^}]*\|[^}]*\}", content, flags=re.M))

# 2) 글꼴 자르기
chars = set(app + content) | {chr(c) for c in range(0x20, 0x7f)} | set('0123456789')
font = TTFont(HERE / 'font' / 'NanumBaReunHiPi.ttf')
cmap = font.getBestCmap()
have = sorted(c for c in chars if ord(c) in cmap and (not c.isspace() or c == ' '))
miss = sorted(c for c in chars if ord(c) not in cmap and not c.isspace() and ord(c) > 0x7f)
opt = subset.Options(); opt.flavor = 'woff2'; opt.layout_features = ['*']; opt.notdef_outline = True
sub = subset.Subsetter(opt); sub.populate(unicodes=[ord(c) for c in have]); sub.subset(font)
buf = io.BytesIO(); font.flavor = 'woff2'; font.save(buf)
b64 = base64.b64encode(buf.getvalue()).decode()
font_css = ("/* 네이버 나눔손글씨 바른히피에서 이 화면에 쓰인 글자만 잘라 넣었다(build.py). */\n"
            f"@font-face{{font-family:'NoteHand';src:url(data:font/woff2;base64,{b64}) format('woff2');font-display:block}}")

# 3) 묶기
ssaem = 'data:image/webp;base64,' + base64.b64encode((HERE / 'src' / 'ssaem.webp').read_bytes()).decode()   # 쌤 응원 아이콘(176×176)
page = app.replace('/*__FONT__*/', font_css).replace('/*__CONTENT__*/', content).replace('__SSAEM__', ssaem)
head, body = page.split('<!--BODY-->')
(HERE / 'artifact.html').write_text(head + body, encoding='utf-8')
full = ('<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n'
        '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
        '<meta name="theme-color" content="#fffefc">\n'
        '<meta property="og:title" content="Handy Note · 손 안에서 복습하기">\n'
        '<meta property="og:description" content="중2 동물과 에너지 · 전기와 자기 · 별과 우주, 중1 힘의 작용 · 기체의 성질 · 태양계. 틀린 설명을 찾아 누르면 빨간 펜으로 고쳐 줘요.">\n'
        '<meta name="description" content="중2 동물과 에너지 · 전기와 자기 · 별과 우주, 중1 힘의 작용 · 기체의 성질 · 태양계. 틀린 설명을 찾아 누르면 빨간 펜으로 고쳐 줘요.">\n'
        + head + '</head>\n<body>\n' + body.strip() + '\n</body>\n</html>\n')
(HERE / 'index.html').write_text(full, encoding='utf-8')
print(f'단원 파일 {len(units)}개 · 문제 줄 {n_lines}개 · 글자 {len(have)}개 → 글꼴 {len(buf.getvalue())/1024:.0f} KB · index.html {len(full.encode("utf-8"))/1024:.0f} KB')
print('글꼴에 없는 글자(기본 글꼴로 보임):', ''.join(miss) or '없음')
