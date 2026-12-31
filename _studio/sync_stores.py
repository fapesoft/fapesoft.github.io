#!/usr/bin/env python3
"""
Fapesoft Store Sync Engine (Multi-Account)
Fetches all live apps from BOTH official Google Play developer accounts:
  1. Fapesoft (dev ID 5854026384585450911)
  2. Sounds app & Sounds effects (dev ID 5058925095315741358)
and from the Apple App Store developer profile:
  - Francesco Pelanda (developer ID 1565356297, US + IT merged)

Unifies Android + iOS apps into single entries, downloads high-res icons and
up to 6 screenshots per app into assets/apps/<slug>/, and writes clean metadata
to _studio/apps.json while preserving manual overrides.
"""

from __future__ import annotations

import html
import json
import re
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from google_play_scraper import app as gp_app

ROOT_DIR = Path(__file__).resolve().parent.parent
STUDIO_DIR = Path(__file__).resolve().parent
APPS_JSON_PATH = STUDIO_DIR / "apps.json"
ASSETS_APPS_DIR = ROOT_DIR / "assets" / "apps"

GP_DEV_ACCOUNTS: list[dict[str, str]] = [
    {
        "id": "5854026384585450911",
        "name": "Fapesoft",
        "url": "https://play.google.com/store/apps/dev?id=5854026384585450911",
    },
    {
        "id": "5058925095315741358",
        "name": "Sounds app & Sounds effects",
        "url": "https://play.google.com/store/apps/dev?id=5058925095315741358",
    },
]
GP_ALLOWED_IDS = {acc["id"] for acc in GP_DEV_ACCOUNTS}
GP_ALLOWED_NAMES = {acc["name"].strip().lower() for acc in GP_DEV_ACCOUNTS}

APPLE_DEV_ID = "1565356297"
APPLE_DEV_URL = f"https://apps.apple.com/developer/francesco-pelanda/id{APPLE_DEV_ID}"

USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
)

# Canonical slug & legacy_slugs mapping (preserving historical URLs / 301 redirects)
PACKAGE_SLUG_MAP: dict[str, tuple[str, list[str]]] = {
    # Account 1: Fapesoft
    "com.iqbraintest.gameofbrains": ("brainliant", ["primebrain"]),
    "com.fp.qrcode": ("qr_code", []),
    "com.fp.sushimemo": ("sushi_memo", []),
    "fartsounds.com.fartsounds": ("fart_sounds", ["100+_fart_sound"]),
    "animalsounds.com.animalsounds": ("animal_sound", []),
    "birdsounds.com.birdsounds": ("bird_sounds", []),
    "countdowntimerevent.com.countdown": ("countdown_timer", []),
    "flashlightflashlight.com.flashlight": ("flashlight", []),
    "flashlightapplication.com.flashlightapplication": ("flashlight_application", []),
    "neverhaveiever.com.neverhaveiever": ("neverdone", ["never_have_i_ever"]),
    "simplecalculator.com.simplecalculator": ("simple_calculator", []),
    "savelink.com.save_link": ("url_opener", []),
    "wouldyourather.com.would_you_rather": ("would_you_rather", []),
    "wouldyouratheroffline.com.wouldyouratheroffline": ("would_you_rather_offline", []),
    "yesorno.com.yesorno": ("yes_or_no", []),
    "com.ceoearnings": ("earnings_statistics", ["you_vs_billionaire"]),
    "com.ai.scan.prank.aura_scan": ("aura_scan", []),
    "com.fp.cashit": ("cash_quiz", []),
    "com.fp.rand_one": ("rand1", []),
    "com.fp.todolist": ("do_it_easily", []),
    "com.fp.weight_tracker": ("weight_loss_tracker", []),
    "com.quizpuzzle.youknow": ("100iq", []),
    "com.quotes.dramadose": ("sarky", ["drama_dose"]),
    # Account 2: Sounds app & Sounds effects
    "com.fp.are_you_a_banana": ("are_you_a_banana", []),
    "airhorn.com.airhorn": ("endless_air_horn", []),
    "com.fp.lovetestcalculator.love_test": ("love_test_calculator", []),
    "crowdsoundeffects.com.crowdsoundeffects": ("crowd_sound_effects", []),
    "fartsounds.fartsounds.fartsounds": ("fart_sounds_lite", []),
    "longestfartsoundschallenge.com.longest_fart_sounds_challenge": (
        "longest_fart_sounds_challenge",
        [],
    ),
}

