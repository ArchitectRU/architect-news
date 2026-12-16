from __future__ import annotations

import argparse
import html
import json
import re
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen

from markdown_it import MarkdownIt
from markdown_it.token import Token

SOURCE = Path(__file__).resolve().parent
SITE = SOURCE.parent
BASE = "https://architectgb.drimage.com"
UPDATES = "/en/news/update"
OFFICIAL = SOURCE / "official.json"
ESC = html.escape

def get(path):
    request = Request(BASE + path, headers={"User-Agent": "ArchitectRU-News/1.0", "Accept-Language": "en"})
    with urlopen(request, timeout=25) as response:
        return response.read().decode("utf-8", errors="replace")

def clean(text):
    return html.unescape(re.sub(r"<[^>]+>", "", text)).strip()

def refresh(existing):
    first_page = get(UPDATES)
    last = re.search(r'aria-label="Last page"[^>]+onclick="pageMove\((\d+)\);?"', first_page)
    page_count = int(last[1]) if last else 1
    found = {}
    for number in range(1, page_count + 1):
        page = first_page if number == 1 else get(f"{UPDATES}?pg={number}")
        for post_id, (path, label) in patch_links(page).items():
            if post_id in found:
                continue
            previous = existing.get(post_id)
            if previous:
                published = previous["date"]
            else:
                detail = get(path)
                stamp = re.search(r'class="user_info_time">\s*(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})', detail)
                if not stamp:
                    raise ValueError(f"Не найдена дата официального патча {post_id}")
                published = date(*map(int, stamp.groups())).isoformat()
            found[post_id] = {"date": published, "official_title": label}
    if not found:
        raise ValueError("Официальная лента не вернула ни одного патча")
    return existing | found

def patch_links(page):
    found = {}
    for block in re.findall(r'<li class="post_item[^"]*">(.*?)</li>', page, re.S):
        link = re.search(r'href="(/en/news/update/(\d+))"', block)
        title = re.search(r'<span class="text">(.*?)</span>', block, re.S)
        if not (link and title):
            continue
        label = clean(title[1])
        if not re.match(r"^\d{1,2}/\d{1,2}\s+Update Notice\b", label, re.I):
            continue
        path, post_id = link.groups()
        found[post_id] = (path, label)
    return found

def article(post_id, patch):
    localized_images = patch.get("localized_images", {})
    md = MarkdownIt("commonmark", {"html": False}).enable("table")
    md.renderer.rules["text"] = lambda tokens, i, *_: re.sub(
        r"&lt;br\s*/?&gt;", "<br>", ESC(tokens[i].content), flags=re.I
    )
    md.renderer.rules["table_open"] = lambda *_: '<div class="table-scroll" tabindex="0"><table>\n'
    md.renderer.rules["table_close"] = lambda *_: '</table></div>\n'
    tokens = md.parse((SOURCE / f"{post_id}.md").read_text(encoding="utf-8-sig"))
    contents = []
    output = []
    i = 0
    while i < len(tokens):
        token = tokens[i]
        if token.type == "heading_open":
            label = tokens[i + 1].content.lstrip("■ ").strip()
            if token.tag == "h1" and label == "Telegraph":
                i += 3
                continue
            if token.tag in ("h2", "h3"):
                anchor = f"section-{len(contents) + 1}"
                token.attrSet("id", anchor)
                contents.append((token.tag, anchor, label))
        if token.type == "paragraph_open" and i + 2 < len(tokens):
            inline = tokens[i + 1]
            children = inline.children or []
            if len(children) == 1 and children[0].type == "image":
                picture = children[0]
                original = picture.attrGet("src")
                alt = picture.content
                localized = localized_images.get(original)
                src = localized or patch.get("images", {}).get(original, original)
                if src.startswith("media/"):
                    src = "../../" + src
                caption = ESC(alt)
                if localized:
                    caption += f' · <a href="{ESC(original)}">Оригинал</a>'
                figure = Token("html_block", "", 0)
                figure.content = (f'<figure><a href="{ESC(src if localized else original)}" aria-label="Открыть изображение: {ESC(alt)}">'
                                  f'<img src="{ESC(src)}" alt="{ESC(alt)}" loading="lazy" decoding="async"></a>'
                                  f'<figcaption>{caption}</figcaption></figure>\n')
                output.append(figure)
                i += 3
                continue
        output.append(token)
        i += 1
    toc = "".join(f'<li class="{tag}"><a href="#{anchor}">{ESC(title)}</a></li>'
                  for tag, anchor, title in contents)
    return md.renderer.render(output, md.options, {}), toc

