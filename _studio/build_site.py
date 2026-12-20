#!/usr/bin/env python3
"""
Fapesoft Static Site Generator — Phase 7 Final
- Clean layout: Hero -> Ticker -> Icon Marquee -> Featured Spotlight (with bespoke playable
  preview + All Screenshots switch INSIDE each card) -> Complete 29-App Catalog -> About
- Same bespoke playable preview embedded on the 4 dedicated /app/<slug>/ pages
- Kinetic falling/bouncing letter titles + RGB scramble Fapesoft logo
- draggable="false" on all icons/screenshots + WebP thumbnails via Pillow
"""

from __future__ import annotations

import html
import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from PIL import Image

STUDIO_DIR = Path(__file__).resolve().parent
ROOT_DIR = STUDIO_DIR.parent
APPS_JSON_PATH = STUDIO_DIR / "apps.json"

sys.path.insert(0, str(STUDIO_DIR))
import legal_content  # noqa: E402

SITE_URL = "https://fapesoft.com"
FB_VERIFICATION_META = (
    '<meta name="facebook-domain-verification" content="v6c6bl1l1z9kralnk2p5j9kmfpkze5" />'
)

FEATURED_SPOTLIGHT_SLUGS = [
    ("drama_dose", "Daily Truth Bombs · AI Personas"),
    ("yes_or_no", "4,200+ Ratings · High-Stakes Dilemmas"),
    ("are_you_a_banana", "4.6★ Cult Hit · Undercover Quiz"),
    ("fart_sounds", "6,500+ Ratings · Foley & Stealth Pranks"),
]

SVG_PLAY = (
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    '<path d="M3.61 1.814L13.793 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .61-.92zm1.803-.452l11.27 6.38-2.37 2.37-8.9-8.75zm12.46 7.054l2.74 1.55c.78.44.78 1.63 0 2.07l-2.74 1.55-2.62-2.58 2.62-2.59zM5.413 22.638l8.9-8.75 2.37 2.37-11.27 6.38z"/>'
    "</svg>"
)

SVG_APPLE = (
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    '<path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.86-1.01 2.97 1.08.08 2.16-.54 2.83-1.34z"/>'
    "</svg>"
)

SVG_MENU = (
    '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
    'stroke-width="2" stroke-linecap="round" aria-hidden="true">'
    '<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/>'
    '<line x1="3" y1="18" x2="21" y2="18"/></svg>'
)

SVG_STAR = (
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'
    '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/>'
    "</svg>"
)

LIGHTBOX_MODAL_HTML = """    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Screenshot preview">
      <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Close preview">&times;</button>
      <button type="button" class="lightbox-nav lightbox-prev" id="lightboxPrev" aria-label="Previous screenshot">&larr;</button>
      <img id="lightboxImg" src="" alt="" draggable="false" />
      <button type="button" class="lightbox-nav lightbox-next" id="lightboxNext" aria-label="Next screenshot">&rarr;</button>
      <div class="lightbox-caption">
        <span id="lightboxTitle"></span>
        <span id="lightboxCounter" class="notranslate" translate="no"></span>
      </div>
    </div>"""

SLOT_MODAL_HTML = """    <div class="slot-modal" id="slotModal" role="dialog" aria-modal="true" aria-label="Fapesoft App Slot Machine">
      <div class="slot-box">
        <button type="button" class="slot-close" id="slotClose" aria-label="Close Slot Machine">&times;</button>
        <h2 class="notranslate" translate="no">&#127920; FAPESOFT APP ROULETTE</h2>
        <p class="slot-sub">Spin the arcade reel to discover your next favorite Fapesoft game or utility!</p>
        <div class="slot-window">
          <img id="slotIcon" src="/icon.png" alt="Selected app icon" class="slot-reel-icon" width="88" height="88" draggable="false" />
          <div class="slot-reel-info">
            <div id="slotCat" class="slot-reel-cat">READY TO SPIN</div>
            <h3 id="slotTitle" class="slot-reel-title">Press SPIN to roll!</h3>
          </div>
        </div>
        <button type="button" id="slotSpinBtn" class="btn btn-primary" style="width: 100%; font-size: 1rem;">&#9889; SPIN THE REEL!</button>
        <div class="slot-result-actions" id="slotResultActions"></div>
      </div>
    </div>"""


def esc(text: Any) -> str:
    return html.escape(str(text or ""), quote=True)


def write_page(rel_path: str, content: str) -> None:
    target = ROOT_DIR / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding="utf-8", newline="\n")


def generate_webp_thumbnails(apps: list[dict[str, Any]]) -> dict[str, int]:
    orig_icon_bytes = 0
    opt_icon_bytes = 0
    orig_spot_ss_bytes = 0
    opt_spot_ss_bytes = 0
    spotlight_slugs = {s for s, _ in FEATURED_SPOTLIGHT_SLUGS}

    for app in apps:
        slug = app["slug"]
        icon_rel = app.get("icon") or ""
        icon_src = ROOT_DIR / icon_rel.lstrip("/")
        if icon_src.is_file():
            orig_icon_bytes += icon_src.stat().st_size
            icon_sm_path = icon_src.parent / "icon_sm.webp"
            if not icon_sm_path.exists() or icon_sm_path.stat().st_mtime < icon_src.stat().st_mtime:
                with Image.open(icon_src) as im:
                    im_conv = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
                    im_conv.thumbnail((128, 128), Image.Resampling.LANCZOS)
                    im_conv.save(icon_sm_path, "WEBP", quality=82, method=5)
            opt_icon_bytes += icon_sm_path.stat().st_size
            app["icon_sm"] = f"/assets/apps/{slug}/icon_sm.webp"
        else:
            app["icon_sm"] = icon_rel

        thumbs: list[str] = []
        for idx, s_rel in enumerate(app.get("screenshots") or [], 1):
            s_src = ROOT_DIR / s_rel.lstrip("/")
            if s_src.is_file():
                thumb_path = s_src.parent / f"s{idx}_thumb.webp"
                if not thumb_path.exists() or thumb_path.stat().st_mtime < s_src.stat().st_mtime:
                    with Image.open(s_src) as im:
                        im_conv = im.convert("RGBA") if im.mode in ("RGBA", "LA") else im.convert("RGB")
                        w, h = im_conv.size
                        if h > 420:
                            new_w = max(1, int(round(w * (420.0 / h))))
                            im_conv = im_conv.resize((new_w, 420), Image.Resampling.LANCZOS)
                        im_conv.save(thumb_path, "WEBP", quality=80, method=5)
                if slug in spotlight_slugs:
                    orig_spot_ss_bytes += s_src.stat().st_size
                    opt_spot_ss_bytes += thumb_path.stat().st_size
                thumbs.append(f"/assets/apps/{slug}/s{idx}_thumb.webp")
            else:
                thumbs.append(s_rel)
        app["screenshot_thumbs"] = thumbs

    return {
        "orig_icons": orig_icon_bytes,
        "opt_icons": opt_icon_bytes,
        "orig_spotlight_ss": orig_spot_ss_bytes,
        "opt_spotlight_ss": opt_spot_ss_bytes,
    }


