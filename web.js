/* Cüzdan, iPhone / tarayıcı tarafı: ana ekran anlatımı, internetsiz çalışma, güncelleme, ikinci kayıt kopyası */
(function () {
  'use strict';
  var d = document, root = d.documentElement, nav = navigator, ua = nav.userAgent || '';
  var mm = function (q) { try { return !!window.matchMedia && matchMedia(q).matches; } catch (e) { return false; } };
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && nav.maxTouchPoints > 1);
  var standalone = nav.standalone === true || mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)');
  var DATA = 'cuzdan_v1', REV = 'cuzdan_rev', BKP = 'cuzdan_sonyedek';
  var CZ = window.CZ = { v: '1.7', build: 'aa0dfef', ios: ios, standalone: standalone };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  var okData = function (s) { try { var o = JSON.parse(s || 'null'); return !!(o && Array.isArray(o.accounts) && Array.isArray(o.txs)); } catch (e) { return false; } };

  /* ---------- Üst çubuğun (saat, pil) zemini seçili temayla aynı olsun ---------- */
  var base = '#EBEEF2', dimmed = 0;
  function paint() {
    var ms = d.querySelectorAll('meta[name="theme-color"]'), i, bg = base;
    if (dimmed && /^#[0-9a-f]{6}$/i.test(base)) { // karartılmış arka planla aynı ton
      bg = '#' + [8, 12, 20].map(function (k, n) { var v = parseInt(base.substr(1 + n * 2, 2), 16); return ('0' + Math.round(v * (1 - dimmed) + k * dimmed).toString(16)).slice(-2); }).join('');
    }
    for (i = 1; i < ms.length; i++) ms[i].remove();
    var m = ms[0]; if (!m) { m = d.createElement('meta'); m.name = 'theme-color'; d.head.appendChild(m); }
    m.removeAttribute('media'); if (m.content !== bg) m.content = bg;
    if (ios) band(bg);
  }
  var strip = null, stripT = null;
  function place() { var v = window.visualViewport; if (strip) strip.style.top = (v && v.offsetTop > 0 ? v.offsetTop : 0) + 'px'; }
  function band(bg) {
    clearTimeout(stripT);
    if (!dimmed) { if (strip) { strip.classList.remove('on'); stripT = setTimeout(function () { if (strip) { strip.remove(); strip = null; } }, 260); } return; }
    if (!strip) { strip = d.createElement('div'); strip.id = 'topdim'; strip.setAttribute('aria-hidden', 'true'); d.body.appendChild(strip); void strip.offsetWidth; }
    strip.style.background = bg; place(); strip.classList.add('on');
  }
  CZ.fade = function (v) { if (strip) { strip.style.transition = v === null ? '' : 'none'; strip.style.opacity = v === null ? '' : String(v); } };
  if (ios && window.visualViewport) { visualViewport.addEventListener('resize', place); visualViewport.addEventListener('scroll', place); }
  CZ.theme = function (bg) { base = bg; paint(); };
  /* Pencere ya da menü açıkken üst çubuk da sayfayla birlikte kararsın */
  CZ.dim = function (a) { if (a !== dimmed) { dimmed = a; paint(); } };
  var lockY = null;
  CZ.layers = function (l) {
    var has = function (k) { return l.indexOf(k) >= 0; }, open = has('sheet') || has('menu') || has('cpop');
    if (open && lockY === null) lockY = window.scrollY; else if (!open) lockY = null;
    CZ.dim(has('menu') ? 0.6 : open ? 0.5 : 0);
  };

  /* ---------- Kayıtların ikinci kopyası (IndexedDB): biri bozulur ya da eksik kalırsa diğerinden döner ---------- */
  var dbp = null;
  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, no) {
      if (!window.indexedDB) return no(new Error('yok'));
      var r = indexedDB.open('cuzdan', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { var x = r.result; x.onversionchange = function () { x.close(); dbp = null; }; ok(x); };
      r.onerror = r.onblocked = function () { no(r.error || new Error('acilmadi')); };
    });
    dbp.catch(function () { dbp = null; });
    return dbp;
  }
  function idbGet() {
    return db().then(function (x) { return new Promise(function (ok, no) { var q = x.transaction('kv').objectStore('kv').get('veri'); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { no(q.error); }; }); });
  }
  function idbPut(rec) {
    return db().then(function (x) { return new Promise(function (ok, no) { var t = x.transaction('kv', 'readwrite'); t.objectStore('kv').put(rec, 'veri'); t.oncomplete = ok; t.onerror = t.onabort = function () { no(t.error); }; }); });
  }
  var busy = false, next = null;
  function pump() {
    if (busy || !next) return; busy = true; var rec = next; next = null;
    idbPut(rec).catch(function () { /* asıl kayıt localStorage'da duruyor */ }).then(function () { busy = false; pump(); });
  }
  CZ.keep = function (json) { var r = (+get(REV) || 0) + 1; set(REV, String(r)); next = { rev: r, t: Date.now(), v: json }; pump(); };
  function check() {
    return idbGet().then(function (rec) {
      var ls = get(DATA), lr = +get(REV) || 0, lok = okData(ls);
      if (rec && okData(rec.v) && (!lok || rec.rev > lr)) {
        if (set(DATA, rec.v)) { set(REV, String(rec.rev)); CZ.restored = true; if (CZ.booted) location.reload(); } // geç döndüyse doğru kayıtla baştan aç
      }
      else if (lok && (!rec || rec.rev < lr || !lr)) { if (!lr) set(REV, '1'); next = { rev: lr || 1, t: Date.now(), v: ls }; pump(); }
    });
  }
  CZ.ready = Promise.race([check().catch(function () { /* ikinci kopya kullanılamıyor */ }), new Promise(function (ok) { setTimeout(ok, 900); })]);
  if (standalone) { try { if (nav.storage && nav.storage.persist) nav.storage.persist().catch(function () {}); } catch (e) { /* desteklenmiyor */ } }

  /* ---------- Yedek dosyası: iPhone'un paylaş penceresi (Dosyalar'a Kaydet, WhatsApp...) ---------- */
  CZ.lastBackup = function () { return get(BKP) || ''; };
  CZ.saveFile = function (name, text, today) {
    var done = function () { set(BKP, today); return 'ok'; }, file = null;
    try { file = new File([text], name, { type: 'application/json' }); } catch (e) { file = null; }
    var can = false; try { can = !!(file && nav.canShare && nav.share && nav.canShare({ files: [file] })); } catch (e) { can = false; }
    if (can && (ios || mm('(pointer: coarse)'))) {
      return nav.share({ files: [file] }).then(done, function (e) { return e && e.name === 'AbortError' ? 'cancel' : 'fail'; });
    }
    if (ios) return Promise.resolve('fail'); // iPhone'da doğrudan indirme uygulamanın üstüne açılıp kalıyor, o yüzden kullanılmaz
    try {
      var u = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = d.createElement('a');
      a.href = u; a.download = name; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
      return Promise.resolve(done());
    } catch (e) { return Promise.resolve('fail'); }
  };

  /* Dokunulan yerin üstünde aşağı yukarı kayan bir alan var mı */
  CZ.scroller = function (n, end) {
    for (; n && n !== end && n.nodeType === 1; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n;
    return null;
  };

  /* ---------- iOS: klavye kapanınca alt menü yukarıda asılı kalabiliyor, sayfayı yerine oturt ---------- */
  var typing = function () { var a = d.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
  function settle() {
    if (typing()) return;
    var y = lockY === null ? window.scrollY : lockY, max = d.documentElement.scrollHeight - window.innerHeight;
    if (max < 1) { window.scrollTo(0, 0); return; }
    var k = y > 0 ? y - 1 : 1; window.scrollTo(0, k); window.scrollTo(0, y);
  }
  if (ios) {
    d.addEventListener('focusout', function () { setTimeout(settle, 60); setTimeout(settle, 420); });
    ['gesturestart', 'gesturechange'].forEach(function (n) { d.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  }

  /* ---------- İnternetsiz çalışma ve kendiliğinden güncelleme ---------- */
  var busyUi = function () { return typing() || !!d.querySelector('#sheet.on,.qm,.cpop,#install'); };
  function sw() {
    if (!('serviceWorker' in nav)) return;
    var had = !!nav.serviceWorker.controller, moved = false, last = Date.now();
    nav.serviceWorker.addEventListener('controllerchange', function () { if (!had) { had = true; return; } if (moved) return; moved = true; location.reload(); });
    nav.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      var apply = function () { if (reg.waiting && nav.serviceWorker.controller && !busyUi()) reg.waiting.postMessage('yenile'); };
      d.addEventListener('visibilitychange', function () {
        if (d.visibilityState === 'hidden') { apply(); return; } // uygulamadan çıkarken yeni sürüme geç, açık form varsa bekle
        if (Date.now() - last > 60000) { last = Date.now(); reg.update().catch(function () { /* internet yok */ }); }
      });
      CZ.checkUpdate = function () { return reg.update().then(function () { return !!(reg.waiting || reg.installing); }); };
      CZ.applyUpdate = apply;
      if (reg.waiting) apply(); // önceki açılışta inmiş sürüm hazır bekliyor
    }).catch(function () { /* internetsiz çalışma kurulamadı, uygulama yine açılır */ });
  }

  /* ---------- Safari'de açılınca: ana ekrana nasıl eklenir ---------- */
  var S = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var SHARE = S('<path d="M12 15V3.5M8 7l4-4 4 4"/><path d="M7.5 10.5H6A1.5 1.5 0 0 0 4.5 12v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1.5"/>'),
    ADD = S('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'), OK = S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), DOWN = S('<path d="M6 9.5l6 6 6-6"/>');
  CZ.guide = function () {
    if (d.getElementById('install')) return;
    var inapp = ios && (!/Safari\//.test(ua) || /Instagram|FBA[NV]|FB_IAB|Line\/|Snapchat|TikTok|musical_ly/i.test(ua));
    var el = d.createElement('div'); el.id = 'install'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Cüzdan\'ı ana ekrana ekle');
    var h = '<div class="in"><img class="logo" src="icons/icon-180.png" alt="" width="68" height="68"><h1>Cüzdan</h1>';
    if (ios) {
      h += '<p>Uygulama gibi kullanmak için ana ekranına ekle.</p>';
      if (inapp) h += '<div class="warn">Bu sayfa Safari\'de açılmamış. Adresi kopyala, Safari\'yi aç ve oraya yapıştır.<br><button class="btn" type="button" data-cz="copy">Adresi kopyala</button></div>';
      h += '<ol><li><span class="g">' + SHARE + '</span><div><b>Paylaş\'ı aç</b><span class="t">Adres çubuğunun yanındaki düğmeye dokun (üç nokta ya da üç çizgi), sonra Paylaş\'ı seç. Paylaş simgesi görünüyorsa doğrudan ona dokun.</span></div></li>' +
        '<li><span class="g">' + ADD + '</span><div><b>Ana Ekrana Ekle\'yi seç</b><span class="t">Görünmüyorsa alttaki sıranın sonundaki Daha Fazla\'ya <span class="down">' + DOWN + '</span> dokun, listede çıkar.</span></div></li>' +
        '<li><span class="g">' + OK + '</span><div><b>Ekle\'ye dokun</b><span class="t">Web Uygulaması Olarak Aç seçeneği açık kalsın.</span></div></li></ol>' +
        '<p class="note">Sonra Safari\'yi kapat, ana ekrandaki Cüzdan ikonundan gir. Kayıtlarını orada tutmaya başla, Safari\'de girilenler ikona geçmez.</p>';
    } else h += '<p>Bu adres iPhone için. iPhone\'da Safari ile açınca ana ekrana nasıl ekleneceği burada anlatılır.</p>';
    h += '<div class="go"><button type="button" data-cz="skip">' + (ios ? 'Eklemeden örnek veriyle göz at' : 'Bu tarayıcıda aç') + '</button></div></div>';
    el.innerHTML = h;
    el.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-cz]'); if (!b) return;
      if (b.getAttribute('data-cz') === 'skip') { el.remove(); return; }
      var a = location.origin + location.pathname, ok = function () { b.textContent = 'Kopyalandı'; };
      try { nav.clipboard.writeText(a).then(ok, function () { window.prompt('Adresi kopyala', a); }); } catch (x) { window.prompt('Adresi kopyala', a); }
    });
    d.body.appendChild(el);
  };
  /* Safari sekmesinde gerçek kayıt başlatılmasın: iPhone'da önce ana ekrana eklenmeli */
  CZ.blockTab = function () { if (ios && !standalone) { CZ.guide(); return true; } return false; };

  if (!standalone) CZ.guide();
  if (d.readyState === 'complete') sw(); else window.addEventListener('load', sw);
})();