def layout(title, body, prefix=""):
    return f"""<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{ESC(title)} · Architect RU</title><link rel="stylesheet" href="{prefix}news.css">
<script defer src="{prefix}site.js"></script></head>
<body><a class="skip" href="#main">К содержанию</a>
<header><div class="wrap bar"><a class="brand" href="{prefix or './'}">ARCHITECT<span>RU</span></a>
<nav aria-label="Навигация"><a href="{prefix or './'}">Патчи</a><a href="{prefix}coupons/">Промокоды</a><a href="{prefix}guide/">Гайд</a>
<a href="https://boosty.to/littlegodyo">Русификатор</a></nav></div></header>
{body}
<footer class="wrap">Фанатский сайт Architect: Land of Exiles · Оригинальные материалы DRIMAGE</footer></body></html>
"""

def card(post_id, patch, translated):
    cover = patch.get("cover")
    visual = f'<img src="{ESC(cover)}" alt="" width="1280" height="720">' if cover else ""
    status = "Перевод готов" if translated else "Официальное объявление"
    summary = f'<p>{ESC(patch["summary"])}</p>' if patch.get("summary") else ""
    return (f'<article class="card"><a href="patches/{post_id}/">{visual}'
            f'<div><p class="meta">{patch["date"]} · {status}</p>'
            f'<h2>{ESC(patch["title"])}</h2>{summary}'
            '<span class="read">Читать патч →</span></div></a></article>')

def build(official, meta):
    patches = []
    for post_id, item in official.items():
        if not post_id.isascii() or not post_id.isdigit():
            raise ValueError(f"Некорректный ID патча: {post_id}")
        localized = meta["patches"].get(post_id, {})
        stamp = date.fromisoformat(item["date"])
        patches.append((post_id, {"title": f"Обновление от {stamp:%d.%m.%Y}", **localized,
                                  "date": stamp.strftime("%d.%m.%Y"), "sort": stamp,
                                  "official_title": item["official_title"]}))
    patches.sort(key=lambda pair: (pair[1]["sort"], int(pair[0])), reverse=True)
    links = []
    for post_id, patch in patches:
        source = f'{BASE}{UPDATES}/{post_id}'
        heading = (f'<p><a href="../../">← Все патчи</a></p><p class="meta">{patch["date"]}</p>'
                   f'<h1>{ESC(patch["title"])}</h1><p class="intro">{ESC(patch.get("summary", ""))}</p>'
                   f'<p><a href="{source}">Оригинал на сайте игры ↗</a></p>')
        if post_id in meta["patches"]:
            content, toc = article(post_id, patch)
            if toc:
                contents = (f'<aside aria-label="Содержание"><details open><summary>Содержание</summary>'
                            f'<ol>{toc}</ol></details></aside>')
            else:
                contents = ""
            heading += f'<div class="reading">{contents}<article class="story">{content}</article></div>'
        else:
            official_title = ESC(patch["official_title"])
            heading += (f'<div class="pending"><p>Перевод пока не готов.</p>'
                        f'<p><a href="{source}" lang="en">{official_title} ↗</a></p></div>')
        target = SITE / "patches" / post_id / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(layout(patch["title"], f'<main id="main" class="wrap article">{heading}</main>', "../../"), encoding="utf-8")
        links.append(card(post_id, patch, post_id in meta["patches"]))
    index = ('<main id="main" class="wrap archive"><div class="heading"><h1>Обновления игры</h1></div>'
            f'<div class="cards">{"\n".join(links)}</div></main>')
    (SITE / "index.html").write_text(layout("Обновления игры", index), encoding="utf-8")
    coupons = SITE / "coupons"
    coupons.mkdir(exist_ok=True)
    content = (SOURCE / "coupons.html").read_text(encoding="utf-8")
    (coupons / "index.html").write_text(layout("Промокоды", content, "../"), encoding="utf-8")

def main():
    parser = argparse.ArgumentParser(description="Собрать архив патчей Architect RU")
    parser.add_argument("--refresh", action="store_true", help="свериться с официальной лентой")
    args = parser.parse_args()
    official = json.loads(OFFICIAL.read_text(encoding="utf-8"))
    meta = json.loads((SOURCE / "translations.json").read_text(encoding="utf-8"))
    if args.refresh:
        latest = refresh(official)
        if latest != official:
            OFFICIAL.write_text(json.dumps(latest, ensure_ascii=False, indent=2, sort_keys=True) + "\n", encoding="utf-8")
        official = latest
    build(official, meta)
    print(f"Готово: {len(official)} страниц патчей")

if __name__ == "__main__":
    main()
