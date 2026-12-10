from pathlib import Path
import base64
import json
import mimetypes

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>' + (root / 'styles.css').read_text() + '</style>')
embedded = {}
for asset in (root / 'assets').iterdir():
    mime = mimetypes.guess_type(asset.name)[0] or 'application/octet-stream'
    embedded['assets/' + asset.name] = 'data:' + mime + ';base64,' + base64.b64encode(asset.read_bytes()).decode()
for name in ['content.js', 'app.js']:
    source = (root / name).read_text()
    if name == 'content.js':
        source += '\n(() => {\nconst assets = ' + json.dumps(embedded) + ';\n'
        source += '''function embed(value) {
  if (!value || typeof value !== 'object') return;
  Object.keys(value).forEach(key => {
    if (typeof value[key] === 'string' && assets[value[key]]) value[key] = assets[value[key]];
    else embed(value[key]);
  });
}
embed(window.brandContent);
})();'''
    html = html.replace('<script src="' + name + '"></script>', '<script>' + source + '</script>')
(root / 'BrandGuidelines.html').write_text(html)
