// Side-panel chat for Levy's Lab.
// - Persistent key in chrome.storage.local (NOT chrome.storage.sync — keys stay on-device).
// - Sends to api.leviathansi.xyz/api/llm/{chat,orchestrate,me,browse}.
// - "Send this page" pulls main text from the active tab via background.js.
// - "Pick local file" uses the File System Access API (works in Chrome MV3 popups
//   IFF user is the one initiating). Reads file → injects as context for HaChazal.
//   No SaaS sees the file unless the user explicitly sends it.

const BASE = 'https://api.leviathansi.xyz';
const KEYK = 'lvtn_key';

const $ = (id) => document.getElementById(id);

let conversation = []; // [{role, content}]
let pendingContext = null; // {kind, source, text, url?, title?}

// ── storage helpers ─────────────────────────────────────────────────────────
async function getKey() {
  const r = await chrome.storage.local.get(KEYK);
  return r[KEYK] || '';
}
async function setKey(k) {
  await chrome.storage.local.set({ [KEYK]: k });
}
async function clearKey() {
  await chrome.storage.local.remove(KEYK);
}

// ── API wrapper ─────────────────────────────────────────────────────────────
async function api(path, body, method = 'POST') {
  const key = await getKey();
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers['X-Leviathan-Key'] = key;
  try {
    const res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    let data = null;
    try { data = await res.json(); } catch {}
    return { ok: res.ok, status: res.status, data, error: res.ok ? null : (data?.detail || `HTTP ${res.status}`) };
  } catch (e) {
    return { ok: false, status: 0, data: null, error: 'Can\'t reach api.leviathansi.xyz — check internet.' };
  }
}

// ── UI helpers ──────────────────────────────────────────────────────────────
function addMsg(who, klass, text) {
  const log = $('log');
  const div = document.createElement('div');
  div.className = `msg ${klass}`;
  div.innerHTML = `<div class="who">${who}</div><div class="tx"></div>`;
  div.querySelector('.tx').textContent = text;
  // Add Save / Copy actions on HaChazal replies (assistant class).
  if (klass === 'assistant') {
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:6px;margin-top:6px;font-size:11px';
    actions.innerHTML = `
      <button class="ghost saveBtn" title="Save this reply to your computer (Win/Mac/Linux)">💾 Save</button>
      <button class="ghost copyBtn">📋 Copy</button>
      <button class="ghost openBtn" title="Open in new tab">↗ Open</button>`;
    actions.querySelectorAll('button').forEach(b => b.style.cssText += ';padding:3px 7px;font-size:10px');
    actions.querySelector('.saveBtn').onclick = () => saveReplyToDisk(div.querySelector('.tx').textContent);
    actions.querySelector('.copyBtn').onclick = () => navigator.clipboard.writeText(div.querySelector('.tx').textContent);
    actions.querySelector('.openBtn').onclick = () => {
      const blob = new Blob([div.querySelector('.tx').textContent], { type: 'text/markdown' });
      window.open(URL.createObjectURL(blob), '_blank');
    };
    div.appendChild(actions);
  }
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
  return div.querySelector('.tx');
}

// Cross-platform save. Two paths:
//   1. File System Access API (Chrome/Edge/Brave/Opera/ChromeOS) — opens the
//      native save dialog and writes to ANY user-chosen path.
//   2. Anchor + download attribute (Firefox/Safari and any browser missing
//      showSaveFilePicker) — files land in the browser's default Downloads
//      folder, but the user can choose if they have "Always ask where to save"
//      turned on (Settings → Downloads).
// One code path, no UX cliff.
async function saveReplyToDisk(text) {
  const firstLine = (text.split('\n').find((l) => l.trim()) || 'HaChazal-reply').trim();
  const slug = firstLine.replace(/[#*`]+/g, '').replace(/[^\w\- ]+/g, '').trim()
               .replace(/\s+/g, '-').slice(0, 60) || 'HaChazal-reply';
  const filename = `${slug}.md`;

  // Tier 1 — native save dialog (Chromium family, with full path choice)
  if (typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: filename,
        types: [
          { description: 'Markdown',   accept: { 'text/markdown':    ['.md'] } },
          { description: 'Plain text', accept: { 'text/plain':       ['.txt'] } },
          { description: 'HTML',       accept: { 'text/html':        ['.html'] } },
          { description: 'JSON',       accept: { 'application/json': ['.json'] } },
        ],
      });
      const w = await handle.createWritable();
      await w.write(text);
      await w.close();
      addMsg('system', 'assistant', `✓ saved to ${handle.name}`);
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return;
      // fall through to anchor fallback if the picker hard-fails (rare)
      console.warn('showSaveFilePicker failed — falling back to <a download>:', e);
    }
  }

  // Tier 2 — anchor + download attr (Firefox, Safari, anything older)
  // Goes to the browser's Downloads folder; user can pre-set "ask where" in browser settings.
  try {
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    addMsg('system', 'assistant',
      `✓ downloaded ${filename} to your Downloads folder. ` +
      `(Tip: in Firefox/Safari, enable "Ask me where to save each file" in browser settings for a path picker.)`);
  } catch (e) {
    addMsg('system', 'assistant', `Save failed: ${e?.message || e}`);
  }
}

function showContextBanner() {
  const box = $('contextBox');
  if (!pendingContext) { box.innerHTML = ''; return; }
  const c = pendingContext;
  const label = c.kind === 'page' ? `🌐 ${c.title || c.url}` :
                c.kind === 'selection' ? '✂️ Selection' :
                c.kind === 'file' ? `📄 ${c.source}` : 'Context';
  const preview = (c.text || '').slice(0, 80).replace(/\s+/g, ' ');
  box.innerHTML = `<div class="context-banner"><span class="clear" id="ctxClear">×</span>
    <b>${label}</b> (${(c.text||'').length} chars)<br>${preview}…</div>`;
  document.getElementById('ctxClear').onclick = () => { pendingContext = null; showContextBanner(); };
}

