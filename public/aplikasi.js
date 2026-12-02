(function () {
  function kalimatGagal() {
    var tubuh = document.body;
    return tubuh ? tubuh.getAttribute('data-simpan-gagal') || '' : '';
  }

  function tampilJaringan(form) {
    var kotak = form.querySelector('[data-jaringan]');
    if (!kotak) {
      var baris = document.createElement('p');
      baris.textContent = kalimatGagal();
      kotak = document.createElement('div');
      kotak.className = 'alert alert-net';
      kotak.setAttribute('role', 'alert');
      kotak.setAttribute('tabindex', '-1');
      kotak.setAttribute('data-jaringan', '');
      kotak.appendChild(baris);
      form.prepend(kotak);
    }
    kotak.focus();
  }

  function lepas(form) {
    form.removeAttribute('aria-busy');
    form.querySelectorAll('button, a.btn').forEach(function (el) {
      el.disabled = false;
      el.removeAttribute('aria-disabled');
    });
  }

  document.querySelectorAll('form[data-jaga]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      if (form.getAttribute('aria-busy') === 'true') {
        ev.preventDefault();
        return;
      }
      if (!window.fetch || !window.FormData) return;
      ev.preventDefault();
      var data = new FormData(form);
      var pemicu = ev.submitter;
      if (pemicu && pemicu.name) data.append(pemicu.name, pemicu.value);
      form.setAttribute('aria-busy', 'true');
      form.querySelectorAll('button, a.btn').forEach(function (el) {
        el.disabled = true;
        el.setAttribute('aria-disabled', 'true');
      });
      fetch(form.getAttribute('action') || location.pathname, {
        method: 'POST',
        body: data,
        credentials: 'same-origin',
        headers: { accept: 'application/json' },
        redirect: 'manual',
      })
        .then(function (res) {
          var tipe = res.headers.get('content-type') || '';
          if (tipe.indexOf('application/json') !== -1) {
            return res.json().then(function (dataBalasan) {
              if (dataBalasan && dataBalasan.pindah) location.assign(dataBalasan.pindah);
            });
          }
          if (res.status === 0 || res.type === 'opaqueredirect') {
            location.reload();
            return null;
          }
          return res.text().then(function (html) {
            document.open();
            document.write(html);
            document.close();
          });
        })
        .catch(function () {
          tampilJaringan(form);
          lepas(form);
        });
    });
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    var batal = document.getElementById('batal-hapus');
    if (batal) location.href = batal.getAttribute('href');
  });
})();
