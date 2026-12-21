#!/usr/bin/env python3
"""Generate an RSS 2.0 feed from currently published Legacy Media Group stories."""
import os
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import format_datetime

BASE = "https://legacyteammedia.github.io/legacy-team-media/"
FEED_URL = BASE + "rss.xml"
OUTPUT = "rss.xml"

def main():
    api = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "")
    if not api or not key:
        raise SystemExit("Supabase URL and publishable key are required to generate the RSS feed.")
    params = urllib.parse.urlencode({
        "select": "id,slug,title,excerpt,published_at,byline,content_type,categories(name)",
        "status": "eq.published",
        "published_at": "lte." + datetime.now(timezone.utc).isoformat(),
        "order": "published_at.desc",
        "limit": "100",
    })
    request = urllib.request.Request(
        api + "/rest/v1/articles?" + params,
        headers={"apikey": key, "Authorization": "Bearer " + key, "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=25) as response:
        stories = __import__("json").load(response)

    rss = ET.Element("rss", {"version": "2.0", "xmlns:atom": "http://www.w3.org/2005/Atom"})
    channel = ET.SubElement(rss, "channel")
    for tag, value in [
        ("title", "Legacy Media Group | Latest News"),
        ("link", BASE),
        ("description", "Latest published reporting and analysis from Legacy Media Group — Ghana, Africa and the world."),
        ("language", "en-GH"),
        ("lastBuildDate", format_datetime(datetime.now(timezone.utc))),
        ("ttl", "30"),
    ]:
        ET.SubElement(channel, tag).text = value
    ET.SubElement(channel, "{http://www.w3.org/2005/Atom}link", {
        "href": FEED_URL, "rel": "self", "type": "application/rss+xml"
    })

    for story in stories:
        identifier = story.get("slug") or story.get("id")
        if not identifier or not story.get("title"):
            continue
        if story.get("slug"):
            url = BASE + "article.html?slug=" + urllib.parse.quote(str(story["slug"]), safe="")
        else:
            url = BASE + "article.html?id=" + urllib.parse.quote(str(story["id"]), safe="")
        item = ET.SubElement(channel, "item")
        ET.SubElement(item, "title").text = story["title"]
        ET.SubElement(item, "link").text = url
        ET.SubElement(item, "guid", {"isPermaLink": "true"}).text = url
        ET.SubElement(item, "description").text = story.get("excerpt") or "Read the latest report from Legacy Media Group."
        published = story.get("published_at")
        if published:
            parsed = datetime.fromisoformat(published.replace("Z", "+00:00"))
            ET.SubElement(item, "pubDate").text = format_datetime(parsed)
        category = (story.get("categories") or {}).get("name")
        if category:
            ET.SubElement(item, "category").text = category
        if story.get("byline"):
            ET.SubElement(item, "author").text = story["byline"]
        if story.get("content_type") == "sponsored":
            ET.SubElement(item, "category").text = "Sponsored"

    ET.ElementTree(rss).write(OUTPUT, encoding="utf-8", xml_declaration=True)
    print(f"Generated {OUTPUT} with {len(stories)} published stories.")

if __name__ == "__main__":
    main()
