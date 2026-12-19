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
