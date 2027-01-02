/* 陳則皞個人網站手繪皮膚的小動作（2027-01-02）。原稿：workspace/drafts/20270102-個人網站換皮/工具/skin.src.js
 * 1. 開場的房間離開畫面就停（窗外的燈火不再閃），回來再動
 * 2. 後台改了按鈕或小標的字、手寫字小檔裡沒有那個字：發現了才去載完整的手寫字（平常不載）
 * 沒載皮膚檔（skin.css 被拿掉）時什麼都不做。頁面原本的程式一行沒動。 */
(function () {
  if (getComputedStyle(document.documentElement).getPropertyValue('--sk-on').trim() !== '1') return;
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('sk-off', !e.isIntersecting); });
    }, { rootMargin: '40px 0px' });
    document.querySelectorAll('.sk-scene').forEach(function (el) { seen.observe(el); });
  }
  var have = window.SKH_HAVE || '', asked = false;
  var SEL = '.social,.abtn__key,.btn,.mail__t,.spotify__t,.video__t,.label,.item__t,.about h2,.bar__r';
  function missing() {
    var els = document.querySelectorAll(SEL);
    for (var k = 0; k < els.length; k++) {
      if (els[k].closest('[hidden]')) continue;
      var t = '', ns = els[k].childNodes;
      for (var n = 0; n < ns.length; n++) if (ns[n].nodeType === 3 || (ns[n].nodeType === 1 && ns[n].tagName !== 'SMALL')) t += ns[n].textContent;   // 按鈕裡的小字說明是黑體，不算
      for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); if (c > 0x2E7F && c < 0xD800 && have.indexOf(t[i]) < 0) { window.SKH_MISS = t[i]; return true; } }
    }
    return false;
  }
  function patch() {
    if (asked || !have || !missing()) return;
    asked = true;
    var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=LXGW+Marker+Gothic&display=swap';
    document.head.appendChild(l);
  }
  var w = document.getElementById('wrap');
  if (w && w.dataset.ready !== '1' && 'MutationObserver' in window) {
    new MutationObserver(function (m, ob) { if (w.dataset.ready === '1') { ob.disconnect(); patch(); } }).observe(w, { attributes: true, attributeFilter: ['data-ready'] });
  } else patch();
})();
