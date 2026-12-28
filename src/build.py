"""Build the General Mathematics app into ../app, a zip of it, and printable files. Run: python src/build.py"""
import html as html_lib, json, pathlib, re, struct, zipfile, zlib
import xml.etree.ElementTree as ET

src = pathlib.Path(__file__).resolve().parent
root = src.parent
app = root / "app"
app.mkdir(exist_ok=True)
load = lambda name: json.loads((src / "content" / f"{name}.json").read_text(encoding="utf-8"))

s, extra, visual, kit = load("general"), load("general_extra"), load("visual"), load("toolkit")
s["cas"] = load("cas")
s.update({k: kit[k] for k in ("sheets", "glossary", "commands", "tasks")})
by_id = {t["id"]: t for t in s["topics"]}

for tid, more in extra["extra"].items():
    by_id[tid]["mcq"] += more["mcq"]
    by_id[tid]["written"] += more["written"]

def add_paper(paper):
    out = {"title": paper["title"], "mcq": [], "written": []}
    out["marks"] = len(paper["mcq"]) + sum(q["marks"] for q in paper["written"])
    for kind in ("mcq", "written"):
        for q in paper[kind]:
            t = by_id[q.pop("topic")]
            q["paper"] = True
            out[kind].append([t["id"], len(t[kind])])
            t[kind].append(q)
    return out

# paper A first: saved progress is keyed by position, so new questions always go after it
s["papers"] = [add_paper(extra["paper"])]
for tid, qs in visual["questions"].items():
    by_id[tid]["written"] += qs
s["papers"].append(add_paper(visual["paper"]))
for task in s["tasks"]:
    for p in task["parts"]:
        p.update({"solution": p.pop("guide"), "hints": [], "tech": "active"})

def check_svg(svg):
    tree = ET.fromstring(svg)
    for el in tree.iter():
        tag = el.tag.split("}")[-1]
        assert tag not in ("script", "style", "foreignObject", "image", "use", "a"), tag
        assert not any(a.lower().startswith("on") or a.endswith("href") or a == "id" for a in el.attrib), el.attrib

for t in s["topics"]:
    assert t["id"] in s["sheets"], t["id"]
    for q in t["mcq"]:
        assert len(q["options"]) == 4 and len(set(q["options"])) == 4 and 0 <= q["answer"] < 4, (t["id"], q["q"])
    for q in t["mcq"] + t["written"]:
        if q.get("svg"):
            check_svg(q["svg"])
    for q in t["written"]:
        assert q["marks"] > 0 and q["hints"] and q["solution"], (t["id"], q["q"])
print(len(s["topics"]), "topics |", sum(len(t["cards"]) for t in s["topics"]), "cards |",
      sum(len(t["mcq"]) for t in s["topics"]), "mcq |", sum(len(t["written"]) for t in s["topics"]), "written |",
      sum(1 for t in s["topics"] for q in t["mcq"] + t["written"] if q.get("svg")), "with diagrams |",
      len(s["tasks"]), "tasks |", len(s["glossary"]), "glossary |", [p["marks"] for p in s["papers"]], "paper marks")

# ---------- printable files ----------
esc = lambda v: html_lib.escape(str(v), quote=False)
def fmt(v):
    v, n = esc(v), 1
    while n:
        v, n = re.subn(r"([\^_])\{([^{}]*)\}", lambda m: f"<{'sup' if m[1] == '^' else 'sub'}>{m[2]}</{'sup' if m[1] == '^' else 'sub'}>", v)
    return re.sub(r"\^(-?\d+|[a-zA-Z])", r"<sup>\1</sup>", v).replace("\n", "<br>")

def page(title, body):
    return (f'<!DOCTYPE html><html lang="en-AU"><meta charset="utf-8"><title>{esc(title)}</title>'
            "<style>body{font:12pt/1.45 system-ui,sans-serif;max-width:720px;margin:24px auto;padding:0 16px}.q{break-inside:avoid;margin:0 0 18px}"
            ".space{height:220px}.new{break-before:page}svg{display:block;max-width:380px;width:100%;height:auto;max-height:330px}</style>"
            f"<h1>{esc(title)}</h1>{body}")

