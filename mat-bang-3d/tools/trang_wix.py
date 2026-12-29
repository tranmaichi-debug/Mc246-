"""Tạo wix/mat-bang.html: bản đặt trên website Wix. Các file js tải từ jsDelivr theo đúng commit truyền vào.
Dùng: python3 tools/trang_wix.py <commit đã push>"""
import base64, hashlib, pathlib, re, subprocess, sys
goc = pathlib.Path(__file__).resolve().parent.parent
sha = sys.argv[1]
def the(m):
    p = m.group(1)
    b = subprocess.run(['git', 'show', f'{sha}:mat-bang-3d/{p}'], cwd=goc, capture_output=True, check=True).stdout
    ma = base64.b64encode(hashlib.sha384(b).digest()).decode()
    return f'<script src="https://cdn.jsdelivr.net/gh/tranmaichi-debug/Mc246-@{sha}/mat-bang-3d/{p}" integrity="sha384-{ma}" crossorigin="anonymous"></script>'
h = (goc / 'index.html').read_text()
h, n = re.subn(r'<script src="([^":]+)"></script>', the, h); assert n == 4
h, n = re.subn(r'<meta name="claude:search"[^>]*>\n', '', h); assert n == 1
def thay(a, b):
    global h
    assert h.count(a) == 1, a; h = h.replace(a, b)
thay('<title>Mặt bằng 3D Vinhomes Central Park</title>', '<meta name="robots" content="noindex,nofollow">\n<title>Mặt bằng 3D Vinhomes Central Park – Allen &amp; Co.</title>')
thay('  <section id="home">\n', '  <section id="home">\n    <a class="back" href="/" style="display:inline-block;text-decoration:none">← Trang chủ Allen &amp; Co.</a>\n')
(goc / 'wix').mkdir(exist_ok=True); (goc / 'wix/mat-bang.html').write_text(h)
