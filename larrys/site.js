// Photo viewer and the estimate form. Both work from a plain static page.
(function () {
  var dlg = document.querySelector('dialog');
  if (dlg && dlg.showModal) {
    var btns = [].slice.call(document.querySelectorAll('.gal button'));
    var img = dlg.querySelector('img'), cap = dlg.querySelector('p'), at = 0;
    var show = function (i) {
      at = (i + btns.length) % btns.length;
      img.src = btns[at].dataset.full;
      img.alt = btns[at].querySelector('img').alt;
      cap.textContent = img.alt + ' (' + (at + 1) + ' of ' + btns.length + ')';
    };
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); dlg.showModal(); }); });
    dlg.querySelector('[data-prev]').onclick = function () { show(at - 1); };
    dlg.querySelector('[data-next]').onclick = function () { show(at + 1); };
    dlg.querySelector('[data-close]').onclick = function () { dlg.close(); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.className === 'in') dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    dlg.addEventListener('close', function () { btns[at].focus(); });
  }

  var form = document.querySelector('form');
  var status = form.querySelector('.status');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return (form.elements[n].value || '').trim(); };
    if (!v('name') || !v('where')) {
      var miss = !v('name') ? 'name' : 'where';
      status.textContent = miss === 'name' ? 'Add your name so they know who to call back.' : 'Add the address or town so they know where the tree is.';
      form.elements[miss].focus();
      return;
    }
    var jobs = [].slice.call(form.querySelectorAll('[name=job]:checked')).map(function (c) { return c.value; }).join(', ');
    var text = 'Hi, this is ' + v('name') + '. I\'d like an estimate' + (jobs ? ' for: ' + jobs : '') + '.\nLocation: ' + v('where') + (v('notes') ? '\n' + v('notes') : '');
    var how = e.submitter && e.submitter.value === 'email' ? 'email' : 'text';
    if (how === 'email') location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent('Estimate request from ' + v('name')) + '&body=' + encodeURIComponent(text);
    else location.href = 'sms:+1' + form.dataset.tel + '?&body=' + encodeURIComponent(text);
    status.textContent = 'Your ' + (how === 'email' ? 'email' : 'text') + ' app should open with this filled in. Nothing goes out until you press send there.';
  });
})();

// Before and after: drag anywhere on the photo, or use the arrow keys.
(function () {
  var box = document.querySelector('.cmp');
  if (!box) return;
  var range = box.querySelector('input'), used = false;
  var set = function (v) { v = Math.max(0, Math.min(100, v)); box.style.setProperty('--x', v + '%'); range.value = v; };
  var from = function (e) { var r = box.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
  range.addEventListener('input', function () { used = true; set(+range.value); });
  box.addEventListener('pointerdown', function (e) { used = true; box.setPointerCapture(e.pointerId); from(e); });
  box.addEventListener('pointermove', function (e) { if (box.hasPointerCapture(e.pointerId)) from(e); });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return set(50);
  // one slow sweep so people see that it moves
  set(96);
  var t0 = null, go = function (t) {
    if (used) return;
    if (t0 === null) t0 = t;
    var k = Math.min(1, (t - t0 - 700) / 2200);
    if (k > 0) { var s = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; set(k < 1 ? 96 - 74 * Math.sin(s * Math.PI * 0.75) / 1 : 96 - 74 * Math.sin(0.75 * Math.PI)); }
    if (k < 1) requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
})();

// Trim the tree: each limb falls from where it is cut and lies on the grass.
(function () {
  var yard = document.querySelector('.yard');
  if (!yard) return;
  var limbs = [].slice.call(yard.querySelectorAll('.limb')), box = document.querySelector('.try');
  var say = box.querySelector('span'), back = box.querySelector('button');
  var cut = function (l) {
    if (l.classList.contains('down')) return;
    l.classList.add('down');
    l.setAttribute('aria-disabled', 'true');
    var n = limbs.filter(function (x) { return x.classList.contains('down'); }).length;
    say.textContent = n === limbs.length ? 'That’s a removal. Call for the stump.' : n === 1 ? 'One limb down. Tap another.' : n + ' limbs down';
    back.hidden = false;
  };
  limbs.forEach(function (l) {
    l.addEventListener('click', function () { cut(l); });
    l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cut(l); } });
  });
  back.addEventListener('click', function () {
    limbs.forEach(function (l) { l.classList.remove('down'); l.removeAttribute('aria-disabled'); });
    say.textContent = 'Tap a limb to cut it'; back.hidden = true;
  });
  // the dead one goes first
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(function () { var d = yard.querySelector('.dead'); if (!yard.querySelector('.down')) { d.classList.add('down'); d.setAttribute('aria-disabled', 'true'); back.hidden = false; say.textContent = 'Dead limb’s down. Tap another to cut it.'; } }, 1600);
})();

// Grind the stump.
(function () {
  var box = document.querySelector('.stump');
  if (!box) return;
  var range = box.querySelector('input'), label = box.querySelector('label'), used = false;
  var set = function (v) { box.style.setProperty('--v', v / 100); label.textContent = v >= 97 ? 'Gone. Mow right over it.' : 'Drag to grind the stump'; };
  range.addEventListener('input', function () { used = true; set(+range.value); });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var t0 = null, go = function (t) { if (used) return; if (t0 === null) t0 = t; var k = Math.max(0, Math.min(1, (t - t0 - 900) / 1800)), v = 34 * (1 - Math.pow(1 - k, 3)); range.value = v; set(v); if (k < 1) requestAnimationFrame(go); };
  requestAnimationFrame(go);
})();
