"""Turn the static page sources (src/pages) into WordPress page content for the Playground seed.

The hero, "More from the crew" and call-to-action come from the theme templates, so only the
middle sections are kept. <pic> tags become [fbl_img] shortcodes, {{tick}} becomes [fbl_tick].
Usage: python -I tools/make-seed-content.py
"""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / "src" / "pages"
out = root / "wordpress" / "playground" / "seed" / "content"
out.mkdir(parents=True, exist_ok=True)

ARROW = re.compile(r'<svg aria-hidden="true" width="18" height="12" viewBox="0 0 18 12">.*?</svg>', re.S)


def pic(m):
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
    alt = attrs.get("alt", "").replace("'", "&#39;")
    cls = attrs.get("class", "proof-media")
    return f'[fbl_img file="{attrs["src"]}.webp" class="{cls}" sizes="{attrs["sizes"]}" alt="{alt}"]'


def body(name, start, end):
    s = (src / name).read_text(encoding="utf-8")
    s = s[s.index("-->") + 3:]
    a = s.index(start)
    b = s.index(end) if end else len(s)
    s = s[a:b].strip()
    s = re.sub(r"<pic\s([^>]*?)\s*/?>", pic, s)
    s = s.replace("{{tick}}", "[fbl_tick]")
    # Hand-written <picture> blocks in the static pages.
    s = re.sub(r'<picture class="about-logo">.*?</picture>', "[fbl_logo]", s, flags=re.S)
    s = re.sub(r'<picture class="about-photo">.*?alt="([^"]*)".*?</picture>',
               lambda m: f'[fbl_img file="team.webp" class="about-photo" sizes="(max-width: 47.99em) 100vw, 50vw" alt="{m.group(1)}"]', s, flags=re.S)
    s = ARROW.sub("[fbl_arrow]", s)
    return s


def write(slug, html):
    # One Custom HTML block per top-level section keeps the editor tidy.
    parts = re.split(r"(?=<section )", html)
    blocks = [f"<!-- wp:html -->\n{p.strip()}\n<!-- /wp:html -->" for p in parts if p.strip()]
    (out / f"{slug}.html").write_text("\n\n".join(blocks) + "\n", encoding="utf-8")
    print("wrote", slug, len(blocks), "blocks")


write("home", body("home.html", '<section class="credits"', "{{>cta}}"))
for name, slug in [("touring.html", "5by5-touring"), ("webcasting.html", "webcasting"),
                   ("installations.html", "audio-installations"), ("production.html", "audio-video-production")]:
    s = (src / name).read_text(encoding="utf-8")
    first = s.index("</section>", s.index('<section class="page-hero"')) + len("</section>")
    rest = s[first:]
    nxt = rest.index("<section")
    write(slug, body(name, rest[nxt:nxt + 40].split("\n")[0][:30], "{{>more}}"))
s = (src / "about.html").read_text(encoding="utf-8")
write("about", body("about.html", '<section class="block" aria-labelledby="name-h"', "{{>cta}}"))