# Explicit Android package_id -> Apple App Store trackId pairs (survives rebrands during Apple review)
EXPLICIT_ID_PAIRS: dict[str, str] = {
    "com.quotes.dramadose": "6748951149",
}

IOS_ONLY_SLUG_MAP: dict[str, str] = {
    "6446297047": "are_you_a_banana",
}

APP_LEGAL_URLS: dict[str, tuple[str, str]] = {
    "aura_scan": ("/privacy-policy-aurascan/", "/terms-conditions-aurascan/"),
    "brainliant": ("/privacy-policyv2/", "/terms-conditions/"),
}

ALL_LEGACY_APP_SLUGS = [
    "100+_fart_sound",
    "animal_sound",
    "bird_sounds",
    "button_click_multiplayer",
    "cat_sounds",
    "countdown_timer",
    "dog_sounds",
    "earnings_statistics",
    "enemies_from_space",
    "flashlight",
    "flashlight_application",
    "nature_sounds",
    "never_have_i_ever",
    "neverdone",
    "phone_info",
    "primebrain",
    "qr_code",
    "shark_vs_penguin",
    "sharky_wallpaper",
    "simple_calculator",
    "sushi_memo",
    "uninsthanos",
    "url_opener",
    "would_you_rather",
    "would_you_rather_categories",
    "would_you_rather_kids",
    "yes_or_no",
    "you_vs_billionaire",
]


def http_get(url: str, timeout: int = 25) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        ctype = resp.headers.get("Content-Type", "")
        return resp.read(), ctype


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[^a-z0-9]+", "_", s)
    s = re.sub(r"_+", "_", s).strip("_")
    return s or "app"


def normalize_id(pkg: str | None) -> str:
    if not pkg:
        return ""
    return re.sub(r"[^a-z0-9]", "", pkg.lower())


def normalize_title_tokens(title: str) -> set[str]:
    base = re.split(r"[:\-–|]", title)[0]
    tokens = re.findall(r"[a-z0-9]+", base.lower())
    stop = {"the", "a", "an", "app", "game", "and", "to", "your", "for", "of", "on"}
    return {t for t in tokens if t not in stop and len(t) > 1}


def detect_image_ext(data: bytes, content_type: str = "", url: str = "") -> str:
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return ".webp"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return ".png"
    if data[:3] == b"\xff\xd8\xff":
        return ".jpg"
    ct = content_type.lower()
    if "webp" in ct:
        return ".webp"
    if "png" in ct:
        return ".png"
    if "jpeg" in ct or "jpg" in ct:
        return ".jpg"
    if url.lower().endswith(".png"):
        return ".png"
    if url.lower().endswith(".webp"):
        return ".webp"
    return ".jpg"


def upgrade_gp_image_url(url: str, size_spec: str) -> str:
    if "googleusercontent.com" not in url and "ggpht.com" not in url:
        return url
    base = re.sub(r"=[a-zA-Z0-9\-_]+$", "", url)
    return f"{base}={size_spec}"


def upgrade_apple_artwork_url(url: str) -> str:
    if not url:
        return url
    return re.sub(r"\d+x\d+bb\.(jpg|png)$", r"512x512bb.\1", url)


def clean_description(text: str | None) -> str:
    if not text:
        return ""
    s = html.unescape(text)
    s = s.replace("\r\n", "\n").replace("\r", "\n")
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()


def make_short_description(summary: str | None, full_desc: str) -> str:
    if summary and summary.strip():
        s = html.unescape(summary.strip())
        if len(s) <= 155:
            return s
        return s[:152].rsplit(" ", 1)[0].rstrip(".,;:") + "..."
    first_para = next((p.strip() for p in full_desc.split("\n") if p.strip()), "")
    if len(first_para) <= 155:
        return first_para
    return first_para[:152].rsplit(" ", 1)[0].rstrip(".,;:") + "..."


def classify_filter_group(category: str, gp_genre_id: str | None = None) -> str:
    cat_l = (category or "").lower()
    gid_l = (gp_genre_id or "").lower()
    if gid_l.startswith("game") or any(
        k in cat_l
        for k in [
            "game",
            "trivia",
            "puzzle",
            "word",
            "arcade",
            "casual",
            "board",
            "card",
            "action",
            "adventure",
            "educational",
            "simulation",
        ]
    ):
        return "games"
    return "entertainment_utilities"


