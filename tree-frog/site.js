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
  if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); requestAnimationFrame(go); } }, { threshold: 0.35 }); io.observe(box); } else requestAnimationFrame(go);
})();

// Trim the tree: each limb falls from where it is cut and lies on the grass.
(function () {
  var yard = document.querySelector('.yard');
  if (!yard) return;
  var limbs = [].slice.call(yard.querySelectorAll('.limb')), box = document.querySelector('.try');
  if (!limbs.length) return;
  var T = box.dataset;
  var say = box.querySelector('span'), back = box.querySelector('button');
  var cut = function (l) {
    if (l.classList.contains('down')) return;
    l.classList.add('down');
    l.setAttribute('aria-disabled', 'true');
    var n = limbs.filter(function (x) { return x.classList.contains('down'); }).length;
    say.textContent = n === limbs.length ? T.done || 'That’s a removal. Call for the stump.' : n === 1 ? T.one || 'One limb down. Tap another.' : n + ' ' + (T.many || 'limbs down');
    back.hidden = false;
  };
  limbs.forEach(function (l) {
    l.addEventListener('click', function () { cut(l); });
    l.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cut(l); } });
  });
  back.addEventListener('click', function () {
    limbs.forEach(function (l) { l.classList.remove('down'); l.removeAttribute('aria-disabled'); });
    say.textContent = T.start || 'Tap a limb to cut it'; back.hidden = true;
  });
  // the dead one goes first
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(function () { var d = yard.querySelector('.dead'); if (!yard.querySelector('.down')) { d.classList.add('down'); d.setAttribute('aria-disabled', 'true'); back.hidden = false; say.textContent = T.one || 'Dead limb’s down. Tap another to cut it.'; } }, 1600);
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