def render_bespoke_preview(slug: str) -> str:
    """Renders the custom interactive playable preview for each of the 4 Spotlight apps."""
    if slug == "drama_dose":
        return """            <div class="live-preview" data-preview="drama_dose">
              <div class="persona-pills" role="group" aria-label="Select Drama Dose persona">
                <button type="button" class="persona-pill active" data-persona="cold">&#128420; Cold Realism</button>
                <button type="button" class="persona-pill" data-persona="villain">&#128520; Villain Era</button>
                <button type="button" class="persona-pill" data-persona="toxic">&#128148; Toxic Truths</button>
                <button type="button" class="persona-pill" data-persona="overthink">&#127769; 3AM Overthinker</button>
                <button type="button" class="persona-pill" data-persona="main">&#128081; Main Character</button>
              </div>
              <div class="drama-quote-box">
                <p class="drama-quote-text" data-drama-quote>Loading your reality check...</p>
              </div>
              <div class="savage-meter-row">
                <span class="notranslate" translate="no">SAVAGE METER</span>
                <div class="mini-bar"><div class="mini-bar-fill" data-savage-bar></div></div>
                <span class="notranslate" translate="no" data-savage-val>92%</span>
              </div>
              <div class="preview-controls-row">
                <button type="button" class="btn btn-primary btn-sm" data-drama-next style="flex:1;">Next Dose &#9889;</button>
                <button type="button" class="btn btn-secondary btn-sm" data-drama-copy>Copy Quote</button>
              </div>
            </div>"""

    if slug == "yes_or_no":
        return """            <div class="live-preview" data-preview="yes_or_no">
              <div class="dilemma-tag-row">
                <span data-dilemma-cat>HIGH-STAKES DILEMMA</span>
                <span class="notranslate" translate="no" data-dilemma-num>CARD #01</span>
              </div>
              <p class="dilemma-q" data-dilemma-q>Loading dilemma...</p>
              <div class="split-bar-wrap" data-split-wrap>
                <div class="split-bar">
                  <div class="split-yes" data-split-yes style="width:50%;">YES 50%</div>
                  <div class="split-no" data-split-no style="width:50%;">NO 50%</div>
                </div>
                <p class="dilemma-comment" data-dilemma-comment></p>
              </div>
              <div class="preview-controls-row">
                <button type="button" class="btn btn-yes btn-sm" data-dilemma-vote="YES">YES</button>
                <button type="button" class="btn btn-no btn-sm" data-dilemma-vote="NO">NO</button>
                <button type="button" class="btn btn-secondary btn-sm" data-dilemma-next>Next Dilemma &rarr;</button>
              </div>
            </div>"""

    if slug == "are_you_a_banana":
        return """            <div class="live-preview" data-preview="are_you_a_banana">
              <div class="banana-hud">
                <span data-banana-step>INTERROGATION 1 / 3</span>
                <span class="notranslate" translate="no">SUSPICION: <strong data-banana-susp>15%</strong></span>
              </div>
              <div class="mini-bar"><div class="mini-bar-fill" data-banana-bar style="width:15%;"></div></div>
              <div data-banana-quiz>
                <p class="banana-q-text" data-banana-q>Loading interrogation question...</p>
                <div class="banana-choices" data-banana-choices style="margin-top:10px;"></div>
              </div>
              <div class="banana-id-card" data-banana-card>
                <span class="banana-id-badge notranslate" translate="no">DIAGNOSTIC ID CARD</span>
                <p class="banana-id-verdict" data-banana-verdict></p>
                <p class="banana-id-sub" data-banana-sub></p>
                <button type="button" class="btn btn-primary btn-sm" data-banana-retake style="align-self:flex-start;">Retake Test &#8635;</button>
              </div>
            </div>"""

    if slug == "fart_sounds":
        return """            <div class="live-preview" data-preview="fart_sounds">
              <div class="foley-grid">
                <button type="button" class="foley-pad notranslate" translate="no" data-foley="tremor">&#128165; Sub-Bass Tremor</button>
                <button type="button" class="foley-pad notranslate" translate="no" data-foley="brass">&#127930; Royal Brass Rip</button>
                <button type="button" class="foley-pad notranslate" translate="no" data-foley="squeak">&#127880; Sneaky High Squeak</button>
                <button type="button" class="foley-pad notranslate" translate="no" data-foley="jetpack">&#128640; Jetpack Afterburner</button>
              </div>
              <div class="stealth-bomb-bar">
                <span class="stealth-led" data-bomb-led aria-hidden="true"></span>
                <span class="stealth-status" data-bomb-status>Stealth Prank Timer ready (3s delay)</span>
                <button type="button" class="btn btn-chaos btn-sm" data-bomb-btn>&#9201;&#65039; 3s Bomb</button>
              </div>
            </div>"""

    return ""


def render_layout(
    *,
    title: str,
    meta_desc: str,
    canonical_path: str,
    active_nav: str,
    body_html: str,
    studio: dict[str, Any],
    og_image: str = "/icon.png",
    extra_body_end: str = "",
) -> str:
    full_title = (
        f"{title} — Fapesoft"
        if title != "Fapesoft"
        else "Fapesoft — Indie Arcade & Chaos Mobile Studio"
    )
    canonical_url = f"{SITE_URL}{canonical_path}"
    og_image_url = f"{SITE_URL}{og_image}" if og_image.startswith("/") else og_image
    year = datetime.now(timezone.utc).year
    gp_secondary = studio.get(
        "play_store_secondary_url",
        "https://play.google.com/store/apps/dev?id=5058925095315741358",
    )

    def nav_cls(key: str) -> str:
        return ' class="active"' if active_nav == key else ""

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  {FB_VERIFICATION_META}
  <title>{esc(full_title)}</title>
  <meta name="description" content="{esc(meta_desc)}" />
  <meta name="author" content="Fapesoft — Francesco Pelanda" />
  <link rel="canonical" href="{esc(canonical_url)}" />
  <link rel="icon" href="/icon.png" type="image/png" />
  <link rel="apple-touch-icon" href="/icon.png" />

  <meta property="og:site_name" content="Fapesoft" />
  <meta property="og:title" content="{esc(full_title)}" />
  <meta property="og:description" content="{esc(meta_desc)}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="{esc(canonical_url)}" />
  <meta property="og:image" content="{esc(og_image_url)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="theme-color" content="#05060b" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@600;700&family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/assets/css/style.css" />
