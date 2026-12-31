"""Static checks for the Evalcraft guide (first called Trace to Verdict).

Usage: python3 -I check.py <guide_dir> [file ...]
Checks per HTML file: tag balance, duplicate ids, local links and #anchors,
url(#id) marker refs, classes not defined in assets/style.css, required
template parts, "Is this chapter for you?" topics pointing at real sections.
"""
import os
import re
import sys
from html.parser import HTMLParser

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "source", "track", "wbr"}
# SVG elements commonly self-closed; html.parser reports them via startendtag.
OPTIONAL_CLOSE = {"p", "li", "dt", "dd", "tr", "td", "th", "thead", "tbody", "option"}

REQUIRED = [
    ("topbar", r'class="topbar"'),
    ("theme toggle", r'id="theme-toggle"'),
    ("guide.js", r'assets/guide\.js'),
    ("style.css", r'assets/style\.css'),
    ("title", r"<title>[^<]+</title>"),
]
CHAPTER_REQUIRED = [
    ("ch-head", r'class="ch-head"'),
    ("where strip", r'class="where"'),
    ("is-this-for-you box", r'class="box skim" data-skim="\d\d"'),
    ("predict box", r'box predict'),
    ("project box", r'box project'),
    ("lifecycle mini-map", r'class="lifemap"'),
    ("pause and recall", r'class="pause"'),
    ("multiple-choice quiz", r'class="mcq-set"'),
    ("open questions", r'class="quiz"'),
    ("interview box", r'box interview'),
    ("pitfall box", r'box pitfall'),
    ("sources", r'class="sources"'),
    ("recall card", r'recall-card'),
    ("done toggle", r'id="done-toggle"'),
    ("pager", r'class="pager"'),
    ("toc rail", r'data-toc'),
]


class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []
        self.ids = {}
        self.classes = set()
        self.hrefs = []
        self.urlrefs = []
        self.figures = 0
        self.svgs = 0
        self.svg_no_label = 0
        self.in_svg = 0

    def _attrs(self, tag, attrs):
        d = dict(attrs)
        if "id" in d:
            self.ids[d["id"]] = self.ids.get(d["id"], 0) + 1
        if "class" in d and d["class"]:
            for c in d["class"].split():
                self.classes.add(c)
        if tag == "a" and "href" in d:
            self.hrefs.append((d["href"], self.getpos()[0]))
        for k, v in d.items():
            if v and "url(#" in v:
                self.urlrefs += re.findall(r"url\(#([^)]+)\)", v)
            if k in ("href", "xlink:href") and v and v.startswith("#") and tag == "use":
                self.urlrefs.append(v[1:])
        if tag == "svg":
            self.svgs += 1
            # decorative svgs (the brand mark) are hidden from assistive tech instead
            if d.get("aria-hidden") != "true" and (d.get("role") != "img" or not d.get("aria-label")):
                self.svg_no_label += 1
        if tag == "figure":
            self.figures += 1

    def handle_starttag(self, tag, attrs):
        self._attrs(tag, attrs)
        if tag in VOID:
            return
        self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        self._attrs(tag, attrs)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        # pop optional-close elements implicitly
        while self.stack and self.stack[-1][0] != tag and self.stack[-1][0] in OPTIONAL_CLOSE:
            self.stack.pop()
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()
            return
        self.errors.append(f"line {self.getpos()[0]}: </{tag}> does not match open "
                           f"<{self.stack[-1][0] if self.stack else 'none'}> "
                           f"(opened line {self.stack[-1][1] if self.stack else '-'})")
        # try to recover: pop to matching tag if present
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break


def css_classes(css_path):
    css = open(css_path, encoding="utf-8").read()
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    return set(re.findall(r"\.([A-Za-z_][\w-]*)", css))


