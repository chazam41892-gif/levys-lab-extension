// Background service worker — opens the side panel on toolbar click,
// installs a right-click "Ask HaChazal about this" context menu, and
// handles the Ctrl+Shift+H shortcut.

const SIDE_PANEL_PATH = 'sidepanel.html';

chrome.runtime.onInstalled.addListener(() => {
  // Chrome's sidePanel API: open the side panel automatically on action click.
  // Firefox uses sidebar_action (manifest-declared) instead, so feature-detect
  // here so the extension loads cleanly in both engines.
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }

  // Right-click "Ask HaChazal" on selection.
  chrome.contextMenus.create({
    id: 'ask-hachazal-selection',
    title: 'Ask HaChazal about: %s',
    contexts: ['selection'],
  });
  chrome.contextMenus.create({
    id: 'ask-hachazal-page',
    title: 'Send entire page to HaChazal',
    contexts: ['page', 'frame'],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  await openPanelAndSend(tab.id, {
    kind: info.menuItemId === 'ask-hachazal-page' ? 'page' : 'selection',
    selection: info.selectionText || '',
    pageUrl: info.pageUrl,
  });
});

chrome.commands.onCommand.addListener(async (cmd) => {
  if (cmd !== 'send_page_to_hachazal') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    await openPanelAndSend(tab.id, { kind: 'page' });
  }
});

// One-click "send current tab + selection" to the side panel / sidebar.
async function openPanelAndSend(tabId, opts) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    // Chrome / Edge: chrome.sidePanel.open  ·  Firefox: browser.sidebarAction.open
    if (chrome.sidePanel && chrome.sidePanel.open) {
      await chrome.sidePanel.open({ tabId: tab?.id ?? tabId });
    } else if (typeof browser !== 'undefined' && browser.sidebarAction && browser.sidebarAction.open) {
      await browser.sidebarAction.open();
    }
  } catch (e) { /* already open */ }

  // Ask the content script to grab the page's main text + title.
  let payload = { url: '', title: '', selection: opts.selection || '', mainText: '' };
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: grabPageContext,
    });
    payload = { ...payload, ...result };
  } catch (e) {
    payload.error = String(e?.message || e);
  }

  // Stash it for the side panel to pick up on load.
  await chrome.storage.session.set({ pending_page_context: { ts: Date.now(), ...payload, kind: opts.kind } });

  // If the side panel is already open, tell it to refresh.
  try { chrome.runtime.sendMessage({ type: 'page-context-ready' }); } catch {}
}

// Runs in the page's content world. Returns { url, title, selection, mainText }.
function grabPageContext() {
  const selection = (window.getSelection?.()?.toString() || '').trim();
  // Heuristic main-text grab: prefer <main>, then <article>, then body.
  const mainEl =
    document.querySelector('main') ||
    document.querySelector('article') ||
    document.body;
  const clone = mainEl.cloneNode(true);
  // strip script/style/svg/nav/footer
  clone.querySelectorAll('script,style,noscript,svg,iframe,nav,footer,form').forEach((n) => n.remove());
  let text = (clone.innerText || clone.textContent || '').trim();
  // collapse whitespace runs
  text = text.replace(/[ \t]+/g, ' ').replace(/\n[ \t]*\n+/g, '\n\n');
  if (text.length > 12000) text = text.slice(0, 12000) + '\n\n[…truncated…]';
  return { url: location.href, title: document.title, selection, mainText: text };
}