</head>
<body>
  <div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
  <div class="bg-stage" aria-hidden="true">
    <div class="bg-glow bg-glow-1"></div>
    <div class="bg-glow bg-glow-2"></div>
    <div class="bg-glow bg-glow-3"></div>
  </div>
  <canvas class="fx-canvas" id="fxCanvas" aria-hidden="true"></canvas>
  <div class="blackhole-vortex" id="blackholeVortex" aria-hidden="true"></div>
  <div class="hack-overlay" id="hackOverlay" aria-hidden="true">
    <div class="hack-box">
      <div class="hack-kicker notranslate" translate="no">&#9888;&#65039; CRITICAL BREACH // PORT 8000 // POTASSIUM OVERFLOW</div>
      <h2 class="hack-title notranslate" translate="no">SYSTEM HIJACKED BY A SENTIENT BANANA</h2>
      <p class="hack-sub">Just kidding. Your PC is 100% fine &mdash; go download our apps instead!</p>
    </div>
  </div>
  <div id="google_translate_element" class="skiptranslate" aria-hidden="true"></div>

  <header class="site-header" id="siteHeader">
    <div class="container nav-inner">
      <a href="/" class="brand notranslate" id="brandLogo" translate="no" aria-label="Fapesoft Home">
        <img src="/icon.png" alt="Fapesoft logo" class="brand-icon" width="34" height="34" draggable="false" />
        <span class="scramble-brand" data-scramble="Fapesoft">Fapesoft</span>
      </a>

      <div class="nav-menu" id="navMenu">
        <nav aria-label="Primary navigation">
          <ul class="nav-links">
            <li><a href="/"{nav_cls("home")} data-i18n="nav_home">Home</a></li>
            <li><a href="/app/"{nav_cls("apps")} data-i18n="nav_apps">Apps</a></li>
            <li><a href="/contact/"{nav_cls("contact")} data-i18n="nav_contact">Contact</a></li>
            <li><a href="/privacy-policy/"{nav_cls("privacy")} data-i18n="nav_privacy">Privacy</a></li>
          </ul>
        </nav>
        <div class="nav-cta-group">
          <a href="{esc(studio['play_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm notranslate" translate="no" aria-label="Fapesoft on Google Play">
            {SVG_PLAY}<span>Google Play</span>
          </a>
          <a href="{esc(studio['app_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm notranslate" translate="no" aria-label="Fapesoft on Apple App Store">
            {SVG_APPLE}<span>App Store</span>
          </a>
        </div>
      </div>

      <div class="nav-right-controls">
        <button type="button" id="sfxToggle" class="sfx-btn notranslate" translate="no" aria-pressed="true" title="Toggle Arcade Sound Effects">
          <span id="sfxIcon" aria-hidden="true">&#128266;</span><span class="sfx-label" id="sfxLabel">SFX ON</span>
        </button>

        <div class="lang-picker notranslate" translate="no">
          <span class="lang-globe" aria-hidden="true">&#127760;</span>
          <select id="langSelect" class="lang-select" aria-label="Select Language">
            <option value="en">EN · English</option>
            <option value="it">IT · Italiano</option>
            <option value="es">ES · Español</option>
            <option value="fr">FR · Français</option>
            <option value="de">DE · Deutsch</option>
            <option value="pt">PT · Português</option>
            <option value="ja">JA · 日本語</option>
            <option value="ko">KO · 한국어</option>
          </select>
          <span class="lang-chevron" aria-hidden="true">&#9662;</span>
        </div>

        <button class="nav-toggle" id="navToggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false">
          {SVG_MENU}
        </button>
      </div>
    </div>
  </header>

  <div class="chaos-status-bar" id="chaosStatusBar">
    <button type="button" id="exitOverdriveBtn" class="chaos-pill notranslate" translate="no">&#9889; EXIT OVERDRIVE</button>
    <button type="button" id="restoreGravityBtn" class="chaos-pill chaos-pill-gravity notranslate" translate="no">&#129522; RESTORE GRAVITY</button>
  </div>

  <div class="achievement-toast" id="achievementToast" role="status" aria-live="polite">
    <div class="achievement-icon" aria-hidden="true">&#127942;</div>
    <div>
      <div class="achievement-label notranslate" translate="no">SECRET ACHIEVEMENT UNLOCKED</div>
      <div class="achievement-title notranslate" translate="no">SUPREME BANANA OVERLORD</div>
    </div>
  </div>

  <div class="roast-toast" id="roastToast" role="status" aria-live="polite">
    <div class="roast-top">
      <img id="roastIcon" src="/icon.png" alt="App mascot" class="roast-icon" width="48" height="48" draggable="false" />
      <div class="roast-meta">
        <span class="roast-badge notranslate" id="roastBadge" translate="no">LIVE TRANSMISSION</span>
        <div class="roast-app-name" id="roastAppName">Fapesoft</div>
      </div>
      <button type="button" class="roast-close" id="roastClose" aria-label="Close message">&times;</button>
    </div>
    <p class="roast-msg" id="roastMsg"></p>
    <a href="/app/" id="roastLink" class="btn btn-primary btn-sm">Open App &rarr;</a>
  </div>

  <main>
{body_html}
  </main>

  <button type="button" class="back-to-top" id="backToTop" aria-label="Back to top">&uarr;</button>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="/" class="brand notranslate" translate="no">
            <img src="/icon.png" alt="Fapesoft logo" class="brand-icon" width="34" height="34" draggable="false" />
            <span>Fapesoft</span>
          </a>
          <p>Independent mobile app &amp; game studio by <span class="notranslate" translate="no">Francesco Pelanda</span> (Italy). Building playful party games, brain teasers, AI entertainment, soundboards, and zero-boring utilities for <span class="notranslate" translate="no">Android &amp; iOS</span>.</p>
        </div>

        <div class="footer-col">
          <h3 data-i18n="footer_explore">Explore</h3>
          <ul>
            <li><a href="/" data-i18n="nav_home">Home</a></li>
            <li><a href="/app/">All Apps &amp; Games</a></li>
            <li><a href="/contact/" data-i18n="nav_contact">Contact &amp; Support</a></li>
            <li><a href="{esc(studio['play_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">Google Play — Fapesoft</a></li>
            <li><a href="{esc(gp_secondary)}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">Google Play — Sounds Studio</a></li>
            <li><a href="{esc(studio['app_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="notranslate" translate="no">Apple App Store Profile</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 data-i18n="footer_legal">Legal &amp; Policies</h3>
          <ul>
            <li><a href="/privacy-policy/">Privacy Policy</a></li>
            <li><a href="/terms-conditions/">Terms &amp; Conditions</a></li>
            <li><a href="/privacy-policy-aurascan/">Aura Scan Privacy Policy</a></li>
            <li><a href="/terms-conditions-aurascan/">Aura Scan Terms</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h3 data-i18n="footer_privacy_req">Privacy Requests</h3>
          <ul>
            <li><a href="/account-delete/">Request Account Deletion</a></li>
            <li><a href="/data-delete/">Request Data Deletion</a></li>
            <li><a href="/newsletter-delete/">Unsubscribe Newsletter</a></li>
            <li><a href="mailto:{esc(studio['email'])}" class="notranslate" translate="no">{esc(studio['email'])}</a></li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; {year} <span class="notranslate" translate="no">Fapesoft</span> &mdash; <span class="notranslate" translate="no">Francesco Pelanda</span>. All rights reserved.</span>
        <span class="notranslate" translate="no">Indie Arcade &amp; Chaos Studio &middot; Italy</span>
      </div>
    </div>
  </footer>
{extra_body_end}
  <script src="/assets/js/site.js" defer></script>