def check(guide, path, defined):
    rel = os.path.relpath(path, guide)
    src = open(path, encoding="utf-8").read()
    p = Parser()
    p.feed(src)
    p.close()
    out = []
    out += p.errors[:15]
    leftovers = [t for t in p.stack if t[0] not in OPTIONAL_CLOSE | {"html", "body", "head"}]
    if leftovers:
        out.append("unclosed: " + ", ".join(f"<{t}> line {l}" for t, l in leftovers[:10]))
    dups = [i for i, n in p.ids.items() if n > 1]
    if dups:
        out.append("duplicate ids: " + ", ".join(dups[:20]))
    missing_refs = sorted(set(r for r in p.urlrefs if r not in p.ids))
    if missing_refs:
        out.append("url(#id) refs with no target: " + ", ".join(missing_refs))
    base = os.path.dirname(path)
    for href, line in p.hrefs:
        if re.match(r"^(https?:|mailto:|tel:)", href):
            out.append(f"line {line}: external link {href}")
            continue
        file_part, _, frag = href.partition("#")
        if file_part:
            target = os.path.normpath(os.path.join(base, file_part))
            if not os.path.exists(target):
                out.append(f"line {line}: missing file {href}")
                continue
            if frag:
                tsrc = open(target, encoding="utf-8").read()
                if not re.search(r'id="%s"' % re.escape(frag), tsrc):
                    out.append(f"line {line}: missing anchor {href}")
        elif frag and frag not in p.ids:
            out.append(f"line {line}: missing anchor #{frag}")
    undefined = sorted(c for c in p.classes if c not in defined)
    if undefined:
        out.append("classes not in style.css: " + ", ".join(undefined))
    req = REQUIRED + (CHAPTER_REQUIRED if "/chapters/" in path else [])
    for name, pat in req:
        if not re.search(pat, src):
            out.append(f"missing template part: {name}")
    # every "Is this chapter for you?" topic must point at a real section heading
    h2ids = set(re.findall(r'<h2 id="([^"]+)"', src))
    for sec in re.findall(r'data-sec="([^"]+)"', src):
        if sec not in h2ids:
            out.append(f"skim topic data-sec={sec} has no matching h2 id")
    if "/chapters/" in path:
        m = re.search(r'data-skim="(\d\d)"', src)
        if m and not os.path.basename(path).startswith(m.group(1)):
            out.append(f"data-skim={m.group(1)} does not match the file number")
        n = len(re.findall(r'data-sec="', src))
        if n and not 5 <= n <= 8:
            out.append(f"skim box has {n} topics (use 5-8)")
    if p.svg_no_label:
        out.append(f"{p.svg_no_label} svg(s) without role=img + aria-label")
    # every multiple-choice question needs exactly one correct option and an explanation
    for m in re.finditer(r'<div class="mcq" data-q="([^"]+)">(.*?)<div class="mcq-why"', src, re.S):
        n = m.group(2).count("data-correct")
        if n != 1:
            out.append(f"mcq {m.group(1)}: {n} correct options (need exactly 1)")
    if src.count('class="mcq"') != src.count('class="mcq-why"'):
        out.append("some mcq has no mcq-why explanation")
    words = len(re.sub(r"<[^>]+>", " ", re.sub(r"<svg.*?</svg>", " ", src, flags=re.S)).split())
    summary = f"{rel}: {len(src)//1024} KB, ~{words} words, {p.figures} figures, {p.svgs} svgs"
    return summary, out


def sync_problems(guide):
    """What must be true before accounts are switched on (see docs/sync/PLAN.md)."""
    def text(name):
        path = os.path.join(guide, name)
        return open(path, encoding="utf-8").read() if os.path.exists(path) else ""
    config = text(os.path.join("assets", "sync-config.js"))
    out = []
    if re.search(r'apiKey:\s*["\'][^"\']', config):
        if "CONTACT-ADDRESS" in text("privacy.html"):
            out.append("privacy.html: sync is switched on, but CONTACT-ADDRESS isn't filled in")
    if re.search(r"emulator\s*:", config):
        out.append("assets/sync-config.js: 'emulator' is for the automatic tests only")
    return out


def main():
    guide = sys.argv[1]
    defined = css_classes(os.path.join(guide, "assets", "style.css"))
    files = sys.argv[2:]
    if not files:
        files = [os.path.join(guide, "index.html")]
        for extra in ("highlights.html", "privacy.html", "glossary.html"):
            g = os.path.join(guide, extra)
            if os.path.exists(g):
                files.append(g)
        chd = os.path.join(guide, "chapters")
        files += sorted(os.path.join(chd, f) for f in os.listdir(chd) if f.endswith(".html"))
    bad = 0
    for f in files:
        summary, problems = check(guide, os.path.abspath(f), defined)
        print(summary)
        for pr in problems:
            print("   - " + pr)
        bad += bool(problems)
    for pr in sync_problems(guide):
        print("   - " + pr)
        bad += 1
    print(f"\n{len(files)} files, {bad} with findings")


if __name__ == "__main__":
    main()
