/**
 * Remember last-read article in localStorage and surface it on the home page.
 */
(function () {
  const KEY = 'investing-reader:last';
  const path = window.location.pathname;

  function isArticlePath(p) {
    if (!p || p === '/' || p.endsWith('/index.html')) return false;
    // stage index pages end with /01-xxx/ etc. still useful to remember
    return true;
  }

  function save() {
    if (!isArticlePath(path)) return;
    // ignore pure home
    const normalized = path.replace(/index\.html$/, '');
    if (normalized === '/' || normalized === '') return;

    const title =
      document.querySelector('h1')?.textContent?.trim() ||
      document.title.replace(/\s+[·|].*$/, '').trim() ||
      normalized;

    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          path: normalized,
          title,
          ts: Date.now(),
        })
      );
    } catch (_) {
      /* private mode etc. */
    }
  }

  function renderContinue() {
    const slot = document.getElementById('continue-reading-slot');
    if (!slot) return;
    let data;
    try {
      data = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch (_) {
      data = null;
    }
    if (!data || !data.path) {
      slot.textContent = '还没有阅读记录。从上方路径卡片挑一个阶段开始即可。';
      return;
    }
    const when = data.ts ? new Date(data.ts).toLocaleString() : '';
    slot.innerHTML =
      '<div id="continue-reading-card">' +
      '<div style="opacity:.8;font-size:.9rem;margin-bottom:.35rem">上次阅读' +
      (when ? ' · ' + when : '') +
      '</div>' +
      '<a href="' +
      data.path +
      '">' +
      (data.title || data.path) +
      '</a>' +
      '</div>';
  }

  save();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderContinue);
  } else {
    renderContinue();
  }
})();
