"""在源码文件夹里运行 python pack_site.py 可生成离线单文件。只使用 Python 标准库。"""
import base64
import html
import re
from pathlib import Path
from sys import argv

def bundle(dist, path):
    def read(name):
        return (dist/name).read_text(encoding="utf-8")
    def uri(name, kind="png"):
        return f"data:image/{kind};base64,"+base64.b64encode((dist/name).read_bytes()).decode("ascii")
    page, styles, data, app, license_text = (read(name) for name in ("index.html","main.css","events.js","app.js","LICENSE-data.txt"))
    styles += '\n'+read('studio.css')
    app += '\n'+read('studio.js')
    page = page.replace('<link rel="stylesheet" href="studio.css">','')
    page = page.replace("mark.svg",uri("mark.svg","svg+xml"))
    for i, name in enumerate(("plates.png","instruments.png")):
        styles += '\n.atlas%d{background-image:url("%s")}' % (i,uri(name))
    app = app.replace('class="plate" style="',"""class="plate atlas'+(e.art>8?'1':'0')+'" style=\"""")
    app = app.replace("background-image:url('+(e.art>8?'instruments':'plates')+'.png);","")
    app = app.replace('<a href="LICENSE-data.txt" target="_blank" rel="noopener">MIT 许可</a>整理。','MIT 许可整理。<details><summary>查看 MIT 许可</summary><p>'+html.escape(license_text).replace("\n","<br>")+'</p></details>')
    assert 'LICENSE-data.txt' not in app and '.png' not in app and 'class="plate atlas' in app
    assert '</script' not in (data+app).lower() and '</style' not in styles.lower()
    page = page.replace('<link rel="stylesheet" href="main.css">','<style>\n'+styles+'\n</style>')
    page = re.sub(r'<script src="(?:app|events|studio)\.js" defer></script>\s*','',page)
    page = page.replace("</body>","<script>\n"+data+"\n</script>\n<script>\n"+app+"\n</script>\n</body>")
    assert page.count("data:image/png;base64,")==2 and page.count('<script>')==2
    assert all(x not in page for x in ('<script src=','href="main.css"','mark.svg','src="http','http://localhost','127.0.0.1'))
    path.write_text(page,encoding="utf-8",newline="\n")
    print(path.name, path.stat().st_size,'bytes')

if __name__ == "__main__":
    base = Path(__file__).resolve().parent
    src = Path(argv[1]) if len(argv)>1 else base/"site"
    target = Path(argv[2]) if len(argv)>2 else base/"AI发展史.html"
    if target.exists():
        raise SystemExit("文件已存在，请先把原有的网页另存，再运行此程序。")
    bundle(src, target)
