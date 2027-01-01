/* JoharTrip likes: a heart button on stories and guide pages. Counts are stored by the reviews worker (/likes, /like). */
(function () {
  var me = document.currentScript, EP = me && me.getAttribute('data-endpoint');
  var els = [].slice.call(document.querySelectorAll('[data-like]'));
  if (!EP || !els.length) return;
  var mine = {}; try { mine = JSON.parse(localStorage.getItem('jt_likes') || '{}'); } catch (e) {}
  function vid() { var v = ''; try { v = localStorage.getItem('jt_vid') || ''; if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now().toString(16)).toLowerCase(); localStorage.setItem('jt_vid', v); } } catch (e) {} return /^[a-f0-9-]{20,40}$/.test(v) ? v : ''; }
  function save() { try { localStorage.setItem('jt_likes', JSON.stringify(mine)); } catch (e) {} }
  function paint(b, n) {
    var on = !!mine[b.getAttribute('data-like')];
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = '<span aria-hidden="true">' + (on ? '\u2665' : '\u2661') + '</span> ' + (on ? 'Liked' : 'Like') + (n ? ' \u00b7 ' + n : '');
    b.dataset.n = n || 0;
  }
  els.forEach(function (b) { b.classList.add('like-btn'); b.type = 'button'; paint(b, 0); });
  var st = document.createElement('style');
  st.textContent = '.like-btn{font:inherit;font-size:.9rem;padding:.3rem .8rem;border-radius:999px;border:1px solid #d8c6b0;background:#fff;color:#8a3b12;cursor:pointer;margin:.2rem 0}.like-btn[aria-pressed=true]{background:#fdeee2;border-color:#e8772e}';
  document.head.appendChild(st);
  var keys = els.map(function (b) { return b.getAttribute('data-like'); });
  fetch(EP + '/likes?keys=' + encodeURIComponent(keys.join(','))).then(function (r) { return r.json(); }).then(function (d) {
    els.forEach(function (b) { paint(b, (d.counts || {})[b.getAttribute('data-like')] || 0); });
  }).catch(function () {});
  els.forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-like'), on = !mine[k];
      if (on) mine[k] = 1; else delete mine[k]; save();
      paint(b, Math.max(0, (+b.dataset.n || 0) + (on ? 1 : -1)));
      fetch(EP + '/like', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k, on: on, vid: vid() }) })
        .then(function (r) { return r.json(); }).then(function (d) { if (typeof d.count === 'number') paint(b, d.count); }).catch(function () {});
    });
  });
})();
