"""Tworzy pojedynczy HTML z plików kreatora. Wymaga jedynie Pythona 3.9 lub nowszego."""
import sys
from base64 import b64encode
from pathlib import Path

HERE = Path(__file__).resolve().parent

def text(name):
    return (HERE / name).read_text(encoding="utf-8")

def inline(name, mime):
    blob = b64encode((HERE / name).read_bytes()).decode("ascii")
    return "data:" + mime + ";base64," + blob

def build(dest):
    page = text("index.html")
    css = text("style.css").replace("tlo.webp", inline("tlo.webp", "image/webp"))
    for font in ["DMSans", "Eczar"]:
        name = font + ".woff"
        css = css.replace(name, inline(name, "font/woff"))
        css += "\n/*\n" + text(font + "-OFL.txt") + "\n*/"
    page = page.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + css + '\n</style>')
    page = page.replace('<link rel="stylesheet" href="arena.css">', '<style>\n' + text("arena.css") + '\n</style>')
    for js in ["rules.js", "rivals.js", "face.js", "body.js", "fighter.js", "creator.js", "arena.js"]:
        page = page.replace(f'<script src="{js}"></script>', '<script>\n' + text(js) + '\n</script>')
    dest.write_text(page, encoding="utf-8")

if __name__ == "__main__":
    build(Path(sys.argv[1] if len(sys.argv)>1 else "Kreator_gladiatora.html"))