// Mk.3 heroes. One runs per page; each starts itself once, then hands over.
(function () {
  var hero = document.querySelector('.hero'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var all = function (s) { return [].slice.call(hero.querySelectorAll(s)); };
  var press = function (list, i) { list.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); };
  var play = function (ms, fn) { var t0 = null, go = function (t) { if (t0 === null) t0 = t; var k = Math.max(0, Math.min(1, (t - t0 - 700) / ms)); if (fn(k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2) !== false && k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };

  // storm night, next morning, that evening
  var tabs = all('.when button');
  if (tabs.length) {
    var said = hero.querySelector('.when q'), timers = [];
    var at = function (i) { hero.classList.remove('s0', 's1', 's2'); hero.classList.add('s' + i); press(tabs, i); said.textContent = tabs[i].dataset.q; };
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { timers.forEach(clearTimeout); at(i); }); });
    if (!calm) timers = [setTimeout(function () { at(1); }, 3600), setTimeout(function () { at(2); }, 7400)]; else at(1);
  }

  // street signs
  var signs = all('.post button');
  if (signs.length) {
    var turn = null, go = function (i) { hero.style.setProperty('--at', i); press(signs, i); };
    signs.forEach(function (b, i) { b.addEventListener('click', function () { clearTimeout(turn); go(i); }); });
    if (!calm) turn = setTimeout(function () { go(1); turn = setTimeout(function () { go(2); }, 2600); }, 2200);
  }

  // four jobs, one slider
  var multi = hero.querySelector('.multi');
  if (multi) {
    var mr = multi.querySelector('input'), mine = false, mset = function (v) { multi.style.setProperty('--x', 100 - v + '%'); mr.value = v; };
    mr.addEventListener('input', function () { mine = true; mset(+mr.value); });
    if (calm) mset(50); else { mset(0); play(2600, function (k) { if (mine) return false; mset(k * 62); }); }
  }

  // tree height, carried into the form
  var ht = hero.querySelector('#ht');
  if (ht) {
    var out = hero.querySelector('output'), say = hero.querySelector('.meas span'), ask = hero.querySelector('.ask'), tall = hero.querySelector('.grow'), mark = hero.querySelector('.mk3'), own = false;
    var fit = function (v) {
      v = Math.round(v); ht.value = v; tall.style.transform = 'scale(' + v / 100 + ')'; mark.style.transform = 'translateY(' + -v * 6.3 + 'px)';
      out.textContent = v + ' ft'; ask.querySelector('b').textContent = v + ' ft';
      var h = Math.round(v / 18); say.textContent = v >= 126 ? 'That’s cottonwood country.' : h < 2 ? 'About as tall as the house.' : 'About ' + h + ' houses high.';
    };
    ht.addEventListener('input', function () { own = true; fit(+ht.value); });
    ask.addEventListener('click', function () { var n = document.querySelector('#f-notes'), line = 'The tree is about ' + ht.value + ' ft tall.'; if (!n.value || n.value === n.dataset.auto) { n.value = line; n.dataset.auto = line; } });
    fit(40);
    if (!calm) play(2400, function (k) { if (own) return false; fit(25 + k * 60); });
  }

  // 27 stumps
  var mach = hero.querySelector('.mach');
  if (mach) {
    var st = all('.sp'), note = hero.querySelector('.try span'), btn = hero.querySelector('.try button'), run = 0;
    var grind = function (s) {
      var d = s.dataset; mach.style.transform = 'translate(' + (d.x - 96 * d.k) + 'px,' + d.y + 'px) scale(' + d.k + ')';
      s.classList.add('gone');
      var left = st.filter(function (q) { return !q.classList.contains('gone'); }).length;
      note.textContent = left ? left + ' to go' : 'All 27 gone.'; btn.textContent = left ? left === 27 ? 'Grind all 27' : 'Grind the rest' : 'Put them back';
    };
    st.forEach(function (s) { s.addEventListener('click', function () { if (!run) grind(s); }); });
    btn.addEventListener('click', function () {
      if (run) return;
      var todo = st.filter(function (q) { return !q.classList.contains('gone'); });
      if (!todo.length) { st.forEach(function (s) { s.classList.remove('gone'); }); note.textContent = 'Tap a stump'; btn.textContent = 'Grind all 27'; return; }
      if (calm) return todo.forEach(grind);
      run = setInterval(function () { grind(todo.shift()); if (!todo.length) { clearInterval(run); run = 0; } }, 190);
    });
    var f0 = st[22]; mach.style.transform = 'translate(' + (f0.dataset.x - 190) + 'px,' + f0.dataset.y + 'px) scale(1)';
    if (!calm) setTimeout(function () { if (!st.some(function (q) { return q.classList.contains('gone'); })) grind(f0); }, 1500);
  }

  // point to where the tree lands
  var plan = hero.querySelector('.plan svg');
  if (plan) {
    var aim = plan.querySelector('.aim'), flag = plan.querySelector('.flag'), msg = hero.querySelector('.ctl2 p'), up = hero.querySelector('.ctl2 button'), obs = all('.ob'), names = ['the house', 'the shed', 'the truck', 'the garden'], dir = 0, busy = false;
    var box = obs.map(function (o) { return o.getBBox(); });
    var hit = function (a) { for (var d = 60; d <= 336; d += 12) { var px = 450 + Math.cos(a) * d, py = 450 + Math.sin(a) * d, w = 26; for (var i = 0; i < box.length; i++) { var b = box[i]; if (px > b.x - w && px < b.x + b.width + w && py > b.y - w && py < b.y + b.height + w) return names[i]; } } return ''; };
    var reset = function () { plan.classList.remove('down'); flag.setAttribute('opacity', 0); up.hidden = true; busy = false; msg.textContent = 'Tap the grass to pick a landing spot'; };
    var fall = function (a) {
      if (busy) return;
      var what = hit(a); flag.setAttribute('transform', 'translate(' + (450 + Math.cos(a) * 322) + ' ' + (450 + Math.sin(a) * 322) + ')'); flag.setAttribute('opacity', 1);
      if (what) { plan.classList.remove('no'); void plan.getBoundingClientRect(); plan.classList.add('no'); msg.textContent = 'That’s ' + what + '. Pick open grass.'; return; }
      busy = true; plan.classList.remove('no'); aim.setAttribute('transform', 'rotate(' + a * 180 / Math.PI + ')'); plan.classList.add('down'); up.hidden = false; msg.textContent = 'Right where you pointed.';
    };
    plan.addEventListener('click', function (e) { var p = new DOMPoint(e.clientX, e.clientY).matrixTransform(plan.getScreenCTM().inverse()); fall(Math.atan2(p.y - 450, p.x - 450)); });
    plan.setAttribute('tabindex', 0);
    plan.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); if (busy) reset(); dir += (e.key === 'ArrowRight' ? 1 : -1) * Math.PI / 12; flag.setAttribute('transform', 'translate(' + (450 + Math.cos(dir) * 322) + ' ' + (450 + Math.sin(dir) * 322) + ')'); flag.setAttribute('opacity', 1); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (busy) reset(); else fall(dir); }
    });
    up.addEventListener('click', reset);
    if (!calm) setTimeout(function () { if (!busy && flag.getAttribute('opacity') === '0') fall(-1.75); }, 1500);
  }
})();