</body>
</html>
"""


def render_badges(app: dict[str, Any], include_count: bool = False) -> str:
    platforms = app.get("platforms", [])
    badges = []
    if "android" in platforms:
        badges.append('<span class="badge badge-android notranslate" translate="no">Android</span>')
    if "ios" in platforms:
        badges.append('<span class="badge badge-ios notranslate" translate="no">iOS</span>')
    badges.append(f'<span class="badge badge-cat">{esc(app.get("category", "App"))}</span>')
    if app.get("rating"):
        rtxt = f'{app["rating"]:.1f}'
        if include_count and app.get("ratings_count"):
            rtxt += f' ({app["ratings_count"]:,})'
        badges.append(
            f'<span class="badge badge-rating notranslate" translate="no">{SVG_STAR} {rtxt}</span>'
        )
    return "".join(badges)


def render_app_card(app: dict[str, Any]) -> str:
    platforms = app.get("platforms", [])
    plat_attr = ",".join(platforms)
    group = app.get("filter_group", "entertainment_utilities")
    search_blob = " ".join(
        filter(
            None,
            [
                app.get("title"),
                app.get("ios_title"),
                app.get("category"),
                app.get("short_description"),
            ],
        )
    )

    store_btns = []
    if app.get("play_store_url"):
        store_btns.append(
            f'<a href="{esc(app["play_store_url"])}" target="_blank" rel="noopener noreferrer" '
            f'class="btn btn-secondary btn-sm notranslate" translate="no" title="Get {esc(app["title"])} on Google Play" '
            f'aria-label="Get {esc(app["title"])} on Google Play">{SVG_PLAY}</a>'
        )
    if app.get("app_store_url"):
        store_btns.append(
            f'<a href="{esc(app["app_store_url"])}" target="_blank" rel="noopener noreferrer" '
            f'class="btn btn-secondary btn-sm notranslate" translate="no" title="Download {esc(app["title"])} on App Store" '
            f'aria-label="Download {esc(app["title"])} on App Store">{SVG_APPLE}</a>'
        )

    app_url = f"/app/{app['slug']}/"
    icon_src = app.get("icon_sm") or app["icon"]
    return f"""        <article class="app-card" data-platforms="{esc(plat_attr)}" data-group="{esc(group)}" data-search="{esc(search_blob)}">
          <div class="app-card-top">
            <a href="{esc(app_url)}" class="app-icon-link">
              <img src="{esc(icon_src)}" alt="{esc(app['title'])} icon" class="app-icon" width="66" height="66" loading="lazy" decoding="async" draggable="false" />
            </a>
            <div class="app-meta">
              <h3 class="app-title"><a href="{esc(app_url)}">{esc(app['title'])}</a></h3>
              <div class="badges-row">{render_badges(app)}</div>
            </div>
          </div>
          <p class="app-desc">{esc(app.get('short_description', ''))}</p>
          <div class="app-actions">
            <a href="{esc(app_url)}" class="btn btn-primary btn-sm btn-details" data-i18n="btn_view_details">View Details</a>
            {''.join(store_btns)}
          </div>
        </article>"""


def render_hazard_ticker(total_count: int) -> str:
    phrase = (
        f"&#9889; {total_count} LIVE APPS &amp; GAMES &bull; PRANK SOUNDBOARDS &bull; "
        "SAVAGE AI ROASTS &bull; PARTY DILEMMAS &bull; BRAIN PUZZLES &bull; "
        "CERTIFIED ZERO BORING SOFTWARE &#9889;"
    )
    chunks = f'<span class="hazard-tape-chunk">{phrase}</span>' * 6
    return f"""    <div class="hazard-tape-wrap auto-pause-strip notranslate" translate="no" aria-hidden="true">
      <div class="hazard-tape-track">
        {chunks}
      </div>
    </div>"""


def render_marquee(apps: list[dict[str, Any]]) -> str:
    mid = max(1, len(apps) // 2)
    row1 = apps[:mid]
    row2 = apps[mid:] if apps[mid:] else apps

    def render_chips(items: list[dict[str, Any]]) -> str:
        seq = items + items
        out = []
        for a in seq:
            icon_src = a.get("icon_sm") or a["icon"]
            out.append(
                f'<a href="/app/{esc(a["slug"])}/" class="marquee-chip" title="{esc(a["title"])}">'
                f'<img src="{esc(icon_src)}" alt="{esc(a["title"])}" width="42" height="42" loading="lazy" decoding="async" draggable="false" />'
                f'<span class="marquee-chip-text">'
                f'<span class="marquee-chip-title">{esc(a["title"])}</span>'
                f'<span class="marquee-chip-cat">{esc(a.get("category", "App"))}</span>'
                f"</span></a>"
            )
        return "\n".join(out)

    return f"""    <section class="marquee-section auto-pause-strip" aria-label="Fapesoft app showcase">
      <div class="marquee-shell">
        <div class="marquee-row dir-left">
{render_chips(row1)}
        </div>
        <div class="marquee-row dir-right">
{render_chips(row2)}
        </div>
      </div>
    </section>"""


def render_spotlight_section(apps: list[dict[str, Any]]) -> str:
    by_slug = {a["slug"]: a for a in apps}
    cards = []
    for slug, tagline in FEATURED_SPOTLIGHT_SLUGS:
        app = by_slug.get(slug)
        if not app:
            continue
        app_url = f"/app/{app['slug']}/"
        all_hd = app.get("screenshots") or []
        all_thumbs = app.get("screenshot_thumbs") or all_hd
        shot_frames = "\n".join(
            f'                  <div class="mini-phone-frame">'
            f'<img src="{esc(thumb)}" data-full-src="{esc(hd)}" '
            f'alt="{esc(app["title"])} screenshot {idx}" loading="lazy" decoding="async" draggable="false" />'
            f"</div>"
            for idx, (thumb, hd) in enumerate(zip(all_thumbs, all_hd), 1)
        )
        preview_html = render_bespoke_preview(slug)

        store_btns = []
        if app.get("play_store_url"):
            store_btns.append(
                f'<a href="{esc(app["play_store_url"])}" target="_blank" rel="noopener noreferrer" '
                f'class="btn btn-store btn-store-play btn-sm notranslate" translate="no">{SVG_PLAY}<span>Google Play</span></a>'
            )
        if app.get("app_store_url"):
            store_btns.append(
                f'<a href="{esc(app["app_store_url"])}" target="_blank" rel="noopener noreferrer" '
                f'class="btn btn-store btn-store-ios btn-sm notranslate" translate="no">{SVG_APPLE}<span>App Store</span></a>'
            )
        icon_src = app.get("icon_sm") or app["icon"]

        cards.append(
            f"""        <article class="spotlight-card" data-spotlight-slug="{esc(slug)}">
          <div>
            <div class="spotlight-top">
              <a href="{esc(app_url)}">
                <img src="{esc(icon_src)}" alt="{esc(app['title'])} icon" class="spotlight-icon" width="72" height="72" loading="lazy" decoding="async" draggable="false" />
              </a>
              <div>
                <span class="spotlight-tag">{esc(tagline)}</span>
                <h3 class="spotlight-title"><a href="{esc(app_url)}">{esc(app['title'])}</a></h3>
                <div class="badges-row">{render_badges(app)}</div>
              </div>
            </div>
            <p class="spotlight-desc">{esc(app.get('short_description', ''))}</p>
          </div>

          <div class="spotlight-tabs" role="tablist" aria-label="{esc(app['title'])} preview switcher">
            <button type="button" class="spotlight-tab-btn active" role="tab" aria-selected="true" data-tab-target="preview">&#127918; Try Live Preview</button>
            <button type="button" class="spotlight-tab-btn" role="tab" aria-selected="false" data-tab-target="shots">&#128444;&#65039; All Screenshots (<span data-shots-num>{len(all_hd)}</span>)</button>
          </div>

          <div class="spotlight-stage">
            <div class="spotlight-pane active" data-pane="preview">
{preview_html}
            </div>
            <div class="spotlight-pane" data-pane="shots">
              <div class="spotlight-carousel-wrap" data-gallery-title="{esc(app['title'])}">
                <div class="spotlight-carousel-bar">
                  <span class="shots-badge" data-shots-count="{len(all_hd)}">{len(all_hd)} shots</span>
                  <div class="spotlight-nav-group">
                    <button type="button" class="spotlight-nav-btn spotlight-nav-prev" aria-label="Previous {esc(app['title'])} screenshots">&larr;</button>
                    <button type="button" class="spotlight-nav-btn spotlight-nav-next" aria-label="Next {esc(app['title'])} screenshots">&rarr;</button>
                  </div>
                </div>
                <div class="spotlight-carousel">
{shot_frames}
                </div>
              </div>
            </div>
          </div>

          <div class="spotlight-actions">
            <a href="{esc(app_url)}" class="btn btn-primary btn-sm" data-i18n="btn_open_app">Open App Page</a>
            {''.join(store_btns)}
          </div>
        </article>"""
        )

    if not cards:
        return ""
    return f"""    <section class="section" id="spotlight" style="padding-bottom: 18px;">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="eyebrow" data-i18n="spot_badge">Featured Spotlight</span>
            <h2 class="kinetic-drop-title" data-kinetic="true" data-i18n="spot_title">Flagship Picks from the Studio</h2>
            <p data-i18n="spot_sub">Try a live playable preview inside every flagship card &mdash; or switch to view all official screenshots in HD.</p>
          </div>
        </div>
        <div class="spotlight-grid">
{chr(10).join(cards)}
        </div>
      </div>
    </section>"""


def render_filter_toolbar(total_count: int) -> str:
    return f"""      <div class="filter-toolbar" role="region" aria-label="Filter and search apps">
        <div class="filter-pills">
          <button type="button" class="filter-btn active" data-filter="all" aria-pressed="true" data-i18n="filter_all">All</button>
          <button type="button" class="filter-btn notranslate" translate="no" data-filter="android" aria-pressed="false">Android</button>
          <button type="button" class="filter-btn notranslate" translate="no" data-filter="ios" aria-pressed="false">iOS</button>
          <button type="button" class="filter-btn" data-filter="games" aria-pressed="false" data-i18n="filter_games">Games</button>
          <button type="button" class="filter-btn" data-filter="entertainment_utilities" aria-pressed="false" data-i18n="filter_ent">Entertainment &amp; Utilities</button>
        </div>
        <div class="search-wrap">
          <input type="search" id="appSearch" class="search-input" data-i18n-placeholder="search_placeholder" placeholder="Search apps instantly..." aria-label="Search apps by name or category" />
          <span class="results-count notranslate" translate="no" id="resultsCount">{total_count} apps</span>
        </div>
      </div>"""


def render_embedded_apps_json(apps: list[dict[str, Any]]) -> str:
    mini = [
        {
            "slug": a["slug"],
            "title": a["title"],
            "cat": a.get("category", "App"),
            "icon": a.get("icon_sm") or a["icon"],
            "play": a.get("play_store_url"),
            "ios": a.get("app_store_url"),
        }
        for a in apps
    ]
    payload = json.dumps(mini, ensure_ascii=False).replace("</", "<\\/")
    return f'  <script id="fapesoftAppsData" type="application/json">{payload}</script>\n'


def build_home_page(
    apps: list[dict[str, Any]], studio: dict[str, Any], counts: dict[str, int]
) -> None:
    cards_html = "\n".join(render_app_card(a) for a in apps)
    gp_total = counts.get("google_play_total", counts["android_and_ios"] + counts["android_only"])
    ios_total = counts.get("app_store_total", counts["android_and_ios"] + counts["ios_only"])

    body = f"""    <section class="hero">
      <div class="container">
        <div class="hero-card">
          <div class="hero-mesh" aria-hidden="true"></div>
          <div class="hero-laser-grid" aria-hidden="true"></div>

          <div class="hero-content">
            <span class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span> <span data-i18n="hero_badge">Indie Arcade &amp; Chaos Studio</span></span>
            <h1>
              <span class="kinetic-drop-title" data-kinetic="true" data-i18n="hero_title_pre">Playful Games &amp; Chaotic Apps Crafted by</span>
              <span class="glitch-word scramble-brand notranslate" translate="no" data-text="Fapesoft" data-scramble="Fapesoft" id="heroGlitch">Fapesoft</span>
            </h1>
            <p class="hero-lead" data-i18n="hero_lead">Founded by Francesco Pelanda in Italy &mdash; crafting viral party games, mind-bending puzzles, savage AI roasts, hilarious soundboards, and zero-boring utilities for Android &amp; iOS.</p>

            <div class="hero-actions">
              <a href="#spotlight" class="btn btn-primary" data-i18n="hero_explore">Try Live Previews</a>
              <a href="{esc(studio['play_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-play notranslate" translate="no">
                {SVG_PLAY}<span>Google Play ({gp_total})</span>
              </a>
              <a href="{esc(studio['app_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-ios notranslate" translate="no">
                {SVG_APPLE}<span>App Store ({ios_total})</span>
              </a>
            </div>

            <div class="hero-arcade-bar">
              <button type="button" id="chaosBtn" class="btn btn-chaos notranslate" translate="no">
                <span>&#9888;&#65039; DO NOT PRESS</span>
                <span class="chaos-count-badge" id="chaosCount">0</span>
              </button>
              <span class="combo-meter notranslate" id="comboMeter" translate="no">COMBO x2</span>
              <button type="button" id="slotOpenBtn" class="btn btn-slot notranslate" translate="no">
                <span>&#127920; FEELING LUCKY? SPIN AN APP</span>
              </button>
            </div>

            <div class="hero-stats">
              <div class="stat-item">
                <span class="stat-value notranslate" translate="no" data-count-to="{counts['total_unique']}">{counts['total_unique']}</span>
                <span class="stat-label" data-i18n="stat_apps">Live Apps &amp; Games</span>
              </div>
              <div class="stat-item">
                <span class="stat-value notranslate" translate="no" data-count-to="2">2</span>
                <span class="stat-label" data-i18n="stat_eco">Major Ecosystems (Android &amp; iOS)</span>
              </div>
              <div class="stat-item">
                <span class="stat-value gradient-text" data-i18n="stat_free_val">Free</span>
                <span class="stat-label" data-i18n="stat_free">Instant Play Experiences</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

