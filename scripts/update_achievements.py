#!/usr/bin/env python3
"""
Sync Wang Yong Lab achievements into data/achievements.json.

Usage:
  python scripts/update_achievements.py

This script is intentionally conservative. It searches the official IOE news list
and article pages for keywords, extracts title/date/summary/images/source URL,
then rewrites data/achievements.json. Review generated JSON before publishing.

Dependencies:
  pip install requests beautifulsoup4 lxml
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, asdict
from datetime import date
from pathlib import Path
from typing import Iterable
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

BASE = "https://ioe.sigs.tsinghua.edu.cn"
LIST_PAGES = [
    f"{BASE}/kydt/list.htm",
]
KEYWORDS = ("王勇", "深海微生物", "MISNAC", "ISMIFF", "深渊", "冷泉", "汞")
OUTPUT = Path(__file__).resolve().parents[1] / "data" / "achievements.json"


@dataclass
class Achievement:
    id: str
    year: str
    date: str
    type: str
    title: str
    subtitle: str
    summary: str
    image: str
    imageAlt: str
    source: str
    sourceUrl: str
    paperUrl: str
    tags: list[str]


def fetch(url: str) -> BeautifulSoup:
    headers = {
        "User-Agent": "Mozilla/5.0 WangYongLabWebsiteUpdater/1.0",
    }
    response = requests.get(url, timeout=20, headers=headers)
    response.raise_for_status()
    response.encoding = response.apparent_encoding or "utf-8"
    return BeautifulSoup(response.text, "lxml")


def slugify(text: str) -> str:
    value = re.sub(r"\W+", "-", text.lower()).strip("-")
    return value[:60] or "achievement"


def discover_article_urls() -> list[str]:
    urls: set[str] = set()
    for list_url in LIST_PAGES:
        soup = fetch(list_url)
        for a in soup.find_all("a", href=True):
            title = a.get_text(" ", strip=True)
            href = urljoin(BASE, a["href"])
            if any(keyword in title for keyword in KEYWORDS):
                urls.add(href)
    return sorted(urls)


def extract_date(text: str, url: str) -> str:
    match = re.search(r"(20\d{2})[-/.年](\d{1,2})[-/.月](\d{1,2})", text)
    if match:
        y, m, d = match.groups()
        return f"{int(y):04d}-{int(m):02d}-{int(d):02d}"
    match = re.search(r"/(20\d{2})/(\d{2})(\d{2})/", url)
    if match:
        y, m, d = match.groups()
        return f"{y}-{m}-{d}"
    return ""


def first_relevant_image(soup: BeautifulSoup) -> tuple[str, str]:
    for img in soup.find_all("img"):
        src = img.get("src")
        if not src:
            continue
        image_url = urljoin(BASE, src)
        if "_upload/article/images" in image_url:
            alt = img.get("alt", "").strip()
            return image_url, alt
    return "", ""


def extract_paper_url(soup: BeautifulSoup) -> str:
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if "doi.org" in href or "nature.com/articles" in href or "pubs.acs.org/doi" in href:
            return href
    text = soup.get_text("\n", strip=True)
    match = re.search(r"https?://(?:doi\.org|www\.nature\.com/articles|pubs\.acs\.org/doi)[^\s，。]+", text)
    return match.group(0) if match else ""


def summarize(paragraphs: Iterable[str], max_len: int = 150) -> str:
    for paragraph in paragraphs:
        clean = re.sub(r"\s+", " ", paragraph).strip()
        if len(clean) >= 30 and not clean.startswith(("文", "图", "编辑", "审核")):
            return clean[:max_len].rstrip("，。") + "。"
    return ""


def parse_article(url: str) -> Achievement | None:
    soup = fetch(url)
    full_text = soup.get_text("\n", strip=True)

    title_tag = soup.find(["h1", "h2"]) or soup.find("title")
    title = title_tag.get_text(" ", strip=True) if title_tag else ""
    if not title or not any(keyword in full_text for keyword in KEYWORDS):
        return None

    article_date = extract_date(full_text, url)
    year = article_date[:4] if article_date else str(date.today().year)
    image_url, image_alt = first_relevant_image(soup)
    paper_url = extract_paper_url(soup)
    paragraphs = [p.get_text(" ", strip=True) for p in soup.find_all("p")]
    summary = summarize(paragraphs) or summarize(full_text.split("\n"))

    tags = []
    if "Nature Communications" in full_text or "自然" in full_text:
        tags.append("Nature Communications")
    if "MISNAC" in full_text:
        tags.append("MISNAC")
    if "ISMIFF" in full_text:
        tags.append("ISMIFF")
    if "汞" in full_text:
        tags.append("汞循环")
    if "冷泉" in full_text:
        tags.append("冷泉")
    if "深渊" in full_text:
        tags.append("深渊")

    return Achievement(
        id=f"{year}-{slugify(title)}",
        year=year,
        date=article_date,
        type="科研进展",
        title=title,
        subtitle="",
        summary=summary,
        image=image_url,
        imageAlt=image_alt or title,
        source="清华大学深圳国际研究生院海洋工程研究院",
        sourceUrl=url,
        paperUrl=paper_url,
        tags=tags,
    )


def main() -> None:
    existing = {}
    if OUTPUT.exists():
        data = json.loads(OUTPUT.read_text(encoding="utf-8"))
        existing = {item["sourceUrl"]: item for item in data.get("items", [])}

    for url in discover_article_urls():
        try:
            item = parse_article(url)
        except Exception as exc:
            print(f"Skip {url}: {exc}")
            continue
        if item:
            existing[url] = asdict(item)

    items = sorted(existing.values(), key=lambda item: item.get("date", ""), reverse=True)
    payload = {
        "lastUpdated": date.today().isoformat(),
        "copyrightNotice": "图片链接来自公开报道页。正式上线前请确认图片授权；论文原图建议使用开放许可版本或取得授权。",
        "items": items,
    }
    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated {OUTPUT} with {len(items)} items.")


if __name__ == "__main__":
    main()
