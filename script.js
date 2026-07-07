(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      menu.classList.toggle('active');
    });
    document.querySelectorAll('.nav-menu a').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('active');
      });
    });
  }

  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      status.className = 'form-status';
      status.textContent = 'Sending...';

      var data = new FormData(form);
      var params = new URLSearchParams();
      data.forEach(function (value, key) {
        params.append(key, value);
      });

      fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.value,
          email: form.email.value,
          phone: form.phone.value,
          company: form.company.value,
          message: form.message.value,
        }),
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.success) {
            status.className = 'form-status success';
            status.textContent = 'Thank you! We\'ll be in touch soon.';
            form.reset();
          } else {
            status.className = 'form-status error';
            status.textContent = 'Something went wrong. Please try again.';
          }
        })
        .catch(function () {
          status.className = 'form-status error';
          status.textContent = 'Network error. Please check your connection.';
        });
    });
  }
})();
