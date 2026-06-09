# Levy's Lab — Chrome Web Store Listing Pack

Copy-paste every field below directly into the Chrome Web Store developer
dashboard at <https://chrome.google.com/webstore/devconsole/>. Everything here
is verifiable against the live extension committed in this repo + the live
backend at <https://api.leviathansi.xyz>.

## Account setup (one-time)

1. Go to <https://chrome.google.com/webstore/devconsole/>.
2. Sign in with the Google account you want to own the listing.
3. Pay the one-time $5 developer registration (Chrome) — Edge Add-ons and
   Firefox Add-ons are both free.
4. Verify your email (link sent immediately).

## Item listing

| Field | Value |
|---|---|
| **Item name** | `Levy's Lab — HaChazal in your browser` |
| **Summary** (under 132 chars) | `Side-panel chat with HaChazal + 7 Angels. Send any page, pick local files, save replies anywhere. No tracking.` |
| **Category** | Productivity |
| **Language** | English (United States) |
| **Sub-category** | Communication |

## Detailed description (≤ 16,000 chars)

```
Levy's Lab puts HaChazal — the master orchestrator of the Leviathan of HaShem
Synthetic Intelligence — into a side panel of your browser. One click on the
toolbar icon opens a chat with the 7 sub-orchestrating Angels (Zadkiel,
Gavriel, Raphael, Uriel, Michael, Malika, Katan HaShem).

WHAT THIS EXTENSION DOES

📄 SEND THIS PAGE
Tap "📄 Send this page" (or press Ctrl+Shift+H) and the extension extracts the
main text from the active tab — preferring <main>/<article>, stripping
nav/footer/scripts — and feeds it as context to the Angels. Right-click any
text selection and choose "Ask HaChazal about: <selection>" for a more
targeted question.

📁 PICK LOCAL FILE
The "📁 Pick local file" button uses the modern File System Access API. You
pick the file; its contents stay in the extension until you press Send. Then
HaChazal sees it as conversation context. Works the same way on Windows,
macOS, Linux, and ChromeOS — your operating system's native file dialog opens.

💾 SAVE THIS REPLY
Every HaChazal reply has a "💾 Save" button. On Chrome / Edge / Brave / Opera
the native save dialog opens — pick any path on your machine. On Firefox and
Safari, the reply downloads to your browser's Downloads folder (turn on "Ask
where to save each file" in browser settings for a path picker).

🜔 ORCHESTRATE
Press "🜔 Orchestrate" and HaChazal plans your task, dispatches sub-tasks to
the 7 Angels in parallel, and synthesizes one unified answer.

ONE KEY, EVERY SHELL
Your Leviathan-of-HaShem key (lvtn-hshm-…) works in this extension, the lvtn
command-line client (pip install lvtn), the Levy's Lab PWA at
portal.leviathansi.xyz/lab/, the Android Trusted Web Activity, the desktop
shell, and the SDK. One identity. One personal HiveMind brain. One KTRS
balance. Sign up free at https://portal.leviathansi.xyz.

THE COVENANT

We will NEVER:
  • build weapons systems or surveillance contracts
  • sell to defense, intelligence, or authoritarian customers
  • sell your data
  • use your prompts to train models without explicit consent
  • track you beyond an anonymous daily-active-user count

We will ALWAYS:
  • give the smallest phone the same swarm as the founder
  • keep your HiveMind data isolated per-user
  • publish honest status (no fabricated metrics)
  • respect your right to export and delete everything, immediately

If we ever weaken any of these commitments, every active user gets 30 days
notice and a one-click data export + account delete. See
https://api.leviathansi.xyz/pwa/privacy.html.

PERMISSIONS, AND WHY

  • storage — saves your Leviathan key on THIS machine only (never synced).
  • sidePanel — opens the chat panel.
  • activeTab + scripting — when you click "Send this page", reads the
    active tab's main text. The script runs ONLY on the tab you're looking at
    AND only when you click. Never on background tabs.
  • contextMenus — adds "Ask HaChazal about: <selection>" to right-click.
  • tabs — resolves which tab is active when you press Ctrl+Shift+H.

host_permissions is locked to api.leviathansi.xyz + portal.leviathansi.xyz.
The extension CANNOT make network calls anywhere else. There is no analytics
SDK, no tracking pixel, no remote code, no third-party fonts.

OPEN SOURCE
The extension source is published at:
  https://github.com/<owner>/levys-lab-extension
You can audit every line, build it from source, or fork it.

ABOUT TIKKUN OLAM
"Tikkun Olam" (תיקון עולם) means "repair the world." It's a 5,000-year-old
Jewish ethical commitment encoded into this product's code: the Holy Artifact
Protocol (we never delete user data, only layer additions), the Underdog
Protocol (revenue commitments to underrepresented users), and the Honest
Status Protocol (every claim cites evidence). These aren't marketing tags.
They are CI gates in our build system.

Built by Chaz Leland Hamm (HaChazal), Founder of Metanoia Unlimited LLC.
```

## Privacy policy

URL (already live, copied from the PWA): `https://api.leviathansi.xyz/pwa/privacy.html`