def discover_google_play_packages(seed_packages: set[str]) -> list[str]:
    """
    Scans BOTH official Google Play developer accounts across dev?id=...,
    developer?id=..., and pub: search in US & IT locales so no app is ever
    dropped by SSR pagination, then verifies developerId strictly.
    """
    discovery_urls: list[str] = []
    for acc in GP_DEV_ACCOUNTS:
        dev_id = acc["id"]
        dev_name_enc = urllib.parse.quote(acc["name"])
        discovery_urls.extend(
            [
                f"https://play.google.com/store/apps/dev?id={dev_id}&hl=en&gl=US",
                f"https://play.google.com/store/apps/dev?id={dev_id}&hl=it&gl=IT",
                f"https://play.google.com/store/apps/developer?id={dev_name_enc}&hl=en&gl=US",
                f"https://play.google.com/store/apps/developer?id={dev_name_enc}&hl=it&gl=IT",
                f"https://play.google.com/store/search?q=pub%3A{dev_name_enc}&c=apps&hl=en&gl=US",
                f"https://play.google.com/store/search?q=pub%3A{dev_name_enc}&c=apps&hl=it&gl=IT",
            ]
        )

    candidates = set(seed_packages)
    for url in discovery_urls:
        try:
            raw, _ = http_get(url)
            body = raw.decode("utf-8", errors="replace")
            found = set(re.findall(r"/store/apps/details\?id=([a-zA-Z0-9._]+)", body))
            candidates |= found
        except Exception as exc:
            print(f"  [WARN] Discovery fetch failed for {url}: {exc}", file=sys.stderr)
    return sorted(candidates)


def fetch_google_play_apps(seed_packages: set[str]) -> list[dict[str, Any]]:
    candidates = discover_google_play_packages(seed_packages)
    print(f"[Google Play] Verifying {len(candidates)} candidate package IDs across 2 accounts...")
    verified: list[dict[str, Any]] = []
    for pkg in candidates:
        try:
            info = gp_app(pkg, lang="en", country="us")
        except Exception:
            continue
        dev_id = str(info.get("developerId") or "")
        dev_name = str(info.get("developer") or "").strip()
        if dev_id not in GP_ALLOWED_IDS and dev_name.lower() not in GP_ALLOWED_NAMES:
            continue
        verified.append(
            {
                "package_id": pkg,
                "gp_developer_id": dev_id,
                "gp_developer_name": dev_name,
                "title": html.unescape(info.get("title") or pkg).strip(),
                "summary": info.get("summary") or "",
                "description": clean_description(info.get("description")),
                "category": info.get("genre") or "App",
                "genre_id": info.get("genreId") or "",
                "rating": round(float(info.get("score") or 0.0), 2)
                if info.get("score")
                else None,
                "ratings_count": int(info.get("ratings") or 0),
                "installs": info.get("installs") or "",
                "free": bool(info.get("free", True)),
                "price": info.get("price") or 0,
                "icon_url": upgrade_gp_image_url(info.get("icon") or "", "s512"),
                "screenshots": [
                    upgrade_gp_image_url(u, "w1080")
                    for u in (info.get("screenshots") or [])[:6]
                ],
                "play_store_url": f"https://play.google.com/store/apps/details?id={pkg}",
                "updated": info.get("updated"),
            }
        )
    acc1 = sum(1 for a in verified if a["gp_developer_id"] == "5854026384585450911")
    acc2 = sum(1 for a in verified if a["gp_developer_id"] == "5058925095315741358")
    print(
        f"[Google Play] Verified {len(verified)} live apps "
        f"(Account 1 Fapesoft: {acc1}, Account 2 Sounds app & Sounds effects: {acc2})."
    )
    return verified


