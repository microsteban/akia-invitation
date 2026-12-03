/* First Birthday Invitation — interactions */
(function () {
  'use strict';

  var C = window.INVITE_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var locale = C.locale || undefined;
  // defined up front: the envelope may be skipped (and the music button shown) during startup
  var musicBtn = $('#music-btn');
  var musicCfg = C.music || {};
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  /* ------------------------------------------------------------------ *
   * Theme
   * ------------------------------------------------------------------ */
  var theme = C.theme || {};
  Object.keys(theme).forEach(function (k) {
    if (theme[k]) document.documentElement.style.setProperty('--' + k, theme[k]);
  });
  var themeMeta = $('meta[name="theme-color"]');
  if (themeMeta && theme.babyPink) themeMeta.setAttribute('content', theme.babyPink);

  /* ------------------------------------------------------------------ *
   * Dates
   * ------------------------------------------------------------------ */
  var ev = C.event || {};
  var start = new Date(ev.start);
  var end = ev.end ? new Date(ev.end) : null;
  var tz = ev.timeZone ? { timeZone: ev.timeZone } : {};
  function fmt(d, opts) {
    try { return new Intl.DateTimeFormat(locale, Object.assign({}, opts, tz)).format(d); }
    catch (e) { return d.toLocaleString(); }
  }
  var T = { hour: 'numeric', minute: '2-digit' };
  var startTime = fmt(start, T);
  var deadline = ev.rsvpDeadline ? new Date(ev.rsvpDeadline + (ev.rsvpDeadline.length <= 10 ? 'T12:00:00' : '')) : null;
  var derived = {
    dateLong: fmt(start, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
    dateShort: fmt(start, { month: 'long', day: 'numeric' }),
    startTime: startTime,
    timeRange: end ? startTime + ' – ' + fmt(end, T) : startTime,
    rsvpBy: deadline ? 'Kindly RSVP by ' + fmt(deadline, { month: 'long', day: 'numeric', year: 'numeric' }) : ''
  };

  /* ------------------------------------------------------------------ *
   * Fill text from config
   * ------------------------------------------------------------------ */
  function lookup(path) {
    if (path.indexOf('$.') === 0) return derived[path.slice(2)];
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, C);
  }
  $$('[data-bind]').forEach(function (el) {
    var v = lookup(el.getAttribute('data-bind'));
    if (v == null || v === '') {
      if (el.matches('p')) el.hidden = true;
      return;
    }
    el.textContent = v;
  });
  if (C.celebrant && C.celebrant.name) {
    document.title = "You're Invited! · " + C.celebrant.name + "'s First Birthday";
  }

  // reminders
  var remList = $('#reminders');
  var reminders = C.reminders || [];
  if (reminders.length) {
    reminders.forEach(function (text) {
      var li = document.createElement('li');
      li.innerHTML = '<svg aria-hidden="true"><use href="#heart"/></svg>';
      li.appendChild(document.createTextNode(text));
      remList.appendChild(li);
    });
  } else {
    $('#reminders-card').hidden = true;
  }

  // letter
  var letter = C.letter || {};
  if (letter.body) {
    String(letter.body).split(/\n\s*\n/).forEach(function (para) {
      var p = document.createElement('p');
      p.textContent = para.trim();
      $('#letter-body').appendChild(p);
    });
  } else {
    $('#message').hidden = true;
  }

  /* ------------------------------------------------------------------ *
   * Toast
   * ------------------------------------------------------------------ */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-shown'); }, 2600);
  }

  /* ------------------------------------------------------------------ *
   * Confetti (tiny canvas engine)
   * ------------------------------------------------------------------ */
  var Confetti = (function () {
    var cv = $('#confetti'), ctx = cv.getContext('2d'), parts = [], raf = null, dpr = 1;
    var colors = [theme.rose || '#e899a8', theme.roseDeep || '#d26f86', theme.blush || '#f4c6cf', theme.gold || '#cfa75e', '#ffffff', '#f7d9a0'];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    }
    function heart(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * .3);
      ctx.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3);
      ctx.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s);
      ctx.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3);
      ctx.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3);
      ctx.fill();
    }
    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      var h = cv.height / dpr;
      parts = parts.filter(function (p) { return p.y < h + 30 && p.life > 0; });
      parts.forEach(function (p) {
        p.vy += 0.16; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / 40);
        ctx.translate(p.x * dpr, p.y * dpr);
        ctx.rotate(p.rot);
        ctx.scale(dpr, dpr * Math.cos(p.rot * 1.7));
        ctx.fillStyle = p.color;
        if (p.shape === 0) ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.s / 3, 0, 6.283); ctx.fill(); }
        else heart(0, -p.s / 2, p.s);
        ctx.restore();
      });
      raf = parts.length ? requestAnimationFrame(tick) : null;
      if (!raf) ctx.clearRect(0, 0, cv.width, cv.height);
    }
    function burst(opts) {
      if (reduceMotion) return;
      opts = opts || {};
      resize();
      var n = opts.count || (innerWidth < 600 ? 90 : 150);
      var ox = (opts.x != null ? opts.x : 0.5) * innerWidth;
      var oy = (opts.y != null ? opts.y : 0.4) * innerHeight;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, sp = 4 + Math.random() * 9;
        parts.push({
          x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6,
          rot: Math.random() * 6, vr: (Math.random() - .5) * .3,
          s: 7 + Math.random() * 8, color: colors[i % colors.length],
          shape: i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0, life: 150 + Math.random() * 80
        });
      }
      if (!raf) raf = requestAnimationFrame(tick);
    }
    window.addEventListener('resize', function () { if (raf) resize(); });
    return { burst: burst };
  })();

  /* ------------------------------------------------------------------ *
   * Floating balloons / stars background
   * ------------------------------------------------------------------ */
  (function buildSky() {
    if (reduceMotion) return;
    var sky = $('#sky');
    var small = innerWidth < 640;
    var items = [
      ['balloon', 34, theme.rose], ['balloon', 28, theme.blush], ['balloon', 30, '#f3d38f'],
      ['heart', 16, theme.rose], ['star', 14, theme.gold], ['sparkle', 14, theme.gold],
      ['balloon', 24, theme.babyPink], ['heart', 12, theme.blush], ['butterfly', 22, theme.rose], ['star', 12, '#f3d38f']
    ].slice(0, small ? 7 : 10);
    items.forEach(function (it, i) {
      var el = document.createElement('span');
      el.className = 'floaty' + (it[0] === 'balloon' ? '' : ' floaty--small');
      var d = 22 + Math.random() * 16;
      el.style.cssText = '--x:' + ((i * 97) % 92 + 2) + '%;--w:' + it[1] + 'px;--c:' + (it[2] || '#e899a8') +
        ';--d:' + d.toFixed(1) + 's;--delay:-' + (Math.random() * d).toFixed(1) + 's;--o:' + (it[0] === 'balloon' ? .45 : .6);
      el.innerHTML = '<svg><use href="#' + it[0] + '"/></svg>';
      sky.appendChild(el);
    });
  })();

  /* ------------------------------------------------------------------ *
   * Envelope intro
   * ------------------------------------------------------------------ */
  var intro = $('#intro'), envelope = $('#envelope');
  var opened = false;
  function revealSite(withConfetti) {
    document.body.classList.remove('is-locked');
    document.body.classList.add('is-revealed');
    intro.classList.add('is-gone');
    setTimeout(function () { intro.hidden = true; }, 800);
    try { sessionStorage.setItem('invite-opened', '1'); } catch (e) { /* ignore */ }
    if (withConfetti) setTimeout(function () { Confetti.burst({ y: 0.3 }); }, 200);
    showMusicButton();
  }
  function openEnvelope() {
    if (opened) return;
    opened = true;
    envelope.classList.add('is-open');
    intro.classList.add('is-opening');
    envelope.setAttribute('aria-expanded', 'true');
    setTimeout(function () { revealSite(true); }, reduceMotion ? 50 : 1700);
  }
  envelope.addEventListener('click', openEnvelope);
  $('#intro-skip').addEventListener('click', function () { opened = true; revealSite(false); });

  var alreadyOpened = false;
  try { alreadyOpened = sessionStorage.getItem('invite-opened') === '1'; } catch (e) { /* ignore */ }
  if (alreadyOpened || location.hash.length > 1) {
    opened = true;
    intro.hidden = true;
    revealSite(false);
    if (location.hash.length > 1) {
      var target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(function () { target.scrollIntoView(); }, 50);
    }
  } else {
    envelope.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ *
   * Reveal-on-scroll + RSVP floating button
   * ------------------------------------------------------------------ */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });

    var fab = $('#rsvp-fab');
    var heroVisible = true, rsvpVisible = false;
    var fabIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.target.id === 'top') heroVisible = e.isIntersecting;
        if (e.target.id === 'rsvp') rsvpVisible = e.isIntersecting;
      });
      fab.classList.toggle('is-shown', !heroVisible && !rsvpVisible);
    }, { threshold: 0.15 });
    fabIo.observe($('#top')); fabIo.observe($('#rsvp'));
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ------------------------------------------------------------------ *
   * Countdown
   * ------------------------------------------------------------------ */
  (function countdown() {
    var nums = {};
    $$('[data-cd]').forEach(function (el) { nums[el.getAttribute('data-cd')] = el; });
    var grid = $('#countdown-grid'), done = $('#countdown-done'), title = $('#countdown-title');
    var name = (C.celebrant && C.celebrant.name) || 'the birthday star';
    if (isNaN(start)) { $('#countdown').hidden = true; return; }
    var timer;
    function pad(n) { return n < 10 ? '0' + n : String(n); }
    function update() {
      var now = Date.now(), diff = start - now;
      if (diff <= 0) {
        clearInterval(timer);
        grid.hidden = true; done.hidden = false;
        var over = end ? now > end.getTime() : now > start.getTime() + 6 * 3600e3;
        title.textContent = over ? 'Thank you for celebrating with us!' : "It's party time!";
        done.textContent = over ? name + ' is officially ONE!' : 'Happy 1st Birthday, ' + name + '!';
        return;
      }
      var s = Math.floor(diff / 1000);
      nums.days.textContent = pad(Math.floor(s / 86400));
      nums.hours.textContent = pad(Math.floor(s % 86400 / 3600));
      nums.minutes.textContent = pad(Math.floor(s % 3600 / 60));
      nums.seconds.textContent = pad(s % 60);
    }
    update();
    timer = setInterval(update, 1000);
  })();

  /* ------------------------------------------------------------------ *
   * Gallery + lightbox
   * ------------------------------------------------------------------ */
  (function gallery() {
    var photos = C.photos || [];
    var list = $('#gallery-list');
    if (!photos.length) { $('#gallery').hidden = true; return; }
    var tilts = [-3, 2, -1.5, 3, -2.5, 1.5];
    function placeholder(media) {
      media.innerHTML = '<div class="ph"><svg aria-hidden="true"><use href="#bear-face"/></svg><span>Photo coming soon</span></div>';
    }
    photos.forEach(function (ph, i) {
      var fig = document.createElement('figure');
      fig.className = 'polaroid';
      fig.style.setProperty('--tilt', tilts[i % tilts.length] + 'deg');
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'polaroid__btn';
      btn.setAttribute('aria-label', 'View photo: ' + (ph.caption || 'photo ' + (i + 1)));
      var media = document.createElement('div');
      media.className = 'polaroid__media';
      var img = new Image();
      img.loading = 'lazy'; img.decoding = 'async';
      img.alt = ph.caption || '';
      img.onerror = function () { ph._missing = true; placeholder(media); };
      img.src = ph.src;
      media.appendChild(img);
      btn.appendChild(media);
      btn.addEventListener('click', function () { openLb(i); });
      fig.appendChild(btn);
      if (ph.caption) {
        var cap = document.createElement('figcaption');
        cap.textContent = ph.caption;
        fig.appendChild(cap);
      }
      list.appendChild(fig);
    });

    var lb = $('#lightbox'), lbMedia = $('#lb-media'), lbCap = $('#lb-cap'), idx = 0;
    if (!lb.showModal) { // very old browsers: no lightbox
      $$('.polaroid__btn').forEach(function (b) { b.style.cursor = 'default'; });
      $('.gallery__hint').hidden = true;
      return;
    }
    function show(i) {
      idx = (i + photos.length) % photos.length;
      var ph = photos[idx];
      lbMedia.innerHTML = '';
      if (ph._missing) placeholder(lbMedia);
      else { var im = new Image(); im.src = ph.src; im.alt = ph.caption || ''; lbMedia.appendChild(im); }
      lbCap.textContent = ph.caption || '';
    }
    function openLb(i) { show(i); lb.showModal(); document.body.style.overflow = 'hidden'; }
    lb.addEventListener('close', function () { document.body.style.overflow = ''; });
    $('#lb-close').addEventListener('click', function () { lb.close(); });
    $('#lb-prev').addEventListener('click', function () { show(idx - 1); });
    $('#lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx == null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
    if (photos.length < 2) { $('#lb-prev').hidden = true; $('#lb-next').hidden = true; }
  })();

  /* ------------------------------------------------------------------ *
   * Location
   * ------------------------------------------------------------------ */
  (function location_() {
    var v = C.venue || {};
    var q = v.mapQuery || [v.name, v.address].filter(Boolean).join(', ');
    if (!q) { $('#location').hidden = true; return; }
    var eq = encodeURIComponent(q);
    $('#dir-google').href = 'https://www.google.com/maps/dir/?api=1&destination=' + eq;
    $('#dir-waze').href = 'https://waze.com/ul?q=' + eq + '&navigate=yes';
    $('#dir-apple').href = 'https://maps.apple.com/?daddr=' + eq;

    var wrap = $('#map-wrap'), loaded = false;
    function loadMap() {
      if (loaded) return; loaded = true;
      var f = document.createElement('iframe');
      f.title = 'Map showing ' + (v.name || 'the venue');
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.src = 'https://maps.google.com/maps?q=' + eq + '&z=16&output=embed';
      f.onload = function () { var ph = $('.location__map-ph', wrap); if (ph) ph.remove(); };
      wrap.appendChild(f);
    }
    if ('IntersectionObserver' in window) {
      var mio = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { loadMap(); mio.disconnect(); }
      }, { rootMargin: '400px' });
      mio.observe(wrap);
    } else loadMap();

    $('#copy-addr').addEventListener('click', function () {
      var text = [v.name, v.address].filter(Boolean).join(', ');
      var ok = function () { toast('Address copied!'); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(ok, function () { fallbackCopy(text) ? ok() : toast(text); });
      } else { fallbackCopy(text) ? ok() : toast(text); }
    });
    function fallbackCopy(text) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var r = false; try { r = document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove(); return r;
    }
  })();

  /* ------------------------------------------------------------------ *
   * Music (off by default)
   * ------------------------------------------------------------------ */
  function showMusicButton() {
    if (musicCfg.enabled === false || !musicBtn.hidden) return;
    musicBtn.hidden = false;
    setTimeout(function () { musicBtn.classList.add('is-hinting'); }, 1200);
  }
  var Music = (function () {
    var playing = false, audio = null, ctx = null, master = null, nextStart = 0, loopTimer = null;
    // "Happy Birthday" (public domain) as a music-box: [midi note, beats, bass]
    var SONG = [
      [67, .75], [67, .25], [69, 1, 48], [67, 1], [72, 1], [71, 2, 43],
      [67, .75], [67, .25], [69, 1, 43], [67, 1], [74, 1], [72, 2, 48],
      [67, .75], [67, .25], [79, 1, 48], [76, 1], [72, 1], [71, 1, 41], [69, 2],
      [77, .75], [77, .25], [76, 1, 48], [72, 1], [74, 1, 43], [72, 3, 48]
    ];
    var BEAT = 0.55;
    var songLen = SONG.reduce(function (a, n) { return a + n[1]; }, 0) * BEAT + BEAT * 3;

    function tone(midi, t, vel, decay) {
      var f = 440 * Math.pow(2, (midi - 69) / 12);
      [[1, vel, decay], [4.01, vel * .12, decay * .3], [2, vel * .2, decay * .6]].forEach(function (h) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f * h[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(h[1], t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + h[2]);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + h[2] + 0.05);
      });
    }
    function schedule(t0) {
      var t = t0;
      SONG.forEach(function (n) {
        tone(n[0] + 12, t, 0.22, 1.6);
        if (n[2]) tone(n[2] + 12, t, 0.09, 2.2);
        t += n[1] * BEAT;
      });
    }
    function initSynth() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.5;
      // soft echo for a dreamy music-box feel
      var delay = ctx.createDelay(), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
      delay.delayTime.value = 0.32; fb.gain.value = 0.28; lp.type = 'lowpass'; lp.frequency.value = 2400;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(ctx.destination);
      nextStart = ctx.currentTime + 0.15;
      schedule(nextStart);
      loopTimer = setInterval(function () {
        if (ctx.state === 'running' && ctx.currentTime > nextStart + songLen - 1.5) {
          nextStart += songLen; schedule(nextStart);
        }
      }, 300);
      return true;
    }
    function play() {
      if (musicCfg.src) {
        if (!audio) { audio = new Audio(musicCfg.src); audio.loop = true; audio.volume = 0.55; }
        return audio.play().then(function () { playing = true; }, function () { playing = false; toast('Music could not play'); });
      }
      if (!ctx) { if (!initSynth()) { toast('Music is not supported on this device'); return Promise.resolve(); } }
      return ctx.resume().then(function () { playing = true; });
    }
    function pause() {
      playing = false;
      if (audio) audio.pause();
      if (ctx) ctx.suspend();
    }
    return {
      toggle: function () { return playing ? (pause(), Promise.resolve()) : play(); },
      pause: pause,
      isPlaying: function () { return playing; }
    };
  })();
  function syncMusicBtn() {
    var on = Music.isPlaying();
    musicBtn.setAttribute('aria-pressed', String(on));
    $('.music-btn__label', musicBtn).textContent = on ? 'Pause music' : 'Play music';
  }
  musicBtn.addEventListener('click', function () {
    musicBtn.classList.remove('is-hinting');
    Music.toggle().then(syncMusicBtn);
    syncMusicBtn();
  });
  var resumeOnShow = false;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && Music.isPlaying()) { resumeOnShow = true; Music.pause(); syncMusicBtn(); }
    else if (!document.hidden && resumeOnShow) { resumeOnShow = false; Music.toggle().then(syncMusicBtn); }
  });

  /* ------------------------------------------------------------------ *
   * Calendar helpers
   * ------------------------------------------------------------------ */
  var v = C.venue || {};
  var celebName = (C.celebrant && C.celebrant.name) || '';
  var calTitle = celebName + "'s 1st Birthday Party";
  var calEnd = end || new Date(start.getTime() + 3 * 3600e3);
  function icsDate(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function icsEsc(s) { return String(s || '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
  if (!isNaN(start)) {
    $('#add-cal-google').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(calTitle) +
      '&dates=' + icsDate(start) + '/' + icsDate(calEnd) +
      '&location=' + encodeURIComponent([v.name, v.address].filter(Boolean).join(', ')) +
      '&details=' + encodeURIComponent(C.invitationMessage || '');
  }
  $('#add-cal-ics').addEventListener('click', function () {
    var ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//First Birthday Invitation//EN', 'BEGIN:VEVENT',
      'UID:' + icsDate(start) + '-birthday@invite', 'DTSTAMP:' + icsDate(new Date()),
      'DTSTART:' + icsDate(start), 'DTEND:' + icsDate(calEnd),
      'SUMMARY:' + icsEsc(calTitle),
      'LOCATION:' + icsEsc([v.name, v.address].filter(Boolean).join(', ')),
      'DESCRIPTION:' + icsEsc(C.invitationMessage),
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(calTitle), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'birthday-party.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });

  /* ------------------------------------------------------------------ *
   * RSVP
   * ------------------------------------------------------------------ */
  (function rsvp() {
    var api = window.RsvpApi;
    var form = $('#rsvp-form'), thanks = $('#thanks'), submitBtn = $('#rsvp-submit');
    var nameIn = $('#f-name'), guestsIn = $('#f-guests'), msgIn = $('#f-message');
    var guestsField = $('#guests-field'), formErr = $('#form-error');
    var maxGuests = Math.max(1, (C.rsvp && C.rsvp.maxGuestsPerReply) || 6);
    var TOKEN_KEY = 'invite-rsvp-token', SAVED_KEY = 'invite-rsvp-saved';

    guestsIn.max = maxGuests;
    if (api.mode === 'local') $('#demo-note').hidden = false;

    function token() {
      var t = store.get(TOKEN_KEY);
      if (!t) {
        t = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
          : 'g-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
        store.set(TOKEN_KEY, t);
      }
      return t;
    }
    function attending() { var r = $('input[name="attending"]:checked', form); return r ? r.value : ''; }
    function clampGuests(n) { n = parseInt(n, 10); if (isNaN(n)) n = 1; return Math.min(maxGuests, Math.max(1, n)); }
    function syncStepper() {
      var n = clampGuests(guestsIn.value);
      $('[data-step="-1"]', form).disabled = n <= 1;
      $('[data-step="1"]', form).disabled = n >= maxGuests;
    }
    $$('.stepper__btn', form).forEach(function (b) {
      b.addEventListener('click', function () {
        guestsIn.value = clampGuests(+guestsIn.value + +b.getAttribute('data-step'));
        syncStepper(); clearErr('guests');
      });
    });
    guestsIn.addEventListener('blur', function () { guestsIn.value = clampGuests(guestsIn.value); syncStepper(); });
    guestsIn.addEventListener('input', syncStepper);
    syncStepper();

    $$('input[name="attending"]', form).forEach(function (r) {
      r.addEventListener('change', function () {
        guestsField.hidden = attending() === 'no';
        clearErr('attending');
      });
    });
    msgIn.addEventListener('input', function () { $('#msg-count').textContent = msgIn.value.length; });
    nameIn.addEventListener('input', function () { clearErr('name'); });

    function setErr(field, msg) {
      var el = $('#err-' + field);
      el.textContent = msg; el.hidden = false;
      el.closest('.field').classList.add('is-invalid');
    }
    function clearErr(field) {
      var el = $('#err-' + field);
      if (!el) return;
      el.hidden = true; el.closest('.field').classList.remove('is-invalid');
    }

    function validate() {
      var ok = true, first = null;
      var name = nameIn.value.replace(/\s+/g, ' ').trim();
      if (name.length < 2) { setErr('name', 'Please tell us your name.'); ok = false; first = first || nameIn; }
      if (!attending()) { setErr('attending', 'Please let us know if you can come.'); ok = false; first = first || $('input[name="attending"]', form); }
      if (attending() === 'yes') {
        var g = parseInt(guestsIn.value, 10);
        if (isNaN(g) || g < 1 || g > maxGuests) { setErr('guests', 'Please choose between 1 and ' + maxGuests + ' guests.'); ok = false; first = first || guestsIn; }
      }
      if (first) first.focus();
      return ok;
    }

    function firstName(n) { return String(n).trim().split(/\s+/)[0]; }

    function showThanks(saved, opts) {
      opts = opts || {};
      var yes = saved.attending === 'yes';
      form.hidden = true; formErr.hidden = true;
      $('#demo-note').hidden = true;
      thanks.hidden = false;
      thanks.classList.toggle('is-no', !yes);
      thanks.classList.remove('is-in'); void thanks.offsetWidth; thanks.classList.add('is-in');
      $('#thanks-title').textContent = 'Thank you, ' + firstName(saved.name) + '!';
      var when = derived.dateShort ? ' on ' + derived.dateShort : '';
      var text;
      if (opts.returning) {
        text = yes
          ? "You've already RSVP'd. We've saved your spot and can't wait to celebrate with you" + when + '!'
          : "You've already let us know you can't make it. We'll miss you, and thank you for thinking of " + celebName + '!';
      } else if (yes) {
        text = (opts.updated ? 'Your RSVP has been updated! ' : '') +
          'Yay! ' + celebName + ' is so excited to celebrate with you' + when + '. See you at the party!';
      } else {
        text = (opts.updated ? 'Your RSVP has been updated. ' : '') +
          "We'll miss you! Thank you so much for letting us know and for sending your love to " + celebName + '.';
      }
      $('#thanks-text').textContent = text;

      var sum = $('#thanks-summary');
      sum.innerHTML = '';
      var dl = document.createElement('dl');
      [['Name', saved.name], ['Reply', yes ? "Yes, we'll be there!" : "Sorry, can't make it"]]
        .concat(yes ? [['Guests', String(saved.guests)]] : [])
        .concat(saved.message ? [['Wishes', saved.message]] : [])
        .forEach(function (row) {
          var dt = document.createElement('dt'), dd = document.createElement('dd');
          dt.textContent = row[0]; dd.textContent = row[1];
          dl.appendChild(dt); dl.appendChild(dd);
        });
      sum.appendChild(dl);

      if (!opts.returning) {
        thanks.focus({ preventScroll: true });
        $('#rsvp').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        if (yes) {
          Confetti.burst({ y: 0.45 });
          setTimeout(function () { Confetti.burst({ x: 0.2, y: 0.6, count: 50 }); Confetti.burst({ x: 0.8, y: 0.6, count: 50 }); }, 450);
        }
      }
    }

    function editReply() {
      var saved = readSaved();
      thanks.hidden = true; form.hidden = false;
      if (api.mode === 'local') $('#demo-note').hidden = false;
      if (saved) {
        nameIn.value = saved.name || '';
        var r = $('input[name="attending"][value="' + saved.attending + '"]', form);
        if (r) r.checked = true;
        guestsField.hidden = saved.attending === 'no';
        guestsIn.value = clampGuests(saved.guests || 1);
        msgIn.value = saved.message || '';
        $('#msg-count').textContent = msgIn.value.length;
        syncStepper();
      }
      $('.btn__label', submitBtn).textContent = 'Update my RSVP';
      nameIn.focus();
    }
    $('#rsvp-edit').addEventListener('click', editReply);

    function readSaved() { try { return JSON.parse(store.get(SAVED_KEY)); } catch (e) { return null; } }

    var busy = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      formErr.hidden = true;
      if (!validate()) return;

      var payload = {
        name: nameIn.value.replace(/\s+/g, ' ').trim(),
        attending: attending(),
        guests: attending() === 'yes' ? clampGuests(guestsIn.value) : 0,
        message: msgIn.value.trim().slice(0, 500),
        token: token(),
        website: $('#f-website').value
      };

      busy = true;
      submitBtn.classList.add('is-loading');
      submitBtn.setAttribute('aria-busy', 'true');
      api.submit(payload).then(function (res) {
        var saved = { name: payload.name, attending: payload.attending, guests: payload.guests, message: payload.message, at: new Date().toISOString() };
        store.set(SAVED_KEY, JSON.stringify(saved));
        showThanks(saved, { updated: res && res.updated });
      }).catch(function (err) {
        formErr.textContent = err.message || 'Something went wrong. Please try again.';
        formErr.hidden = false;
        if (err.code === 'duplicate') setErr('name', 'This name already has an RSVP.');
        formErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }).then(function () {
        busy = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.removeAttribute('aria-busy');
      });
    });

    // returning guest on this device
    var prior = readSaved();
    if (prior && prior.name) showThanks(prior, { returning: true });
  })();
})();
