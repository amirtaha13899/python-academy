/* PYTHON ACADEMY — optional update check against GitHub Releases.
 * Offline-first: silently does nothing when offline or on any error. */
(function () {
  'use strict';
  var REPO = 'amirtaha13899/python-academy';
  var CURRENT = '2.2.0';

  function newer(a, b) {
    var pa = String(a).split('.').map(function (x) { return parseInt(x, 10) || 0; });
    var pb = String(b).split('.').map(function (x) { return parseInt(x, 10) || 0; });
    for (var i = 0; i < 3; i++) {
      if ((pa[i] || 0) > (pb[i] || 0)) return true;
      if ((pa[i] || 0) < (pb[i] || 0)) return false;
    }
    return false;
  }

  async function check() {
    if (!navigator.onLine) return;
    try {
      var r = await fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { cache: 'no-store' });
      if (!r.ok) return;
      var d = await r.json();
      var tag = String(d.tag_name || '').replace(/^v/i, '');
      if (!tag || !newer(tag, CURRENT)) return;
      var url = d.html_url || ('https://github.com/' + REPO + '/releases/latest');
      var N = window.Native;
      if (window.PA && typeof window.PA.toast === 'function') {
        window.PA.toast('نسخه ' + tag + ' موجود است', 'ok');
      }
      var bar = document.createElement('div');
      bar.style.cssText = 'position:fixed;bottom:16px;left:16px;right:16px;z-index:9999;background:var(--card);border:1px solid var(--brand);border-radius:12px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.3)';
      bar.innerHTML =
        '<div style="flex:1;font-size:13px"><b>نسخه ' + tag + ' موجود است</b><br><small style="color:var(--muted)">برای دانلود به صفحه انتشار بروید.</small></div>' +
        '<button id="updBtn" style="background:var(--brand);color:#fff;border:none;border-radius:8px;padding:8px 12px;font-weight:700;cursor:pointer">دانلود</button>' +
        '<button id="updClose" style="background:none;border:none;color:var(--muted);font-size:18px;cursor:pointer">×</button>';
      document.body.appendChild(bar);
      document.getElementById('updBtn').onclick = function () {
        if (N && typeof N.openUrl === 'function') N.openUrl(url);
        else window.open(url, '_blank');
      };
      document.getElementById('updClose').onclick = function () { bar.remove(); };
    } catch (e) { /* silent */ }
  }

  setTimeout(check, 4000);
})();