def fetch_apple_store_apps() -> list[dict[str, Any]]:
    merged: dict[str, dict[str, Any]] = {}
    for cc in ("us", "it"):
        url = (
            f"https://itunes.apple.com/lookup?id={APPLE_DEV_ID}"
            f"&entity=software&country={cc}"
        )
        print(f"[App Store] Querying iTunes Lookup (country={cc})...")
        raw, _ = http_get(url)
        payload = json.loads(raw.decode("utf-8"))
        for item in payload.get("results", []):
            if item.get("wrapperType") != "software":
                continue
            tid = str(item.get("trackId"))
            if tid not in merged:
                merged[tid] = {
                    "ios_id": tid,
                    "bundle_id": item.get("bundleId") or "",
                    "title": html.unescape(item.get("trackName") or "").strip(),
                    "description": clean_description(item.get("description")),
                    "category": item.get("primaryGenreName") or "App",
                    "rating": round(float(item.get("averageUserRating") or 0.0), 2)
                    if item.get("averageUserRating")
                    else None,
                    "ratings_count": int(item.get("userRatingCount") or 0),
                    "free": float(item.get("price") or 0) == 0.0,
                    "price": item.get("price") or 0,
                    "icon_url": upgrade_apple_artwork_url(
                        item.get("artworkUrl512") or item.get("artworkUrl100") or ""
                    ),
                    "screenshots": (item.get("screenshotUrls") or [])[:6],
                    "app_store_url": f"https://apps.apple.com/app/id{tid}",
                    "country_source": cc,
                }
            else:
                existing = merged[tid]
                it_rating = item.get("averageUserRating")
                it_count = int(item.get("userRatingCount") or 0)
                if (not existing["rating"] or existing["ratings_count"] == 0) and it_rating:
                    existing["rating"] = round(float(it_rating), 2)
                    existing["ratings_count"] = it_count
                if not existing["screenshots"] and item.get("screenshotUrls"):
                    existing["screenshots"] = item["screenshotUrls"][:6]
    apps = list(merged.values())
    print(f"[App Store] Found {len(apps)} live iOS apps (US + IT merged).")
    return apps


def match_ios_to_android(
    gp_apps: list[dict[str, Any]], ios_apps: list[dict[str, Any]]
) -> list[tuple[dict[str, Any] | None, dict[str, Any] | None]]:
    pairs: list[tuple[dict[str, Any] | None, dict[str, Any] | None]] = []
    used_ios: set[str] = set()

    ios_by_id = {a["ios_id"]: a for a in ios_apps if a.get("ios_id")}
    ios_by_norm_bundle = {normalize_id(a["bundle_id"]): a for a in ios_apps if a["bundle_id"]}

    for gp in gp_apps:
        matched_ios = None
        explicit_ios_id = EXPLICIT_ID_PAIRS.get(gp["package_id"])
        if explicit_ios_id and explicit_ios_id in ios_by_id:
            cand = ios_by_id[explicit_ios_id]
            if cand["ios_id"] not in used_ios:
                matched_ios = cand

        norm_pkg = normalize_id(gp["package_id"])
        if matched_ios is None and norm_pkg in ios_by_norm_bundle:
            cand = ios_by_norm_bundle[norm_pkg]
            if cand["ios_id"] not in used_ios:
                matched_ios = cand

        if matched_ios is None:
            gp_tokens = normalize_title_tokens(gp["title"])
            best_score = 0.0
            best_cand = None
            for cand in ios_apps:
                if cand["ios_id"] in used_ios:
                    continue
                ios_tokens = normalize_title_tokens(cand["title"])
                if not gp_tokens or not ios_tokens:
                    continue
                inter = len(gp_tokens & ios_tokens)
                union = len(gp_tokens | ios_tokens)
                jaccard = inter / union if union else 0.0
                if jaccard > best_score:
                    best_score = jaccard
                    best_cand = cand
            if best_cand is not None and best_score >= 0.6:
                matched_ios = best_cand

        if matched_ios is not None:
            used_ios.add(matched_ios["ios_id"])
        pairs.append((gp, matched_ios))

    for cand in ios_apps:
        if cand["ios_id"] not in used_ios:
            pairs.append((None, cand))

    return pairs


