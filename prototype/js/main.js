/* =========================================================
   四国アスベスト解体サポート LP プロトタイプ
   株式会社八坂
   ※ 送信処理はダミーです（サーバー連携なし）
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- ヘッダー：スクロールで影 ---------- */
  var header = document.querySelector('.header');

  /* ---------- ドロワー（SPナビ） ---------- */
  var navbtn = document.querySelector('.navbtn');
  var drawer = document.getElementById('drawer');

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    navbtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navbtn && drawer) {
    navbtn.addEventListener('click', function () {
      var open = navbtn.getAttribute('aria-expanded') === 'true';
      if (open) {
        closeDrawer();
      } else {
        drawer.classList.add('is-open');
        navbtn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeDrawer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
  }

  /* ---------- 開閉パネル共通（FAQ / 詳しい流れ） ---------- */
  function togglePanel(btn, panel, forceOpen) {
    var isOpen = btn.getAttribute('aria-expanded') === 'true';
    var next = typeof forceOpen === 'boolean' ? forceOpen : !isOpen;

    btn.setAttribute('aria-expanded', String(next));
    panel.hidden = false;

    if (reduceMotion) {
      panel.style.height = next ? 'auto' : '0px';
      if (!next) panel.hidden = true;
      return;
    }

    var target = panel.scrollHeight;
    if (next) {
      panel.style.height = '0px';
      panel.getBoundingClientRect();
      panel.style.height = target + 'px';

      var settled = false;
      var settle = function () {
        if (settled) return;
        settled = true;
        panel.style.height = 'auto';
        panel.removeEventListener('transitionend', onEnd);
      };
      var onEnd = function (ev) {
        if (ev.propertyName !== 'height') return;
        settle();
      };
      panel.addEventListener('transitionend', onEnd);
      // transitionend が発火しない環境でも必ず開き切る
      window.setTimeout(settle, 500);
    } else {
      panel.style.height = target + 'px';
      panel.getBoundingClientRect();
      panel.style.height = '0px';
    }
  }

  /* ---------- FAQ アコーディオン ---------- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;

    if (btn.getAttribute('aria-expanded') === 'true') {
      panel.style.height = 'auto';
    } else {
      panel.style.height = '0px';
    }

    btn.addEventListener('click', function () {
      togglePanel(btn, panel);
    });
  });

  /* ---------- 詳しい流れ（7STEP） ---------- */
  var dtToggle = document.querySelector('.dt-toggle');
  if (dtToggle) {
    var dtPanel = document.getElementById(dtToggle.getAttribute('aria-controls'));
    dtPanel.style.height = '0px';
    dtToggle.addEventListener('click', function () {
      togglePanel(dtToggle, dtPanel);
    });
  }

  /* ---------- SP固定CTA：FVを過ぎたら表示 ---------- */
  var spbar = document.querySelector('.spbar');
  var fv = document.querySelector('.fv');

  function onScroll() {
    var y = window.pageYOffset;
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (spbar && fv) {
      spbar.classList.toggle('is-show', y > fv.offsetHeight * 0.6);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- スクロール表示 ---------- */
  var revealTargets = document.querySelectorAll('.rv');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- フォーム（ダミー送信） ---------- */
  var TEL_RE = /^[0-9\-+()\s]{10,}$/;
  var MAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setError(field, message) {
    var msg = field.parentNode.querySelector('.emsg');
    if (message) {
      field.classList.add('is-err');
      field.setAttribute('aria-invalid', 'true');
      if (msg) { msg.textContent = message; msg.classList.add('is-show'); }
    } else {
      field.classList.remove('is-err');
      field.removeAttribute('aria-invalid');
      if (msg) msg.classList.remove('is-show');
    }
  }

  function validateField(field) {
    var v = field.value.trim();
    var type = field.dataset.validate || '';

    if (field.required && !v) {
      setError(field, '入力してください');
      return false;
    }
    if (v && type === 'tel' && !TEL_RE.test(v)) {
      setError(field, '電話番号の形式が正しくありません');
      return false;
    }
    if (v && type === 'email' && !MAIL_RE.test(v)) {
      setError(field, 'メールアドレスの形式が正しくありません');
      return false;
    }
    if (v && type === 'telOrEmail' && !TEL_RE.test(v) && !MAIL_RE.test(v)) {
      setError(field, '電話番号またはメールアドレスを入力してください');
      return false;
    }
    setError(field, '');
    return true;
  }

  document.querySelectorAll('form[data-proto-form]').forEach(function (form) {
    var done = document.getElementById(form.dataset.done);

    form.querySelectorAll('.fld').forEach(function (field) {
      field.addEventListener('blur', function () { validateField(field); });
      field.addEventListener('input', function () {
        if (field.classList.contains('is-err')) validateField(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var ok = true;
      var first = null;
      form.querySelectorAll('.fld').forEach(function (field) {
        if (!validateField(field)) {
          ok = false;
          if (!first) first = field;
        }
      });

      var agree = form.querySelector('input[type="checkbox"][required]');
      if (agree && !agree.checked) {
        ok = false;
        if (!first) first = agree;
        var am = form.querySelector('.emsg[data-for="agree"]');
        if (am) am.classList.add('is-show');
      } else {
        var am2 = form.querySelector('.emsg[data-for="agree"]');
        if (am2) am2.classList.remove('is-show');
      }

      if (!ok) {
        if (first) first.focus({ preventScroll: false });
        return;
      }

      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }

      window.setTimeout(function () {
        var steps = form.closest('.ct-card');
        if (steps) {
          var chips = steps.querySelectorAll('.ct-steps span');
          chips.forEach(function (c) { c.classList.remove('on'); });
          if (chips.length) chips[chips.length - 1].classList.add('on');
        }
        if (done) {
          form.hidden = true;
          done.classList.add('is-show');
          done.setAttribute('tabindex', '-1');
          done.focus({ preventScroll: true });
          done.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
        }
      }, 500);
    });
  });

  /* ---------- 現在地ナビ ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.header nav a[href^="#"]'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.style.color = a.getAttribute('href') === '#' + en.target.id ? '#1A7C4E' : '';
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }
})();
