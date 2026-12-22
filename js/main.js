/* =============================================================
   Zsédely Dávid — személyi edző | main.js
   Vanilla JS, nincs függőség.
   ============================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------- 1. Sticky fejléc --- */
  var hdr = document.getElementById('hdr');
  var onScroll = function () {
    if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 12);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ------------------------------------------------ 2. Mobil menü --- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Menü megnyitása');
    document.body.style.overflow = '';
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Menü bezárása' : 'Menü megnyitása');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* ------------------------------------- 3. Scroll-belépő animációk --- */
  var animEls = document.querySelectorAll('[data-anim]');
  if (reduced || !('IntersectionObserver' in window)) {
    animEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    animEls.forEach(function (el) { io.observe(el); });
  }

  /* ----------------------------------------- 4. Számláló a statokban --- */
  var counters = document.querySelectorAll('[data-count]');

  /* Az értéket a látható szövegből olvassuk, nem attribútumból — így az
     admin panelen átírt szám tényleg megjelenik az oldalon. */
  function parseFig(raw) {
    var digits = (raw || '').replace(/[^\d]/g, '');
    return {
      num: digits ? parseInt(digits, 10) : null,
      suffix: (raw || '').replace(/[\d\s\u00A0]/g, '')
    };
  }
  function fmt(n, suffix) { return n.toLocaleString('hu-HU') + suffix; }

  function runCount(el) {
    var raw = el.textContent;
    var f = parseFig(raw);
    if (f.num === null) return;
    var target = f.num, suffix = f.suffix;
    if (reduced) { el.textContent = fmt(target, suffix); return; }
    var dur = 1100, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = Math.round(target * eased);
      if (!isFinite(val)) { el.textContent = raw; return; }   // sose írjunk NaN-t
      el.textContent = fmt(val, suffix);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(runCount);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { runCount(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ------------------------------------------- 5. Aktív menüpont --- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { sio.observe(s); });
  }

  /* --------------------------------------- 6. GYIK — egy nyitott elem --- */
  var allDetails = document.querySelectorAll('.qa details');
  allDetails.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      allDetails.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ------------------------------------------------- 7. Vélemények --- */
  /* A névjelölő betűt a névből képezzük, hogy az admin panelen átírt
     névhez mindig a helyes kezdőbetű tartozzon. */
  document.querySelectorAll('.rev .who').forEach(function (who) {
    var nameEl = who.querySelector('b');
    var av = who.querySelector('.av');
    if (!nameEl || !av) return;
    var n = nameEl.textContent.trim();
    av.textContent = n ? n.charAt(0).toUpperCase() : '·';
  });

  /* A még ki nem töltött véleményhelyek nem jelennek meg. Amint az admin
     panelen felülírod a helykitöltő szöveget, a kártya megjelenik. */
  document.querySelectorAll('.rev[data-empty]').forEach(function (rev) {
    var p = rev.querySelector('blockquote p');
    var placeholder = (rev.getAttribute('data-empty') || '').trim();
    if (p && p.textContent.trim() === placeholder) rev.hidden = true;
  });

  /* ------------------------------------------------ 8. Kapcsolati űrlap --- */
  var form = document.querySelector('form[name="kapcsolat"]');
  if (form) {
    var submitBtn = form.querySelector('button[type="submit"], .btn');
    var origLabel = submitBtn ? submitBtn.textContent : '';

    function formMsg(html, kind) {
      var box = form.querySelector('.form-msg');
      if (!box) {
        box = document.createElement('p');
        box.className = 'form-msg';
        box.setAttribute('role', 'status');
        form.appendChild(box);
      }
      box.className = 'form-msg ' + kind;
      box.innerHTML = html;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Küldés…'; }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      })
        .then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          window.location.href = form.getAttribute('action') || '/koszonjuk';
        })
        .catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = origLabel; }
          formMsg(
            '<strong>Az üzenet most nem tudott elmenni.</strong> ' +
            'Hívj a <a href="tel:+36702818799">+36 70 281 8799</a> számon, ' +
            'írj a <a href="mailto:zsedelydavid.edzo@gmail.com">zsedelydavid.edzo@gmail.com</a> címre, ' +
            'vagy keress Messengeren — ott azonnal válaszolok.',
            'err'
          );
        });
    });
  }

  /* --------------------------------------------- 9. Galéria lightbox --- */
  var galBtns = Array.prototype.slice.call(document.querySelectorAll('.gal button'));
  if (galBtns.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Galéria nagy nézet');
    lb.innerHTML =
      '<button class="lb-close" aria-label="Bezárás">✕</button>' +
      '<button class="lb-nav lb-prev" aria-label="Előző kép">‹</button>' +
      '<img alt="">' +
      '<button class="lb-nav lb-next" aria-label="Következő kép">›</button>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var idx = 0, lastFocus = null;

    function show(i) {
      idx = (i + galBtns.length) % galBtns.length;
      var src = galBtns[idx].getAttribute('data-full');
      var alt = galBtns[idx].querySelector('img').alt;
      lbImg.src = src;
      lbImg.alt = alt;
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }

    galBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { open(i); });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ----------------------------------------------- 10. Év a láblécben --- */
  var ev = document.getElementById('ev');
  if (ev) ev.textContent = new Date().getFullYear();

  /* ------------------------------------------ 11. Süti-hozzájárulás --- */
  // Csak a hozzájárulás-köteles külső tartalom vár engedélyre: external = Facebook-
  // vélemények, booking = Google Naptár foglaló. A döntés megjegyzése feltétlenül
  // szükséges tárolás. 180 nap után újra megkérdezzük. A „booking” mező előtti
  // (csak a Facebookról szóló) döntések érvényesek maradnak, a naptárhoz nem adnak engedélyt.
  //
  // MÉRÉS: ide kell beírni az azonosítókat. Amíg üresek, semmilyen mérőkód nem töltődik be,
  // és a süti-ablak sem kérdez rá a statisztikai / hirdetési sütikre.
  //   ga4:       Google Analytics 4 mérési azonosító, pl. 'G-ABC123XYZ'
  //   metaPixel: Meta (Facebook) Pixel azonosító, pl. '123456789012345'
  var TRACK = { ga4: 'G-W3S3HBLFCW', metaPixel: '' };
  var HAS_STATS = /^G-[A-Z0-9]+$/.test(TRACK.ga4);
  var HAS_ADS = /^[0-9]{6,20}$/.test(TRACK.metaPixel);

  var CK_KEY = 'zd_consent';
  var CK_VERSION = 1;
  var CK_MAX_AGE = 180 * 24 * 60 * 60 * 1000;

  var consent = (function () {
    try {
      var c = JSON.parse(localStorage.getItem(CK_KEY));
      if (c && c.v === CK_VERSION && Date.now() - new Date(c.date).getTime() < CK_MAX_AGE) return c;
    } catch (e) {}
    return null;
  })();

  var ck = null;

  function hasConsent(key) { return !!(consent && consent[key]); }

  // A mérési hozzájárulás (stats, ads) újabb, mint a régi döntések: ha egy mérést bekapcsoltunk,
  // de a mentett döntés még nem szólt róla, újra megkérdezzük (a régi választás előre ki van töltve).
  function consentIncomplete() {
    return !consent || (HAS_STATS && !('stats' in consent)) || (HAS_ADS && !('ads' in consent));
  }

  function setConsent(choice) {
    var hadExternal = hasConsent('external');
    var hadTracking = hasConsent('stats') || hasConsent('ads');
    consent = {
      v: CK_VERSION, date: new Date().toISOString(),
      external: !!choice.external, booking: !!choice.booking,
      stats: !!choice.stats, ads: !!choice.ads
    };
    try { localStorage.setItem(CK_KEY, JSON.stringify(consent)); } catch (e) {}
    hideBanner();
    // a már betöltött Facebook-tartalmat és mérőkódot csak újratöltéssel lehet eltávolítani
    if ((hadExternal && !consent.external && document.getElementById('fb-root')) ||
        (hadTracking && (!consent.stats || !consent.ads) && trackingLoaded())) {
      if (!consent.stats) clearCookies(/^_ga/);
      if (!consent.ads) clearCookies(/^_fb[pc]$/);
      window.location.reload();
      return;
    }
    document.dispatchEvent(new CustomEvent('zd:consent'));
  }

  function hideBanner() {
    if (ck) { ck.remove(); ck = null; }
  }

  function showBanner(openPrefs) {
    if (ck) {
      if (openPrefs) togglePrefs(true);
      return;
    }
    ck = document.createElement('div');
    ck.className = 'ck';
    ck.setAttribute('role', 'dialog');
    ck.setAttribute('aria-modal', 'false');
    ck.setAttribute('aria-labelledby', 'ck-ttl');
    ck.setAttribute('aria-describedby', 'ck-txt');
    ck.innerHTML =
      '<p class="ck-ttl" id="ck-ttl">Sütik és külső tartalom</p>' +
      '<p class="ck-txt" id="ck-txt">' +
      (HAS_ADS
        ? (HAS_STATS ? 'Statisztikai és hirdetési' : 'Hirdetési') + ' sütiket csak a hozzájárulásoddal használok: ezekből látom, hány látogató érkezik és melyik hirdetés hasznos. '
        : HAS_STATS
        ? 'Statisztikai sütiket csak a hozzájárulásoddal használok: ezekből látom, hány látogató érkezik és honnan. Hirdetési sütit az oldal nem használ. '
        : 'Az oldal nem használ nyomkövető, statisztikai vagy hirdetési sütiket. ') +
      'A Vélemények résznél élő Facebook-tartalmat, az Időpontfoglalás oldalon a Google Naptár foglalóját jeleníthetjük meg; ' +
      'ezek a Meta, illetve a Google sütijeit használják — csak a hozzájárulásoddal töltjük be őket. ' +
      '<a href="/adatkezeles#sutik">Részletek</a></p>' +
      '<div class="ck-prefs" id="ck-prefs" hidden>' +
        '<div class="ck-row"><div><b>Feltétlenül szükséges</b>' +
          '<span>A süti-döntésed megjegyzése a böngésződben (180 napig). Hozzájárulást nem igényel, nem kapcsolható ki.</span></div>' +
          '<span class="ck-always">Mindig aktív</span></div>' +
        '<label class="ck-row" for="ck-ext"><div><b>Külső tartalom — Facebook</b>' +
          '<span>A Facebook-értékelések élő beágyazása. Bekapcsolás esetén a Meta Platforms Ireland Ltd. sütiket helyezhet el, ' +
          'és megkapja többek között az IP-címedet és a böngésződ adatait — akkor is, ha nincs Facebook-fiókod.</span></div>' +
          '<input type="checkbox" class="ck-switch" id="ck-ext"></label>' +
        '<label class="ck-row" for="ck-bk"><div><b>Külső tartalom — Google Naptár</b>' +
          '<span>Az időpontfoglaló naptár beágyazása az Időpontfoglalás oldalon. Bekapcsolás esetén a Google Ireland Ltd. sütiket helyezhet el, ' +
          'és megkapja többek között az IP-címedet és a böngésződ adatait — akkor is, ha nincs Google-fiókod.</span></div>' +
          '<input type="checkbox" class="ck-switch" id="ck-bk"></label>' +
        (HAS_STATS ? '<label class="ck-row" for="ck-st"><div><b>Statisztika — Google Analytics</b>' +
          '<span>Névtelen látogatottsági adatok: mely oldalakat nézik, honnan érkeznek a látogatók. A Google Ireland Ltd. sütiket helyez el ' +
          '(_ga, legfeljebb 2 évig), és megkapja többek között az IP-címedet és a böngésződ adatait.</span></div>' +
          '<input type="checkbox" class="ck-switch" id="ck-st"></label>' : '') +
        (HAS_ADS ? '<label class="ck-row" for="ck-ad"><div><b>Hirdetés — Meta Pixel</b>' +
          '<span>A Facebook- és Instagram-hirdetések eredményének mérése, és hogy a látogatók később releváns hirdetést lássanak. A Meta Platforms Ireland Ltd. ' +
          'sütiket helyez el (_fbp, 90 napig), és megkapja többek között az IP-címedet és a böngésződ adatait.</span></div>' +
          '<input type="checkbox" class="ck-switch" id="ck-ad"></label>' : '') +
      '</div>' +
      '<div class="ck-btns">' +
        '<button type="button" class="ck-btn" data-ck="reject">Elutasítom</button>' +
        '<button type="button" class="ck-btn" data-ck="accept">Elfogadom</button>' +
        '<button type="button" class="ck-btn" data-ck="save" hidden>Választás mentése</button>' +
        '<button type="button" class="ck-link" data-ck="prefs" aria-expanded="false" aria-controls="ck-prefs">Beállítások</button>' +
      '</div>';

    ck.querySelector('#ck-ext').checked = hasConsent('external');
    ck.querySelector('#ck-bk').checked = hasConsent('booking');
    var st = ck.querySelector('#ck-st'), ad = ck.querySelector('#ck-ad');
    if (st) st.checked = hasConsent('stats');
    if (ad) ad.checked = hasConsent('ads');
    ck.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ck]');
      if (!b) return;
      var a = b.getAttribute('data-ck');
      if (a === 'accept') setConsent({ external: true, booking: true, stats: HAS_STATS, ads: HAS_ADS });
      else if (a === 'reject') setConsent({ external: false, booking: false, stats: false, ads: false });
      else if (a === 'save') setConsent({
        external: ck.querySelector('#ck-ext').checked,
        booking: ck.querySelector('#ck-bk').checked,
        stats: !!(st && st.checked),
        ads: !!(ad && ad.checked)
      });
      else if (a === 'prefs') togglePrefs();
    });

    var skip = document.querySelector('.skip');
    document.body.insertBefore(ck, skip ? skip.nextSibling : document.body.firstChild);
    if (openPrefs) togglePrefs(true);
  }

  function togglePrefs(force) {
    var prefs = ck.querySelector('#ck-prefs');
    var open = typeof force === 'boolean' ? force : prefs.hidden;
    prefs.hidden = !open;
    ck.querySelector('[data-ck="save"]').hidden = !open;
    var t = ck.querySelector('[data-ck="prefs"]');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
    t.textContent = open ? 'Beállítások bezárása' : 'Beállítások';
  }

  if (consentIncomplete()) showBanner(false);

  document.addEventListener('click', function (e) {
    var o = e.target.closest('.ck-open');
    if (!o) return;
    e.preventDefault();
    showBanner(true);
    ck.querySelector('#ck-ext').focus();
  });

  /* ---------------------- 12. Facebook vélemények (csak hozzájárulással) --- */
  var fbFrame = document.getElementById('fb-revs-frame');
  if (fbFrame) {
    var fbInView = !('IntersectionObserver' in window);
    var fbStarted = false;

    var fbFallback = function () {
      fbFrame.innerHTML =
        '<div class="fb-revs-fallback">' +
        '<div class="stars" aria-label="Facebook értékelések">★★★★★</div>' +
        '<p>A böngésződ blokkolja a Facebook-tartalmat, ezért itt nem jelenik meg élőben — de a véleményeket megnézheted közvetlenül a Facebook oldalunkon.</p>' +
        '</div>';
    };

    // A Facebook a megadott szélességben rajzol, és később nem igazodik:
    // a keret tényleges belső szélességét adjuk át (a plugin 180–500 px-et fogad el).
    var fbWidth = function () {
      var cs = window.getComputedStyle(fbFrame);
      var w = fbFrame.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      return Math.max(180, Math.min(500, Math.floor(w)));
    };
    var fbW = 0;
    var renderFb = function () {
      fbW = fbWidth();
      var pageBox = document.createElement('div');
      pageBox.className = 'fb-page';
      pageBox.setAttribute('data-href', 'https://www.facebook.com/profile.php?id=61579859533449');
      pageBox.setAttribute('data-tabs', 'reviews');
      pageBox.setAttribute('data-width', String(fbW));
      pageBox.setAttribute('data-height', '700');
      pageBox.setAttribute('data-small-header', 'false');
      pageBox.setAttribute('data-adapt-container-width', 'true');
      pageBox.setAttribute('data-hide-cover', 'false');
      fbFrame.innerHTML = '';
      fbFrame.appendChild(pageBox);
    };

    var startFb = function () {
      if (fbStarted || !fbInView || !consent || !consent.external) return;
      fbStarted = true;
      renderFb();

      var fbCheck = window.setTimeout(function () {
        if (!fbFrame.querySelector('iframe')) fbFallback();
      }, 7000);

      if (window.FB) {
        window.clearTimeout(fbCheck);
        window.FB.XFBML.parse(fbFrame);
        return;
      }
      var fbRoot = document.createElement('div');
      fbRoot.id = 'fb-root';
      document.body.appendChild(fbRoot);

      var s = document.createElement('script');
      s.async = true;
      s.defer = true;
      s.crossOrigin = 'anonymous';
      s.src = 'https://connect.facebook.net/hu_HU/sdk.js#xfbml=1&version=v19.0';
      s.onerror = function () {
        window.clearTimeout(fbCheck);
        fbFallback();
      };
      document.body.appendChild(s);
    };

    if (!fbInView) {
      new IntersectionObserver(function (entries, obs) {
        if (!entries.some(function (en) { return en.isIntersecting; })) return;
        obs.disconnect();
        fbInView = true;
        startFb();
      }, { rootMargin: '200px 0px' }).observe(fbFrame);
    }

    fbFrame.addEventListener('click', function (e) {
      if (e.target.closest('[data-consent-external]')) {
        setConsent({ external: true, booking: hasConsent('booking') });
      }
    });
    var fbResize;
    window.addEventListener('resize', function () {
      if (!fbStarted || !window.FB) return;
      window.clearTimeout(fbResize);
      fbResize = window.setTimeout(function () {
        if (!fbFrame.querySelector('.fb-page') || Math.abs(fbWidth() - fbW) < 40) return;
        renderFb();
        window.FB.XFBML.parse(fbFrame);
      }, 300);
    });

    document.addEventListener('zd:consent', startFb);
    startFb();
  }

  /* ------------------- 13. Időpontfoglaló naptár (csak hozzájárulással) --- */
  // A foglalási link egyetlen helyen van: a foglalas.html #bk-link hivatkozásában
  // (az admin panelen is átírható). Beágyazni csak a teljes
  // calendar.google.com/calendar/appointments/schedules/… címet lehet; a rövid
  // calendar.app.google/… link csak új lapon nyitható meg.
  var bkFrame = document.getElementById('bk-frame');
  var bkLink = document.getElementById('bk-link');
  if (bkFrame && bkLink) {
    var bkUrl = (bkLink.getAttribute('href') || '').trim();
    var bkEmbeddable = /^https:\/\/calendar\.google\.com\/calendar\/(u\/\d+\/)?appointments\/schedules\/[\w=-]{10,}/.test(bkUrl);
    var bkShortLink = /^https:\/\/calendar\.app\.google\/\w+/.test(bkUrl);
    var bkIcon = bkFrame.querySelector('.bk-ico');
    var bkPlaceholder = bkFrame.innerHTML;

    var bkBox = function (title, text) {
      return '<div class="bk-consent">' + (bkIcon ? bkIcon.outerHTML : '') +
        '<p class="bk-ttl">' + title + '</p><p>' + text + '</p></div>';
    };

    if (!bkEmbeddable && !bkShortLink) {
      // még nincs beállítva érvényes foglalási link
      bkFrame.innerHTML = bkBox('Hamarosan',
        'Az online foglalás hamarosan indul. Addig hívj a <a href="tel:+36702818799">+36 70 281 8799</a> számon, ' +
        'vagy írj a <a href="/#kapcsolat">kapcsolatfelvételi űrlapon</a>, és egyeztetünk egy időpontot.');
      bkLink.parentNode.hidden = true;
    } else if (!bkEmbeddable) {
      // rövid link: nem ágyazható be, a Google oldala új lapon nyílik
      bkFrame.innerHTML = bkBox('Szabad időpontok',
        'A szabad időpontokat és a foglalást a Google Naptár oldalán, új lapon találod.');
      var bkBtn = document.createElement('a');
      bkBtn.className = 'btn btn-primary';
      bkBtn.href = bkUrl;
      bkBtn.target = '_blank';
      bkBtn.rel = 'noopener';
      bkBtn.textContent = 'Foglalás megnyitása';
      bkFrame.querySelector('.bk-consent').appendChild(bkBtn);
      bkLink.parentNode.hidden = true;
    } else {
      var bkSync = function () {
        if (hasConsent('booking')) {
          if (bkFrame.querySelector('iframe')) return;
          var src = new URL(bkUrl);
          src.searchParams.set('gv', 'true');
          var ifr = document.createElement('iframe');
          ifr.src = src.toString();
          ifr.title = 'Időpontfoglalás – Zsédely Dávid naptára (Google Naptár)';
          // a Google-oldal fejléce átlátszó: betöltés után a „Naptár betöltése…” felirat eltűnik
          ifr.addEventListener('load', function () { bkFrame.classList.add('is-ready'); });
          bkFrame.classList.remove('is-ready');
          bkFrame.innerHTML = '';
          bkFrame.appendChild(ifr);
          bkFrame.classList.add('is-on');
        } else if (bkFrame.classList.contains('is-on')) {
          // visszavont hozzájárulás: a naptár eltűnik, a helykitöltő visszakerül
          bkFrame.classList.remove('is-on');
          bkFrame.innerHTML = bkPlaceholder;
        }
      };
      bkFrame.addEventListener('click', function (e) {
        if (e.target.closest('[data-consent-booking]')) {
          setConsent({ external: hasConsent('external'), booking: true });
        }
      });
      document.addEventListener('zd:consent', bkSync);
      bkSync();
    }
  }


  /* ------------------------------ 14. Mérés: GA4 + Meta Pixel (csak hozzájárulással) --- */
  // Az azonosítók a 11. pont elején (TRACK). Hozzájárulás nélkül semmi nem töltődik be.
  // Események (GA4 / Meta):
  //   űrlap elküldve (köszönőoldal)      → generate_lead          / Lead
  //   foglalóoldal megnyitva             → foglalas_megnyitas     / ViewContent
  //   a beágyazott naptár használata      → foglalas_naptar        / Schedule (a foglalás szándéka; a naptáron belüli tényleges foglalást a Google nem jelzi vissza)
  //   telefon, e-mail, Instagram, Messenger, Facebook kattintás → kapcsolat_kattintas / Contact
  var gaOn = false, fbOn = false;
  function trackingLoaded() { return gaOn || fbOn; }

  function clearCookies(re) {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!re.test(n)) return;
      var host = location.hostname, parts = host.split('.');
      var domains = ['', host, '.' + host, '.' + parts.slice(-2).join('.')];
      domains.forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function loadScript(src) {
    var sc = document.createElement('script');
    sc.async = true; sc.src = src;
    document.head.appendChild(sc);
  }

  function startGa() {
    if (gaOn || !HAS_STATS || !hasConsent('stats')) return;
    gaOn = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: hasConsent('ads') ? 'granted' : 'denied',
      ad_user_data: hasConsent('ads') ? 'granted' : 'denied',
      ad_personalization: hasConsent('ads') ? 'granted' : 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', TRACK.ga4);
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(TRACK.ga4));
  }

  function startFbq() {
    if (fbOn || !HAS_ADS || !hasConsent('ads')) return;
    fbOn = true;
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    loadScript('https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', TRACK.metaPixel);
    window.fbq('track', 'PageView');
  }

  function track(ga, gaParams, fb, fbParams) {
    if (gaOn && window.gtag) window.gtag('event', ga, gaParams || {});
    if (fbOn && window.fbq) window.fbq('track', fb, fbParams || {});
  }

  var pageEventsSent = false;
  function startTracking() {
    startGa();
    startFbq();
    if (pageEventsSent || !trackingLoaded()) return;
    pageEventsSent = true;
    var path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '');
    // a köszönőoldalt csak valódi űrlapküldés után számoljuk (frissítés, közvetlen megnyitás nem)
    if (path === '/koszonjuk') {
      var sent = null;
      try { sent = sessionStorage.getItem('zd_form_sent'); sessionStorage.removeItem('zd_form_sent'); } catch (e) {}
      if (sent) track('generate_lead', { form_name: sent }, 'Lead', { content_name: sent });
    }
    if (path === '/foglalas') track('foglalas_megnyitas', {}, 'ViewContent', { content_name: 'foglalas' });
  }

  // űrlapküldés megjelölése a köszönőoldal számára (hozzájárulás nélkül is, ez csak a fülön belüli jelzés)
  document.addEventListener('submit', function (e) {
    var fm = e.target;
    if (!fm || !fm.matches('form[data-netlify]')) return;
    try { sessionStorage.setItem('zd_form_sent', fm.getAttribute('name') || 'urlap'); } catch (err) {}
  }, true);

  // kapcsolatfelvételi kattintások
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !trackingLoaded()) return;
    var h = a.getAttribute('href'), m = null;
    if (/^tel:/i.test(h)) m = 'telefon';
    else if (/^mailto:/i.test(h)) m = 'email';
    else if (/(m\.me|messenger\.com)/i.test(h)) m = 'messenger';
    else if (/instagram\.com/i.test(h)) m = 'instagram';
    else if (/facebook\.com/i.test(h)) m = 'facebook';
    if (m) track('kapcsolat_kattintas', { method: m }, 'Contact', { content_name: m });
  });

  // a beágyazott foglalónaptár használata: a fókusz átkerül a naptár keretébe
  var bkUsed = false;
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var f = document.activeElement;
      if (bkUsed || !f || f.tagName !== 'IFRAME' || !/calendar\.google\.com/.test(f.src || '')) return;
      bkUsed = true;
      track('foglalas_naptar', {}, 'Schedule', {});
    }, 0);
  });

  startTracking();
  document.addEventListener('zd:consent', startTracking);

})();