{render_hazard_ticker(counts['total_unique'])}

{render_marquee(apps)}

{render_spotlight_section(apps)}

    <section class="section" id="catalog">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 class="kinetic-drop-title" data-kinetic="true" data-i18n="cat_title">Complete App &amp; Game Catalog</h2>
            <p data-i18n="cat_sub">Automatically synced with our official Google Play developer profiles and Apple App Store catalog.</p>
          </div>
          <a href="/app/" class="btn btn-secondary btn-sm" data-i18n="cat_full_btn">Open Full Catalog &rarr;</a>
        </div>

{render_filter_toolbar(len(apps))}

        <div class="apps-grid">
{cards_html}
        </div>
        <div class="empty-state" id="emptyState">
          <p data-i18n="empty_state">No apps match your current filter or search. Try selecting All or clearing your search query.</p>
        </div>
      </div>
    </section>

    <section class="section" id="about">
      <div class="container">
        <div class="about-grid">
          <div class="about-card">
            <span class="eyebrow" data-i18n="about_badge">About Fapesoft</span>
            <h2 class="kinetic-drop-title" data-kinetic="true" data-i18n="about_title">Built for fun, speed, and everyday usefulness</h2>
            <p><span class="notranslate" translate="no">Fapesoft</span> is an independent mobile studio led by <strong class="notranslate" translate="no">Francesco Pelanda</strong> in Italy. What started as a passion for building creative worlds and playful mobile experiments has grown into a {counts['total_unique']}-app catalog spanning party games, brain teasers, AI entertainment, soundboards, and lightweight utilities.</p>
            <p>Every experience is crafted to feel instant, clean, and memorable &mdash; whether you&rsquo;re challenging friends in <em>Yes or No</em>, <em>Never Done</em>, and <em>Are you a banana?</em>, flexing logic in <em>Brainliant</em> and <em>100IQ</em>, having a laugh with <em>Aura Scan</em> and <em>Fart Sounds</em>, or staying organized with <em>Weight Loss Tracker +</em> and <em>Do-it easily</em>.</p>
            <div style="margin-top: 22px; display: flex; flex-wrap: wrap; gap: 10px;">
              <a href="/contact/" class="btn btn-secondary" data-i18n="about_btn_contact">Get in Touch</a>
              <a href="/privacy-policy/" class="btn btn-secondary" data-i18n="about_btn_privacy">Privacy &amp; Safety</a>
            </div>
          </div>

          <div class="pillars">
            <div class="pillar-item">
              <h3>Party Games &amp; Brain Teasers</h3>
              <p>Social dilemmas, viral quizzes, and IQ challenges built for quick sessions solo or with friends.</p>
            </div>
            <div class="pillar-item">
              <h3>Creative AI &amp; Soundboards</h3>
              <p>Playful AI-powered roasts, daily quotes, and iconic sound effects designed purely to spark laughs.</p>
            </div>
            <div class="pillar-item">
              <h3>Clean Everyday Utilities</h3>
              <p>Fast QR scanners, link wallets, countdown timers, trackers, and checklists with zero bloat.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