def printable(paper):
    mcqs = [by_id[i]["mcq"][n] for i, n in paper["mcq"]]
    written = [by_id[i]["written"][n] for i, n in paper["written"]]
    out = [f"<p>{paper['marks']} marks. Suggested time: {round(paper['marks'] * 1.5)} minutes. Calculator / CAS and notes allowed.</p>",
           f"<h2>Section A: multiple choice ({len(mcqs)} marks)</h2>"]
    for n, q in enumerate(mcqs, 1):
        opts = "".join(f"<br>{'ABCD'[k]}. {fmt(o)}" for k, o in enumerate(q["options"]))
        out.append(f'<div class="q"><b>{n}.</b> {fmt(q["q"])}{q.get("svg", "")}{opts}</div>')
    out.append(f'<h2 class="new">Section B: written ({paper["marks"] - len(mcqs)} marks)</h2>')
    for n, q in enumerate(written, len(mcqs) + 1):
        out.append(f'<div class="q"><b>{n}.</b> ({q["marks"]} marks)<br>{fmt(q["q"])}{q.get("svg", "")}<div class="space"></div></div>')
    out.append('<h2 class="new">Solutions</h2>')
    for n, q in enumerate(mcqs, 1):
        out.append(f'<div class="q"><b>{n}. {"ABCD"[q["answer"]]}</b> {fmt(q["why"])}</div>')
    for n, q in enumerate(written, len(mcqs) + 1):
        out.append(f'<div class="q"><b>{n}.</b><br>{fmt(q["solution"])}</div>')
    return page(paper["title"], "".join(out))

(root / "general-practice-paper.html").write_text(printable(s["papers"][0]), encoding="utf-8")
(root / "general-practice-paper-B.html").write_text(printable(s["papers"][1]), encoding="utf-8")
sheets = []
for t in s["topics"]:
    sh = s["sheets"][t["id"]]
    sheets.append(f"<h2>{esc(t['title'])}</h2><ul>" + "".join(f"<li>{fmt(f)}</li>" for f in sh["formulas"]) + "</ul>")
    for m in sh["methods"]:
        sheets.append(f'<div class="q"><h3>{fmt(m["h"])}</h3><ol>' + "".join(f"<li>{fmt(x)}</li>" for x in m["steps"]) + f"</ol><p><i>Example:</i> {fmt(m['example'])}</p></div>")
(root / "general-summary-sheets.html").write_text(page("General Mathematics Units 1 & 2: summary sheets", "".join(sheets)), encoding="utf-8")

# ---------- app ----------
data = json.dumps([s], ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
html = (src / "template.html").read_text(encoding="utf-8")
html = html.replace("/*DRILLS*/", (src / "drills.js").read_text(encoding="utf-8")).replace("/*DATA*/", data)
(app / "index.html").write_text(html, encoding="utf-8")

def png(size):
    """Indigo square with a white check mark."""
    def near(px, py, ax, ay, bx, by):
        dx, dy = bx - ax, by - ay
        k = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        return ((px - ax - k * dx) ** 2 + (py - ay - k * dy) ** 2) ** 0.5 < 0.06
    rows = b""
    for y in range(size):
        rows += b"\0"
        for x in range(size):
            u, v = x / size, y / size
            white = near(u, v, .27, .53, .43, .69) or near(u, v, .43, .69, .74, .34)
            rows += b"\xff\xff\xff" if white else b"\x34\x47\xa8"
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(rows, 9)) + chunk(b"IEND", b""))

for n in (192, 512):
    (app / f"icon-{n}.png").write_bytes(png(n))
(app / "manifest.webmanifest").write_text(json.dumps({
    "name": "Year 11 General Maths Tutor", "short_name": "Gen Maths", "start_url": "./index.html", "scope": "./",
    "display": "standalone", "background_color": "#f5f6fb", "theme_color": "#3447a8",
    "icons": [{"src": f"icon-{n}.png", "sizes": f"{n}x{n}", "type": "image/png", "purpose": "any maskable"} for n in (192, 512)],
}, indent=2), encoding="utf-8")
version = zlib.crc32(html.encode("utf-8"))
(app / "sw.js").write_text(f"""const CACHE = 'maths-tutor-{version:08x}';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('maths-tutor-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {{ if (e.request.method === 'GET') e.respondWith(caches.match(e.request, {{ ignoreSearch: true }}).then(r => r || fetch(e.request))); }});
""", encoding="utf-8")
with zipfile.ZipFile(root / "maths-tutor-app.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(app.iterdir()):
        z.write(f, f.name)
print("built", (app / "index.html").stat().st_size, "bytes")