def download_app_assets(
    slug: str, icon_urls: list[str], screenshot_urls: list[str]
) -> tuple[str, list[str]]:
    dest_dir = ASSETS_APPS_DIR / slug
    dest_dir.mkdir(parents=True, exist_ok=True)

    for old_file in dest_dir.iterdir():
        if old_file.is_file():
            old_file.unlink()

    icon_rel = ""
    for iurl in icon_urls:
        if not iurl:
            continue
        try:
            data, ctype = http_get(iurl, timeout=25)
            if len(data) < 512:
                continue
            ext = detect_image_ext(data, ctype, iurl)
            icon_path = dest_dir / f"icon{ext}"
            icon_path.write_bytes(data)
            icon_rel = f"/assets/apps/{slug}/icon{ext}"
            break
        except Exception as exc:
            print(f"  [WARN] Icon download failed for {slug} ({iurl}): {exc}", file=sys.stderr)

    screenshots_rel: list[str] = []
    idx = 1
    for surl in screenshot_urls:
        if idx > 6 or not surl:
            continue
        try:
            data, ctype = http_get(surl, timeout=25)
            if len(data) < 1024:
                continue
            ext = detect_image_ext(data, ctype, surl)
            sp = dest_dir / f"s{idx}{ext}"
            sp.write_bytes(data)
            screenshots_rel.append(f"/assets/apps/{slug}/s{idx}{ext}")
            idx += 1
        except Exception as exc:
            print(f"  [WARN] Screenshot #{idx} failed for {slug}: {exc}", file=sys.stderr)

    return icon_rel, screenshots_rel


def load_existing_overrides() -> dict[str, dict[str, Any]]:
    if not APPS_JSON_PATH.exists():
        return {}
    try:
        data = json.loads(APPS_JSON_PATH.read_text(encoding="utf-8"))
        overrides_by_key: dict[str, dict[str, Any]] = {}
        for item in data.get("apps", []):
            ov = item.get("manual_overrides")
            if isinstance(ov, dict) and ov:
                key = item.get("package_id") or f"ios:{item.get('ios_id')}" or item.get("slug")
                if key:
                    overrides_by_key[key] = ov
        return overrides_by_key
    except Exception:
        return {}