{LIGHTBOX_MODAL_HTML}
{SLOT_MODAL_HTML}"""

    html_out = render_layout(
        title="Fapesoft",
        meta_desc="Fapesoft is an indie arcade mobile app and game studio by Francesco Pelanda. Play live app previews and discover our 29 Android & iOS games and utilities.",
        canonical_path="/",
        active_nav="home",
        body_html=body,
        studio=studio,
        extra_body_end=render_embedded_apps_json(apps),
    )
    write_page("index.html", html_out)


def build_catalog_page(apps: list[dict[str, Any]], studio: dict[str, Any]) -> None:
    cards_html = "\n".join(render_app_card(a) for a in apps)
    body = f"""    <section class="page-banner">
      <div class="container">
        <span class="eyebrow"><span class="pulse-dot" aria-hidden="true"></span> Official Store Catalog</span>
        <h1 class="kinetic-drop-title" data-kinetic="true" data-i18n="cat_title">Complete App &amp; Game Catalog</h1>
        <p data-i18n="cat_sub">Automatically synced with our official Google Play developer profiles and Apple App Store catalog.</p>
      </div>
    </section>

    <section class="section" style="padding-top: 12px;">
      <div class="container">
{render_filter_toolbar(len(apps))}

        <div class="apps-grid">
{cards_html}
        </div>
        <div class="empty-state" id="emptyState">
          <p data-i18n="empty_state">No apps match your current filter or search. Try selecting All or clearing your search query.</p>
        </div>
      </div>
    </section>"""

    html_out = render_layout(
        title="Apps & Games",
        meta_desc="Explore all live Fapesoft mobile apps and games available on Google Play and the Apple App Store.",
        canonical_path="/app/",
        active_nav="apps",
        body_html=body,
        studio=studio,
        extra_body_end=render_embedded_apps_json(apps),
    )
    write_page("app/index.html", html_out)


def format_description_html(desc: str) -> str:
    if not desc:
        return "<p>Discover this app on the official store.</p>"
    blocks = [b.strip() for b in desc.split("\n\n") if b.strip()]
    return "\n".join(f"<p>{esc(b)}</p>" for b in blocks)


def select_related_apps(
    current: dict[str, Any], all_apps: list[dict[str, Any]], limit: int = 4
) -> list[dict[str, Any]]:
    others = [a for a in all_apps if a["slug"] != current["slug"]]
    same_cat = [a for a in others if a.get("category") == current.get("category")]
    same_group = [
        a
        for a in others
        if a.get("filter_group") == current.get("filter_group") and a not in same_cat
    ]
    rest = [a for a in others if a not in same_cat and a not in same_group]
    return (same_cat + same_group + rest)[:limit]


def build_app_detail_page(
    app: dict[str, Any], all_apps: list[dict[str, Any]], studio: dict[str, Any]
) -> None:
    slug = app["slug"]
    platforms = app.get("platforms", [])

    ctas = []
    if app.get("play_store_url"):
        ctas.append(
            f'<a href="{esc(app["play_store_url"])}" target="_blank" rel="noopener noreferrer" '
            f'class="btn btn-store btn-store-play">{SVG_PLAY}<span data-i18n="btn_play">Get it on Google Play</span></a>'
        )
    if app.get("app_store_url"):
        ctas.append(
            f'<a href="{esc(app["app_store_url"])}" target="_blank" rel="noopener noreferrer" '
            f'class="btn btn-store btn-store-ios">{SVG_APPLE}<span data-i18n="btn_ios">Download on App Store</span></a>'
        )

    bespoke = render_bespoke_preview(slug)
    preview_block = ""
    if bespoke:
        preview_block = f"""      <section class="detail-preview-wrap" aria-label="Interactive live preview">
        <div class="detail-preview-head">
          <h2>&#127918; Try {esc(app['title'])} Live</h2>
          <span class="badge badge-android notranslate" translate="no">PLAYABLE WEB PREVIEW</span>
        </div>
{bespoke}
      </section>"""

    screenshots = app.get("screenshots", [])
    gallery_html = ""
    if screenshots:
        items = "\n".join(
            f'            <div class="screenshot-item">'
            f'<img src="{esc(s)}" data-full-src="{esc(s)}" alt="{esc(app["title"])} screenshot {idx}" loading="lazy" decoding="async" draggable="false" />'
            f"</div>"
            for idx, s in enumerate(screenshots, 1)
        )
        gallery_html = f"""      <section class="gallery-section" aria-label="App screenshots">
        <div class="gallery-header">
          <h2 data-i18n="detail_screenshots">Screenshots</h2>
          <span class="gallery-hint" data-i18n="detail_hint">Drag to scroll &middot; Click any screenshot to zoom</span>
          <div class="gallery-controls">
            <button type="button" class="gallery-nav-btn" id="galleryPrev" aria-label="Previous screenshots">&larr;</button>
            <button type="button" class="gallery-nav-btn" id="galleryNext" aria-label="Next screenshots">&rarr;</button>
          </div>
        </div>
        <div class="screenshot-track" id="screenshotTrack" data-gallery-title="{esc(app['title'])}">
{items}
        </div>
      </section>"""

    info_rows: list[tuple[str, str, bool]] = [
        ("Developer", "Fapesoft (Francesco Pelanda)", True),
        ("Category", app.get("category", "App"), False),
        ("Platforms", " & ".join("Android" if p == "android" else "iOS" for p in platforms), True),
        ("Price", "Free" if app.get("free", True) else str(app.get("price")), False),
    ]
    if app.get("installs"):
        info_rows.append(("Google Play Installs", app["installs"], True))
    if app.get("rating"):
        info_rows.append(("Store Rating", f"{app['rating']:.2f} / 5.0", True))
    if app.get("package_id"):
        info_rows.append(("Android Package", app["package_id"], True))
    if app.get("ios_id"):
        info_rows.append(("App Store ID", app["ios_id"], True))

    info_list_html = "\n".join(
        f'            <li><span class="info-label">{esc(k)}</span>'
        f'<span class="info-value{" notranslate" if no_tr else ""}"{" translate=\"no\"" if no_tr else ""}>{esc(v)}</span></li>'
        for k, v, no_tr in info_rows
    )

    privacy_url = app.get("privacy_url") or "/privacy-policy/"
    terms_url = app.get("terms_url") or "/terms-conditions/"

    related = select_related_apps(app, all_apps, limit=4)
    related_cards = "\n".join(render_app_card(r) for r in related)

    body = f"""    <div class="container" style="padding-bottom: 64px;">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="/" data-i18n="nav_home">Home</a> <span>/</span>
        <a href="/app/" data-i18n="nav_apps">Apps</a> <span>/</span>
        <span>{esc(app['title'])}</span>
      </nav>

      <section class="app-hero-detail">
        <img src="{esc(app['icon'])}" alt="{esc(app['title'])} icon" class="app-hero-icon" width="112" height="112" decoding="async" draggable="false" />
        <div class="app-hero-info">
          <div class="badges-row" style="margin-bottom: 10px;">{render_badges(app, include_count=True)}</div>
          <h1 class="kinetic-drop-title" data-kinetic="true">{esc(app['title'])}</h1>
          <p class="app-hero-sub">{esc(app.get('short_description', ''))}</p>
          <div class="store-cta-row">
            {''.join(ctas)}
          </div>
        </div>
      </section>

{preview_block}