async function refreshBalance() {
  const r = await api('/api/llm/me', null, 'GET');
  if (r.ok) $('bal').textContent = `$${r.data.balance_usd} KTRS`;
  else if (r.status === 401 || r.status === 403) showGate();
}

function showApp() { $('gate').classList.add('hide'); $('chat').classList.remove('hide'); refreshBalance(); }
function showGate() { $('chat').classList.add('hide'); $('gate').classList.remove('hide'); }

// ── login / logout ──────────────────────────────────────────────────────────
$('loginBtn').onclick = async () => {
  const k = $('key').value.trim();
  if (!k) return;
  await setKey(k);
  const r = await api('/api/llm/me', null, 'GET');
  if (r.ok) showApp();
  else { addMsg('system', 'assistant', 'Key rejected — check it.'); await clearKey(); }
};
$('logoutBtn').onclick = async () => { await clearKey(); conversation = []; $('log').innerHTML = ''; showGate(); };

// ── "Send this page" — pulls context from background.js via storage.session ─
$('sendPage').onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) return;
  // Inject the page-grabber and get back {url, title, selection, mainText}
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      const sel = (window.getSelection?.()?.toString() || '').trim();
      const main = document.querySelector('main') || document.querySelector('article') || document.body;
      const c = main.cloneNode(true);
      c.querySelectorAll('script,style,noscript,svg,iframe,nav,footer,form').forEach((n) => n.remove());
      let t = (c.innerText || c.textContent || '').trim().replace(/[ \t]+/g, ' ').replace(/\n[ \t]*\n+/g, '\n\n');
      if (t.length > 12000) t = t.slice(0, 12000) + '\n\n[…truncated…]';
      return { url: location.href, title: document.title, selection: sel, mainText: t };
    },
  });
  pendingContext = {
    kind: result.selection ? 'selection' : 'page',
    source: result.url,
    url: result.url,
    title: result.title,
    text: result.selection || result.mainText,
  };
  showContextBanner();
  $('prompt').focus();
};

// ── "Pick local file" — File System Access API (the File Explorer answer) ──
$('pickFile').onclick = async () => {
  try {
    const [handle] = await window.showOpenFilePicker({ multiple: false });
    const file = await handle.getFile();
    if (file.size > 4 * 1024 * 1024) {
      addMsg('system', 'assistant', `File too large (${file.size} bytes; cap 4 MB).`);
      return;
    }
    const text = await file.text();
    pendingContext = { kind: 'file', source: file.name, text };
    showContextBanner();
    $('prompt').focus();
  } catch (e) {
    if (e?.name !== 'AbortError') addMsg('system', 'assistant', `File pick failed: ${e?.message || e}`);
  }
};

// ── Send / Orchestrate ──────────────────────────────────────────────────────
async function doSend(orchestrate = false) {
  const p = $('prompt').value.trim();
  if (!p && !pendingContext) return;
  const userMsg = composeUserMessage(p, pendingContext);
  addMsg('You', 'you', p || '(empty prompt — context only)');
  $('prompt').value = '';
  const ph = addMsg('HaChazal', 'assistant', orchestrate ? '🜔 orchestrating…' : 'thinking…');
  conversation.push({ role: 'user', content: userMsg });

  const endpoint = orchestrate ? '/api/llm/orchestrate' : '/api/llm/chat';
  const body = orchestrate
    ? { messages: [{ role: 'user', content: userMsg }] }
    : { messages: conversation };

  const r = await api(endpoint, body);
  if (!r.ok) {
    ph.innerHTML = `<span class="err">${r.error}</span>`;
    conversation.pop();
    return;
  }
  const txt = r.data.text || '(empty)';
  ph.textContent = txt;
  conversation.push({ role: 'assistant', content: txt });
  pendingContext = null;
  showContextBanner();
  refreshBalance();
}
$('send').onclick = () => doSend(false);
$('orchestrate').onclick = () => doSend(true);
$('prompt').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); doSend(false); }
});

function composeUserMessage(prompt, ctx) {
  if (!ctx) return prompt || '';
  const head = ctx.kind === 'page' ? `User shared this WEB PAGE (${ctx.url}, title: ${ctx.title || '?'}):` :
               ctx.kind === 'selection' ? `User selected this text from ${ctx.url}:` :
               ctx.kind === 'file' ? `User opened this LOCAL FILE (${ctx.source}) — they are SHARING this content with you:` :
               'Context:';
  return `${prompt || 'Read this and tell me what you find.'}\n\n--- BEGIN ${ctx.kind.toUpperCase()} CONTEXT ---\n${head}\n${ctx.text}\n--- END CONTEXT ---`;
}

// ── boot: pick up pending context from background.js, prefill if any ───────
async function boot() {
  if (await getKey()) {
    showApp();
    const stash = await chrome.storage.session.get('pending_page_context');
    if (stash.pending_page_context) {
      const ctx = stash.pending_page_context;
      pendingContext = {
        kind: ctx.selection ? 'selection' : ctx.kind || 'page',
        source: ctx.url,
        url: ctx.url,
        title: ctx.title,
        text: ctx.selection || ctx.mainText,
      };
      showContextBanner();
      await chrome.storage.session.remove('pending_page_context');
    }
  } else {
    showGate();
  }
}
boot();
chrome.runtime.onMessage.addListener((msg) => { if (msg?.type === 'page-context-ready') boot(); });