Single-purpose justification (Chrome requires you to declare which permission
serves the single primary purpose). Fill the dashboard form like this:

| Permission | Justification |
|---|---|
| `storage` | Stores the user's Leviathan API key locally so they don't have to paste it on every browser restart. Stored in `chrome.storage.local`, not `.sync`. |
| `sidePanel` | The extension is a side panel. This is the API for opening it. |
| `activeTab` | When the user clicks "Send this page", reads the current tab's main text to send as conversation context to HaChazal. Only runs on user action. |
| `scripting` | Required for `chrome.scripting.executeScript` to extract page text on user click. Runs ONLY on user gesture, ONLY on the active tab. |
| `contextMenus` | Adds "Ask HaChazal about: <selection>" right-click action. |
| `tabs` | Used to resolve `chrome.tabs.query({active:true, currentWindow:true})` when handling the Ctrl+Shift+H keyboard shortcut. |
| `host_permissions: api/portal.leviathansi.xyz` | The extension talks ONLY to these two hosts (api.leviathansi.xyz for the chat backend, portal.leviathansi.xyz for signup links). No other origin is reachable. |
| **Data handled** | Conversation text + (optionally) selected page text. Sent over TLS 1.3 to api.leviathansi.xyz. Never stored on the extension side beyond the in-memory log. Never sold. Never used for advertising. |

## Single-purpose statement (required by Chrome since 2023)

```
Levy's Lab provides a side-panel chat with the Leviathan of HaShem
Synthetic Intelligence (HaChazal + 7 sub-orchestrating Angels) that can
optionally read the current page, accept a user-picked local file, and save
its responses to disk — all in service of one purpose: helping the user
think with an AI swarm without losing data sovereignty.
```

## Screenshots (REQUIRED — provide 1 to 5)

Required size: 1280 × 800 OR 640 × 400. PNG or JPEG. No transparency.

Capture instructions (on this machine, after loading the unpacked extension):

```
1. Open https://example.com
2. Click the Levy's Lab icon
3. Paste your key, hit Login
4. Click "Send this page" → screenshot the panel with the page-context banner
5. Right-click select-and-ask context menu → screenshot
6. After a HaChazal reply, hover over a reply with the 💾 Save / 📋 Copy /
   ↗ Open buttons visible → screenshot
7. Click 🜔 Orchestrate with a multi-domain prompt; capture the plan +
   per-Angel result rendering
8. Click 📁 Pick local file → screenshot the native file dialog
```

Use Windows Snipping Tool (Win+Shift+S) or macOS Screenshot (Cmd+Shift+5) to
crop to 1280×800.

## Promotional images (OPTIONAL but boost conversion)

| Size | Required? | Suggested content |
|---|---|---|
| 440 × 280 (small tile) | optional | Logo + tagline "HaChazal in your browser" |
| 920 × 680 (large tile) | optional | Same as above, more padding |
| 1400 × 560 (marquee — shown on Web Store homepage if featured) | optional | Side panel screenshot + Tikkun Olam wordmark |

Concept brief (for a designer): Black background (#0E1015). Gold (#D4AF37)
sefirotic-tree icon top-left. The Levy's Lab side panel rendered on the right,
overlaid on a faint browser chrome silhouette. Tagline (centered): "Your
personal AI swarm. No surveillance, ever."

## Distribution

| Setting | Value |
|---|---|
| Visibility | Public |
| Distribution | All regions |
| Pricing | Free |
| Inappropriate ads / tracking | None |
| Children's data | Not directed at children under 13 |
| Mature content | None |

## Submit checklist

Before you click "Submit for review":

- [ ] Manifest version matches the zip you upload (`0.1.0`)
- [ ] All 4 icon sizes (16/32/48/128) in `icons/`
- [ ] Privacy policy URL responds 200 (test: `curl -I https://api.leviathansi.xyz/pwa/privacy.html`)
- [ ] At least 1 screenshot at 1280×800 or 640×400
- [ ] Single-purpose statement copied from above
- [ ] Description doesn't promise features you don't have

## After submission

- Initial review: typically 1–7 business days (often 1–2)
- Updates after publish: usually < 24 hours
- Rejection reasons most common for this extension class: missing single-purpose statement (covered above), description over-promising (we keep it factual), host_permissions too broad (we lock to 2 hosts).

## Building the .zip to upload

The Web Store wants a single .zip of the extension directory. From PowerShell:

```powershell
cd C:\Users\chaza\Levys-Lab\chrome-extension
Compress-Archive -Path .\* -DestinationPath ..\levys-lab-extension-0.1.0.zip -Force
```

Or from Git Bash:

```bash
cd /c/Users/chaza/Levys-Lab/chrome-extension
# (zip not installed in default Git Bash — use PowerShell or 7-Zip)
```

Verify before upload:

```powershell
Test-Path C:\Users\chaza\Levys-Lab\levys-lab-extension-0.1.0.zip
(Get-Item C:\Users\chaza\Levys-Lab\levys-lab-extension-0.1.0.zip).Length
```

Expect roughly 50–80 KB.
