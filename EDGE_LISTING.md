# Levy's Lab — Microsoft Edge Add-ons Listing Pack

Upload portal: **<https://partner.microsoft.com/dashboard/microsoftedge/>**
Submission fee: **Free** (one-time identity verification).
Review time: typically **5–10 business days** (slower than Chrome Web Store).

Upload package: `dist/levys-lab-extension-chrome-0.1.0.zip` — the **Chrome zip** works for Edge as-is (same Chromium MV3 schema).

---

## Properties tab

| Field | Value |
|---|---|
| Add-on name | `Levy's Lab` |
| Short summary (132 char cap, ENFORCED — Edge truncates) | `HaChazal + 7 Angels in a side panel. Send any page, read/write local files, no tracking. Tikkun Olam.` (101 chars) |
| Category | `Productivity` |
| Pricing | Free |
| Privacy policy URL | `https://api.leviathansi.xyz/pwa/privacy.html` |
| Website | `https://leviathansi.xyz` |
| Support URL | `https://leviathansi.xyz` |
| Mature content | No |
| Languages supported | English (United States) |

## Detailed description (10,000 char cap)

Reuse the full description from `STORE_LISTING.md` (Chrome Web Store pack). Same text fits.

## Permissions justification (mandatory in Edge dashboard)

Edge surfaces a "Permissions used" panel; you'll be asked to justify each. Paste these:

| Permission | Justification |
|---|---|
| `storage` | Persists the user's Leviathan API key + UI preferences on the local device only. Never synced to Microsoft account or any third party. |
| `sidePanel` | Renders the chat UI in Edge's native side panel. The single-purpose interface of this extension. |
| `activeTab` | Reads the text of the tab the user explicitly chose to send to HaChazal. Only fires on user gesture (toolbar click, context menu, or keyboard shortcut). No background tab access. |
| `scripting` | Injects a one-shot script into the active tab to extract its main text content when the user clicks "Send this page". Not persistent, no background scripts, no listeners installed in user pages. |
| `contextMenus` | Adds two right-click items: "Ask HaChazal about: <selection>" and "Send entire page to HaChazal". User-gestured invocation only. |
| `tabs` | Reads the current tab's URL + title so HaChazal sees what page the user is asking about. |
| `host_permissions: api.leviathansi.xyz, portal.leviathansi.xyz` | The only origins this extension makes network requests to — our own backend. No third-party trackers, no analytics SDKs, no ad networks. |

## Store images required by Edge

| Asset | Size | Status |
|---|---|---|
| Logo (small) | 300×300 PNG | TODO — derive from `icons/icon-128.png` upscaled with Lanczos |
| Promotional tile | 920×680 PNG | TODO — designer brief in `STORE_LISTING.md` |
| Screenshots (1–10) | 1280×800 or 640×480 PNG | TODO — capture from PWA at api.leviathansi.xyz/pwa/ |

## After submission

1. Edge reviewers check for: malware (none), policy compliance (covenant matches), permission justification (above table).
2. You'll get an email with the verdict; common rejection reasons here would be over-broad host_permissions (we have only 2 specific hosts — safe), or missing privacy policy (we have one).
3. Approval publishes to <https://microsoftedge.microsoft.com/addons/detail/EXT_ID> automatically.

## Source-code review note (in case Microsoft requests it)

Microsoft may request the original source if the extension uses minified code. **Levy's Lab does not minify** — every file in the zip is hand-written, readable. The GitHub repo is public at <https://github.com/chazam41892-gif/levys-lab-extension>. Point reviewers there if asked.
