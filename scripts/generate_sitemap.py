#!/usr/bin/env python3
"""Build a sitemap containing the site's static pages and currently published stories."""
import json
import os
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

BASE = "https://legacyteammedia.github.io/legacy-team-media/"
SITEMAP = "sitemap.xml"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", NS)

def main():
    tree = ET.parse(SITEMAP)
    root = tree.getroot()
    existing = {node.find(f"{{{NS}}}loc").text for node in root.findall(f"{{{NS}}}url")}
    api = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "")
    if api and key:
        params = urllib.parse.urlencode({
            "select": "id,slug,published_at",
            "status": "eq.published",
            "published_at": "lte." + datetime.now(timezone.utc).isoformat(),
            "order": "published_at.desc",
            "limit": "1000",
        })
        request = urllib.request.Request(
            api + "/rest/v1/articles?" + params,
            headers={"apikey": key, "Authorization": "Bearer " + key, "Accept": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                stories = json.load(response)
            for story in stories:
                identifier = story.get("slug") or story.get("id")
                if not identifier:
                    continue
                loc = BASE + ("article.html?slug=" + urllib.parse.quote(str(story["slug"]), safe="") if story.get("slug") else "article.html?id=" + urllib.parse.quote(str(story["id"]), safe=""))
                if loc in existing:
                    continue
                node = ET.SubElement(root, f"{{{NS}}}url")
                ET.SubElement(node, f"{{{NS}}}loc").text = loc
                if story.get("published_at"):
                    ET.SubElement(node, f"{{{NS}}}lastmod").text = story["published_at"]
                existing.add(loc)
        except Exception as exc:
            print("Warning: could not fetch published stories for sitemap:", exc)
    tree.write(SITEMAP, encoding="utf-8", xml_declaration=True)

if __name__ == "__main__":
    main()
