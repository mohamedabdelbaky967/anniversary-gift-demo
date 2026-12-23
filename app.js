/* ============================================================
   ذكرى سنوية — سكربت الصفحة
   الكود دي للعرض بس (حماية شكلية في المتصفح).
   ============================================================ */
(function () {
  'use strict';

  var PASSWORD = '2024';                 // ← الكود التجريبي
  var START = new Date(2023, 11, 31);    // بداية الحكاية: ٣١ ديسمبر ٢٠٢٣

  var gate = document.getElementById('gate');
  var site = document.getElementById('site');
  var form = document.getElementById('gate-form');
  var pw = document.getElementById('pw');
  var err = document.getElementById('gate-error');
  var audio = document.getElementById('audio');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ((pw.value || '').trim() === PASSWORD) {
      unlock();
    } else {
      err.textContent = 'الكود مش مظبوط، جرّب تاني';
      pw.classList.add('shake');
      setTimeout(function () { pw.classList.remove('shake'); }, 420);
      pw.select && pw.select();
    }
  });

  function unlock() {
    err.textContent = '';
    document.body.classList.remove('is-locked');
    gate.style.transition = 'opacity .5s ease';
    gate.style.opacity = '0';
    site.hidden = false;
    window.scrollTo(0, 0);
    setTimeout(function () { gate.remove(); }, 520);
    startCounters();
    observeReveals();
    tryPlay();
  }

  function tryPlay() {
    if (!audio) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ---------- عدّاد الأيام + الذكرى الجاية ---------- */
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function startCounters() {
    var daysEl = document.getElementById('days');
    var nextEl = document.getElementById('next-label');

    function paintDays() {
      var today = new Date();
      var a = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      var ms = a.getTime() - START.getTime();
      var days = Math.floor(ms / 86400000) + 1;
      if (daysEl) daysEl.textContent = days.toLocaleString('ar-EG');
    }

    function paintNext() {
      var now = new Date();
      var y = now.getFullYear();
      var t = new Date(y, 11, 31, 0, 0, 0);
      if (t.getTime() <= now.getTime()) t = new Date(y + 1, 11, 31, 0, 0, 0);
      var diff = Math.max(0, t.getTime() - now.getTime());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor(diff % 86400000 / 3600000);
      if (nextEl) {
        if (d === 0) nextEl.textContent = 'الذكرى النهاردة';
        else nextEl.textContent = 'فاضل ' + d + ' يوم و' + pad(h) + ' ساعة على الذكرى';
      }
    }

    paintDays();
    paintNext();
    setInterval(function () { paintDays(); paintNext(); }, 60000);
  }

  /* ---------- ظهور مع السكرول ---------- */
  function observeReveals() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- الصور: دوسة تلوّن ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.shot'), function (shot) {
    shot.addEventListener('click', function () { shot.classList.toggle('show'); });
    shot.setAttribute('tabindex', '0');
    shot.setAttribute('role', 'button');
    shot.setAttribute('aria-label', 'اظهر الصورة بالألوان');
    shot.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shot.classList.toggle('show'); }
    });
  });

  /* ---------- المشغل ---------- */
  var playBtn = document.getElementById('play');
  var bar = document.getElementById('bar');
  var fill = document.getElementById('bar-fill');
  var tCur = document.getElementById('t-cur');
  var tDur = document.getElementById('t-dur');

  function fmt(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    return Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60));
  }

  function paint() {
    var d = audio.duration || 0;
    var c = audio.currentTime || 0;
    var pct = d ? (c / d) * 100 : 0;
    if (fill) fill.style.width = pct + '%';
    if (bar) {
      bar.style.setProperty('--p', pct + '%');
      bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    if (tCur) tCur.textContent = fmt(c);
    if (tDur) tDur.textContent = fmt(d);
  }

  if (playBtn && audio) {
    playBtn.addEventListener('click', function () {
      if (audio.paused) audio.play().catch(function () {});
      else audio.pause();
    });
    audio.addEventListener('play', function () { playBtn.classList.add('is-playing'); playBtn.setAttribute('aria-label', 'إيقاف اللحن مؤقتًا'); });
    audio.addEventListener('pause', function () { playBtn.classList.remove('is-playing'); playBtn.setAttribute('aria-label', 'تشغيل اللحن'); });
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('ended', paint);
  }

  function seekFromEvent(clientX) {
    if (!bar || !audio || !audio.duration) return;
    var r = bar.getBoundingClientRect();
    var ratio = (r.right - clientX) / r.width;   // RTL: البداية من اليمين
    ratio = Math.max(0, Math.min(1, ratio));
    audio.currentTime = ratio * audio.duration;
    paint();
  }

  if (bar && audio) {
    bar.addEventListener('pointerdown', function (e) {
      seekFromEvent(e.clientX);
      bar.setPointerCapture && bar.setPointerCapture(e.pointerId);
      var move = function (ev) { seekFromEvent(ev.clientX); };
      var up = function () {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
    });
    bar.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        var step = e.key === 'ArrowLeft' ? 5 : -5;
        audio.currentTime = Math.max(0, Math.min(audio.duration || 0, (audio.currentTime || 0) + step));
        paint();
      }
    });
  }
})();
