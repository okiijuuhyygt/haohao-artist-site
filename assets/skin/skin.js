/* 陳則皞個人網站手繪皮膚的小動作（2027-01-02 第二版）。原稿：workspace/drafts/20270102-個人網站換皮/工具/skin.src.js
 * 1. 量上面兩條（跑馬燈＋名字列）多高，開場剛好填滿第一個畫面
 * 2. 開場離開畫面就停（燈、卡帶不再動），回來再動
 * 3. 往下滑：歌、影片、吊飾一段一段進來；自介變成「夜裡的窗釘在畫面上、日記一張張往上走」，
 *    每走一段山上的燈多亮幾盞，最後天亮。捲動照平常（不攔截），這裡只看捲到哪。系統開「減少動態」就不做，頁面照原樣。
 * 4. 後台改了按鈕或小標的字、手寫字小檔裡沒有那個字：發現了才去載完整的手寫字
 * 5. 網址加 ?sign=0 → 名字換回電腦字（給人比較用）
 * 沒載皮膚檔（skin.css 被拿掉）時什麼都不做。頁面原本的程式一行沒動。 */
(function () {
  var root = document.documentElement;
  if (getComputedStyle(root).getPropertyValue('--sk-on').trim() !== '1') return;
  if (/[?&]sign=0/.test(location.search)) root.classList.remove('skh-sign');
  /* 只量「高度」，不量位置：名字列是黏在上面的（sticky），捲下去之後它的 offsetTop 會把捲動距離算進去。
     2027-01-02 15:35 耗耗回報「滑到底之後就再也滑不到底」的根因就是這個——iPhone 網址列收起／展開會觸發 resize，
     那時人已經捲到下面，量到的「上面兩條的高度」變成幾千 px，自介那段的高度跟著暴增，頁面越滑越長。 */
  var bar = document.querySelector('.bar'), mq = document.getElementById('marquee'), lastTop = '';
  function measure() {
    if (!bar) return;
    var t = Math.round(bar.offsetHeight + (mq && !mq.hidden ? mq.offsetHeight : 0)) + 'px';
    if (t !== lastTop) { lastTop = t; root.style.setProperty('--sk-top', t); }
  }
  measure(); addEventListener('resize', measure);
  var IO = 'IntersectionObserver' in window;
  if (IO) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('sk-off', !e.isIntersecting); });
    }, { rootMargin: '40px 0px' });
    document.querySelectorAll('.sk-scene').forEach(function (el) { seen.observe(el); });
  }

  /* ── 往下滑的段落 ── */
  function story() {
    var about = document.getElementById('about'), src = document.querySelector('.sk-scene svg');
    if (!IO || matchMedia('(prefers-reduced-motion: reduce)').matches || !CSS.supports('position', 'sticky')) return;
    root.classList.add('skh-story');
    var come = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sk-in'); come.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: .08 });
    document.querySelectorAll('.wrap>.spotify,.wrap>.video,.wrap>section.blk').forEach(function (el) { come.observe(el); });
    if (!about || about.hidden || !src) return;
    var stage = document.createElement('div'); stage.className = 'sk-stage'; stage.setAttribute('aria-hidden', 'true');
    var svg = src.cloneNode(true); svg.removeAttribute('role'); svg.removeAttribute('aria-label');
    function frame() { svg.setAttribute('viewBox', innerWidth < 900 ? '790 236 500 610' : '330 170 1130 660'); }
    frame(); addEventListener('resize', frame);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); stage.appendChild(svg); about.insertBefore(stage, about.firstChild);
    seen.observe(stage);
    var cards = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('in', e.isIntersecting || e.boundingClientRect.top < 0); });
    }, { rootMargin: '0px 0px -16% 0px', threshold: .15 });
    about.querySelectorAll('#aboutBody p').forEach(function (p) { cards.observe(p); });
    var lts = [].slice.call(svg.querySelectorAll('.lt')), moon = svg.querySelector('.moon'), dawn = svg.querySelector('.dawn'), lamp = svg.querySelector('.lampglow');
    var busy = false, last = -1;
    function draw() {
      busy = false;
      var r = about.getBoundingClientRect(), v = innerHeight;
      if (r.bottom < 0 || r.top > v) return;
      var p = Math.max(0, Math.min(1, (v * .5 - r.top) / (r.height - v * .5)));
      var k = Math.round(p * 200); if (k === last) return; last = k;
      var n = 1 + Math.floor(p / .7 * 5.999);                 /* 前七成：燈一群一群亮 */
      lts.forEach(function (x, i) { x.style.opacity = i < n ? 1 : 0; });
      var d = Math.max(0, Math.min(1, (p - .78) / .2));       /* 最後兩成：天亮 */
      if (dawn) dawn.style.opacity = d * .95;
      if (lamp) lamp.style.opacity = 1 - d;
      if (moon) moon.style.transform = 'translate(' + (-26 * p) + 'px,' + (150 * p) + 'px)';
      lts.forEach(function (x, i) { if (d > .5) x.style.opacity = i % 2 ? 0 : .5; });
    }
    function ask() { if (!busy) { busy = true; requestAnimationFrame(draw); } }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
  }

  /* ── 缺字才補載完整手寫字 ── */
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
  function ready() { measure(); patch(); story(); }
  var w = document.getElementById('wrap');
  if (w && w.dataset.ready !== '1' && 'MutationObserver' in window) {
    new MutationObserver(function (m, ob) { if (w.dataset.ready === '1') { ob.disconnect(); ready(); } }).observe(w, { attributes: true, attributeFilter: ['data-ready'] });
  } else ready();
})();