{gallery_html}

      <div class="detail-layout">
        <section class="detail-card">
          <h2 data-i18n="detail_about">About this app</h2>
          <div class="app-full-desc">
            {format_description_html(app.get('description', ''))}
          </div>
        </section>

        <aside class="detail-card">
          <h2 data-i18n="detail_info">App Details</h2>
          <ul class="info-list">
{info_list_html}
          </ul>

          <div class="legal-quick-links">
            <a href="{esc(privacy_url)}" class="btn btn-secondary btn-sm">Privacy Policy</a>
            <a href="{esc(terms_url)}" class="btn btn-secondary btn-sm">Terms &amp; Conditions</a>
            <a href="/data-delete/" class="btn btn-secondary btn-sm">Request Data Deletion</a>
            <a href="/account-delete/" class="btn btn-secondary btn-sm">Request Account Deletion</a>
          </div>
        </aside>
      </div>

      <section class="related-section" aria-label="More from Fapesoft">
        <div class="section-header">
          <div>
            <h2 data-i18n="detail_more">More from Fapesoft</h2>
            <p data-i18n="detail_more_sub">Explore similar games and apps from our studio catalog.</p>
          </div>
          <a href="/app/" class="btn btn-secondary btn-sm">View All {len(all_apps)} Apps &rarr;</a>
        </div>
        <div class="apps-grid">
{related_cards}
        </div>
      </section>
    </div>

