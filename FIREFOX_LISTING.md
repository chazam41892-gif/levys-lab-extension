# Levy's Lab — Firefox Add-ons (AMO) Listing Pack

Upload portal: **<https://addons.mozilla.org/developers/addon/submit/>**
Submission fee: **Free**.
Review time: **automated within minutes for most extensions**; full human review (if triggered) **1–10 days**.

Upload package: `dist/levys-lab-extension-firefox-0.1.0.zip` — the **Firefox-specific** zip. Built via `python build-zips.py`. Key differences from the Chrome zip:

- `sidePanel` permission **removed** (Firefox rejects it as invalid)
- `side_panel` key **removed** (Chrome-specific API; Firefox uses `sidebar_action`)
- `sidebar_action` key **present** (Firefox's actual sidebar mechanism)
- `background.scripts` added alongside `background.service_worker` (Firefox MV3 falls back to scripts)
- `browser_specific_settings.gecko.data_collection_permissions: {required: ["none"]}` (AMO Dec-2024 policy)
- `browser_specific_settings.gecko.id: levyslab@leviathansi.xyz` (required for signed AMO publish)

## Listing fields

| Field | Value |
|---|---|
| Add-on name | `Levy's Lab` |
| Summary (250 char cap) | `HaChazal + 7 Angels in a side panel. Send any page, read/write local files, no tracking. Tikkun Olam.` |
| Categories (pick 1–2) | `Productivity` and `Privacy & Security` |
| License | Reuse repo license (MIT or "All rights reserved — Metanoia Unlimited LLC" if you prefer proprietary) |
| Tags | `ai`, `assistant`, `productivity`, `sidebar`, `privacy`, `tikkun-olam` |
| Homepage | `https://leviathansi.xyz` |
| Support URL | `https://leviathansi.xyz` |
| Support email | `hachazal418@metanoiaunlimited.com` |
| Privacy policy URL | `https://api.leviathansi.xyz/pwa/privacy.html` |

## Detailed description

Reuse the full description from `STORE_LISTING.md`. Same text works.

## Data collection disclosure (NEW: AMO Dec-2024 policy)

Mozilla requires every add-on to declare its data collection scope explicitly. Levy's Lab declares **`required: ["none"]`** in its manifest. In the AMO dashboard's "Data Collection" form, mark:

- ☐ Does NOT collect any personal data (the canonical zero-collection answer)
- Storage of the user's API key (in `chrome.storage.local`) is **on-device only** and not considered "data collection" by AMO since it never leaves the user's browser.

## Permissions (justification in AMO submission form)

Each permission gets a one-line "why":

| Permission | Why |
|---|---|
| `storage` | Saves the user's Leviathan API key locally so they don't paste it every session. Never synced to any cloud. |
| `activeTab` | Reads the current tab's main text — only when the user clicks "Send this page" or uses the keyboard shortcut. |
| `scripting` | Programmatically injects a single page-grabber function on user gesture; no persistent listeners. |
| `contextMenus` | Adds "Ask HaChazal about <selection>" and "Send entire page to HaChazal" right-click items. |
| `tabs` | Reads current tab URL + title to give HaChazal page context. |
| Host: `api.leviathansi.xyz` | Cloud backend — chat, orchestrate, browse, save endpoints. |
| Host: `portal.leviathansi.xyz` | Sign-up + identity verification. |

## Source code submission

AMO **requires** the original (pre-minified) source for any extension whose code isn't human-readable. **Levy's Lab is fully hand-written, zero minification** — the zip contents ARE the source.

If a reviewer requests the source archive separately, point to <https://github.com/chazam41892-gif/levys-lab-extension>.

## Self-distribution alternative (if AMO listing isn't a priority)

You can also distribute a **signed XPI** outside AMO by submitting through `web-ext sign` against an AMO API account:

```bash
# Get an API key + secret at https://addons.mozilla.org/developers/addon/api/key/
export WEB_EXT_API_KEY=user:1234:abcd...
export WEB_EXT_API_SECRET=xxxxx
cd C:/Users/chaza/Levys-Lab/chrome-extension
web-ext sign --source-dir=. --channel=unlisted --api-key="$WEB_EXT_API_KEY" --api-secret="$WEB_EXT_API_SECRET"
# Output: a signed .xpi file users can install directly without going through AMO listing
```

This is useful if you want to distribute via `leviathansi.xyz/extension/` instead of AMO.

## After submission

- **Automated review** (most extensions): under 10 minutes — your add-on goes public immediately.
- **Full human review** triggered when: heavy permissions, signed XPI distribution, or extension complexity threshold. 1–10 days.
- **Once approved**, your listing is at `https://addons.mozilla.org/firefox/addon/levys-lab/`.