def main() -> None:
    STUDIO_DIR.mkdir(parents=True, exist_ok=True)
    ASSETS_APPS_DIR.mkdir(parents=True, exist_ok=True)

    existing_overrides = load_existing_overrides()

    seed_packages = set(PACKAGE_SLUG_MAP.keys())
    if APPS_JSON_PATH.exists():
        try:
            prev = json.loads(APPS_JSON_PATH.read_text(encoding="utf-8"))
            for item in prev.get("apps", []):
                if item.get("package_id"):
                    seed_packages.add(item["package_id"])
        except Exception:
            pass

    gp_apps = fetch_google_play_apps(seed_packages)
    ios_apps = fetch_apple_store_apps()
    unified_pairs = match_ios_to_android(gp_apps, ios_apps)

    final_apps: list[dict[str, Any]] = []
    used_slugs: set[str] = set()

    for gp, ios in unified_pairs:
        pkg = gp["package_id"] if gp else None
        ios_id = ios["ios_id"] if ios else None
        override_key = pkg or f"ios:{ios_id}"
        manual_ov = existing_overrides.get(override_key, {})

        legacy_slugs: list[str] = []
        if pkg and pkg in PACKAGE_SLUG_MAP:
            slug, legacy_slugs = PACKAGE_SLUG_MAP[pkg]
        elif ios_id and ios_id in IOS_ONLY_SLUG_MAP:
            slug = IOS_ONLY_SLUG_MAP[ios_id]
        else:
            raw_title = (gp or ios)["title"]
            slug = slugify(re.split(r"[:\-–|]", raw_title)[0])

        if "slug" in manual_ov and manual_ov["slug"]:
            slug = manual_ov["slug"]

        base_slug = slug
        counter = 2
        while slug in used_slugs:
            slug = f"{base_slug}_{counter}"
            counter += 1
        used_slugs.add(slug)

        title = (gp["title"] if gp else ios["title"]).strip()
        gp_desc = gp["description"] if gp else ""
        ios_desc = ios["description"] if ios else ""
        if pkg in EXPLICIT_ID_PAIRS and gp_desc:
            full_description = gp_desc
        else:
            full_description = gp_desc if len(gp_desc) >= len(ios_desc) else ios_desc
        short_description = make_short_description(
            gp["summary"] if gp else "", full_description
        )

        category = (gp["category"] if gp else ios["category"]) or "App"
        filter_group = classify_filter_group(
            category, gp["genre_id"] if gp else None
        )
        if ios and classify_filter_group(ios["category"]) == "games":
            filter_group = "games"

        rating = None
        ratings_count = 0
        if gp and gp["rating"]:
            rating = gp["rating"]
            ratings_count = gp["ratings_count"]
        if ios and ios["rating"] and (
            rating is None or ios["ratings_count"] > ratings_count
        ):
            rating = ios["rating"]
            ratings_count = max(ratings_count, ios["ratings_count"])

        platforms: list[str] = []
        if gp:
            platforms.append("android")
        if ios:
            platforms.append("ios")

        icon_candidates = []
        if gp and gp["icon_url"]:
            icon_candidates.append(gp["icon_url"])
        if ios and ios["icon_url"]:
            icon_candidates.append(ios["icon_url"])

        ss_urls: list[str] = []
        if pkg in EXPLICIT_ID_PAIRS and gp and gp["screenshots"]:
            ss_urls = gp["screenshots"]
        elif gp and len(gp["screenshots"]) >= 3:
            ss_urls = gp["screenshots"]
        elif ios and ios["screenshots"]:
            ss_urls = ios["screenshots"]
        elif gp:
            ss_urls = gp["screenshots"]

        print(f"[Assets] Downloading icon + screenshots for {slug} ({'+'.join(platforms)})...")
        icon_rel, screenshots_rel = download_app_assets(slug, icon_candidates, ss_urls)

        privacy_url, terms_url = APP_LEGAL_URLS.get(
            slug, ("/privacy-policy/", "/terms-conditions/")
        )

        entry: dict[str, Any] = {
            "slug": slug,
            "legacy_slugs": legacy_slugs,
            "title": title,
            "ios_title": ios["title"] if ios else None,
            "package_id": pkg,
            "gp_developer_id": gp["gp_developer_id"] if gp else None,
            "gp_developer_name": gp["gp_developer_name"] if gp else None,
            "ios_id": ios_id,
            "bundle_id": ios["bundle_id"] if ios else None,
            "platforms": platforms,
            "play_store_url": gp["play_store_url"] if gp else None,
            "app_store_url": ios["app_store_url"] if ios else None,
            "category": category,
            "filter_group": filter_group,
            "rating": rating,
            "ratings_count": ratings_count,
            "installs": gp["installs"] if gp else None,
            "free": (gp["free"] if gp else ios["free"]),
            "short_description": short_description,
            "description": full_description,
            "icon": icon_rel,
            "screenshots": screenshots_rel,
            "privacy_url": privacy_url,
            "terms_url": terms_url,
            "manual_overrides": manual_ov,
        }

        for k, v in manual_ov.items():
            if k != "manual_overrides":
                entry[k] = v

        final_apps.append(entry)

    final_apps.sort(
        key=lambda a: (
            0 if len(a["platforms"]) == 2 else 1,
            -(a["ratings_count"] or 0),
            a["title"].lower(),
        )
    )

    output = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "studio": {
            "name": "Fapesoft",
            "developer": "Francesco Pelanda",
            "country": "Italy",
            "email": "fapesoftcontact@gmail.com",
            "website": "https://fapesoft.com",
            "play_store_developer_url": GP_DEV_ACCOUNTS[0]["url"],
            "play_store_secondary_url": GP_DEV_ACCOUNTS[1]["url"],
            "app_store_developer_url": APPLE_DEV_URL,
            "instagram_url": "https://www.instagram.com/fapesoft/",
            "facebook_url": "https://www.facebook.com/Fapesoft/",
        },
        "legacy_app_slugs": ALL_LEGACY_APP_SLUGS,
        "counts": {
            "total_unique": len(final_apps),
            "android_and_ios": sum(1 for a in final_apps if len(a["platforms"]) == 2),
            "android_only": sum(1 for a in final_apps if a["platforms"] == ["android"]),
            "ios_only": sum(1 for a in final_apps if a["platforms"] == ["ios"]),
            "google_play_total": sum(1 for a in final_apps if "android" in a["platforms"]),
            "app_store_total": sum(1 for a in final_apps if "ios" in a["platforms"]),
        },
        "apps": final_apps,
    }

    APPS_JSON_PATH.write_text(
        json.dumps(output, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"\n[DONE] Saved {len(final_apps)} apps to {APPS_JSON_PATH}")
    print(f"Summary: {output['counts']}")


if __name__ == "__main__":
    main()