{LIGHTBOX_MODAL_HTML}"""

    og_img = screenshots[0] if screenshots else app["icon"]
    html_out = render_layout(
        title=app["title"],
        meta_desc=app.get("short_description") or f"{app['title']} by Fapesoft.",
        canonical_path=f"/app/{slug}/",
        active_nav="apps",
        body_html=body,
        studio=studio,
        og_image=og_img,
    )
    write_page(f"app/{slug}/index.html", html_out)


def build_contact_page(studio: dict[str, Any]) -> None:
    email = studio["email"]
    gp_secondary = studio.get(
        "play_store_secondary_url",
        "https://play.google.com/store/apps/dev?id=5058925095315741358",
    )
    body = f"""    <section class="page-banner">
      <div class="container">
        <span class="eyebrow">Support &amp; Inquiries</span>
        <h1>Contact <span class="notranslate" translate="no">Fapesoft</span></h1>
        <p>Have feedback, bug reports, business inquiries, or privacy questions about any Fapesoft app or game? We&rsquo;d love to hear from you.</p>
      </div>
    </section>

    <section class="section" style="padding-top: 12px;">
      <div class="container">
        <div class="contact-grid">
          <div class="contact-card">
            <h2>Official Email</h2>
            <p>For app support, feedback, press, or legal inquiries, write directly to <span class="notranslate" translate="no">Francesco Pelanda / Fapesoft</span>:</p>
            <p><a href="mailto:{esc(email)}" class="notranslate" translate="no" style="font-size: 1.05rem; font-weight: 700;">{esc(email)}</a></p>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: auto; padding-top: 8px;">
              <a href="mailto:{esc(email)}" class="btn btn-primary btn-sm">Send Email</a>
              <button type="button" id="copyEmailBtn" data-email="{esc(email)}" class="btn btn-secondary btn-sm">Copy Email</button>
            </div>
          </div>

          <div class="contact-card">
            <h2>Account &amp; Data Requests</h2>
            <p>Manage your privacy rights directly via our dedicated self-service request forms:</p>
            <div style="display: grid; gap: 9px; margin-top: 6px;">
              <a href="/account-delete/" class="btn btn-secondary btn-sm">Request Account Deletion</a>
              <a href="/data-delete/" class="btn btn-secondary btn-sm">Request Data Deletion</a>
              <a href="/newsletter-delete/" class="btn btn-secondary btn-sm">Unsubscribe Newsletter</a>
            </div>
          </div>

          <div class="contact-card">
            <h2>Official Store Profiles</h2>
            <p>Download all live Fapesoft apps and leave reviews directly on Google Play and the Apple App Store:</p>
            <div style="display: grid; gap: 9px; margin-top: 6px;">
              <a href="{esc(studio['play_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-play btn-sm notranslate" translate="no">{SVG_PLAY}<span>Google Play — Fapesoft</span></a>
              <a href="{esc(gp_secondary)}" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-play btn-sm notranslate" translate="no">{SVG_PLAY}<span>Google Play — Sounds Studio</span></a>
              <a href="{esc(studio['app_store_developer_url'])}" target="_blank" rel="noopener noreferrer" class="btn btn-store btn-store-ios btn-sm notranslate" translate="no">{SVG_APPLE}<span>Apple App Store Profile</span></a>
            </div>
          </div>
        </div>
      </div>
    </section>"""

    html_out = render_layout(
        title="Contact",
        meta_desc="Contact Fapesoft (Francesco Pelanda) for app support, feedback, or privacy and data deletion requests.",
        canonical_path="/contact/",
        active_nav="contact",
        body_html=body,
        studio=studio,
    )
    write_page("contact/index.html", html_out)


def build_legal_page(
    *,
    dir_name: str,
    title: str,
    eyebrow: str,
    meta_desc: str,
    inner_html: str,
    studio: dict[str, Any],
) -> None:
    body = f"""    <section class="page-banner">
      <div class="container" style="max-width: 880px;">
        <span class="eyebrow">{esc(eyebrow)}</span>
        <h1>{esc(title)}</h1>
      </div>
    </section>

    <div class="container">
      <article class="legal-container legal-content">
{inner_html}
      </article>
    </div>"""

    html_out = render_layout(
        title=title,
        meta_desc=meta_desc,
        canonical_path=f"/{dir_name}/",
        active_nav="privacy",
        body_html=body,
        studio=studio,
    )
    write_page(f"{dir_name}/index.html", html_out)


def build_netlify_form_page(spec: dict[str, Any], studio: dict[str, Any]) -> None:
    fields_html = []
    for f in spec["fields"]:
        cls = "form-group" if f.get("half") else "form-group full"
        req = " required" if f.get("required") else ""
        if f["type"] == "textarea":
            control = (
                f'<textarea name="{esc(f["name"])}" id="{esc(f["id"])}" '
                f'placeholder="{esc(f["placeholder"])}" rows="6"{req}></textarea>'
            )
        else:
            control = (
                f'<input type="{esc(f["type"])}" name="{esc(f["name"])}" id="{esc(f["id"])}" '
                f'placeholder="{esc(f["placeholder"])}"{req} />'
            )
        fields_html.append(
            f"""          <div class="{cls}">
            <label for="{esc(f['id'])}">{esc(f['label'])}</label>
            {control}
          </div>"""
        )

    form_name = spec["form_name"]
    body = f"""    <section class="page-banner">
      <div class="container" style="max-width: 880px;">
        <span class="eyebrow">{esc(spec['eyebrow'])}</span>
        <h1>{esc(spec['title'])}</h1>
      </div>
    </section>

    <div class="container">
      <article class="legal-container legal-content">
{spec['intro_html']}

        <form name="{esc(form_name)}" method="POST" data-netlify="true" netlify-honeypot="bot-field" class="studio-form">
          <input type="hidden" name="form-name" value="{esc(form_name)}" />
          <p style="display: none;">
            <label>Don&rsquo;t fill this out if you&rsquo;re human: <input name="bot-field" /></label>
          </p>
          <div class="form-grid">
{chr(10).join(fields_html)}
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">{esc(spec['submit_label'])}</button>
          </div>
        </form>

        <div id="formStatus" class="form-status" role="status" aria-live="polite"></div>
      </article>
    </div>"""

    html_out = render_layout(
        title=spec["title"],
        meta_desc=spec["meta_desc"],
        canonical_path=f"/{spec['dir']}/",
        active_nav="privacy",
        body_html=body,
        studio=studio,
    )
    write_page(f"{spec['dir']}/index.html", html_out)


def build_404_page(studio: dict[str, Any]) -> None:
    body = """    <section class="error-wrap">
      <p class="error-code gradient-text notranslate" translate="no">404</p>
      <h1>Page not found</h1>
      <p>The page you are looking for may have been moved, renamed, or is no longer available. Explore our live Android &amp; iOS catalog below.</p>
      <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
        <a href="/" class="btn btn-primary">Back to Home</a>
        <a href="/app/" class="btn btn-secondary">Browse All Apps</a>
      </div>
    </section>"""

    html_out = render_layout(
        title="404 Not Found",
        meta_desc="Page not found on Fapesoft.",
        canonical_path="/404.html",
        active_nav="",
        body_html=body,
        studio=studio,
    )
    write_page("404.html", html_out)


def build_sitemap(apps: list[dict[str, Any]]) -> None:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls: list[tuple[str, str]] = [("/", "1.0"), ("/app/", "0.9")]
    for a in apps:
        urls.append((f"/app/{a['slug']}/", "0.8"))
    urls.extend(
        [
            ("/contact/", "0.6"),
            ("/privacy-policy/", "0.5"),
            ("/privacy-policyv2/", "0.4"),
            ("/terms-conditions/", "0.5"),
            ("/privacy-policy-aurascan/", "0.5"),
            ("/terms-conditions-aurascan/", "0.5"),
            ("/account-delete/", "0.5"),
            ("/data-delete/", "0.5"),
            ("/newsletter-delete/", "0.4"),
        ]
    )
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path, prio in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{SITE_URL}{path}</loc>")
        lines.append(f"    <lastmod>{today}</lastmod>")
        lines.append(f"    <priority>{prio}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    write_page("sitemap.xml", "\n".join(lines) + "\n")


def build_redirects(apps: list[dict[str, Any]], all_legacy_slugs: list[str]) -> None:
    active_slugs = {a["slug"] for a in apps}
    renamed_map: dict[str, str] = {}
    for a in apps:
        for old in a.get("legacy_slugs", []):
            if old and old != a["slug"]:
                renamed_map[old] = a["slug"]

    lines = [
        "# Fapesoft Netlify Redirects & Access Rules",
        "",
        "# Block public web access to internal studio scripts & metadata (forced 404!)",
        "/_studio/* /404.html 404!",
        "/_studio /404.html 404!",
        "",
        "# 301 Redirects: Renamed active legacy app slugs -> clean canonical URLs",
    ]
    for old_slug, new_slug in sorted(renamed_map.items()):
        lines.append(f"/app/{old_slug} /app/{new_slug}/ 301")
        lines.append(f"/app/{old_slug}/* /app/{new_slug}/ 301")

    lines.append("")
    lines.append("# 301 Redirects: Removed legacy apps -> Home")
    removed_slugs = sorted(
        s for s in set(all_legacy_slugs) if s not in active_slugs and s not in renamed_map
    )
    for old_slug in removed_slugs:
        lines.append(f"/app/{old_slug} / 301")
        lines.append(f"/app/{old_slug}/* / 301")

    lines.extend(
        [
            "",
            "# 301 Redirects: Removed legacy Hugo blog & taxonomies -> Home",
            "/blog / 301",
            "/blog/* / 301",
            "/categories / 301",
            "/categories/* / 301",
            "/tags / 301",
            "/tags/* / 301",
            "",
        ]
    )
    write_page("_redirects", "\n".join(lines))


def main() -> None:
    if not APPS_JSON_PATH.exists():
        print(f"[ERROR] Missing {APPS_JSON_PATH}. Run _studio/sync_stores.py first.", file=sys.stderr)
        sys.exit(1)

    data = json.loads(APPS_JSON_PATH.read_text(encoding="utf-8"))
    apps = [a for a in data["apps"] if not a.get("hidden")]
    studio = data["studio"]
    counts = data["counts"]
    legacy_slugs = data.get("legacy_app_slugs", [])

    img_stats = generate_webp_thumbnails(apps)
    orig_total = img_stats["orig_icons"] + img_stats["orig_spotlight_ss"]
    opt_total = img_stats["opt_icons"] + img_stats["opt_spotlight_ss"]
    saved_pct = ((orig_total - opt_total) / orig_total * 100.0) if orig_total else 0.0
    print(
        f"[WebP] Homepage images: {orig_total / 1024 / 1024:.2f} MB HD -> "
        f"{opt_total / 1024 / 1024:.2f} MB WebP ({saved_pct:.1f}% lighter!)"
    )

    app_root = ROOT_DIR / "app"
    if app_root.exists():
        shutil.rmtree(app_root)
    app_root.mkdir(parents=True, exist_ok=True)

    build_home_page(apps, studio, counts)
    build_catalog_page(apps, studio)
    for app in apps:
        build_app_detail_page(app, apps, studio)
    build_contact_page(studio)
    build_404_page(studio)

    build_legal_page(
        dir_name="privacy-policy",
        title="Privacy Policy",
        eyebrow="Legal & Privacy (2026)",
        meta_desc="Official Fapesoft Privacy Policy (2026) for Android and iOS apps covering Google AdMob, Meta Audience Network, AppLovin, Firebase, GDPR, ATT, and data deletion.",
        inner_html=legal_content.GENERAL_PRIVACY_HTML,
        studio=studio,
    )
    build_legal_page(
        dir_name="privacy-policyv2",
        title="Privacy Policy",
        eyebrow="Legal & Privacy (2026)",
        meta_desc="Official Fapesoft Privacy Policy (2026) for Android and iOS apps covering Google AdMob, Meta Audience Network, AppLovin, Firebase, GDPR, ATT, and data deletion.",
        inner_html=legal_content.GENERAL_PRIVACY_HTML,
        studio=studio,
    )
    build_legal_page(
        dir_name="terms-conditions",
        title="Terms & Conditions",
        eyebrow="Legal Terms (2026)",
        meta_desc="Official Terms & Conditions (2026) for all Fapesoft mobile applications and games on Google Play and Apple App Store.",
        inner_html=legal_content.GENERAL_TERMS_HTML,
        studio=studio,
    )
    build_legal_page(
        dir_name="privacy-policy-aurascan",
        title="Privacy Policy — Aura Scan",
        eyebrow="App-Specific Legal Policy",
        meta_desc="Official Privacy Policy for Aura Scan: AI Roast & Prank by Fapesoft, including AI image processing disclosures.",
        inner_html=legal_content.AURASCAN_PRIVACY_HTML,
        studio=studio,
    )
    build_legal_page(
        dir_name="terms-conditions-aurascan",
        title="Terms & Conditions — Aura Scan",
        eyebrow="App-Specific Legal Terms",
        meta_desc="Official Terms & Conditions for Aura Scan: AI Roast & Prank by Fapesoft, including AI humor and user consent clauses.",
        inner_html=legal_content.AURASCAN_TERMS_HTML,
        studio=studio,
    )

    for form_spec in legal_content.NETLIFY_FORMS_PAGES:
        build_netlify_form_page(form_spec, studio)

    build_sitemap(apps)
    build_redirects(apps, legacy_slugs)

    ads_path = ROOT_DIR / "app-ads.txt"
    if ads_path.exists():
        print(f"[OK] app-ads.txt untouched ({len(ads_path.read_text(encoding='utf-8').splitlines())} lines)")

    print(
        f"[DONE] Built Phase 7 Fapesoft site "
        f"({len(apps)} app pages + core + 8 legal/form pages + sitemap + _redirects)."
    )


if __name__ == "__main__":
    main()
