"""Inline assets into dist/index.html, a single self-contained file for hosting."""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
h = (root / 'index.html').read_text()
h = re.sub(r'<link rel="stylesheet" href="(assets/[^"]+)">', lambda m: '<style>\n' + (root / m.group(1)).read_text() + '\n</style>', h)
h = re.sub(r'<script src="(assets/[^"]+)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text() + '\n</script>', h)
font = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
h = h.replace("@import url('" + font + "');", "")
h = h.replace('<link rel="preconnect" href="https://fonts.googleapis.com">', '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="stylesheet" href="' + font + '">')
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'index.html').write_text(h)
print('wrote', len(h), 'bytes')
