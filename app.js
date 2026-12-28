/* Cüzdan: arayüz ve saklama */
(function () {
  'use strict';
  const W = window.WL;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = x => JSON.parse(JSON.stringify(x));
  const uid = () => 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const LS = 'cuzdan_v1', LST = 'cuzdan_theme';
  const REDUCED = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Temalar: renkler style.css'te (data-theme). Buradaki değerler önizleme kartları, widget ve açılış zemini için. */
  const THEMES = [
    { id: 'dark', n: 'Gece mavisi', tone: 'dark', bg: '#0C1017', sf: '#151A23', ink: '#E9EDF4', mu: '#9AA5B6', ln: '#262D3A', ac: '#8CA0FF', on: '#0C1017', pos: '#3DD6A0', neg: '#FF8A7A' },
    { id: 'light', n: 'Gün', tone: 'light', bg: '#EBEEF2', sf: '#FFFFFF', ink: '#0F1A2B', mu: '#5A6678', ln: '#DCE1E8', ac: '#2540D9', on: '#FFFFFF', pos: '#0B8A5A', neg: '#D13A2E' },
    { id: 'amber', n: 'Kehribar', tone: 'dark', bg: '#14100C', sf: '#1F1812', ink: '#F5EDE4', mu: '#B5A594', ln: '#33291F', ac: '#FF9A4D', on: '#1A0F05', pos: '#4FD6A0', neg: '#FF8A7A' },
    { id: 'forest', n: 'Orman', tone: 'dark', bg: '#0A1410', sf: '#111F19', ink: '#E6F2EC', mu: '#8FAA9D', ln: '#1E3027', ac: '#4FD1A1', on: '#04140D', pos: '#7BE3AE', neg: '#FF8A7A' },
    { id: 'violet', n: 'Mor gece', tone: 'dark', bg: '#110E1A', sf: '#1B1628', ink: '#EEE9F7', mu: '#A69BBF', ln: '#2D2540', ac: '#B48CFF', on: '#140B26', pos: '#3DD6A0', neg: '#FF8A9A' },
    { id: 'amoled', n: 'AMOLED', tone: 'dark', bg: '#000000', sf: '#0D0D10', ink: '#ECEFF4', mu: '#9097A5', ln: '#202228', ac: '#8CA0FF', on: '#000000', pos: '#3DD6A0', neg: '#FF8A7A' },
    { id: 'peach', n: 'Şeftali', tone: 'light', bg: '#FBF1E8', sf: '#FFFFFF', ink: '#2A1D12', mu: '#7A6552', ln: '#EBDCCD', ac: '#C9500C', on: '#FFFFFF', pos: '#0B7A4F', neg: '#C8372D' },
  ];
  const TH = id => THEMES.find(t => t.id === id) || null;
  function applyTheme(m) {
    const r = document.documentElement, t = TH(m);
    if (t) { r.setAttribute('data-theme', t.id); r.setAttribute('data-tone', t.tone); } else { r.removeAttribute('data-theme'); r.removeAttribute('data-tone'); }
    CZ.theme((t || TH(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')).bg);
  }
  function themeMode() { try { const v = localStorage.getItem(LST) || 'auto'; return TH(v) ? v : 'auto'; } catch (e) { return 'auto'; } }
  /* Temanın sayfa zemini ve telefonun durum çubuğu simgeleri de temayla birlikte değişir */
  function paintTheme(m) {
    applyTheme(m); const t = TH(m) || TH(sysDark() ? 'dark' : 'light');
    document.documentElement.style.background = t.bg; nativeLook(t);
  }
  /* Tema geçişi: eski ve yeni ekran 0,35 sn'de birbirine karışır. Karışımı ekran kartı yapar, bütün renkler aynı anda döner.
     Bunu bilmeyen eski WebView'de öğe öğe renk geçişi (tfade) kullanılır. */
  function themeSwap(fn) {
    const r = document.documentElement;
    if (!REDUCED && document.startViewTransition && document.visibilityState === 'visible') {
      try { const v = document.startViewTransition(fn); [v.ready, v.finished].forEach(p => p.catch(() => {})); return; } catch (e) { /* aşağıdaki yol */ }
    }
    r.classList.add('tfade'); clearTimeout(themeSwap.t); themeSwap.t = setTimeout(() => r.classList.remove('tfade'), 450);
    fn();
  }
  function setTheme(m) {
    try { if (m === 'auto') localStorage.removeItem(LST); else localStorage.setItem(LST, m); } catch (e) { /* tema bu oturumda kalır */ }
    themeSwap(() => { paintTheme(m); render(); });
  }
  const sysDark = () => !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const curTheme = () => TH(themeMode()) || TH(sysDark() ? 'dark' : 'light');
  const isDark = () => curTheme().tone === 'dark';
  applyTheme(themeMode());

  const ACCT = [
    { id: 'bank', label: 'Banka hesabı (TL)', asset: 'TRY', group: 'Banka ve nakit' },
    { id: 'cash', label: 'Nakit (TL)', asset: 'TRY', group: 'Banka ve nakit' },
  ];
    const SPENDABLE = ['bank', 'cash'];
  const TITLES = { ozet: 'Özet', hesap: 'Hesaplar', kart: 'Kartlar', borc: 'Borçlar', butce: 'Bütçe', islem: 'İşlemler', ayar: 'Ayarlar' };

  /* ---------- Biçimlendirme ---------- */
  const nf2 = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const nfG = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 3 });
  const nfC = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 8 });
  const HIDE_KEY = 'cuzdan_hide';
  let HK = 'hesap'; try { HK = localStorage.getItem('cuzdan_hk') === 'kart' ? 'kart' : 'hesap'; } catch (e) { /* kayıt yok */ } // Hesaplar sekmesinde son bakılan görünüm
  let BM = 'fixed', BP = 'cash'; try { BM = localStorage.getItem('cuzdan_bmode') === 'pool' ? 'pool' : 'fixed'; BP = localStorage.getItem('cuzdan_bpool') === 'all' ? 'all' : 'cash'; } catch (e) { /* kayıt yok */ }
  let HIDE = false; try { HIDE = localStorage.getItem(HIDE_KEY) === '1'; } catch (e) { /* kayıt yok */ }
  /* Gizli modda tutarlar yıldız gibi görünür. raw=true: kullanıcının kendi yazdığı tutar, gizlenmez */
  const tl = (x, raw) => HIDE && !raw ? '₺ ••••' : (x < -0.004 ? '−' : '') + '₺' + nf2.format(Math.abs(x));
  function amt(x, a, raw) {
    const s = x < 0 ? '−' : '', v = Math.abs(x);
    if (HIDE && !raw) return a === 'TRY' ? '₺ ••••' : a === 'USD' ? '$••••' : a === 'EUR' ? '€••••' : '•••• ' + (a === 'GOLD' ? 'gr' : a);
    if (a === 'TRY') return tl(x, raw);
    if (a === 'USD') return s + '$' + nf2.format(v);
    if (a === 'EUR') return s + '€' + nf2.format(v);
    if (a === 'GOLD') return s + nfG.format(v) + ' gr';
    return s + nfC.format(v) + ' ' + a;
  }
  const DF1 = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }), DF2 = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }); // her çağrıda yeniden kurulmasın
  const fdate = i => (i ? DF1.format(W.parse(i)) : '');
  const fdateY = i => (i ? DF2.format(W.parse(i)) : '');
  const today = () => W.midnight(new Date());
  const todayIso = () => W.iso(today());
  function dayText(i) {
    const n = Math.round((W.parse(i) - today()) / 864e5);
    return n === 0 ? 'Bugün' : n === 1 ? 'Yarın' : n > 0 ? n + ' gün sonra' : Math.abs(n) + ' gün geçti';
  }
  /* Sayıdan sonra iyelik eki: %85'i, %82'si, %86'sı, %83'ü ... (sayının okunuşuna göre) */
  function trPoss(n) {
    n = Math.abs(Math.round(n));
    const tens = { 10: 'u', 20: 'si', 30: 'u', 40: 'ı', 50: 'si', 60: 'ı', 70: 'i', 80: 'i', 90: 'ı' }, ones = { 1: 'i', 2: 'si', 3: 'ü', 4: 'ü', 5: 'i', 6: 'sı', 7: 'si', 8: 'i', 9: 'u' };
    if (n % 100 === 0) return '\'' + (n === 0 ? 'ı' : 'ü');
    return '\'' + (n % 10 ? ones[n % 10] : tens[n % 100]);
  }
  const num2s = v => (v == null || v === '' || isNaN(v) ? '' : String(v).replace('.', ','));

  /* ---------- İkonlar ---------- */
  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    wallet: '<path d="M4 8V6.5A1.5 1.5 0 0 1 5.5 5H17v3"/><rect x="4" y="8" width="16" height="11" rx="2"/><circle cx="16" cy="13.5" r="1.2"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0112 6c6.4 0 10 6 10 6a17 17 0 01-3.2 3.9M6.6 7.6C4 9.2 2 12 2 12s3.6 6 10 6c1.5 0 2.8-.3 4-.8M9.9 9.9a3 3 0 004.2 4.2"/>',
    arrowOut: '<path d="M7 17L17 7M9 7h8v8"/>',
    arrowIn: '<path d="M17 7L7 17M15 17H7V9"/>',
    trendUp: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    trendDown: '<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
    swap: '<path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bksp: '<path d="M9 5.5h10.5a1.5 1.5 0 011.5 1.5v10a1.5 1.5 0 01-1.5 1.5H9L3 12l6-6.5zM12.5 9.5l5 5m0-5l-5 5"/>',
    receipt: '<path d="M7 4h10v16l-2.5-1.5L12 20l-2.5-1.5L7 20z"/><path d="M10 9h4M10 13h4"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    pie: '<path d="M12 4a8 8 0 1 0 8 8h-8z"/><path d="M15 3.5A8 8 0 0 1 20.5 9H15z"/>',
  };
  const ico = (n, s) => '<svg class="ico" viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[n] + '</svg>';

  /* ---------- Durum ---------- */
  let S = null;
  const UI = { tab: 'ozet', range: { key: 'ay', from: '', to: '' }, demo: false, storage: 'loading', cardOpen: {}, cardSel: '', txFilter: 'all', spendView: 'pie', pieSel: '', yukM: 0, menu: false, txAll: false };
  let CP = null; // açık kategori penceresi
  let FORM = null, QA = null;
  const accOf = id => S.accounts.find(a => a.id === id);
  const ACCS = () => S.accounts.filter(a => (a.asset || 'TRY') === 'TRY'); // sadece TL hesaplar gösterilir
  const cardOf = id => S.cards.find(c => c.id === id);
  const catName = id => { const c = S.cats.find(x => x.id === id); return c ? c.name : 'Diğer'; };

  /* ---------- Saklama: hesabına özel veritabanı + yerel kopya ---------- */
  let col = null, dirtyCfg = false, flushing = false, again = false, timer = null;
  const dirtyM = new Set(), known = new Set();
  // Veritabanında bulunan ay belgelerini de güncelle ki silinen/yüklenen veri eskisiyle karışmasın
  const dirtyAll = () => { dirtyCfg = true; S.txs.forEach(t => dirtyM.add(t.date.slice(0, 7))); known.forEach(k => dirtyM.add(k)); };
  const cfgDoc = () => clone({ accounts: S.accounts, cards: S.cards, debts: S.debts, goals: S.goals, budget: S.budget || 0, budgetDay: S.budgetDay || 1, cats: S.cats, prices: S.prices });

  let SAVEBAD = false; // son kayıt telefona yazılamadıysa kullanıcı "Kaydedildi" yerine uyarı görür
  function mirror() {
    const j = JSON.stringify(S);
    try { localStorage.setItem(LS, j); SAVEBAD = false; } catch (e) { SAVEBAD = true; }
    keepSafe(j); CZ.keep(j);
  }
  /* Telefondaki ikinci kopya (Kasa.java): WebView deposu diske geç indiği için her kayıt buraya da hemen yazılır.
     Numara, asıl kayıttan sonra artar; açılışta numarası büyük olan kopya kullanılır (index.html). */
  const KASA = window.CuzdanKasa || null, NOK = 'cuzdan_no';
  const smallKeys = () => { const a = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf('cuzdan_') === 0 && k !== NOK && k !== LS) a.push(k); } return a.sort(); };
  const prefSig = () => smallKeys().map(k => k + '=' + localStorage.getItem(k)).join('\n');
  let keptSig = null;
  function keepSafe(j) {
    if (!KASA) return;
    try {
      const data = j || localStorage.getItem(LS), o = {}; if (!data) return; // henüz kendi verisi yok (örnek veri)
      smallKeys().forEach(k => { o[k] = localStorage.getItem(k); }); o[LS] = data;
      const n = Math.max(+localStorage.getItem(NOK) || 0, +KASA.no() || 0) + 1;
      try { localStorage.setItem(NOK, String(n)); } catch (e) { /* numara yalnızca kopyada artar */ }
      KASA.yaz(String(n), JSON.stringify(o)); keptSig = prefSig(); SAVEBAD = false;
    } catch (e) { /* kopya yazılamadı, asıl kayıt duruyor */ }
  }
  /* Tema, ad, hatırlatma gibi ayarlar değiştiyse onlar da kopyaya girsin */
  function keepPrefs() { if (KASA && keptSig !== null) { try { if (prefSig() !== keptSig) keepSafe(); } catch (e) { /* yok say */ } } }
  ['click', 'change', 'submit'].forEach(ev => document.addEventListener(ev, () => setTimeout(keepPrefs, 60)));
  function readLocal() {
    try {
      const o = JSON.parse((window.__KASA && window.__KASA[LS]) || localStorage.getItem(LS) || 'null'); // __KASA: kopya daha yeniydi ama WebView deposuna yazılamadı
      if (o && Array.isArray(o.accounts) && Array.isArray(o.txs)) return Object.assign(W.empty(), o);
    } catch (e) { /* bozuk kayıt yok sayılır */ }
    return null;
  }
  let DATAV = 0; // veri her değiştiğinde artar: widget özeti yalnızca gerektiğinde yeniden hesaplanır
  function persist() {
    DATAV++;
    if (UI.demo) return;
    mirror();
    if (col) { clearTimeout(timer); timer = setTimeout(flush, 500); }
  }
  const touchCfg = () => { dirtyCfg = true; persist(); };
  const touchTx = (...ds) => { ds.forEach(d => { if (d) dirtyM.add(d.slice(0, 7)); }); persist(); };

  async function flush() {
    if (flushing) { again = true; return; }
    flushing = true;
    setStatus('saving');
    let failed = false;
    try {
      if (dirtyCfg) {
        dirtyCfg = false;
        try { await col.doc('cfg').set(cfgDoc()); } catch (e) { dirtyCfg = true; failed = true; }
      }
      for (const k of [...dirtyM]) {
        dirtyM.delete(k);
        try { await col.doc('tx_' + k).set({ items: clone(S.txs.filter(t => t.date.slice(0, 7) === k)) }); } catch (e) { dirtyM.add(k); failed = true; }
      }
    } finally {
      flushing = false;
      setStatus(failed ? 'error' : 'ok');
      if (failed) { clearTimeout(timer); timer = setTimeout(flush, 5000); }
      else if (again) { again = false; flush(); }
    }
  }
  function setStatus(s) { UI.storage = s; if (UI.tab === 'ayar') render(); }

  function onSnap(snap) {
    if (snap.empty) {
      if (snap.metadata.fromCache) return; // henüz kesin cevap yok
      if (S && !UI.demo) { dirtyAll(); flush(); }
      else if (!S) enterDemo();
      setStatus('ok');
      return;
    }
    if (snap.metadata.hasPendingWrites || flushing || dirtyCfg || dirtyM.size) return; // yerel değişiklik bekliyor
    const docs = {};
    snap.docs.forEach(d => { docs[d.id] = d.data(); if (d.id.indexOf('tx_') === 0) known.add(d.id.slice(3)); });
    const c = clone(docs.cfg || {});
    const next = { accounts: c.accounts || [], cards: c.cards || [], debts: c.debts || [], goals: c.goals || [], budget: +c.budget || 0, budgetDay: +c.budgetDay || 1, cats: c.cats || W.defaultCats(), prices: c.prices || W.defaultPrices(), txs: [] };
    Object.keys(docs).filter(k => k.indexOf('tx_') === 0).forEach(k => { next.txs.push(...clone(docs[k].items || [])); });
    S = next; UI.demo = false; mirror();
    setStatus('ok');
    render();
  }

  async function initDb() {
    let dbm = null, usr = null;
    try {
      if (window.claude && window.claude.use) { [dbm, usr] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); }
    } catch (e) { /* kullanılamıyor */ }
    let id = null;
    if (dbm && usr) { try { id = await usr.id(); } catch (e) { id = null; } }
    if (!dbm || !id) { setStatus('local'); return; }
    col = dbm.doc('data/users/' + id + '/profile').collection('wallet');
    col.onSnapshot(onSnap, () => { col = null; setStatus('local'); });
  }

  function enterDemo() { S = W.demo(new Date()); UI.demo = true; render(); }
  let OWN = null; // örnek veri açıkken kullanıcının kendi verisi burada bekler
  function startFresh() {
    const back = OWN || (UI.demo ? readLocal() : null); OWN = null;
    S = back || W.empty(); UI.demo = false; DATAV++;
    if (!back) { dirtyCfg = true; persist(); }
    UI.tab = 'ozet'; render(); window.scrollTo(0, 0);
    if (back) toast('Kendi verilerine döndün');
  }

  /* ---------- Veri değiştirme ---------- */
  const nowHM = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  /* Aynı günün işlemleri: önce saate, saat yoksa ekleme sırasına göre (yeni üstte). Listeyi yeniden eskiye sırala. Sıra numaraları bir kez çıkarılır: aynı dakikadaki kayıtlar için bütün liste tekrar tekrar taranmaz. */
  function sortTx(list) {
    const ix = new Map(); S.txs.forEach((t, i) => ix.set(t, i));
    const at = t => { const i = ix.get(t); return i === undefined ? -1 : i; };
    return list.sort((a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : (a.time || '') !== (b.time || '') ? ((a.time || '') < (b.time || '') ? 1 : -1) : at(b) - at(a)));
  }
  /* En yeni n kayıt: bütün geçmişi sıralamadan */
  function topTx(n, ok) {
    let from = '9999';
    const days = {}; let c = 0;
    S.txs.forEach(t => { if (ok(t)) { days[t.date] = (days[t.date] || 0) + 1; } });
    const ds = Object.keys(days).sort().reverse();
    for (const d of ds) { from = d; c += days[d]; if (c >= n) break; }
    return sortTx(S.txs.filter(t => t.date >= from && ok(t))).slice(0, n);
  }
  function addTx(t) { t.id = uid(); if (t.time === undefined) t.time = nowHM(); S.txs.push(t); markAdd(); touchTx(t.date); }
  function updTx(t, oldDate) { touchTx(t.date, oldDate); }
  function delTx(id) { const i = S.txs.findIndex(x => x.id === id); if (i < 0) return; const t = S.txs.splice(i, 1)[0]; touchTx(t.date); }
  const usedBy = pred => S.txs.some(pred);

  /* ---------- Tarih aralığı ---------- */
  function rangeNow() {
    const t = today(), y = t.getFullYear(), m = t.getMonth(), r = UI.range;
    if (r.key === 'ay') return { from: W.iso(new Date(y, m, 1)), to: W.iso(new Date(y, m + 1, 0)), label: t.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) };
    if (r.key === 'gecen') { const d = new Date(y, m - 1, 1); return { from: W.iso(d), to: W.iso(new Date(y, m, 0)), label: d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }) }; }
    if (r.key === '30') return { from: W.iso(new Date(y, m, t.getDate() - 29)), to: W.iso(t), label: 'Son 30 gün' };
    return { from: r.from, to: r.to, label: fdate(r.from) + ' – ' + fdate(r.to) };
  }

  /* ---------- Ortak parçalar ---------- */
  const bar = (pct, cls) => '<div class="bar"><i class="' + (cls || '') + '" style="width:' + Math.max(0, Math.min(100, pct)).toFixed(1) + '%"></i></div>';

  function txInfo(t) {
    const acc = id => accOf(id) || { name: '(silinmiş hesap)', asset: 'TRY' };
    const crd = id => cardOf(id) || { name: '(silinmiş kart)' };
    const k = t.kind, a = +t.amount || 0;
    if (k === 'expense') {
      const src = t.cardId ? { name: crd(t.cardId).name, asset: 'TRY' } : acc(t.accountId), cn = catName(t.catId);
      return { title: t.note || cn, sub: cn + ' · ' + src.name + (t.inst > 1 ? ' · ' + t.inst + ' taksit' : '') + (t.nb ? ' · bütçe dışı' : '') + (t.np ? ' · pasta dışı' : ''), amt: '−' + amt(a, src.asset), cls: '', ic: 'gray', ik: 'arrowOut' };
    }
    if (k === 'income') { const s = acc(t.accountId); return { title: t.note || catName(t.catId), sub: catName(t.catId) + ' · ' + s.name, amt: '+' + amt(a, s.asset), cls: 'pos', ic: 'pos', ik: 'arrowIn' }; }
    if (k === 'transfer') { const f = acc(t.accountId), o = acc(t.toId); return { title: t.note || 'Transfer', sub: f.name + ' → ' + o.name, amt: amt(a, f.asset), cls: 'mute', ic: 'acc', ik: 'swap' }; }
    if (k === 'cardpay') { const s = acc(t.accountId); return { title: 'Kart ödemesi', sub: crd(t.cardId).name + ' · ' + s.name, amt: amt(a, s.asset), cls: 'mute', ic: 'acc', ik: 'card' }; }
    const d = S.debts.find(x => x.id === t.debtId) || { name: '(silinmiş borç)', dir: 'borc' }, s = acc(t.accountId);
    const al = d.dir === 'alacak';
    return { title: al ? 'Tahsilat' : (t.inst ? t.inst + '. taksit ödemesi' : 'Borç ödemesi'), sub: d.name + ' · ' + s.name, amt: (al ? '+' : '−') + amt(a, s.asset), cls: al ? 'pos' : '', ic: al ? 'pos' : 'vio', ik: al ? 'arrowIn' : 'receipt' };
  }
  function txRow(t, key) { // key=true: uzun listede satırlar kimliğiyle eşleşir, silinen satır doğru yerden kapanır
    const i = txInfo(t);
    return '<button class="row"' + (key === true ? ' data-k="t-' + esc(t.id) + '"' : '') + ' data-act="editTx" data-id="' + esc(t.id) + '"><span class="tic ' + i.ic + '">' + ico(i.ik, 18) + '</span><span class="l"><b>' + esc(i.title) + '</b><small>' + esc(i.sub) + ' · ' + fdate(t.date) + (t.time ? ' ' + t.time : '') + '</small></span><span class="r num ' + i.cls + '">' + esc(i.amt) + '</span></button>';
  }

  /* ---------- Görünümler ---------- */
  function header(r) {
    const showRange = ['ozet', 'butce', 'islem'].indexOf(UI.tab) >= 0;
    const back = (UI.tab === 'ayar' || UI.tab === 'islem') ? '<button class="ghost back" data-act="tab" data-v="ozet">‹ Özet</button>' : '';
    const dar = back && showRange && UI.range.key === 'ozel'; // "‹ Özet İşlemler" ile iki tarihli düğme yan yana sığsın
    return '<header class="top' + (dar ? ' dar' : '') + '"><div class="ttl">' + back + '<h1>' + TITLES[UI.tab] + '</h1></div><div class="tools">' +
      (showRange ? '<button class="chip" data-k="hd-range" data-act="range">' + esc(r.label) + '</button>' : '') +
      '<button class="iconbtn" data-k="hd-theme" data-act="theme" aria-label="' + (isDark() ? 'Açık temaya geç' : 'Koyu temaya geç') + '">' + ico(isDark() ? 'sun' : 'moon', 18) + '</button>' +
      '<button class="iconbtn" data-k="hd-ayar" data-act="tab" data-v="ayar" aria-label="Ayarlar">' + ico('sliders', 18) + '</button></div></header>';
  }
  function nav() {
    const items = [['ozet', 'Özet', 'grid'], [HK, 'Hesaplar', 'wallet'], ['borc', 'Borçlar', 'receipt'], ['butce', 'Bütçe', 'pie']];
    const tab = x => '<button data-act="tab" data-v="' + x[0] + '"' + ((UI.tab === x[0] || (x[0] === HK && (UI.tab === 'hesap' || UI.tab === 'kart'))) ? ' aria-current="page"' : '') + '>' + ico(x[2]) + '<span>' + x[1] + '</span></button>';
    /* Artı tuşu ortada: sol elle de sağ elle de aynı rahatlıkta ulaşılır (2 sekme solda, 2 sağda). */
    return '<div class="dock"><nav class="tabs glass mid" aria-label="Ana gezinme">' + items.slice(0, 2).map(tab).join('') +
      '<button class="fab" data-act="menu" aria-label="İşlem ekle" aria-haspopup="dialog">' + ico('plus', 26) + '</button>' + items.slice(2).map(tab).join('') + '</nav></div>';
  }

  /* Harcama grafiği: kategori kimliğine bağlı sabit renkler (en fazla 8 renk), kalanlar gri "Diğer" */
  function pieParts(sm) {
    const exp = S.cats.filter(c => c.kind === 'exp');
    const items = []; let other = 0;
    Object.keys(sm.byCat).forEach(id => {
      const v = sm.byCat[id], i = exp.findIndex(c => c.id === id);
      if (v <= 0.004) return;
      if (i >= 0 && i < 8) items.push({ id, name: catName(id), v, slot: i }); else other += v;
    });
    items.sort((a, b) => b.v - a.v);
    items.slice(6).forEach(x => { other += x.v; });
    const parts = items.slice(0, 6).sort((a, b) => a.slot - b.slot);
    if (other > 0.004) parts.push({ id: '_other', name: 'Diğer', v: other, slot: -1 });
    return parts;
  }
  function arcPath(cx, cy, R, r, a0, a1) {
    const pt = (rad, a) => (cx + rad * Math.cos(a)).toFixed(2) + ' ' + (cy + rad * Math.sin(a)).toFixed(2);
    const big = a1 - a0 > Math.PI ? 1 : 0;
    return 'M' + pt(R, a0) + 'A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + pt(R, a1) + 'L' + pt(r, a1) + 'A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + pt(r, a0) + 'Z';
  }
  function pieHtml(sm, r) {
    const parts = pieParts(sm), total = parts.reduce((a, p) => a + p.v, 0);
    const fill = p => 'var(' + (p.slot >= 0 ? '--c' + (p.slot + 1) : '--cother') + ')';
    const sel = parts.find(p => p.id === UI.pieSel) || null;
    const pc = p => Math.round(p.v / total * 100);
    let a = -Math.PI / 2, svg = '';
    if (parts.length === 1) svg = '<circle class="slice' + (sel ? ' sel' : '') + '" data-act="pieSel" data-v="' + esc(parts[0].id) + '" cx="80" cy="80" r="50" fill="none" stroke="' + fill(parts[0]) + '" stroke-width="30"/>';
    else parts.forEach(p => {
      const sw = p.v / total * Math.PI * 2, mid = a + sw / 2, on = sel && sel.id === p.id;
      svg += '<path class="slice' + (on ? ' sel' : sel ? ' dim' : '') + '" data-act="pieSel" data-v="' + esc(p.id) + '" style="--dx:' + (Math.cos(mid) * 6).toFixed(2) + 'px;--dy:' + (Math.sin(mid) * 6).toFixed(2) + 'px" d="' + arcPath(80, 80, 65, 35, a, a + sw) + '" fill="' + fill(p) + '" stroke="var(--surface)" stroke-width="2" stroke-linejoin="round"/>';
      a += sw;
    });
    const label = parts.map(p => p.name + ' %' + pc(p)).join(', ');
    const c1 = sel ? esc(sel.name.length > 15 ? sel.name.slice(0, 14) + '…' : sel.name) : 'Toplam', c2 = sel ? tl(sel.v) : tl(total), c3 = sel ? '<text x="80" y="106" text-anchor="middle" class="pt1">%' + pc(sel) + '</text>' : '';
    const lg = parts.slice().sort((x, y) => y.v - x.v).map(p => '<button class="lg' + (sel && sel.id === p.id ? ' on' : '') + '" data-act="pieSel" data-v="' + esc(p.id) + '" aria-pressed="' + (sel && sel.id === p.id ? 'true' : 'false') + '"><i style="background:' + fill(p) + '"></i><span>' + esc(p.name) + '</span><b class="num">' + tl(p.v) + '</b><span class="pc num">%' + pc(p) + '</span></button>').join('');
    let sl = '';
    if (sel && r) {
      const shown = {}; parts.forEach(p => { if (p.id !== '_other') shown[p.id] = 1; });
      const mine = sortTx(W.spendRows(S, r.from, r.to).filter(x => sel.id === '_other' ? !shown[x.tx.catId || 'diger'] : (x.tx.catId || 'diger') === sel.id)
        .map(x => x.multi ? Object.assign({}, x.tx, { date: x.date, amount: x.v, inst: 1, note: (x.tx.note || catName(x.tx.catId)) + ' · ' + x.i + '/' + x.n + '. taksit' }) : Object.assign({}, x.tx, { amount: x.v })));
      sl = '<div class="xan" data-k="sel"><div class="selhead"><b>' + esc(sel.name) + '</b><span class="muted">' + mine.length + ' harcama</span></div><div class="list selist">' + mine.slice(0, 12).map(txRow).join('') + '</div>' +
        (mine.length > 12 ? '<div class="hint">En yeni 12 harcama gösteriliyor. Tamamı için İşlemler sayfasına bak.</div>' : '');
    }
    return '<svg class="pie" data-k="pie" viewBox="0 0 160 160" role="img" aria-label="Harcama dağılımı: ' + esc(label) + '">' + svg + '<text x="80" y="77" text-anchor="middle" class="pt1">' + c1 + '</text><text x="80" y="93" text-anchor="middle" class="pt2">' + esc(c2) + '</text>' + c3 + '</svg>' + sl + '<div class="legend" data-k="legend">' + lg + '</div>';
  }
  function barsHtml(sm) {
    const cats = Object.keys(sm.byCat).map(k => [k, sm.byCat[k]]).sort((a, b) => b[1] - a[1]);
    const max = cats.length ? cats[0][1] : 1;
    return '<div class="barlist">' + cats.slice(0, 8).map(c => '<div class="brow2"><div class="top2"><span>' + esc(catName(c[0])) + '</span><span class="num">' + tl(c[1]) + ' <span class="muted">· %' + Math.round(c[1] / sm.exp * 100) + '</span></span></div>' + bar(c[1] / max * 100) + '</div>').join('') + '</div>';
  }
  function spendCard(r, sm) {
    const v = UI.spendView;
    return '<div class="panel-card spend"><div class="sh"><div><div class="lbl">Harcamalar</div><div class="mid num">' + tl(sm.exp) + '</div></div>' +
      '<div class="seg sm" role="group" aria-label="Grafik türü"><button class="' + (v === 'pie' ? 'on' : '') + '" data-act="spendView" data-v="pie">Pasta</button><button class="' + (v === 'list' ? 'on' : '') + '" data-act="spendView" data-v="list">Liste</button></div></div>' +
      '<div class="sub">' + esc(r.label) + '</div>' +
      (sm.exp > 0.004 ? (v === 'pie' ? pieHtml(sm, r) : barsHtml(sm)) : '<div class="empty">Bu aralıkta harcama yok</div>') + '</div>';
  }

  function vOzet(r) {
    const T = today(), nw = W.netWorth(S, T), sm = W.summarize(S, r.from, r.to);
    let h = '';
    if (!ACCS().length && !S.cards.length) {
      h += '<section class="panel-card welcome"><h3>İlk hesabını ekleyerek başla</h3><p class="muted">Banka hesabı, nakit, kredi kartı ve borçlarını ekle. Net varlığın ve bütçen buradan hesaplanır.</p><div class="btns"><button class="btn" data-act="addAcc">Hesap ekle</button><button class="btn alt" data-act="addCard">Kart ekle</button></div></section>';
    }
    h += '<section class="hero"><button class="iconbtn eye" data-act="hide" aria-label="' + (HIDE ? 'Tutarları göster' : 'Tutarları gizle') + '">' + ico(HIDE ? 'eyeOff' : 'eye', 18) + '</button><div class="lbl">Net varlık</div><div class="big num">' + tl(nw.net) + '</div>' +
      '<div class="split"><div><span class="lbl"><i class="dot pos"></i>Varlıklar</span><b class="num pos">' + tl(nw.assets) + '</b></div><div><span class="lbl"><i class="dot neg"></i>Borçlar</span><b class="num neg">' + tl(nw.liab) + '</b></div></div>' +
      '<div class="flowh">' + esc(r.label) + '</div><div class="flow"><div class="fl pos"><span class="tic pos">' + ico('arrowIn', 18) + '</span><span class="fl-t"><span class="lbl">Gelir</span><b class="num">+' + tl(sm.inc) + '</b></span></div>' +
      '<div class="fl out"><span class="tic gray">' + ico('arrowOut', 18) + '</span><span class="fl-t"><span class="lbl">Gider</span><b class="num">−' + tl(sm.exp) + '</b></span></div></div></section>';
    h += budgetCard(true);
    const rec = topTx(5, t => t.kind === 'expense');
    if (rec.length) {
      h += '<h2 class="sec"><span>Son harcamalar</span><button class="ghost" data-act="tab" data-v="islem">Tümü</button></h2><div class="list">' + rec.map(txRow).join('') + '</div>';
    }
    h += '<div style="margin-top:14px">' + spendCard(r, sm) + '</div>';
    h += '<div class="list" style="margin-top:14px"><button class="row" data-act="tab" data-v="islem"><span class="l"><b>Tüm işlemler</b></span><span class="r muted">' + ico('chev', 18) + '</span></button></div>';
    return h;
  }

  function budRow(o) {
    const pct = o.lim ? o.sp / o.lim * 100 : 0, over = o.sp > o.lim;
    const left = o.lim - o.sp;
    return '<button class="brow row" style="display:block;width:100%;text-align:left" data-act="catPop" data-v="exp" data-id="' + esc(o.c.id) + '"><div class="top2"><b>' + esc(o.c.name) + (over ? '<span class="tag neg">Aşıldı</span>' : pct >= 85 ? '<span class="tag warn">Sınıra yakın</span>' : '') + '</b><span class="num">' + tl(o.sp) + ' <span class="muted">/ ' + tl(o.lim) + '</span></span></div>' + bar(pct, over ? 'over' : pct >= 85 ? 'warn' : '') +
      '<div class="sub">' + (over ? tl(-left) + ' fazla' : tl(left) + ' kaldı') + '</div></button>';
  }

  const ATONE = { bank: 'at-bank', cash: 'at-cash' };
  const AICON = { bank: 'wallet', cash: 'wallet' };
  /* Hesaplar <-> Kartlar: iki sayfa yan yana bir şeritte durur. Kaydırırken şerit parmağı birebir takip eder (yalnızca transform),
     bırakınca yaylanarak yerleşir. Sayfa boyu ve kapsül, kaydırmanın ilerlemesine göre orantılı değişir. */
  let HKBUSY = false;
  const hkEls = () => {
    const pg = $('.pager'); if (!pg) return null;
    return { pg, tr: pg.querySelector('.track'), ph: pg.querySelector('[data-pane="hesap"]'), pk: pg.querySelector('[data-pane="kart"]'), seg: $('.vchips.two'), h1: $('header h1') };
  };
  const clamp01 = v => Math.max(0, Math.min(1, v));
  function hkBegin(E) {
    E.pg.classList.add('drag'); E.seg.classList.add('live');
    // Aşağı kaydırılmışken: gelen sayfa, görünen kaydırma konumunun hizasında (seçicinin hemen altında) başlasın
    E.org = UI.tab === 'kart' ? 1 : 0; E.sy = Math.max(0, Math.round(window.scrollY));
    (E.org ? E.ph : E.pk).style.transform = 'translateY(' + E.sy + 'px)';
    const hs = [E.ph.offsetHeight, E.pk.offsetHeight];
    E.pg.style.height = (Math.max(hs[0], hs[1]) + E.sy + window.innerHeight) + 'px'; // kaydırma boyunca sabit: görünen hiçbir şey buna bağlı değil
    return hs;
  }
  function hkFrame(E, p, hs) {
    E.tr.style.transform = 'translateX(' + (-p * 50) + '%)';
    hkFrameUI(E, p);
  }
  function hkFrameUI(E, p) {
    const q = clamp01(p);
    E.seg.style.setProperty('--i', q.toFixed(3));
    const side = q > 0.5 ? 1 : 0; if (E.side === side) return; E.side = side; // yazılar yalnızca orta çizgi geçilince değişir
    const t = side ? 'Kartlar' : 'Hesaplar';
    if (E.h1 && E.h1.textContent !== t) E.h1.textContent = t;
    const bs = E.seg.querySelectorAll('button');
    if (bs.length === 2) { bs[0].classList.toggle('on', !side); bs[1].classList.toggle('on', !!side); }
  }
  function hkSettle(E, hs, p, to, dur) {
    HKBUSY = true;
    const from = p, ease = 'cubic-bezier(.22,.9,.28,1)';
    const a1 = E.tr.animate([{ transform: 'translateX(' + (-from * 50) + '%)' }, { transform: 'translateX(' + (-to * 50) + '%)' }], { duration: dur, easing: ease, fill: 'forwards' });
    // kapsül ve başlık, şeridin kendi ilerlemesiyle birlikte (aynı eğri) hareket eder
    const tick = () => {
      let pr = 1; try { pr = a1.effect.getComputedTiming().progress; } catch (e) { /* bitti */ }
      if (pr == null) pr = 1;
      if (!E.pg.isConnected || (UI.tab !== 'hesap' && UI.tab !== 'kart')) return;
      hkFrameUI(E, from + (to - from) * pr);
      if (a1.playState === 'running') requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    a1.onfinish = () => {
      try { a1.cancel(); } catch (e) { /* düğüm kalkmış olabilir */ }
      HKBUSY = false;
      if (UI.tab !== 'hesap' && UI.tab !== 'kart') return; // geçiş sırasında başka sekmeye geçildi
      E.ph.style.transform = ''; E.pk.style.transform = '';
      if (to !== E.org) window.scrollTo(0, 0); // gelen sayfa zaten bu hizada: kayma fark edilmez
      E.pg.style.height = ''; E.tr.removeAttribute('style'); E.seg.classList.remove('live'); E.seg.style.cssText = '--i:' + to;
      UI.tab = to ? 'kart' : 'hesap'; HK = UI.tab; try { localStorage.setItem('cuzdan_hk', HK); } catch (e) { /* kayıt yok */ }
      QUIET = true; try { render(); } finally { QUIET = false; }
      if (to === E.org) window.scrollTo(0, E.sy); // vazgeçilen kaydırmada konum aynen korunur
      if (to !== E.org && E.sy > 40 && !REDUCED) { // seçici ekran dışındaydı: toz gibi dağılmış halden toplanarak belirir
        const sg = $('.vchips.two');
        if (sg) {
          const e = { duration: 900, easing: 'cubic-bezier(.16,.84,.3,1)', fill: 'backwards' };
          sg.animate([{ opacity: 0, filter: 'blur(14px) brightness(2.2) saturate(1.6)', transform: 'scale(1.14, 1.9)', letterSpacing: '10px' }, { opacity: .85, filter: 'blur(3px) brightness(1.3)', transform: 'scale(1.02,1.1)', letterSpacing: '2px', offset: .55 }, { opacity: 1, filter: 'none', transform: 'none', letterSpacing: '0' }], e);
          const pill = sg.querySelectorAll('button');
          pill.forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(' + (i ? -14 : 14) + 'px) scale(.6)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 700, delay: 120 + i * 90, easing: 'cubic-bezier(.2,1.2,.3,1)', fill: 'backwards' }));
        }
      }
    };
  }
  function goHK(to) {
    if (HKBUSY) return;
    const t = to === 'kart' ? 1 : 0, f = UI.tab === 'kart' ? 1 : 0, E = hkEls();
    if (t === f) return;
    if (!E || REDUCED) { UI.tab = to; HK = to; try { localStorage.setItem('cuzdan_hk', HK); } catch (e) { /* kayıt yok */ } render(); return; }
    const hs = hkBegin(E); hkFrame(E, f, hs);
    hkSettle(E, hs, f, t, 400);
  }
  /* Yan yana kaydırma: sadece Hesaplar / Kartlar görünümünde. Kenardan başlayan kaydırma (sistem geri hareketi) sayılmaz. */
  (function swipeHK() {
    let drag = null;
    const active = () => (UI.tab === 'hesap' || UI.tab === 'kart') && !UI.menu && !HKBUSY && !document.querySelector('#sheet.on');
    document.addEventListener('touchstart', e => {
      drag = null;
      if (!active() || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (t.clientX < 24 || t.clientX > window.innerWidth - 24) return;
      if (e.target.closest && e.target.closest('input,textarea,select,header,.dock')) return;
      drag = { sx: t.clientX, sy: t.clientY, st: performance.now(), lock: null, p: UI.tab === 'kart' ? 1 : 0, base: UI.tab === 'kart' ? 1 : 0, E: null, hs: null, lx: t.clientX, lt: performance.now(), v: 0 };
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!drag) return;
      const t = e.touches[0], dx = t.clientX - drag.sx, dy = t.clientY - drag.sy;
      if (drag.lock === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        drag.lock = Math.abs(dx) > Math.abs(dy) * 1.4 ? 'h' : 'v';
        if (drag.lock === 'h') { drag.E = hkEls(); if (!drag.E) { drag = null; return; } drag.hs = hkBegin(drag.E); }
      }
      if (!drag || drag.lock !== 'h') return;
      const now = performance.now(), W = window.innerWidth;
      drag.v = 0.8 * drag.v + 0.2 * ((t.clientX - drag.lx) / Math.max(1, now - drag.lt)); drag.lx = t.clientX; drag.lt = now;
      let p = drag.base - dx / W;
      if (p < 0) p *= 0.3; else if (p > 1) p = 1 + (p - 1) * 0.3; // uçlarda lastik gibi direnç
      drag.p = p;
      hkFrame(drag.E, p, drag.hs);
    }, { passive: true });
    const end = () => {
      const d = drag; drag = null;
      if (!d || d.lock !== 'h' || !d.E) return;
      let to = d.p > 0.5 ? 1 : 0;
      if (Math.abs(d.v) > 0.35) to = d.v < 0 ? 1 : 0; // hızlı fiske
      const pc = d.p, dur = 260 + 170 * Math.abs(to - clamp01(pc));
      hkSettle(d.E, d.hs, pc, to, dur);
    };
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  })();

  /* Hesaplar sekmesinin üstündeki Hesaplar | Kartlar seçici */
  function hkSeg() {
    const cur = UI.tab === 'kart' ? 'kart' : 'hesap';
    return '<div class="vchips two" data-k="hkseg" style="--i:' + (cur === 'kart' ? 1 : 0) + '" role="group" aria-label="Hesaplar ve kartlar">' + [['hesap', 'Hesaplar'], ['kart', 'Kartlar']].map(x => '<button type="button" class="' + (cur === x[0] ? 'on' : '') + '" data-act="tab" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  }
  /* Hesaplar sekmesi: Hesaplar ve Kartlar yan yana iki sayfa (şerit), üstte seçici */
  function vHK() {
    const k = UI.tab === 'kart' ? 1 : 0;
    const pane = (id, on, html) => '<section class="pane' + (on ? '' : ' idle') + '" data-k="pane-' + id + '" data-pane="' + id + '"' + (on ? '' : ' aria-hidden="true"') + '>' + html + '</section>';
    return hkSeg() + '<div class="pager" data-k="pager"><div class="track" data-k="track"' + (k ? ' style="transform:translateX(-50%)"' : '') + '>' +
      pane('hesap', !k, vHesap()) + pane('kart', !!k, vKart()) + '</div></div>';
  }
  function vHesap() {
    const T = today(), bal = W.balances(S, T);
    const GS = [{ t: 'bank', g: 'Banka hesapları', col: 'var(--accent)' }, { t: 'cash', g: 'Nakit', col: 'var(--c3,#1fa971)' }];
    const groups = GS.map(x => {
      const list = ACCS().filter(a => a.type === x.t);
      return { g: x.g, col: x.col, list, total: list.reduce((s2, a) => s2 + (bal[a.id] || 0) * W.priceOf(S.prices, a.asset), 0) };
    }).filter(x => x.list.length);
    const all = groups.reduce((a, x) => a + x.total, 0);
    let h = '';
    if (groups.length) {
      h += '<section class="dhero"><div class="lbl">Toplam varlık</div><div class="big num">' + tl(all) + '</div><div class="dsplit">' + groups.map(x => '<i style="flex:' + Math.max(0, x.total) + ';background:' + x.col + '"></i>').join('') + '</div>' +
        '<div class="dlegend">' + groups.map(x => '<span><i style="background:' + x.col + '"></i>' + x.g + ' <b class="num">' + tl(x.total) + '</b></span>').join('') + '</div></section>';
    }
    groups.forEach(x => {
      h += '<h2 class="sec"><span>' + x.g + '</span><span class="num">' + tl(x.total) + '</span></h2>' + x.list.map(a => {
        const b = bal[a.id] || 0;
        const sub = (ACCT.find(y => y.id === a.type) || {}).label;
        return '<button class="acard ' + (ATONE[a.type] || 'at-bank') + '" data-act="editAcc" data-id="' + esc(a.id) + '"><span class="ac-ic">' + ico(AICON[a.type] || 'wallet', 20) + '</span><span class="ac-m"><span class="ac-n">' + esc(a.name) + '</span><span class="ac-s">' + esc(sub) + '</span></span><span class="ac-r"><b class="num">' + esc(tl(b)) + '</b></span></button>';
      }).join('');
    });
    if (!ACCS().length) h += '<div class="empty box">Henüz hesap yok</div>';
    h += '<div class="btns"><button class="btn" data-act="addAcc">Hesap ekle</button></div>';
    return h;
  }

  function stmtHtml(s) {
    const lab = { closed: 'Kesildi', open: 'Dönem içi', future: 'Gelecek' }[s.status];
    let tag = '';
    if (s.status === 'closed') tag = s.rem <= 0.004 ? '<span class="tag pos">Ödendi</span>' : s.overdue ? '<span class="tag neg">Gecikmiş</span>' : s.paid > 0 ? '<span class="tag">Kısmen ödendi</span>' : '<span class="tag">Ödenmedi</span>';
    const rows = s.rows.map(r => (r.opening || r.fix) ? '<div class="it"><span>' + r.label + '</span><span class="num">' + tl(r.cents / 100) + '</span></div>' :
      '<div class="it"><span>' + fdate(r.date) + ' · ' + esc(r.note || catName(r.catId)) + (r.n > 1 ? ' · ' + r.i + '/' + r.n + '. taksit' : '') + '</span><span class="num">' + tl(r.cents / 100) + '</span></div>').join('');
    return '<div class="stm"><header><span><b>' + lab + ' · kesim ' + fdate(s.cut) + '</b>' + tag + '<br><span class="muted">Son ödeme ' + fdate(s.due) + '</span></span><span class="num"><b>' + tl(s.amount) + '</b>' + (s.paid > 0 && s.status === 'closed' ? '<br><span class="muted">Ödenen ' + tl(s.paid) + '</span>' : '') + '</span></header>' + (rows || '<div class="it"><span>Harcama yok</span><span></span></div>') + '</div>';
  }

  function cardBlock(c, idx) {
    const T = today(), v = W.cardView(c, S.txs, T), used = v.limit ? Math.min(100, v.debt / v.limit * 100) : 0, id = esc(c.id), open = !!UI.cardOpen[c.id], sel = UI.cardSel === c.id;
    const stmtDue = v.closedUnpaid.reduce((a, x) => a + x.rem, 0), first = v.closedUnpaid[0], minSum = v.closedUnpaid.reduce((a, x) => a + x.min, 0), o = v.open;
    const nextDue = first ? { d: first.due, over: first.overdue } : (o ? { d: o.due, over: false, later: true } : null);
    const pill = first && first.overdue ? ['neg', 'Gecikmiş'] : stmtDue > 0.004 ? ['', 'Ekstre ödenmedi'] : used >= 80 ? ['warn', 'Limit %' + Math.round(used)] : v.debt <= 0.004 ? ['pos', 'Borç yok'] : ['pos', 'Güncel'];
    let h = '<article class="ccard3' + (sel ? ' open' : '') + '" data-k="cc-' + id + '"><button class="crow" data-act="cardSel" data-id="' + id + '" aria-expanded="' + sel + '"><span class="crow-ic g' + ((idx || 0) % 4) + '">' + ico('card', 20) + '</span>' +
      '<span class="crow-m"><span class="crow-n">' + esc(c.name) + '</span><span class="crow-s">' + esc(c.bank || 'Kredi kartı') + '</span></span>' +
      '<span class="crow-r"><b class="num">' + tl(v.debt) + '</b><span class="tag ' + pill[0] + '">' + pill[1] + '</span></span><span class="crow-ch">' + ico('chev', 16) + '</span>' +
      '<span class="cf-meter sm' + (used >= 100 ? ' hot' : used >= 80 ? ' warn' : '') + '"><i style="width:' + used.toFixed(1) + '%"></i></span></button>';
    h += '<div class="cbody"><div class="cbody-in"><div class="clim"><span>Kullanılabilir <b class="num">' + tl(v.available) + '</b></span><span class="num">Limit ' + tl(v.limit) + '</span><button class="cf-edit2" data-act="editCard" data-id="' + id + '" aria-label="Kartı düzenle">' + ico('sliders', 16) + '</button></div>';
    h += '<div class="cstats"><div class="cs"><span class="lbl">Ekstre borcu</span><b class="num ' + (first && first.overdue ? 'neg' : stmtDue > 0.004 ? '' : 'pos') + '">' + tl(stmtDue) + '</b><span class="sub">' + (first ? 'Asgari ' + tl(minSum) : 'Ödendi') + '</span></div>' +
      '<div class="cs"><span class="lbl">' + (nextDue && nextDue.later ? 'Sonraki son ödeme' : 'Son ödeme') + '</span><b>' + (nextDue ? fdate(nextDue.d) : '—') + '</b><span class="sub ' + (nextDue && nextDue.over ? 'neg' : '') + '">' + (nextDue ? dayText(nextDue.d) : '') + '</span></div>' +
      '<div class="cs"><span class="lbl">Bu dönem</span><b class="num">' + tl(o ? o.amount : 0) + '</b><span class="sub">Kesim ' + (o ? fdate(o.cut) : '—') + '</span></div></div>';
    h += '<div class="btns two2"><button class="btn" data-act="payCard" data-id="' + id + '">Ödeme yap</button><button class="btn alt" data-act="syncCard" data-id="' + id + '">Bankayla eşitle</button></div>' +
      '<button class="more' + (open ? ' on' : '') + '" data-act="toggleCard" data-id="' + id + '" aria-expanded="' + open + '"><span>' + (open ? 'Ayrıntıları gizle' : 'Ayrıntılar: taksitler ve ekstreler') + '</span>' + ico('chev', 16) + '</button>';
    if (open) {
      h += '<div class="cdet xan" data-k="cdet"><div class="blk" style="margin-top:0;border:0;padding-top:0"><h3>Hesap kesim bilgisi</h3><div class="kv"><span>Kesim günü</span><b>Ayın ' + c.cutDay + '. günü</b></div><div class="kv"><span>Son ödeme günü</span><b>Ayın ' + c.dueDay + '. günü</b></div>' + (v.adj ? '<div class="kv"><span>Bankayla eşitleme farkı</span><b class="num">' + (v.adj > 0 ? '+' : '−') + tl(Math.abs(v.adj)) + '</b></div>' : '') + '</div>';
      if (v.closedUnpaid.length) {
        h += '<div class="blk"><h3>Ödenmemiş ekstre</h3>';
        v.closedUnpaid.forEach(s => { h += '<div class="kv"><span>Kesim ' + fdate(s.cut) + ' · son ödeme ' + fdate(s.due) + (s.overdue ? ' <span class="tag neg">Gecikmiş</span>' : '') + '</span><b class="num">' + tl(s.rem) + '</b></div><div class="kv"><span>Asgari ödeme</span><b class="num">' + tl(s.min) + '</b></div>'; });
        h += '</div>';
      }
      if (o) {
        const instSum = o.rows.filter(r => r.n > 1).reduce((a, r) => a + r.cents, 0) / 100;
        h += '<div class="blk"><h3>Bu dönem <span class="muted" style="font-weight:400">(ekstreye girmedi)</span></h3><div class="kv"><span>Harcamalar</span><b class="num">' + tl(o.amount - instSum) + '</b></div><div class="kv"><span>Bu ayki taksitler</span><b class="num">' + tl(instSum) + '</b></div></div>';
      }
      if (v.futureTotal > 0) h += '<div class="blk"><div class="kv" style="border:0;padding:0"><span>Sonraki dönemlerin taksitleri</span><b class="num">' + tl(v.futureTotal) + '</b></div></div>';
      h += '<div class="blk"><h3>Taksitler</h3>' + (v.inst.length ? v.inst.map(i => '<div class="kv"><span>' + esc(i.note || catName(i.catId)) + ' · ' + i.no + '/' + i.n + '. taksit<br><span class="sub">Aylık ' + tl(i.monthly) + ' · ' + i.remCount + ' taksit kaldı</span></span><b class="num">' + tl(i.rem) + '</b></div>').join('') : '<div class="sub">Devam eden taksit yok</div>') + '</div>';
      h += '<div class="blk"><h3>Ekstreler</h3>' + stmtHtml(v.open) + v.closed.slice(-3).reverse().map(stmtHtml).join('') + v.future.slice(0, 4).map(stmtHtml).join('') + '</div></div>';
    }
    return h + '</div></div></article>';
  }
  function vKart() {
    return (S.cards.length ? S.cards.map((c, i) => cardBlock(c, i)).join('') : '<div class="list" style="margin-top:14px"><div class="empty">Henüz kart yok</div></div>') +
      '<div class="btns"><button class="btn" data-act="addCard">Kart ekle</button></div>';
  }

  function ring(pct, label, cls) {
    const R = 22, C = 2 * Math.PI * R, p = Math.max(0, Math.min(100, pct));
    return '<svg class="ring ' + (cls || '') + '" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="' + R + '" class="rt"/><circle cx="28" cy="28" r="' + R + '" class="rp" stroke-dasharray="' + (C * p / 100).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 28 28)"/><text x="28" y="32" text-anchor="middle">' + label + '</text></svg>';
  }
  function debtRow(d) {
    const v = W.debtView(d, S.txs, today()), al = d.dir === 'alacak', loan = d.kind === 'loan', id = esc(d.id);
    const pct = loan ? (v.n ? v.cnt / v.n * 100 : 0) : (v.total ? v.paid / v.total * 100 : 0);
    const left = v.nextDue ? Math.round((W.parse(v.nextDue) - today()) / 864e5) : null;
    const soon = left != null && left <= 7 ? (left < 0 ? 'neg' : 'warn') : '';
    const lead = loan ? ring(pct, v.cnt + '/' + v.n) : ring(pct, Math.round(pct) + '%', al ? 'pos' : '');
    const kindTag = loan ? 'Kredi' : al ? 'Alacak' : 'Borç';
    const chips = '<span class="mini">' + kindTag + '</span>' + (loan ? '<span class="mini">Aylık ' + tl(v.monthly) + '</span>' : '<span class="mini">Toplam ' + tl(v.total) + '</span>') +
      (v.nextDue && !v.done ? '<span class="mini ' + soon + '">' + (loan ? 'Sonraki ' : 'Vade ') + fdate(v.nextDue) + ' · ' + dayText(v.nextDue) + '</span>' : '');
    return '<article class="dcard' + (v.done ? ' done' : '') + '"><div class="dtop">' + lead + '<div class="dmain"><button class="dname" data-act="editDebt" data-id="' + id + '">' + esc(d.name) + '</button><div class="chipsrow">' + chips + '</div></div>' +
      '<div class="dright"><span class="lbl">' + (v.done ? '' : 'Kalan') + '</span>' + (v.done ? '<span class="tag pos" style="margin:0">Tamamlandı</span>' : '<b class="num ' + (al ? 'pos' : '') + '">' + tl(v.remaining) + '</b>') + '</div></div>' +
      '<div class="dacts">' + (v.done ? '' : '<button class="dbtn" data-act="payDebt" data-id="' + id + '">' + (al ? 'Tahsilat al' : loan ? 'Taksit öde' : 'Ödeme yap') + ico('chev', 16) + '</button>') +
      '<button class="dedit" data-act="editDebt" data-id="' + id + '" aria-label="' + esc(d.name) + ': düzenle">Düzenle</button></div></article>';
  }
  /* ---------- Önümüzdeki 12 ay ödeme yükü ---------- */
  const AYK = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const AYU = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  function yukCard() {
    const Y = W.yukPlani(S, today(), 12);
    if (!(Y.total > 0.004)) return '';
    const ms = Y.months, mx = Math.max.apply(null, ms.map(m => m.all)) || 1;
    const sel = Math.min(Math.max(0, UI.yukM | 0), ms.length - 1), m = ms[sel];
    const SEG = [['loan', 'var(--accent)', 'Kredi'], ['cardInst', 'var(--c2)', 'Kart taksitleri'], ['cardOther', 'var(--cother)', 'Kart tek çekim'], ['person', 'var(--c3)', 'Kişisel borç']];
    const cols = ms.map((x, i) => {
      const segs = SEG.filter(s => x[s[0]] > 0.004).map(s => '<i style="flex:' + x[s[0]].toFixed(2) + ';background:' + s[1] + '"></i>').join('');
      return '<button type="button" class="ycol' + (i === sel ? ' on' : '') + (i === 0 ? ' now' : '') + '" data-k="yc' + i + '" data-act="yukSel" data-v="' + i + '" aria-pressed="' + (i === sel ? 'true' : 'false') + '" aria-label="' + AYU[x.m] + ' ' + x.y + ': ' + esc(tl(x.all)) + '">' +
        '<span class="ybar"><span class="ystack" style="height:' + Math.max(x.all > 0 ? 3 : 0, x.all / mx * 100).toFixed(1) + '%">' + segs + '</span></span><span class="ylab">' + AYK[x.m] + '</span></button>';
    }).join('');
    const lg = SEG.filter(s => ms.some(x => x[s[0]] > 0.004)).map(s => '<span><i style="background:' + s[1] + '"></i>' + s[2] + '</span>').join('');
    const items = m.items.map(it => {
      const tags = (it.carried > 0.004 ? '<span class="tag">Devreden borç ' + esc(tl(it.carried)) + ' dahil</span>' : '') + (it.late ? '<span class="tag neg">Gecikmiş</span>' : '') + (it.carry ? '<span class="tag">Vadesi geçti, kalan</span>' : '') +
        (it.kind === 'card' && it.status !== 'closed' && !(it.carried > 0.004) ? '<span class="tag">' + (it.status === 'open' ? 'Dönem açık' : 'Henüz kesilmedi') + '</span>' : '');
      const inInst = it.kind === 'card' && it.inst > 0.004 ? '<span class="muted"> · taksitler ' + esc(tl(it.inst)) + '</span>' : '';
      const sub = it.kind === 'card' ? 'Kesim ' + fdate(it.cut) + ' · son ödeme ' + fdate(it.due) : it.kind === 'loan' ? it.no + '/' + it.n + '. taksit · vade ' + fdate(it.due) : 'Vade ' + fdate(it.due);
      const mn = it.kind === 'card' && it.min > 0.004 ? '<span class="ymn">asgari ' + esc(tl(it.min)) + '</span>' : '';
      return '<div class="yrow"><div class="yl"><b>' + esc(it.title) + '</b><span class="muted">' + esc(sub) + inInst + '</span>' + (tags ? '<div class="ytags">' + tags + '</div>' : '') + '</div><div class="yr"><b class="num">' + tl(it.amount) + '</b>' + mn + '</div></div>';
    }).join('');
    const dr = Y.drop ? '<p class="yins">' + AYU[ms[Y.drop.i].m] + ' ' + ms[Y.drop.i].y + '\'ten itibaren aylık taksit yükün <b class="num pos">' + tl(Y.drop.amount) + '</b> azalıyor.</p>' : '';
    const nd = Y.noDate > 0.004 ? '<p class="hint">Tarihi olmayan kişisel borç (' + tl(Y.noDate) + ') bu hesaba katılmadı.</p>' : '';
    return '<h2 class="sec"><span>Önümüzdeki 12 ay</span></h2><section class="panel-card ycard" data-k="ycard">' +
      '<div class="ychart" role="group" aria-label="Aylık ödeme yükü">' + cols + '</div><div class="dlegend ylg">' + lg + '</div>' +
      '<div class="ydet"><div class="yhead"><div><div class="lbl">' + AYU[m.m] + ' ' + m.y + '</div><div class="big num">' + tl(m.all) + '</div></div>' +
      (m.min < m.all - 0.004 ? '<div class="ymin"><span class="muted">Zorunlu en az</span><b class="num">' + tl(m.min) + '</b></div>' : '') + '</div>' +
      (items || '<div class="empty">Bu ay ödeme yok</div>') + '</div>' + dr +
      '<div class="ysum"><span class="muted">12 ay toplamı</span><b class="num">' + tl(Y.total) + '</b></div>' + nd +
      '</section>';
  }
  function vBorc() {
    const T = today();
    let owe = 0, recv = 0;
    S.debts.forEach(d => { const v = W.debtView(d, S.txs, T); if (d.dir === 'alacak') recv += v.remaining; else owe += v.remaining; });
    const cardDebt = S.cards.reduce((a, c) => a + W.cardView(c, S.txs, T).debt, 0), tot = owe + cardDebt;
    const seg = [[owe, 'var(--accent)'], [cardDebt, 'var(--c2)']].map(x => '<i style="flex:' + (tot ? x[0] : 0) + ';background:' + x[1] + '"></i>').join('');
    let h = '<section class="dhero"><div class="lbl">Toplam borcun</div><div class="big num">' + tl(tot) + '</div><div class="dsplit">' + seg + '</div>' +
      '<div class="dlegend"><span><i style="background:var(--accent)"></i>Krediler ve borçlar <b class="num">' + tl(owe) + '</b></span><span><i style="background:var(--c2)"></i>Kart borcu <b class="num">' + tl(cardDebt) + '</b></span></div>' +
      (recv > 0.004 ? '<div class="drecv"><span class="muted">Alacaklarım</span><b class="num pos">' + tl(recv) + '</b></div>' : '') + '</section>' + yukCard();
    const loans = S.debts.filter(d => d.kind === 'loan'), ppl = S.debts.filter(d => d.kind !== 'loan');
    h += '<h2 class="sec"><span>Krediler (taksitli)</span></h2>' + (loans.length ? loans.map(debtRow).join('') : '<div class="empty box">Taksitli kredi yok</div>');
    h += '<h2 class="sec"><span>Kişisel borç ve alacaklar</span></h2>' + (ppl.length ? ppl.map(debtRow).join('') : '<div class="empty box">Kişisel borç yok</div>');
    h += '<div class="btns"><button class="btn" data-act="addDebt">Borç ekle</button></div><p class="hint">Kart borçları Kartlar sekmesinde ekstre ve taksit ayrıntısıyla takip edilir.</p>';
    return h;
  }

  /* ---------- Uyarılar ---------- */
  function alerts() {
    const out = [], T = today();
    S.cards.forEach(c => {
      const v = W.cardView(c, S.txs, T), p = v.limit ? v.debt / v.limit * 100 : 0;
      if (p >= 100) out.push({ lv: 'neg', t: c.name + ' limiti doldu', s: 'Kullanılabilir ' + tl(Math.max(0, v.available)), tab: 'kart' });
      else if (p >= 80) out.push({ lv: 'warn', t: c.name + ' limitinin %' + Math.round(p) + trPoss(Math.round(p)) + ' dolu', s: 'Kullanılabilir ' + tl(v.available), tab: 'kart' });
    });
    const f = W.forecast(S, T);
    S.cats.filter(c => c.kind === 'exp' && c.limit > 0).forEach(c => {
      const it = f.items[c.id];
      if (it.over) out.push({ lv: 'neg', t: c.name + ' limiti aşıldı', s: tl(it.spent) + ' / ' + tl(it.limit), tab: 'butce' });
      else if (it.willExceed) out.push({ lv: 'warn', t: c.name + ' bu hızla limitini aşacak', s: 'Tahmini ay sonu ' + tl(it.proj) + ' / limit ' + tl(it.limit), tab: 'butce' });
    });
    return out;
  }
  function alertsHtml() {
    const a = alerts().sort((x, y) => (x.lv === 'neg' ? 0 : 1) - (y.lv === 'neg' ? 0 : 1));
    if (!a.length) return '';
    return '<section class="alerts" aria-label="Uyarılar">' + a.slice(0, 2).map(x => '<button class="al ' + x.lv + '" data-act="tab" data-v="' + x.tab + '"><span class="al-dot"></span><span class="al-m"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span>' + ico('chev', 16) + '</button>').join('') + (a.length > 2 ? '<button class="ghost" style="text-align:left" data-act="tab" data-v="butce">+' + (a.length - 2) + ' uyarı daha</button>' : '') + '</section>';
  }
  function forecastHtml() {
    const f = W.forecast(S, today()), cats = S.cats.filter(c => c.kind === 'exp' && c.limit > 0);
    if (!cats.length) return '';
    let h = '<h2 class="sec"><span>Ay sonu tahmini</span></h2>';
    if (!f.ready) return h + '<div class="empty box">Tahmin ayın 7. gününden sonra başlar (bugün ayın ' + f.day + '. günü). Az veriyle tahmin yanıltıcı olur.</div>';
    h += '<div class="list">' + cats.map(c => {
      const it = f.items[c.id], pct = it.proj / it.limit * 100;
      const tag = it.over ? '<span class="tag neg">Aşıldı</span>' : it.willExceed ? '<span class="tag warn">Aşabilir</span>' : '<span class="tag pos">Yolunda</span>';
      return '<div class="brow"><div class="top2"><b>' + esc(c.name) + tag + '</b><span class="num">≈ ' + tl(it.proj) + '</span></div>' + bar(pct, it.over || pct > 100 ? 'over' : pct >= 85 ? 'warn' : '') + '<div class="sub">Şu an ' + tl(it.spent) + ' · limit ' + tl(it.limit) + '</div></div>';
    }).join('') + '</div><p class="hint">Bu ayın hızına göre hesaplanır (ayın ' + f.day + '/' + f.dim + '. günü). Bir kategorideki tek büyük harcama (fatura gibi) hıza katılmaz, olduğu gibi eklenir.</p>';
    return h;
  }

  /* ---------- Aylık genel bütçe ---------- */
  /* Özet kartı için tek satırlık küçük görünüm seçici: Belirli / Nakit / Nakit + kart */
  /* Görünüm değişince kart yüksekliği yumuşakça değişir, içerik yönüne göre kayarak gelir */
  function swapBudgetView(apply) {
    const old = $('.bcard'), h0 = old ? old.offsetHeight : 0, ord = ['fixed', 'cash', 'all'], i0 = ord.indexOf(BM === 'fixed' ? 'fixed' : BP);
    apply();
    const i1 = ord.indexOf(BM === 'fixed' ? 'fixed' : BP), dir = i1 >= i0 ? 1 : -1;
    QUIET = true; try { render(); } finally { QUIET = false; }
    const c = $('.bcard'); if (!c || !h0 || REDUCED) return;
    const h1 = c.offsetHeight;
    c.style.overflow = 'hidden';
    const a1 = c.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.25,1)' });
    a1.onfinish = a1.oncancel = () => { c.style.overflow = ''; };
    Array.from(c.children).forEach((el, k) => { if (el.classList.contains('vchips')) return; el.animate([{ opacity: 0, transform: 'translateX(' + dir * 22 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: k * 18, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' }); });
  }
  function viewChips() {
    const cur = BM === 'fixed' ? 'fixed' : BP;
    return '<div class="vchips" style="--i:' + ['fixed', 'cash', 'all'].indexOf(cur) + '" role="group" aria-label="Bütçe görünümü">' + [['fixed', 'Belirli'], ['cash', 'Nakit'], ['all', 'Nakit + kart']].map(x => '<button type="button" class="' + (cur === x[0] ? 'on' : '') + '" data-act="bview" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  }
  function poolCard(chips) {
    const b = W.poolBudget(S, today(), BP === 'all'), neg = b.todayLeft < -0.004;
    const cell = (l, v, sub, k) => '<button type="button" class="bs" data-act="bsheet" data-v="' + k + '"><span class="lbl">' + l + '</span><b class="num ' + (v < -0.004 ? 'neg' : '') + '">' + tl(v) + '</b><span class="sub">' + sub + '</span></button>';
    return '<section class="panel-card bcard">' + (chips ? viewChips() : '') + '<div class="bhead"><div class="lbl">Eldeki para · ' + (BP === 'all' ? 'Nakit + kart limitleri' : 'Sadece nakit') + '</div>' + (neg ? '<span class="tag neg">Bugünkü payı aştın</span>' : '') + '</div>' +
      '<div class="bmain"><div><div class="lbl">' + (neg ? 'Bugünkü payı aştın' : 'Bugün harcayabileceğin') + '</div><div class="bbig num ' + (neg ? 'neg' : '') + '">' + tl(neg ? -b.todayLeft : b.todayLeft) + '</div></div></div>' +
      '<div class="bsub">Günlük ≈ ' + tl(b.allow) + ' · ' + b.remDays + ' gün kaldı · dönem sonu ' + fdate(b.last) + '</div>' +
      '<div class="bleg"><span>Nakit ' + tl(b.cash) + '</span>' + (BP === 'all' ? '<span>Kart limiti ' + tl(b.cards) + '</span>' : '') + '</div>' +
      '<div class="bstats">' + cell('Bugün', b.todayLeft, 'Harcanan ' + tl(b.todaySp), 'today') + cell('Bu hafta', b.weekLeft, b.weekDays + ' gün kaldı', 'week') + cell('Bu dönem', b.pool, 'Eldeki toplam', 'month') + '</div>' +
      (BP === 'all' ? '<p class="hint" style="margin:10px 2px 0">Kart limiti borçlanabileceğin tutardır, kullandıkça ekstre borcun artar. Yaklaşan ödemeler düşülmez.</p>' : '<p class="hint" style="margin:10px 2px 0">Yaklaşan ödemeler düşülmez. Ödeme yaptıkça hesap kendiliğinden güncellenir.</p>') + '</section>';
  }
  function budgetTabs() {
    const seg = (lbl, act, cur, items) => '<div class="seg bseg" role="group" aria-label="' + lbl + '" style="margin-top:8px">' + items.map(x => '<button class="' + (cur === x[0] ? 'on' : '') + '" data-act="' + act + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    return seg('Bütçe türü', 'bmode', BM, [['fixed', 'Belirli bütçe'], ['pool', 'Eldeki her şey']]) + (BM === 'pool' ? seg('Eldeki para', 'bpool', BP, [['cash', 'Sadece nakit'], ['all', 'Nakit + kartlar']]) : '');
  }
  function budgetCard(chips) {
    if (BM === 'pool') return poolCard(chips);
    const b = W.monthBudget(S, today());
    if (!b.set) {
      return '<section class="panel-card bcard"><div class="lbl">Aylık bütçe</div><div class="bq">Bu ay ne kadar harcayacaksın?</div><p class="hint">Genel bir tutar belirle. Bugün, bu hafta ve ay sonuna kadar ne kadar harcayabileceğini senin için hesaplarım.</p><button class="btn" data-act="editBudget">Bütçe belirle</button></section>';
    }
    const over = b.monthLeft < -0.004, neg = b.todayLeft < -0.004;
    const st = { ok: ['pos', 'Yolunda'], fast: ['warn', 'Hızlı gidiyorsun'], over: ['neg', 'Bütçe aşıldı'] }[b.status];
    const lbl = over ? (b.startDay > 1 ? 'Dönem bütçesi aşıldı' : 'Aylık bütçe aşıldı') : neg ? 'Bugünkü payı aştın' : 'Bugün harcayabileceğin';
    const val = over ? -b.monthLeft : neg ? -b.todayLeft : b.todayLeft;
    const fill = Math.min(100, b.pct), tick = Math.min(100, b.expPct);
    const per = b.startDay > 1, nm = per ? 'dönem' : 'ay';
    const pace = b.status === 'over' ? 'Bu ' + nm + ' bütçesini ' + tl(-b.monthLeft) + ' aştın' : b.diff > 0 ? (per ? 'Dönem' : 'Ay') + ' temposunun ' + tl(b.diff) + ' üstündesin' : (per ? 'Dönem' : 'Ay') + ' temposunun ' + tl(-b.diff) + ' altındasın';
    const cell = (l, v, sub, k) => '<button type="button" class="bs" data-act="bsheet" data-v="' + k + '"><span class="lbl">' + l + '</span><b class="num ' + (v < -0.004 ? 'neg' : '') + '">' + tl(v) + '</b><span class="sub">' + sub + '</span></button>';
    return '<section class="panel-card bcard' + (b.status === 'over' ? ' over' : b.status === 'fast' ? ' fast' : '') + '">' + (chips ? viewChips() : '') + '<div class="bhead"><div class="lbl">Aylık bütçe · ' + b.budget.toLocaleString('tr-TR') + ' ₺</div><button class="ghost" data-act="editBudget">Düzenle</button></div>' +
      '<div class="bmain"><div><div class="lbl">' + lbl + '</div><div class="bbig num ' + (over || neg ? 'neg' : '') + '">' + tl(val) + '</div></div><span class="tag ' + st[0] + '">' + st[1] + '</span></div>' +
      '<div class="bsub">Günlük ≈ ' + tl(b.dailyRate) + ' · ' + b.remDays + ' gün kaldı' + (b.startDay > 1 ? ' · dönem sonu ' + fdate(b.last) : '') + '</div>' +
      '<div class="bbar" role="img" aria-label="Harcanan ' + Math.round(b.pct) + ' yüzde, beklenen ' + Math.round(b.expPct) + ' yüzde"><i style="width:' + fill.toFixed(1) + '%"></i><u style="left:' + tick.toFixed(1) + '%"></u></div>' +
      '<div class="bleg"><span>Harcanan ' + tl(b.spent) + '</span><span>' + pace + '</span></div>' +
      '<div class="bstats">' + cell('Bugün', b.todayLeft, 'Harcanan ' + tl(b.todaySp), 'today') + cell('Bu hafta', b.weekLeft, b.weekDays + ' gün kaldı', 'week') + cell(b.startDay > 1 ? 'Bu dönem' : 'Bu ay', b.monthLeft, (b.startDay > 1 ? 'Dönemin ' : 'Ayın ') + b.day + '/' + b.dim + '. günü', 'month') + '</div></section>';
  }
  /* Bütçe kartındaki Bugün / Bu hafta / Bu dönem kutusu: o aralığa sayılan harcamaları listeler */
  function budgetSheet(k) {
    const pool = BM === 'pool', b = pool ? W.poolBudget(S, today(), BP === 'all') : W.monthBudget(S, today()), T = W.midnight(today()), dow = (T.getDay() + 6) % 7;
    if (pool) b.startDay = (S.budgetDay || 1);
    let from = b.first, to = b.last, title = b.startDay > 1 ? 'Bu dönem' : 'Bu ay', sub = fdate(b.first) + ' – ' + fdate(b.last);
    if (k === 'today') { from = to = W.iso(T); title = 'Bugün'; sub = fdateY(from); }
    else if (k === 'week') {
      const mon = W.iso(W.addDays(T, -dow)), sun = W.iso(W.addDays(T, 6 - dow));
      from = mon > b.first ? mon : b.first; to = sun < b.last ? sun : b.last; title = 'Bu hafta'; sub = fdate(from) + ' – ' + fdate(to);
    }
    const list = sortTx(S.txs.filter(t => t.kind === 'expense' && !t.nb && t.date >= from && t.date <= to && !(t.cardId && (parseInt(t.inst) || 1) > 1)));
    const acc = {}; S.accounts.forEach(x => { acc[x.id] = x; });
    const total = list.reduce((s, t) => s + (+t.amount || 0) * W.priceOf(S.prices, t.cardId ? 'TRY' : ((acc[t.accountId] || {}).asset || 'TRY')), 0);
    const ni = S.txs.filter(t => t.kind === 'expense' && !t.nb && t.date >= from && t.date <= to && t.cardId && (parseInt(t.inst) || 1) > 1).length;
    let h = '<div class="bsh-top"><span class="muted">' + esc(sub) + ' · ' + list.length + ' harcama</span><b class="num">' + tl(total) + '</b></div>';
    h += list.length ? '<div class="list">' + list.map(txRow).join('') + '</div>' : '<div class="empty">Bu aralıkta bütçeye sayılan harcama yok</div>';
    h += '<p class="hint">Taksitli alışverişler dahil değil' + (ni ? ' (' + ni + ' tanesi listede yok)' : '') + '.</p>';
    openShort(title + ' harcamaları', h);
  }
  function editBudget() {
    formSheet({
      title: 'Aylık bütçe',
      fields: [{ k: 'amount', label: 'Aylık toplam bütçe (₺)', type: 'amount', value: S.budget || '', hint: 'Her dönem aynı tutar geçerli olur. Tüm giderler sayılır. Taksitli alışverişler bütçeye girmez (zaten ödeniyor). Taksitsiz kart harcamaları ve diğer giderler sayılır. Kart ve borç ödemeleri sayılmaz. Boş bırakırsan bütçe kapanır.' },
        { k: 'day', label: 'Dönem başlangıç günü (maaş günü)', type: 'select', req: 1, options: Array.from({ length: 28 }, (_, i) => ({ v: String(i + 1), l: i ? 'Her ayın ' + (i + 1) + '\'i' : 'Her ayın 1\'i (takvim ayı)' })), value: String(S.budgetDay || 1), hint: 'Bütçe bu günden bir sonraki ayın önceki gününe kadar sürer. Örneğin 5 seçersen 5 Ocak - 4 Şubat bir dönemdir.' }],
      onSave: v => { S.budget = v.amount > 0 ? v.amount : 0; S.budgetDay = parseInt(v.day) || 1; touchCfg(); },
    });
  }
  function goalsHtml() {
    const T = today(), bal = W.balances(S, T);
    let h = '<h2 class="sec"><span>Hedefler</span></h2>';
    h += S.goals.length ? S.goals.map(g => {
      const v = W.goalView(g, S, T, bal), id = esc(g.id);
      const chips = '<span class="mini' + (g.mode === 'acc' ? ' kis' : '') + '">' + (g.mode === 'acc' ? 'Hesap: ' + esc(v.accName || '—') : 'Elle takip') + '</span><span class="mini">Hedef ' + tl(v.target) + '</span>' +
        (g.due ? '<span class="mini">Bitiş ' + fdateY(g.due) + '</span>' : '') + (v.monthly && !v.done ? '<span class="mini warn">Aylık ≈ ' + tl(v.monthly) + '</span>' : '') + (v.daysLeft != null && v.daysLeft <= 0 && !v.done ? '<span class="mini neg">Süre doldu</span>' : '');
      return '<article class="dcard' + (v.done ? ' done' : '') + '"><div class="dtop">' + ring(v.pct, Math.round(v.pct) + '%', 'pos') + '<div class="dmain"><button class="dname" data-act="editGoal" data-id="' + id + '">' + esc(g.name) + '</button><div class="chipsrow">' + chips + '</div></div>' +
        '<div class="dright"><span class="lbl">' + (v.done ? '' : 'Kalan') + '</span>' + (v.done ? '<span class="tag pos" style="margin:0">Hedefe ulaştın</span>' : '<b class="num">' + tl(v.remaining) + '</b>') + '</div></div>' +
        '<div class="between" style="margin-top:10px;font-size:13px"><span class="muted">Biriken</span><b class="num">' + tl(v.saved) + '</b></div>' +
        '<div class="dacts">' + (g.mode === 'manual' ? '<button class="dbtn" data-act="goalAdd" data-id="' + id + '">Para ekle veya çıkar' + ico('chev', 16) + '</button>' : '') +
        '<button class="dedit" data-act="editGoal" data-id="' + id + '" aria-label="' + esc(g.name) + ': düzenle">Düzenle</button></div></article>';
    }).join('') : '<div class="empty box">Henüz hedef yok</div>';
    return h + '<div class="btns"><button class="btn alt" data-act="addGoal">Hedef ekle</button></div>';
  }
  function editGoal(id) {
    const g = id ? S.goals.find(x => x.id === id) : null;
    formSheet({
      title: g ? 'Hedefi düzenle' : 'Hedef ekle',
      fields: [
        { k: 'name', label: 'Hedef adı', type: 'text', req: 1, value: g && g.name },
        { k: 'target', label: 'Hedef tutar (₺)', type: 'amount', req: 1, value: g ? g.target : '' },
        { k: 'mode', label: 'Nasıl takip edilsin', type: 'select', req: 1, options: [{ v: 'manual', l: 'Elle: ben para ekleyeceğim' }, { v: 'acc', l: 'Bir hesaba bağlı: hesabın bakiyesi sayılır' }], value: g ? g.mode : 'manual' },
        { k: 'saved', label: 'Şu ana kadar biriken (₺)', type: 'amount', value: g && g.mode === 'manual' ? g.saved : '', hint: 'Sadece elle takipte kullanılır.' },
        { k: 'accId', label: 'Bağlı hesap', type: 'select', options: [{ v: '', l: '—' }].concat(acctOptions()), value: g ? g.accId || '' : '', hint: 'Sadece hesaba bağlı takipte kullanılır.' },
        { k: 'due', label: 'Bitiş tarihi', type: 'date', value: g && g.due },
      ],
      onSave: v => {
        if (!(v.target > 0)) return 'Hedef tutar sıfırdan büyük olmalı';
        if (v.mode === 'acc' && !v.accId) return 'Bağlı hesabı seç';
        const o = { name: v.name, target: v.target, mode: v.mode, saved: v.mode === 'manual' && v.saved > 0 ? v.saved : 0, accId: v.mode === 'acc' ? v.accId : '', due: v.due || '' };
        if (g) Object.assign(g, o); else S.goals.push(Object.assign({ id: uid() }, o));
        touchCfg();
      },
      onDelete: g && (() => { S.goals = S.goals.filter(x => x.id !== g.id); touchCfg(); }),
    });
  }
  function goalAdd(id) {
    const g = S.goals.find(x => x.id === id); if (!g) return;
    formSheet({
      title: g.name + ': para ekle',
      saveLabel: 'Kaydet',
      fields: [{ k: 'amount', label: 'Tutar (₺)', type: 'amount', req: 1, hint: 'Çıkarmak için başına eksi koy, örneğin -500. Şu an biriken ' + tl(g.saved) }],
      onSave: v => { if (!v.amount) return 'Tutar gir'; g.saved = Math.max(0, Math.round(((+g.saved || 0) + v.amount) * 100) / 100); touchCfg(); },
    });
  }

  function vButce(r) {
    const sm = W.summarize(S, r.from, r.to, true), mo = W.monthsTouched(r.from, r.to);
    const exp = S.cats.filter(c => c.kind === 'exp');
    const totLim = exp.reduce((a, c) => a + (c.limit || 0) * mo, 0);
    let h = budgetTabs() + budgetCard() + '<section class="trio"><div><span class="lbl">Harcanan</span><b class="num">' + tl(sm.exp) + '</b></div><div><span class="lbl">Limitler toplamı</span><b class="num">' + (totLim ? tl(totLim) : '—') + '</b></div><div><span class="lbl">Limitlerden kalan</span><b class="num ' + (totLim && sm.exp > totLim ? 'neg' : totLim ? 'pos' : '') + '">' + (totLim ? tl(totLim - sm.exp) : '—') + '</b></div></section>';
    h += forecastHtml();
    h += '<h2 class="sec"><span>Gider kategorileri</span></h2><div class="list">' + exp.map(c => {
      const sp = sm.byCat[c.id] || 0;
      if (c.limit > 0) return budRow({ c, sp, lim: c.limit * mo });
      return '<button class="row" data-act="catPop" data-v="exp" data-id="' + esc(c.id) + '"><span class="l"><b>' + esc(c.name) + '</b><small>Limit yok</small></span><span class="r num">' + tl(sp) + '</span></button>';
    }).join('') + '</div>';
    h += '<h2 class="sec"><span>Gelir kategorileri</span></h2><div class="list">' + S.cats.filter(c => c.kind === 'inc').map(c =>
      '<button class="row" data-act="catPop" data-v="inc" data-id="' + esc(c.id) + '"><span class="l"><b>' + esc(c.name) + '</b></span><span class="r num pos">' + tl(sm.incByCat[c.id] || 0) + '</span></button>').join('') + '</div>';
    h += '<div class="btns"><button class="btn" data-act="addCat" data-v="exp">Gider kategorisi ekle</button><button class="btn alt" data-act="addCat" data-v="inc">Gelir kategorisi ekle</button></div>';
    h += goalsHtml();
    h += '<p class="hint">Limitler aylıktır. Birden fazla aya yayılan aralıklarda limit ay sayısıyla çarpılır (şu an ' + mo + ' ay). Taksitli kart alışverişleri limitlere ve bütçeye girmez.</p>';
    return h;
  }

  function vIslem(r) {
    const F = { all: 'Tümü', expense: 'Gider', income: 'Gelir', transfer: 'Transfer', pay: 'Ödemeler' };
    let list = S.txs.filter(t => UI.txAll || (t.date >= r.from && t.date <= r.to));
    if (UI.txFilter === 'pay') list = list.filter(t => t.kind === 'cardpay' || t.kind === 'debtpay');
    else if (UI.txFilter !== 'all') list = list.filter(t => t.kind === UI.txFilter);
    sortTx(list);
    const lk = [UI.txAll, UI.txFilter, r.from, r.to].join('|');
    if (TXL.k !== lk) { TXL.k = lk; TXL.n = TXSTEP; } // aralık ya da süzgeç değişti: baştan
    TXL.list = list; TXL.n = Math.min(Math.max(TXL.n, TXSTEP), Math.max(list.length, TXSTEP));
    let h = '<div class="fchips chips">' + Object.keys(F).map(k => '<button class="' + (UI.txFilter === k ? 'on' : '') + '" data-act="txFilter" data-v="' + k + '">' + F[k] + '</button>').join('') + '</div>' +
      '<div class="rngline"><span>' + (UI.txAll ? 'Tüm zamanlar' : esc(r.label)) + ' · ' + list.length + ' işlem</span><button class="ghost" data-act="txAll">' + (UI.txAll ? 'Sadece seçili aralık' : 'Tüm zamanlar') + '</button></div><div class="list" data-k="txlist">';
    if (!list.length) h += '<div class="empty">' + (UI.txAll ? 'Hiç işlem yok' : 'Bu aralıkta işlem yok') + '</div>';
    return h + txRows(0, TXL.n) + '</div>';
  }
  /* İşlemler listesi uzunsa ilk bölümü çizilir, aşağı indikçe devamı ekranın çok altındayken eklenir (kullanıcı boşluk görmez). */
  const TXSTEP = 60, TXL = { k: '', n: TXSTEP, list: [] };
  function txRows(a, b) {
    let h = '', cur = a > 0 ? TXL.list[a - 1].date : '';
    TXL.list.slice(a, b).forEach(t => {
      if (t.date !== cur) { cur = t.date; h += '<div class="date-h" data-k="d-' + cur + '">' + fdateY(cur) + '</div>'; }
      h += txRow(t, true);
    });
    return h;
  }
  function txMore() {
    if (UI.tab !== 'islem' || TXL.n >= TXL.list.length) return;
    const box = $('[data-k="txlist"]'); if (!box || box.getBoundingClientRect().bottom > window.innerHeight * 3.5) return;
    const a = TXL.n; TXL.n = Math.min(TXL.list.length, a + TXSTEP);
    box.insertAdjacentHTML('beforeend', txRows(a, TXL.n));
  }
  window.addEventListener('scroll', txMore, { passive: true });

  function vAyar() {
    const st = { loading: 'Bağlanıyor…', ok: 'Hesabında saklanıyor. Bu sayfaya özeldir, sadece sen görürsün.', saving: 'Kaydediliyor…', local: window.Capacitor ? 'Sadece bu telefonda saklanıyor. Uygulamayı silersen ya da verilerini temizlersen kaybolur, düzenli yedek al.' : (CZ.standalone ? 'Sadece bu telefonda saklanıyor. Ana ekrandaki Cüzdan ikonunu silersen kayıtların da silinir, arada yedek al.' : 'Sadece bu tarayıcıda saklanıyor. Tarayıcı verisini silersen kaybolur.'), error: 'Kaydedilemedi, tekrar deneniyor. Değişiklikler bu cihazda duruyor.' }[UI.storage] || '';
    let h = window.CZ ? '<h2 class="sec"><span>Adın</span></h2><div class="namerow"><input id="set_name" type="text" autocomplete="off" maxlength="24" value="' + esc(getName() || '') + '" placeholder="Açılışta sana bu adla seslenirim" aria-label="Adın"><button class="btn alt" data-act="saveName">Kaydet</button></div>' : '';
    h += '<h2 class="sec"><span>Tema</span></h2><div class="themes" role="group" aria-label="Tema">' + [{ id: 'auto', n: 'Otomatik' }].concat(THEMES).map(t => {
      const on = themeMode() === t.id, pv = t.id === 'auto' ? '<div class="tp auto"><i style="background:#151A23;width:50%"></i></div>' : '<div class="tp" style="background:' + t.bg + '"><i style="background:' + t.sf + '"></i><b style="background:' + t.ac + '"></b></div>';
      return '<button class="tcard' + (on ? ' on' : '') + '" data-act="' + (on ? 'noop' : 'setTheme') + '" data-v="' + t.id + '" aria-pressed="' + on + '">' + pv + '<span class="tn">' + t.n + (on ? '<em>' + ico('ok', 14) + '</em>' : '') + '</span></button>';
    }).join('') + '</div><p class="hint">Otomatik: telefon koyu ya da açık olunca Gece mavisi ya da Gün temasına geçer.</p>';
    h += '<h2 class="sec"><span>Gizlilik</span></h2><div class="seg" role="group" aria-label="Tutarlar">' + [[false, 'Tutarlar görünür'], [true, 'Tutarlar gizli']].map(x => '<button class="' + (HIDE === x[0] ? 'on' : '') + '" data-act="' + (HIDE === x[0] ? 'noop' : 'hide') + '">' + x[1] + '</button>').join('') + '</div><p class="hint">Ana ekrandaki göz simgesiyle de aç kapa yapabilirsin. Gizliyken tutarlar •••• olarak görünür.</p>';
    h += '<h2 class="sec"><span>Hızlı ekleme</span></h2><div class="seg" role="group" aria-label="Hızlı ekleme ekranı">' + [['on', 'Adım adım'], ['off', 'Tek ekran']].map(x => '<button class="' + ((wizPref() ? 'on' : 'off') === x[0] ? 'on' : '') + '" data-act="setWiz" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div><p class="hint">Adım adım: tutar, kategori, hesap ve tarih sırayla sorulur. Düzenleme her zaman tek ekranda açılır.</p>';
    if (window.Capacitor) {
      const rc = remCfg(), wc = wcash();
      h += '<h2 class="sec"><span>Hatırlatma</span></h2><div class="seg" role="group" aria-label="Hatırlatma">' + [[true, 'Açık'], [false, 'Kapalı']].map(x => '<button class="' + (rc.on === x[0] ? 'on' : '') + '" data-act="' + (rc.on === x[0] ? 'noop' : 'remOn') + '" data-v="' + (x[0] ? '1' : '0') + '">' + x[1] + '</button>').join('') + '</div>' +
        '<div class="remrow"><label>1. saat<input id="rem_t1" type="time" value="' + rc.t1 + '"></label><label>2. saat<input id="rem_t2" type="time" value="' + rc.t2 + '"></label></div>' +
        '<p class="hint">Bu saatlerde, o gün hiç işlem eklemediysen "harcama eklemeyi unutma" bildirimi gelir. İşlem eklediysen gelmez. Saat birkaç dakika sapabilir; telefon uzun süre kıpırdamadan durduysa biraz daha geç gelebilir.</p>' +
        '<div class="btns" style="margin-top:12px"><button class="btn alt" data-act="remTest">Deneme bildirimi gönder</button></div>';
      h += '<h2 class="sec"><span>Widget</span></h2><div class="seg" role="group" aria-label="Widget hesap kutusu">' + [['all', 'Banka + nakit'], ['cash', 'Sadece nakit'], ['bank', 'Sadece banka']].map(x => '<button class="' + (wc === x[0] ? 'on' : '') + '" data-act="' + (wc === x[0] ? 'noop' : 'wcash') + '" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' +
        '<p class="hint">Widget\'taki son kutuda hangi hesapların toplamı görünsün. Widget\'ı eklemek için ana ekranda boş yere uzun bas, Widget\'lar, Cüzdan.</p>';
    }
    h += '<h2 class="sec"><span>Veri</span></h2><div class="list"><div class="row"><span class="l"><b>Saklama durumu</b><small>' + st + '</small></span></div></div>';
    h += '<div class="btns"><button class="btn" data-act="backupDl">Yedek al</button><button class="btn alt" data-act="backupCopy">Yedeği kopyala</button><button class="btn alt" data-act="backupLoad">Yedekten yükle</button></div>';
    h += '<p class="hint">' + (CZ.ios ? 'Yedek al\'a dokununca açılan pencereden Dosyalar\'a Kaydet\'i seç ya da kendine WhatsApp\'tan gönder. ' : '') + 'Son yedek: ' + (CZ.lastBackup() ? fdateY(CZ.lastBackup()) : 'henüz yok') + '</p>';
    h += '<h2 class="sec"><span>Diğer</span></h2><div class="btns" style="margin-top:0"><button class="btn alt" data-act="loadDemo">Örnek veriyi göster</button><button class="btn danger" data-act="wipe">Tüm verileri sil</button></div><p class="verline">Cüzdan ' + CZ.v + ' · ' + CZ.build + '</p>';
    return h;
  }


  /* ---------- Açılış karşılaması (sadece APK, uygulama sıfırdan açılırken) ---------- */
  const NAMEK = 'cuzdan_name';
  const getName = () => { try { return localStorage.getItem(NAMEK); } catch (e) { return null; } };
  const setName = n => { try { localStorage.setItem(NAMEK, n); } catch (e) { /* bu oturumda kalır */ } };
  function greetWord(h) { return h >= 5 && h < 12 ? 'Günaydın' : h >= 12 && h < 18 ? 'İyi günler' : h >= 18 && h < 22 ? 'İyi akşamlar' : 'İyi geceler'; }
  function splashHide() {
    const sp = $('#splash'); if (!sp || sp.classList.contains('out') || sp.classList.contains('gone')) return;
    clearTimeout(splashHide.t); window.scrollTo(0, 0);
    if (REDUCED) { sp.classList.add('gone'); return; }
    sp.classList.add('out'); setTimeout(() => sp.classList.add('gone'), 340);
  }
  function splashGreet() {
    const sp = $('#splash'), nm = (getName() || '').trim();
    sp.innerHTML = '<div class="sp-in"><div class="sp-ic">' + ico('wallet', 30) + '</div><div class="sp-g">' + greetWord(new Date().getHours()) + (nm ? ',' : '') + '</div>' + (nm ? '<div class="sp-n">' + esc(nm) + '</div>' : '') + '<div class="sp-bar"><i></i></div></div>';
    splashHide.t = setTimeout(splashHide, 2000);
  }
  function splashInit() {
    const sp = $('#splash'); if (!sp) return; if (!CZ.standalone && $('#install')) { sp.classList.add('gone'); return; } // Safari'de anlatım ekranı var
    if (getName() === null) { // ilk açılış: ad bir kez sorulur (Ayarlar'dan değiştirilir)
      sp.innerHTML = '<form class="sp-ask" id="sp_form"><div class="sp-ic" style="align-self:center">' + ico('wallet', 30) + '</div><div class="sp-g">Merhaba! Sana nasıl hitap edeyim?</div><input id="sp_name" type="text" autocomplete="off" maxlength="24" value="" placeholder="Adın" autocapitalize="words" enterkeyhint="done" aria-label="Adın"><button class="btn" type="submit">Devam</button></form>';
      $('#sp_form').addEventListener('submit', e => { e.preventDefault(); setName($('#sp_name').value.trim()); splashGreet(); });
    } else splashGreet();
  }

  /* ---------- Telefon tarafı: widget özeti, hatırlatmalar, widget "+" isteği (sadece APK) ---------- */
  const NP = () => (window.Capacitor && Capacitor.Plugins && Capacitor.Plugins.Cuzdan) || null;
  const WCK = 'cuzdan_wcash', REMK = 'cuzdan_rem', LASTK = 'cuzdan_lastadd', ASKK = 'cuzdan_permasked';
  const wcash = () => { try { const v = localStorage.getItem(WCK); return v === 'cash' || v === 'bank' ? v : 'all'; } catch (e) { return 'all'; } };
  const lastAdd = () => { try { return localStorage.getItem(LASTK) || ''; } catch (e) { return ''; } };
  const okTime = t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t || '');
  function remCfg() {
    let c = {}; try { c = JSON.parse(localStorage.getItem(REMK) || '{}') || {}; } catch (e) { c = {}; }
    return { on: c.on !== false, t1: okTime(c.t1) ? c.t1 : '14:00', t2: okTime(c.t2) ? c.t2 : '19:00' };
  }
  const remSave = c => { try { localStorage.setItem(REMK, JSON.stringify(c)); } catch (e) { /* kayıt yok */ } };
  const quiet = pr => { try { Promise.resolve(pr).catch(() => {}); } catch (e) { /* yok say */ } };
  function remPush() { const P = NP(), c = remCfg(); if (P) quiet(P.setReminders({ on: c.on, t1: c.t1, t2: c.t2 })); }
  function remPerm() {
    const P = NP(); if (!P) return Promise.resolve(false);
    return Promise.resolve(P.requestNotif()).then(r => !!(r && r.granted)).catch(() => false);
  }
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixc = (a, b, t) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function palOf(t) {
    const card = t.tone === 'dark' ? t.sf : mixc(t.bg, '#FFFFFF', .55);
    return { card, chip: mixc(card, t.ink, t.tone === 'dark' ? .08 : .06), ink: t.ink, muted: t.mu, accent: t.ac, on: t.on, pos: t.pos, neg: t.neg, div: t.ln, dark: t.tone === 'dark', bg: t.bg };
  }
  function nativeSnap() {
    const T = today(), pool = BM === 'pool', o = { date: todayIso(), hide: HIDE, theme: themeMode(), mode: pool ? 'pool' : 'fixed' };
    if (themeMode() === 'auto') { o.palDark = palOf(TH('dark')); o.palLight = palOf(TH('light')); o.bgLight = TH('light').bg; o.bgDark = TH('dark').bg; } else { o.pal = palOf(TH(themeMode())); }
    if (pool) { const b = W.poolBudget(S, T, BP === 'all'); Object.assign(o, { set: true, today: b.todayLeft, week: b.weekLeft, period: b.pool, remDays: b.remDays, periodLabel: 'Bu dönem' }); }
    else { const b = W.monthBudget(S, T); Object.assign(o, { set: b.set, today: b.todayLeft, week: b.weekLeft, period: b.monthLeft, remDays: b.remDays, periodLabel: b.startDay > 1 ? 'Bu dönem' : 'Bu ay' }); }
    const bal = W.balances(S, T), wc = wcash(); let cash = 0;
    ACCS().forEach(a => { if (wc === 'all' ? (a.type === 'bank' || a.type === 'cash') : a.type === wc) cash += bal[a.id] || 0; });
    const ti = todayIso();
    o.recent = topTx(2, t => t.date <= ti).map(t => { const i = txInfo(t); return { n: (t.kind === 'expense' || t.kind === 'income') ? catName(t.catId) : i.title, d: t.date, a: i.amt, p: i.cls === 'pos' ? 1 : 0 }; });
    o.cash = Math.round(cash * 100) / 100; o.cashLabel = wc === 'cash' ? 'Nakit' : wc === 'bank' ? 'Banka' : 'Toplam';
    return o;
  }
  let nsT = 0, nsLast = '', nsKey = '';
  const nsState = () => [DATAV, todayIso(), themeMode(), HIDE, BM, BP, wcash(), lastAdd()].join('|');
  function nativeSync(now) {
    const P = NP(); if (!P || !S || UI.demo) return;
    clearTimeout(nsT); nsT = 0;
    if (!now && nsState() === nsKey) return; // widget'ı ilgilendiren bir şey değişmedi: hesaplama
    const run = () => {
      nsT = 0; if (!S || UI.demo) return;
      try {
        const k = nsState(), la = lastAdd(), snap = JSON.stringify(W.once(nativeSnap)), key = snap + '|' + la;
        nsKey = k; if (key === nsLast) return; nsLast = key;
        quiet(P.sync({ snap, lastAdd: la }));
      } catch (e) { /* widget güncellenemedi, uygulama etkilenmesin */ }
    };
    if (now) run(); else nsT = setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 700 }); else run(); }, 500); // animasyon bitince, boş anda
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { keepPrefs(); if (nsT) nativeSync(true); } }); // ana ekrana dönünce widget beklemeden güncel olsun
  /* Saat ve pil simgeleri uygulamanın temasına göre açık ya da koyu olur; pencere zemini ve bir sonraki açılış ekranı da temanın rengini alır */
  function nativeLook(t) { const P = NP(); if (P && P.look) quiet(P.look({ id: themeMode(), bg: t.bg, surface: t.sf, dark: t.tone === 'dark' })); }
  function markAdd() { if (UI.demo) return; try { localStorage.setItem(LASTK, todayIso()); } catch (e) { /* kayıt yok */ } const P = NP(); if (P) quiet(P.sync({ lastAdd: todayIso() })); } // hatırlatma hemen öğrenir; widget özeti çizimden sonra gider
  function takeLaunch(n) {
    const P = NP(); if (!P) return;
    const sp = $('#splash');
    if (sp && !sp.classList.contains('gone') && (n || 0) < 14) { setTimeout(() => takeLaunch((n || 0) + 1), 300); return; } // açılış ekranı bitsin
    quiet(Promise.resolve(P.takeAction()).then(r => { if (r && r.action === 'add' && S) { if ($('#sheet').classList.contains('on')) closeSheet(true); if (CP) cpopClose(true); setMenu(true); } }));
  }
  window.addEventListener('cuzdanAction', () => takeLaunch(14));
  function nativeBoot() {
    if (!NP()) return;
    nativeLook(curTheme()); remPush(); nativeSync(true); takeLaunch(0);
    let asked = false; try { asked = localStorage.getItem(ASKK) === '1'; } catch (e) { asked = true; }
    if (!asked && remCfg().on) setTimeout(() => { try { localStorage.setItem(ASKK, '1'); } catch (e) { /* kayıt yok */ } remPerm(); }, 2600); // izin penceresi açılış ekranından sonra çıksın
  }

  /* ---------- Geçiş animasyonları: DOM'u yerinde güncelle, eskiyi tamamen silip yeniden çizme ---------- */
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  let ANIM = false, lastTab = null, QUIET = false; // QUIET: kendi animasyonunu yöneten geçişlerde morph giriş/çıkış efektini kapatır
  const kOf = n => (n.nodeType === 1 && n.getAttribute('data-k')) || (n.nodeType === 1 && n.id) || null;
  const sameKind = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName);
  const isHtml = n => n.nodeType === 1 && n instanceof HTMLElement;
  function parseTl(t) {
    if (!/^[−-]?₺[\d.]+,\d\d$/.test(t)) return NaN;
    return parseFloat(t.replace(/[^\d,]/g, '').replace(',', '.')) * (/^[−-]/.test(t) ? -1 : 1);
  }
  function tween(node, from, to, finalText) {
    const tok = node._tw = {}, t0 = performance.now(), D = 520;
    const step = now => {
      if (node._tw !== tok) return;
      const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      node.data = p >= 1 ? finalText : tl(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const still = n => !ANIM || QUIET || REDUCED || !isHtml(n) || n.classList.contains('qm') || (n.parentElement && n.parentElement.classList.contains('tools'));
  let INQ = [], OUTQ = []; // giren ve çıkan öğeler: ölçüleri çizimin sonunda topluca alınır
  function enter(n) { if (!still(n)) INQ.push(n); }
  function leave(n) { if (still(n)) { n.remove(); return; } n._leaving = true; OUTQ.push(n); }
  /* Giriş/çıkış animasyonları: önce hepsi tek seferde ölçülür, sonra yalnızca ekranda görünenler canlandırılır.
     (Eskiden her satır ayrı ayrı ölçülüyordu; uzun listede süzgeç değişince uygulama donuyordu.) */
  function motion() {
    const inn = INQ, out = OUTQ; INQ = []; OUTQ = [];
    if (!inn.length && !out.length) return;
    const vh = window.innerHeight, vis = r => r.height > 0 && r.bottom > -60 && r.top < vh + 60;
    // Çıkanlar eski yerlerinde ölçülsün diye girenler bir an gizlenir (toplam iki ölçüm, satır sayısından bağımsız)
    const hid = out.length ? inn.map(n => { const d = n.style.display; n.style.display = 'none'; return d; }) : null;
    const ro = out.map(n => n.getBoundingClientRect()), few = out.length <= 16;
    const cs = out.map((n, i) => { if (!(few ? ro[i].height > 0 : vis(ro[i]))) return null; const c = getComputedStyle(n); return { height: ro[i].height + 'px', opacity: 1, marginTop: c.marginTop, marginBottom: c.marginBottom, paddingTop: c.paddingTop, paddingBottom: c.paddingBottom, borderTopWidth: c.borderTopWidth, borderBottomWidth: c.borderBottomWidth }; });
    if (hid) inn.forEach((n, i) => { n.style.display = hid[i]; });
    const ri = inn.map(n => n.getBoundingClientRect());
    const xs = inn.map((n, i) => { if (!n.classList.contains('xan') || !ri[i].height) return null; const c = getComputedStyle(n); return { height: ri[i].height + 'px', opacity: 1, marginTop: c.marginTop, marginBottom: c.marginBottom, paddingTop: c.paddingTop, paddingBottom: c.paddingBottom }; });
    const zero = o => { const z = {}; Object.keys(o).forEach(p => { z[p] = p === 'opacity' ? 0 : '0px'; }); return z; };
    let k = 0;
    out.forEach((n, i) => {
      if (!cs[i] || k >= 16) { n.remove(); return; }
      k++; n.style.overflow = 'hidden'; n.style.pointerEvents = 'none';
      const an = n.animate([cs[i], zero(cs[i])], { duration: 240, easing: 'ease-in', fill: 'forwards' });
      an.onfinish = an.oncancel = () => n.remove();
    });
    k = 0;
    inn.forEach((n, i) => {
      if (n.classList.contains('xan')) {
        if (!xs[i]) return;
        n.style.overflow = 'hidden';
        const an = n.animate([zero(xs[i]), xs[i]], { duration: 300, easing: EASE });
        an.onfinish = an.oncancel = () => { n.style.overflow = ''; };
      } else if (vis(ri[i]) && k < 40) {
        k++; n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: EASE });
      }
    });
  }
  function patchAttrs(a, b) {
    Array.from(a.attributes).forEach(at => { if (!b.hasAttribute(at.name)) a.removeAttribute(at.name); });
    Array.from(b.attributes).forEach(at => { if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value); });
  }
  let FRESH = null; // sekme değişiminde içeriği toptan yenilenen bölüm: bir daha karşılaştırılmaz
  function patch(a, b, root) {
    if (a.nodeType === 1 && !root) patchAttrs(a, b);
    const ak = Array.from(a.childNodes).filter(c => !c._leaving), bk = Array.from(b.childNodes);
    const keyed = new Map(), loose = [];
    ak.forEach(o => { const k = kOf(o); if (k) keyed.set(k, o); else loose.push(o); });
    let li = 0; const order = [], used = new Set();
    bk.forEach(nk => {
      const k = kOf(nk); let o = null;
      if (k) { o = keyed.get(k) || null; if (o) keyed.delete(k); }
      else {
        while (li < loose.length && used.has(loose[li])) li++;
        if (li < loose.length && sameKind(loose[li], nk)) { o = loose[li]; li++; }
      }
      if (o && sameKind(o, nk)) {
        used.add(o);
        if (o.nodeType === 3) {
          if (o.data !== nk.data) {
            const par = o.parentElement, a0 = parseTl(o.data), b0 = parseTl(nk.data);
            if (ANIM && !REDUCED && par && par.closest('.big,.mid,.pt2') && !isNaN(a0) && !isNaN(b0)) { o.data = o.data; tween(o, a0, b0, nk.data); }
            else { o._tw = null; o.data = nk.data; }
          }
        } else if (o.nodeType === 1) { if (o === FRESH) patchAttrs(o, nk); else if (o.tagName === 'TEXTAREA' || o.tagName === 'INPUT') patchAttrs(o, nk); else patch(o, nk); }
        order.push(o);
      } else { order.push(nk); nk._new = true; }
    });
    let cur = a.firstChild;
    order.forEach(n => {
      while (cur && cur._leaving) cur = cur.nextSibling;
      if (n === cur) cur = cur.nextSibling;
      else { a.insertBefore(n, cur); if (n._new) { delete n._new; enter(n); } }
    });
    const keep = new Set(order);
    Array.from(a.childNodes).forEach(c => { if (!c._leaving && !keep.has(c)) leave(c); });
  }
  function stagger(root) {
    if (REDUCED || QUIET) return;
    const act = root.querySelector('.pane:not(.idle)');
    const kids = act ? [root.querySelector('.vchips')].concat(Array.from(act.children)) : Array.from(root.children);
    kids.slice(0, 9).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i * 35, easing: EASE, fill: 'backwards' }));
  }
  function render() { W.once(draw); } // bir çizimde aynı kart/borç/bakiye hesabı bir kez yapılır
  function draw() {
    const app = $('#app');
    if (!S) { app.innerHTML = '<div class="loading">Yükleniyor…</div>'; ANIM = false; return; }
    syncTabLayer();
    if (UI.tab !== 'islem') TXL.n = TXSTEP;
    const y = window.scrollY, r = rangeNow();
    const V = { ozet: vOzet, hesap: vHK, kart: vHK, borc: vBorc, butce: vButce, islem: vIslem, ayar: vAyar };
    const banner = UI.demo ? '<div class="banner" data-k="banner"><span>Örnek veri gösteriliyor. Burada yaptığın değişiklikler kaydedilmez.</span><button class="btn" data-act="fresh">' + (OWN ? 'Kendi verime dön' : 'Kendi verimle başla') + '</button></div>' : '';
    const html = header(r) + banner + '<main data-k="main">' + (V[UI.tab] || vOzet)(r) + '</main>' + nav() + (UI.menu ? menuHtml() : '');
    const first = lastTab === null || !app.firstElementChild || app.firstElementChild.classList.contains('loading');
    const vk = UI.tab === 'kart' ? 'hesap' : UI.tab; // hesap/kart aynı görünüm sayılır (yan yana sayfalar)
    const tabChanged = !first && lastTab !== vk;
    if (first || tabChanged) {
      /* ilk açılış ve sekme değişimi: sayfa içeriği baştan çizilir, kartlar sırayla belirir */
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      if (first) { ANIM = false; app.innerHTML = html; }
      else {
        const m = app.querySelector('main'); m.replaceChildren(...tmp.querySelector('main').childNodes);
        ANIM = true; FRESH = m; patch(app, tmp, true); FRESH = null; motion(); ANIM = false; stagger(m);
      }
    } else {
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      ANIM = true; patch(app, tmp, true); motion(); ANIM = false;
    }
    lastTab = vk;
    window.scrollTo(0, y);
    if (CP) cpopRefresh();
    fitNums();
    nativeSync();
  }

  /* Telefonun yazısı büyütülmüşse gelir/gider ve bütçe kutularındaki tutarlar kutudan taşmasın: yalnız sığmadığında, sığacak kadar küçülür */
  const FITS = [['.flow .fl-t b', '--flfs', 14], ['.bstats .bs b', '--bsfs', 14.5], ['.trio b', '--trfs', 15]];
  let FITK = '';
  function fitNums(again) {
    if (UI.tab !== 'ozet' && UI.tab !== 'butce') return;
    const sets = FITS.map(f => [...document.querySelectorAll(f[0])]), k = innerWidth + '|' + sets.map(a => a.map(e => e.textContent).join(' ')).join('|');
    if (k === FITK && !again) return;
    FITK = k;
    const st = document.documentElement.style;
    FITS.forEach(f => { if (st.getPropertyValue(f[1])) st.removeProperty(f[1]); });
    const fit = sets.map(a => Math.min(1, ...a.map(e => e.clientWidth && e.scrollWidth > e.clientWidth ? e.clientWidth / e.scrollWidth : 1)));
    fit.forEach((q, i) => { if (q < 1) st.setProperty(FITS[i][1], Math.max(9, FITS[i][2] * q * 0.985).toFixed(2) + 'px'); });
  }

  /* Ekran bir dokunuşla değiştiyse, aynı noktaya hemen gelen ikinci dokunuş (parmağın sekmesi) yeni ekrandaki düğmeye basmış sayılmaz */
  let LASTTAP = { x: 0, y: 0 }, GUARD = { t: -1e9, x: 0, y: 0, ms: 0 };
  function tapGuard(ms) { GUARD = { t: performance.now(), x: LASTTAP.x, y: LASTTAP.y, ms: ms || 260 }; }
  function ghostTap(e) {
    if (!(e.clientX || e.clientY) || performance.now() - GUARD.t > GUARD.ms) return false;
    return Math.abs(e.clientX - GUARD.x) < 28 && Math.abs(e.clientY - GUARD.y) < 28;
  }

  /* ---------- Alt sayfa ve formlar ---------- */
  const QM = [
    ['income', 'Gelir ekle', 'arrowIn', 'pos'], ['expense', 'Gider ekle', 'arrowOut', 'gray'], ['transfer', 'Hesaplar arası transfer', 'swap', 'acc'],
    ['cardpay', 'Kart ödemesi', 'card', 'acc'], ['debtpay', 'Borç ödemesi', 'receipt', 'vio'], ['text', 'Yazarak işlem ekle', 'chat', 'gray'],
  ];
  let menuT = 0; // kapanış animasyonu sürüyorsa sıfırdan farklı
  function menuHtml() {
    return '<div class="qm' + (menuT ? ' out' : '') + '" role="dialog" aria-modal="true" aria-label="Hızlı işlem"><div class="qm-back" data-act="menuClose"></div><div class="qm-panel"><div class="grab" aria-hidden="true"></div><h2>Hızlı İşlem</h2>' +
      QM.map((x, i) => '<button class="qm-it" style="--i:' + i + '" data-act="qmGo" data-v="' + x[0] + '"><span class="qm-ic ' + x[3] + '">' + ico(x[2], 22) + '</span><span class="qm-t">' + x[1] + '</span><span class="qm-ch">' + ico('chev', 18) + '</span></button>').join('') +
      '</div><button class="qm-x" data-act="menuClose" aria-label="Kapat">' + ico('x', 26) + '</button></div>';
  }
  /* Açık pencere, menü ya da kategori penceresi varken arkadaki sayfa kilitli kalır; sonuncusu kapanınca açılır */
  function syncLock() { document.body.classList.toggle('lock', !!(UI.menu || CP || $('#sheet').classList.contains('on'))); }
  /* + menüsü sayfanın üstüne eklenir ve kaldırılır; bunun için bütün sayfa yeniden çizilmez */
  function setMenu(on, instant) {
    const q = $('.qm');
    clearTimeout(menuT); menuT = 0;
    if (on) {
      layerPush('menu'); UI.menu = true; syncLock();
      if (q && !q.classList.contains('out') && !q.classList.contains('go')) return;
      if (q) q.remove();
      $('#app').insertAdjacentHTML('beforeend', menuHtml());
      tapGuard(350);
      return;
    }
    layerPop('menu');
    const drop = () => { menuT = 0; UI.menu = false; const x = $('.qm:not(.go)'); if (x) x.remove(); syncLock(); };
    if (q && UI.menu && !REDUCED && !instant) { q.classList.add('out'); menuT = setTimeout(drop, 210); } else drop();
  }
  /* Menüden bir pencereye geçiş: koyu zemin hiç kaybolmaz, menü erirken pencere yükselir (eskiden sayfa bir an parlıyordu) */
  function menuHandover() {
    const q = $('.qm'); layerPop('menu'); clearTimeout(menuT); menuT = 0; UI.menu = false; syncLock();
    if (!q) return;
    if (REDUCED) { q.remove(); return; }
    q.classList.add('go'); setTimeout(() => q.remove(), 260);
  }
  function pickSheet(title, items, act) {
    openShort(title, '<div class="list">' + items.map(x => '<button class="row" data-act="' + act + '" data-id="' + esc(x.id) + '"><span class="l"><b>' + esc(x.name) + '</b><small>' + esc(x.sub) + '</small></span><span class="r num">' + esc(x.right) + '</span></button>').join('') + '</div>');
  }
  function quickGo(v) {
    if (v === 'income' || v === 'expense') return openQA({ kind: v });
    if (v === 'transfer') { if (ACCS().length < 2) return toast('Transfer için en az iki hesap gerekli'); return openQA({ kind: 'transfer' }); }
    if (v === 'cardpay') {
      if (!S.cards.length) return toast('Henüz kart yok');
      if (S.cards.length === 1) return payCard(S.cards[0].id);
      return pickSheet('Hangi kart?', S.cards.map(c => { const cv = W.cardView(c, S.txs, today()); return { id: c.id, name: c.name, sub: 'Ekstre borcu ' + tl(cv.closedUnpaid.reduce((a, x) => a + x.rem, 0)), right: tl(cv.debt) }; }), 'pickCard');
    }
    if (v === 'debtpay') {
      const list = S.debts.filter(d => d.dir !== 'alacak' && !W.debtView(d, S.txs, today()).done);
      if (!list.length) return toast('Ödenecek borç yok');
      if (list.length === 1) return payDebt(list[0].id);
      return pickSheet('Hangi borç?', list.map(d => { const dv = W.debtView(d, S.txs, today()); return { id: d.id, name: d.name, sub: d.kind === 'loan' ? dv.cnt + '/' + dv.n + ' taksit ödendi' : 'Kişisel borç', right: tl(dv.remaining) }; }), 'pickDebt');
    }
    if (v === 'text') return quickText();
  }
  const QEX = ['market 250', 'dün 120 benzin', 'maaş 38000', 'telefon 6000 6 taksit kart'];
  function quickText() {
    if (!ACCS().length && !S.cards.length) { toast('Önce bir hesap ya da kart ekle'); UI.tab = 'hesap'; render(); return; }
    openSheet('Yazarak işlem ekle', '<label class="fld"><span>Ne yaptın?</span><input id="qt_text" type="text" autocomplete="off" enterkeyhint="go" placeholder="market 250"></label><div class="qt-prev" id="qt_prev" aria-live="polite">Tutarı ve ne olduğunu yaz</div>' +
      '<div class="chips qt-ex">' + QEX.map(e => '<button type="button" data-act="qtEx" data-v="' + esc(e) + '">' + esc(e) + '</button>').join('') + '</div>' +
      '<p class="hint">Gün için “dün” ya da “3 gün önce”; taksit için “6 taksit”; kart ya da hesap adını yazabilirsin. Devam edince form açılır, kaydetmeden önce her şeyi düzeltebilirsin.</p>' +
      '<div class="err" id="qt_err" role="alert"></div><div class="btns"><button class="btn" data-act="qtGo">Devam</button></div>');
    setTimeout(() => { const el = $('#qt_text'); if (el && $('#sheet').classList.contains('on') && document.activeElement !== el) el.focus(); }, 380);
  }
  function qtParse() { return W.parseQuick(($('#qt_text') || {}).value || '', { today: today(), cats: S.cats, accounts: ACCS(), cards: S.cards }); }
  function qtPreview() {
    const p = qtParse(), box = $('#qt_prev'); if (!box) return;
    const txt = ($('#qt_text') || {}).value || '';
    if (!txt.trim()) { box.textContent = 'Tutarı ve ne olduğunu yaz'; return; }
    const cat = S.cats.find(c => c.id === p.cat), src = p.src ? (p.src[0] === 'c' ? (cardOf(p.src.slice(2)) || {}).name : (accOf(p.src.slice(2)) || {}).name) : '';
    box.textContent = [p.kind === 'income' ? 'Gelir' : 'Gider', p.amount === '' ? 'tutar yok' : tl(p.amount, true), cat ? cat.name : 'kategori seçilecek', p.date === todayIso() ? 'bugün' : fdate(p.date), p.inst !== '1' ? p.inst + ' taksit' : '', src].filter(Boolean).join(' · ');
  }
  const openShort = (t, h) => openSheet(t, h, true); // liste/bilgi pencereleri: ekranı kaplamaz, kısa açılır
  let sheetT = null;
  function openSheet(title, html, short) {
    const s = $('#sheet'), oldP = s.querySelector('.panel'), oldB = s.querySelector('.back');
    // Zaten açık bir pencere varsa: koyu zemin olduğu yerde kalır, yeni pencere eskisinin yerinden başlayıp kendi boyuna kayar
    const live = s.classList.contains('on') && oldP && oldB && oldB.style.visibility !== 'hidden' && !REDUCED;
    const op = live ? +getComputedStyle(oldB).opacity : 0, top0 = live ? oldP.getBoundingClientRect().top : 0;
    clearTimeout(sheetT); sheetT = null; s.classList.remove('out');
    s.innerHTML = '<div class="back" data-act="closeSheet"></div><div class="panel' + (short ? ' short' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="grab" aria-hidden="true"></div><div class="phead"><h3>' + esc(title) + '</h3><button class="ghost" data-act="closeSheet">Kapat</button></div><div class="pbody">' + html + '</div></div>';
    s.classList.toggle('swap', !!live); s.classList.toggle('frommenu', !!UI.menu); s.classList.add('on'); syncLock(); fitSheet();
    layerPush('sheet'); lastIH = window.innerHeight; tapGuard();
    if (live) {
      const p = s.querySelector('.panel'), b = s.querySelector('.back'), d = top0 - p.getBoundingClientRect().top;
      if (op < .98) b.animate([{ opacity: op }, { opacity: 1 }], { duration: 160 });
      if (Math.abs(d) > 1) p.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1)' });
      p.querySelectorAll('.phead h3,.pbody').forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }));
    }
  }
  function closeSheet(chain, now) {
    const s = $('#sheet'); FORM = null; QA = null;
    if (chain !== true) UI.fromMenu = false;
    layerPop('sheet');
    if (!s.classList.contains('on')) return;
    const done = () => { sheetT = null; s.classList.remove('on', 'out', 'swap', 'frommenu'); fitSheet(); s.innerHTML = ''; syncLock(); };
    clearTimeout(sheetT); tapGuard(400);
    if (REDUCED || now) return done();
    s.classList.remove('swap', 'frommenu'); s.classList.add('out'); sheetT = setTimeout(done, 200);
  }
  let toastT = null;
  function toast(m) { if (SAVEBAD && /^(Kaydedildi|Silindi|Transfer|Yedek yüklendi)/.test(m)) m = 'Kaydedilemedi: telefonda yer kalmamış olabilir'; const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2000); }

  function fieldHtml(f) {
    const id = 'f_' + f.k, v = f.value;
    let inp;
    if (f.type === 'select') inp = '<select id="' + id + '">' + f.options.map(o => '<option value="' + esc(o.v) + '"' + (String(o.v) === String(v) ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>';
    else if (f.type === 'date') inp = '<input id="' + id + '" type="date" value="' + esc(v || '') + '">';
    else if (f.type === 'amount') inp = '<input id="' + id + '" type="text" inputmode="decimal" autocomplete="off" value="' + esc(num2s(v)) + '" placeholder="0,00">';
    else if (f.type === 'int') inp = '<input id="' + id + '" type="text" inputmode="numeric" autocomplete="off" value="' + esc(v == null ? '' : v) + '">';
    else inp = '<input id="' + id + '" type="text" autocomplete="off" value="' + esc(v || '') + '">';
    return '<label class="fld"><span>' + esc(f.label) + (f.req ? '' : ' (isteğe bağlı)') + '</span>' + inp + (f.hint ? '<small class="hint" style="margin:0">' + esc(f.hint) + '</small>' : '') + '</label>';
  }
  function formSheet(o) {
    FORM = o;
    openSheet(o.title, (o.head || '') + o.fields.map(f => f.tab ? '<div class="ftab' + (f.tab === o.tab ? '' : ' hide') + '" data-tab="' + f.tab + '">' + fieldHtml(f) + '</div>' : fieldHtml(f)).join('') + '<div class="err" id="ferr" role="alert"></div><div class="btns"><button class="btn" data-act="fsave">' + (o.saveLabel || 'Kaydet') + '</button>' + (o.onDelete ? '<button class="btn danger" data-act="fdel">Sil</button>' : '') + '</div>');
  }
  function readForm() {
    const v = {};
    for (const f of FORM.fields) {
      if (f.tab && f.tab !== FORM.tab) continue;
      const el = $('#f_' + f.k); let raw = el ? el.value.trim() : '';
      if (raw === '' && el && el.dataset.zero) raw = '0';
      if (f.type === 'amount') { v[f.k] = raw === '' ? NaN : W.parseAmount(raw); if (f.req && isNaN(v[f.k])) return { err: f.label + ' için geçerli bir tutar gir' }; if (raw !== '' && isNaN(v[f.k])) return { err: f.label + ' geçersiz' }; }
      else if (f.type === 'int') { v[f.k] = raw === '' ? NaN : parseInt(raw, 10); if (f.req && isNaN(v[f.k])) return { err: f.label + ' için bir sayı gir' }; }
      else { v[f.k] = raw; if (f.req && !raw) return { err: f.label + ' gerekli' }; }
    }
    return { v };
  }
  const acctOptions = filter => ACCS().filter(filter || (() => true)).map(a => ({ v: a.id, l: a.name }));

  function editAcc(id) {
    const a = id ? accOf(id) : null;
    formSheet({
      title: a ? 'Hesabı düzenle' : 'Hesap ekle',
      fields: [
        { k: 'name', label: 'Hesap adı', type: 'text', req: 1, value: a && a.name },
        { k: 'type', label: 'Tür', type: 'select', req: 1, options: ACCT.map(x => ({ v: x.id, l: x.label })), value: a ? a.type : 'bank' },
        { k: 'opening', label: 'Açılış bakiyesi', type: 'amount', req: 1, value: a ? a.opening : 0, hint: 'Takibe başladığın andaki bakiye.' },
        { k: 'eftFee', label: 'EFT / havale ücreti (₺)', type: 'amount', value: a && a.eftFee > 0 ? a.eftFee : '', hint: 'Bu hesaptan başka bankaya transfer yapınca bankanın kestiği ücret. Yazarsan transfer ekranında "EFT ücreti kesildi" anahtarı çıkar. Güncel ücreti bankanın ücret tarifesinden bak.' },
      ],
      onSave: v => {
        const t = ACCT.find(x => x.id === v.type);
        if (a) { a.name = v.name; a.type = v.type; a.asset = t.asset; a.opening = v.opening; if (v.eftFee > 0) a.eftFee = v.eftFee; else delete a.eftFee; }
        else S.accounts.push({ id: uid(), name: v.name, type: v.type, asset: t.asset, opening: v.opening, ...(v.eftFee > 0 ? { eftFee: v.eftFee } : {}) });
        touchCfg();
      },
      onDelete: a && (() => {
        if (usedBy(t => t.accountId === a.id || t.toId === a.id)) return 'Bu hesapta işlem var. Önce işlemleri sil.';
        S.accounts = S.accounts.filter(x => x.id !== a.id); touchCfg();
      }),
    });
  }
  function editCard(id) {
    const c = id ? cardOf(id) : null;
    formSheet({
      title: c ? 'Kartı düzenle' : 'Kart ekle',
      fields: [
        { k: 'name', label: 'Kart adı', type: 'text', req: 1, value: c && c.name },
        { k: 'bank', label: 'Banka', type: 'text', value: c && c.bank },
        { k: 'limit', label: 'Kart limiti', type: 'amount', req: 1, value: c ? c.limit : '' },
        { k: 'cutDay', label: 'Hesap kesim günü (ayın kaçı)', type: 'int', req: 1, value: c ? c.cutDay : '' },
        { k: 'dueDay', label: 'Son ödeme günü (ayın kaçı)', type: 'int', req: 1, value: c ? c.dueDay : '' },
        { k: 'minPct', label: 'Asgari ödeme oranı (%)', type: 'int', req: 1, value: c ? c.minPct : 20 },
        { k: 'start', label: 'Takip başlangıç tarihi', type: 'date', req: 1, value: c ? c.start : todayIso(), hint: 'Bu tarihten önce kesilen ekstreler ödenmiş sayılır. Eski taksitli alışverişleri gerçek tarihleriyle girebilirsin, geçmiş taksitler otomatik atlanır.' },
        { k: 'opening', label: 'Başlangıçta ödenmemiş ekstre borcu', type: 'amount', value: c ? c.opening : 0, hint: 'Takibe başlarken kesilmiş ve henüz ödenmemiş son ekstrenin tutarı.' },
        { k: 'minPaid', label: 'Bu başlangıç borcunun asgarisi', type: 'select', req: 1, value: c && c.openMinPaid ? 'yes' : 'no', options: [{ v: 'no', l: 'Henüz ödenmedi (asgari uyarısı çıksın)' }, { v: 'yes', l: 'Ödendi (asgari uyarısı çıkmasın)' }], hint: 'Kalan borç yukarıdaki tutar olarak durur. Yalnızca bu borç için asgari ödeme hatırlatması kapanır.' },
      ],
      onSave: v => {
        if (v.limit < 0) return 'Kart limiti eksi olamaz';
        if (v.cutDay < 1 || v.cutDay > 31 || v.dueDay < 1 || v.dueDay > 31) return 'Gün 1 ile 31 arasında olmalı';
        if (v.minPct < 0 || v.minPct > 100) return 'Asgari oran 0 ile 100 arasında olmalı';
        const o = { name: v.name, bank: v.bank, limit: v.limit, cutDay: v.cutDay, dueDay: v.dueDay, minPct: v.minPct, start: v.start, opening: isNaN(v.opening) ? 0 : v.opening, openMinPaid: v.minPaid === 'yes' };
        if (c) Object.assign(c, o); else S.cards.push(Object.assign({ id: uid() }, o));
        touchCfg();
      },
      delInfo: c && (() => {
        const m = S.txs.filter(t => t.cardId === c.id), p = m.filter(t => t.kind === 'cardpay');
        return m.length ? 'Bu kartla yapılmış ' + (m.length - p.length) + ' harcama ve ' + p.length + ' ödeme silinecek. Ödemeler silinse de hesap bakiyelerin aynı kalır. Onaylıyorsan tekrar dokun.' : '';
      }),
      onDelete: c && (() => {
        const mine = S.txs.filter(t => t.cardId === c.id);
        if (mine.length) { // kartla yapılan her şey silinir; kart ödemeleri silinirken hesap bakiyesi aynı kalsın diye hesabın açılışı ayarlanır
          const td = todayIso(), dates = [];
          mine.forEach(t => {
            dates.push(t.date);
            if (t.kind === 'cardpay' && t.date <= td) { const ac = accOf(t.accountId); if (ac) ac.opening = Math.round(((+ac.opening || 0) - (+t.amount || 0)) * 100) / 100; }
          });
          S.txs = S.txs.filter(t => t.cardId !== c.id);
          touchTx.apply(null, dates);
        }
        S.cards = S.cards.filter(x => x.id !== c.id); touchCfg();
      }),
    });
  }
  function addDebt() {
    openShort('Borç ekle', '<div class="opts"><button class="opt" data-act="newDebt" data-v="person"><b>Kişisel borç veya alacak</b><br><span class="sub">Arkadaşa, aileye. Parça parça ödenebilir.</span></button><button class="opt" data-act="newDebt" data-v="loan"><b>Taksitli kredi</b><br><span class="sub">İhtiyaç, taşıt, konut kredisi gibi sabit aylık taksitli borç.</span></button></div>');
  }
  function editDebt(id, kind) {
    const d = id ? S.debts.find(x => x.id === id) : null;
    kind = d ? d.kind : kind;
    const common = {
      delInfo: d && (() => {
        const n = S.txs.filter(t => t.debtId === d.id).length, al = d.dir === 'alacak';
        return n ? 'Bu ' + (al ? 'alacağa' : d.kind === 'loan' ? 'krediye' : 'borca') + ' girilmiş ' + n + (al ? ' tahsilat da' : ' ödeme de') + ' silinecek. Hesap bakiyelerin aynı kalır. Onaylıyorsan tekrar dokun.' : '';
      }),
      onDelete: d && (() => {
        const mine = S.txs.filter(t => t.debtId === d.id);
        if (mine.length) { // ödemeler borçla birlikte silinir; hesap bakiyesi aynı kalsın diye hesabın açılışı ayarlanır
          const td = todayIso(), dates = [], yon = d.dir === 'alacak' ? 1 : -1;
          mine.forEach(t => {
            dates.push(t.date);
            if (t.date <= td) { const ac = accOf(t.accountId); if (ac) ac.opening = Math.round(((+ac.opening || 0) + yon * (+t.amount || 0)) * 100) / 100; }
          });
          S.txs = S.txs.filter(t => t.debtId !== d.id);
          touchTx.apply(null, dates);
        }
        S.debts = S.debts.filter(x => x.id !== d.id); touchCfg();
      }),
    };
    if (kind === 'loan') {
      formSheet(Object.assign({
        title: d ? 'Krediyi düzenle' : 'Taksitli kredi ekle',
        fields: [
          { k: 'name', label: 'Kredi adı', type: 'text', req: 1, value: d && d.name },
          { k: 'monthly', label: 'Aylık taksit', type: 'amount', req: 1, value: d ? d.monthly : '' },
          { k: 'n', label: 'Toplam taksit sayısı', type: 'int', req: 1, value: d ? d.n : '' },
          { k: 'paid0', label: 'Şimdiye kadar ödenen taksit', type: 'int', req: 1, value: d ? d.paid0 : 0 },
          { k: 'next0', label: 'Sonraki taksit tarihi', type: 'date', req: 1, value: d ? d.next0 : todayIso(), hint: 'Takibe başlarken ödenmesi gereken ilk taksitin tarihi. Sonrakiler her ay aynı günde gelir.' },
        ],
        onSave: v => {
          if (!(v.monthly > 0)) return 'Aylık taksit sıfırdan büyük olmalı';
          if (v.n < 1 || v.n > 480 || v.paid0 < 0 || v.paid0 > v.n) return 'Taksit sayılarını kontrol et';
          const o = { kind: 'loan', dir: 'borc', name: v.name, monthly: v.monthly, n: v.n, paid0: v.paid0, next0: v.next0 };
          if (d) Object.assign(d, o); else S.debts.push(Object.assign({ id: uid() }, o));
          touchCfg();
        },
      }, common));
    } else {
      formSheet(Object.assign({
        title: d ? 'Borcu düzenle' : 'Kişisel borç ekle',
        fields: [
          { k: 'name', label: 'Kişi veya açıklama', type: 'text', req: 1, value: d && d.name },
          { k: 'dir', label: 'Yön', type: 'select', req: 1, value: d ? d.dir : 'borc', options: [{ v: 'borc', l: 'Borcum var (ben ödeyeceğim)' }, { v: 'alacak', l: 'Alacağım var (bana ödenecek)' }] },
          { k: 'amount', label: 'Toplam tutar', type: 'amount', req: 1, value: d ? d.amount : '' },
          { k: 'due', label: 'Vade tarihi', type: 'date', value: d && d.due },
        ],
        onSave: v => {
          if (!(v.amount > 0)) return 'Tutar sıfırdan büyük olmalı';
          const o = { kind: 'person', dir: v.dir, name: v.name, amount: v.amount, due: v.due };
          if (d) Object.assign(d, o); else S.debts.push(Object.assign({ id: uid() }, o));
          touchCfg();
        },
      }, common));
    }
  }
  function editCat(id, kind) {
    const c = id ? S.cats.find(x => x.id === id) : null;
    const k = c ? c.kind : kind;
    const f = [{ k: 'name', label: 'Kategori adı', type: 'text', req: 1, value: c && c.name }];
    if (k === 'exp') f.push({ k: 'limit', label: 'Aylık limit (₺)', type: 'amount', value: c ? (c.limit || '') : '', hint: 'Boş bırakırsan limit uygulanmaz.' });
    formSheet({
      title: c ? 'Kategoriyi düzenle' : 'Kategori ekle', fields: f,
      onSave: v => {
        const lim = v.limit > 0 ? v.limit : 0;
        if (c) { c.name = v.name; if (k === 'exp') c.limit = lim; } else S.cats.push({ id: uid(), name: v.name, kind: k, limit: lim });
        touchCfg();
      },
      onDelete: c && (() => {
        if (usedBy(t => t.catId === c.id)) return 'Bu kategoride işlem var. Önce işlemleri başka kategoriye taşı ya da sil.';
        S.cats = S.cats.filter(x => x.id !== c.id); touchCfg();
      }),
    });
  }
  function syncCard(id) {
    const c = cardOf(id), v = W.cardView(c, S.txs, today());
    const stm = v.closedUnpaid.reduce((q, s) => q + s.rem, 0) + (v.open ? v.open.rem : 0), r2 = x => Math.round(x * 100) / 100;
    const tabs = [['lim', 'Kullanılabilir limit'], ['stm', 'Dönem borcu / faiz']];
    const sg = x => (x > 0 ? '+' : '−') + tl(Math.abs(x));
    const recs = ((c.fixes || []).map((f, i) => '<div class="rec"><span>Faiz / eşitleme · ' + fdate(f.date || f.cut) + ' · <b class="num">' + sg(f.amount) + '</b></span><button type="button" class="ghost" data-act="fixDel" data-id="' + esc(c.id) + '" data-v="' + i + '">Sil</button></div>').join('') +
      (Math.abs(+c.adj || 0) > 0.004 ? '<div class="rec"><span>Limit eşitleme farkı · <b class="num">' + sg(+c.adj) + '</b></span><button type="button" class="ghost" data-act="fixDel" data-id="' + esc(c.id) + '" data-v="adj">Sil</button></div>' : ''));
    const recsHtml = recs ? '<div class="recs"><div class="lbl">Bu karta yapılmış düzeltmeler</div>' + recs + '</div>' : '';
    formSheet({
      title: c.name + ': bankayla eşitle', saveLabel: 'Eşitle', tab: 'lim',
      head: recsHtml + '<div class="vchips two" id="synctabs" style="--i:0" role="group" aria-label="Eşitleme türü">' + tabs.map((x, i) => '<button type="button" class="' + (i ? '' : 'on') + '" data-act="syncTab" data-v="' + x[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + x[1] + '</button>').join('') + '</div>',
      fields: [
        { k: 'avail', tab: 'lim', label: 'Bankadaki kullanılabilir limit (₺)', type: 'amount', req: 1, value: num2s(v.available), hint: 'Uygulamada şu an: kullanılabilir ' + tl(v.available) + ' · güncel borç ' + tl(v.debt) + '. Farkı borca ekleyip çıkararak bankaya eşitlerim. Fark büyükse önce eksik bir alışveriş ya da taksit girmeyi unutmadığını kontrol et.' },
        { k: 'stm', tab: 'stm', label: 'Bankadaki güncel dönem borcu (₺)', type: 'amount', req: 1, value: num2s(r2(stm)), hint: 'Uygulamada şu an: ' + tl(r2(stm)) + ' (ödenmemiş ekstreler ve açık dönem). Bankadaki tutar daha yüksekse fark (faiz) bir sonraki ekstreye eklenir, 12 aylık planda o ayın borcu ve asgarisi buna göre güncellenir.' },
      ],
      onSave: x => {
        if (FORM.tab === 'stm') {
          if (isNaN(x.stm) || x.stm < 0) return 'Bankadaki güncel dönem borcunu yaz';
          const d = r2(x.stm - stm), o = v.open;
          if (Math.abs(d) < 0.005) return 'Zaten bankayla aynı';
          if (!o) return 'Açık dönem bulunamadı';
          c.fixes = (c.fixes || []).concat([{ cut: o.cut, amount: d, date: todayIso() }]);
          touchCfg(); return;
        }
        if (isNaN(x.avail)) return 'Bankadaki kullanılabilir limiti yaz';
        const diff = Math.round(((c.limit - x.avail) - v.debt) * 100) / 100;
        if (Math.abs(diff) < 0.005) return 'Zaten bankayla aynı';
        c.adj = Math.round(((+c.adj || 0) + diff) * 100) / 100;
        touchCfg();
      },
    });
  }
  function payCard(id) {
    const c = cardOf(id), v = W.cardView(c, S.txs, today());
    const due = v.closedUnpaid.reduce((a, s) => a + s.rem, 0), mn = v.closedUnpaid.reduce((a, s) => a + s.min, 0);
    formSheet({
      title: c.name + ' ödemesi', saveLabel: 'Ödemeyi kaydet',
      fields: [
        { k: 'amount', label: 'Tutar', type: 'amount', req: 1, value: due || '', hint: 'Ekstre borcu ' + tl(due) + ' · asgari ' + tl(mn) + ' · güncel borç ' + tl(v.debt) },
        { k: 'acc', label: 'Ödenecek hesap', type: 'select', req: 1, options: acctOptions(a => a.asset === 'TRY'), value: (acctOptions(a => a.asset === 'TRY')[0] || {}).v },
        { k: 'date', label: 'Tarih', type: 'date', req: 1, value: todayIso() },
      ],
      onSave: v => {
        if (!(v.amount > 0)) return 'Tutar sıfırdan büyük olmalı';
        if (!v.acc) return 'Önce bir TL hesabı ekle';
        addTx({ kind: 'cardpay', cardId: id, accountId: v.acc, amount: v.amount, date: v.date });
      },
    });
  }
  function loanSched(id) {
    const d = S.debts.find(x => x.id === id), v = W.debtView(d, S.txs, today());
    const rows = v.sched.map(s => s.paid
      ? '<div class="row" style="opacity:.6"><span class="l"><b>' + s.no + '. taksit</b><small>' + fdateY(s.due) + '</small></span><span class="r"><span class="tag pos">Ödendi</span></span></div>'
      : '<button class="row" data-act="payInst" data-id="' + esc(id) + '" data-v="' + s.no + '"><span class="l"><b>' + s.no + '. taksit</b><small>' + fdateY(s.due) + ' · ' + dayText(s.due) + '</small></span><span class="r num">' + tl(s.amount) + '</span></button>').join('');
    openShort(d.name + ' taksitleri', '<p class="hint" style="margin:0 0 8px">' + v.cnt + '/' + v.n + ' taksit ödendi. Ödemek istediğin taksite dokun.</p><div class="list">' + rows + '</div>');
    const f = document.querySelector('#sheet [data-act="payInst"]');
    if (f) f.scrollIntoView({ block: 'center' });
  }
  function payInst(id, no) {
    const d = S.debts.find(x => x.id === id), v = W.debtView(d, S.txs, today()), s = v.sched[no - 1];
    const accs = acctOptions(a => a.asset === 'TRY');
    formSheet({
      title: d.name + ' · ' + no + '. taksit', saveLabel: 'Taksiti öde',
      fields: [
        { k: 'amount', label: 'Tutar', type: 'amount', req: 1, value: s.amount, hint: 'Vade ' + fdateY(s.due) + ' · ödenmemiş ' + v.left + ' taksit var' },
        { k: 'acc', label: 'Ödenecek hesap', type: 'select', req: 1, options: accs, value: (accs[0] || {}).v },
        { k: 'date', label: 'Ödeme tarihi', type: 'date', req: 1, value: todayIso() },
      ],
      onSave: x => {
        if (!(x.amount > 0)) return 'Tutar sıfırdan büyük olmalı';
        if (!x.acc) return 'Önce bir TL hesabı ekle';
        addTx({ kind: 'debtpay', debtId: id, accountId: x.acc, amount: x.amount, date: x.date, inst: no });
      },
    });
  }
  function payDebt(id) {
    const d = S.debts.find(x => x.id === id), v = W.debtView(d, S.txs, today()), al = d.dir === 'alacak';
    if (d.kind === 'loan') return loanSched(id);
    formSheet({
      title: (al ? 'Tahsilat: ' : 'Ödeme: ') + d.name, saveLabel: 'Kaydet',
      fields: [
        { k: 'amount', label: 'Tutar', type: 'amount', req: 1, value: d.kind === 'loan' ? d.monthly : v.remaining, hint: 'Kalan ' + tl(v.remaining) },
        { k: 'acc', label: al ? 'Paranın gireceği hesap' : 'Ödenecek hesap', type: 'select', req: 1, options: acctOptions(a => a.asset === 'TRY'), value: (acctOptions(a => a.asset === 'TRY')[0] || {}).v },
        { k: 'date', label: 'Tarih', type: 'date', req: 1, value: todayIso() },
      ],
      onSave: v2 => {
        if (!(v2.amount > 0)) return 'Tutar sıfırdan büyük olmalı';
        if (!v2.acc) return 'Önce bir TL hesabı ekle';
        addTx({ kind: 'debtpay', debtId: id, accountId: v2.acc, amount: v2.amount, date: v2.date });
      },
    });
  }
  function editPayTx(t) {
    const isCard = t.kind === 'cardpay';
    formSheet({
      title: isCard ? 'Kart ödemesi' : 'Borç ödemesi',
      fields: [
        { k: 'amount', label: 'Tutar', type: 'amount', req: 1, value: t.amount },
        { k: 'acc', label: 'Hesap', type: 'select', req: 1, options: acctOptions(a => a.asset === 'TRY'), value: t.accountId },
        { k: 'date', label: 'Tarih', type: 'date', req: 1, value: t.date },
      ],
      onSave: v => { if (!(v.amount > 0)) return 'Tutar sıfırdan büyük olmalı'; const od = t.date; t.amount = v.amount; t.accountId = v.acc; t.date = v.date; updTx(t, od); },
      onDelete: () => { delTx(t.id); },
    });
  }

  /* ---------- Hızlı ekle ---------- */
  function qaSources(kind) {
    const o = [];
    ACCS().filter(a => SPENDABLE.indexOf(a.type) >= 0).forEach(a => o.push({ v: 'a:' + a.id, l: a.name }));
    if (kind === 'expense') S.cards.forEach(c => o.push({ v: 'c:' + c.id, l: c.name + ' (kart)' }));
    return o;
  }
  function openQA(pre) {
    if (!ACCS().length && !S.cards.length) { toast('Önce bir hesap ya da kart ekle'); UI.tab = 'hesap'; render(); return; }
    QA = Object.assign({ kind: 'expense', amount: '', src: '', cat: '', date: todayIso(), time: nowHM(), note: '', inst: '1', instAmt: '', to: '', nb: false, np: false, editId: null }, pre || {});
    if (!QA.editId && wizOn()) { QA.lockSrc = !!(pre && pre.src); wizStart(); return; }
    drawQA();
  }
  /* Transfer: kaynak TL hesapta EFT ücreti tanımlıysa "ücret kesildi" anahtarı */
  function feeOf() {
    if (!QA || QA.kind !== 'transfer' || QA.editId || !QA.src) return 0;
    const f = accOf(QA.src.slice(2));
    return f && f.asset === 'TRY' && +f.eftFee > 0 ? +f.eftFee : 0;
  }
  function feeHtml() {
    const fee = feeOf(); if (!fee) return '';
    return '<button type="button" class="feetog' + (QA.fee ? ' on' : '') + '" id="qa_fee" data-act="qaFee" aria-pressed="' + (QA.fee ? 'true' : 'false') + '"><i>' + ico('ok', 14) + '</i><span>EFT ücreti kesildi</span><b class="num">' + tl(fee) + '</b></button>';
  }
  /* Gider: "bütçeye sayma" ve "pastaya sayma" anahtarları (örn. aileye gönderilen para) */
  function exHtml() {
    if (!QA || QA.kind !== 'expense') return '';
    const b = (id, act, on, txt) => '<button type="button" class="feetog' + (on ? ' on' : '') + '" id="' + id + '" data-act="' + act + '" aria-pressed="' + (on ? 'true' : 'false') + '"><i>' + ico('ok', 14) + '</i><span>' + txt + '</span></button>';
    return b('qa_nb', 'qaNb', QA.nb, 'Bütçeye sayma') + b('qa_np', 'qaNp', QA.np, 'Pastaya sayma');
  }
  function readQA() {
    if (!QA) return;
    const g = id => { const e = $('#' + id); return e ? e.value : null; };
    ['amount', 'src', 'date', 'time', 'note', 'inst', 'instAmt', 'to'].forEach(k => { const v = g('qa_' + k); if (v !== null) QA[k] = v; });
  }
  const unitSym = () => '₺';
  const qaUnit = () => 'TRY';
  function drawQA() {
    if (!QA) return;
    const k = QA.kind;
    const srcOpts = k === 'transfer' ? ACCS().map(a => ({ v: 'a:' + a.id, l: a.name })) : qaSources(k);
    if (!srcOpts.find(o => o.v === QA.src)) QA.src = (srcOpts[0] || {}).v || '';
    let toOpts = [];
    if (k === 'transfer') { toOpts = ACCS().map(a => ({ v: a.id, l: a.name })); if (!toOpts.find(o => o.v === QA.to) || QA.to === QA.src.slice(2)) QA.to = (toOpts.find(o => o.v !== QA.src.slice(2)) || {}).v || ''; }
    const unit = qaUnit(), isCard = QA.src[0] === 'c';
    const cats = S.cats.filter(c => c.kind === (k === 'income' ? 'inc' : 'exp'));
    const sel = (id, opts, val) => '<select id="' + id + '">' + opts.map(o => '<option value="' + esc(o.v) + '"' + (o.v === val ? ' selected' : '') + '>' + esc(o.l) + '</option>').join('') + '</select>';
    let h = '';
    if (!QA.editId) h += '<div class="seg" data-k="qf-seg" role="group" aria-label="İşlem türü">' + [['expense', 'Gider'], ['income', 'Gelir'], ['transfer', 'Transfer']].map(x => '<button class="' + (k === x[0] ? 'on' : '') + '" data-act="qakind" data-v="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
    const fa = k === 'transfer' ? accOf(QA.src.slice(2)) : null, ta0 = k === 'transfer' ? accOf(QA.to) : null;
    h += '<label class="fld big" data-k="qf-amount"><span>' + (k === 'transfer' ? 'Çıkan tutar' : 'Tutar') + ' (' + unitSym(unit) + ')</span><input id="qa_amount" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" value="' + esc(QA.amount) + '"></label>';
    h += '<label class="fld" data-k="qf-src"><span>' + (k === 'income' ? 'Giren hesap' : k === 'transfer' ? 'Çıkan hesap' : 'Hesap veya kart') + '</span>' + sel('qa_src', srcOpts, QA.src) + '</label>';
    if (k === 'transfer') {
      h += '<label class="fld xan" data-k="qf-to"><span>Giren hesap</span>' + sel('qa_to', toOpts, QA.to) + '</label>';
    } else {
      if (k === 'expense' && isCard) h += '<label class="fld xan" data-k="qf-inst"><span>Taksit</span>' + sel('qa_inst', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 24].map(n => ({ v: String(n), l: n === 1 ? 'Tek çekim' : n + ' taksit' })), String(QA.inst)) + '</label>';
      if (k === 'expense' && isCard && parseInt(QA.inst) > 1) h += '<label class="fld xan" data-k="qf-instamt"><span>Bankadaki aylık taksit (isteğe bağlı)</span><input id="qa_instAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="Boş bırakırsan eşit bölünür" value="' + esc(QA.instAmt) + '"></label><p class="hint" id="qa_instHint"></p>';
      h += '<div class="fld" data-k="qf-cat-' + k + '"><span class="fl">Kategori</span><div class="chips" id="qa_cats">' + cats.map(c => '<button type="button" class="' + (QA.cat === c.id ? 'on' : '') + '" data-act="qacat" data-v="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') + '</div></div>';
    }
    h += feeHtml() + exHtml() + '<div class="two" data-k="qf-when"><label class="fld"><span>Tarih</span><input id="qa_date" type="date" value="' + esc(QA.date) + '"></label><label class="fld"><span>Saat (isteğe bağlı)</span><input id="qa_time" type="time" value="' + esc(QA.time || '') + '"></label></div><label class="fld" data-k="qf-note"><span>Not (isteğe bağlı)</span><input id="qa_note" type="text" autocomplete="off" value="' + esc(QA.note) + '"></label>';
    h += '<div class="err" id="qaerr" role="alert"></div><div class="btns" data-k="qf-btns"><button class="btn" data-act="qasave">Kaydet</button>' + (QA.editId ? '<button class="btn danger" data-act="qadel">Sil</button>' : '') + '</div>' + (QA.editId ? '' : '<div class="wzfoot" data-k="qf-foot"><button class="ghost" data-act="wzOn">Adım adım ekle</button></div>');
    const box = $('#sheet.on:not(.out) .pbody[data-form="qa"]');
    if (!box) { openSheet(QA.editId ? 'İşlemi düzenle' : 'Yeni işlem', h); $('#sheet .pbody').dataset.form = 'qa'; return; }
    // Form zaten açık (hesap, taksit ya da tür değişti): yalnızca değişen alanlar yenilenir, pencere ve kaydırma yeri kıpırdamaz
    morphInto(box, h);
    ['amount', 'src', 'to', 'inst', 'instAmt', 'date', 'time', 'note'].forEach(x => { const e = $('#qa_' + x), v = String(QA[x] == null ? '' : QA[x]); if (e && e.value !== v) e.value = v; });
  }
  function instHint() {
    const h = $('#qa_instHint'); if (!h || !QA) return;
    const A = W.parseAmount(($('#qa_amount') || { value: QA.amount }).value), n = parseInt(($('#qa_inst') || { value: QA.inst }).value) || 1, x = W.parseAmount(($('#qa_instAmt') || {}).value);
    if (!(A > 0) || n < 2) { h.textContent = ''; return; }
    if (!(x > 0)) { const base = Math.floor(A * 100 / n), first = A * 100 - base * (n - 1); h.textContent = 'Eşit bölünür: 1. taksit ' + tl(first / 100) + ', diğer ' + (n - 1) + ' taksit ' + tl(base / 100) + '. Bankanın tutarları farklıysa yukarı yaz.'; return; }
    const first = Math.round(A * 100) - Math.round(x * 100) * (n - 1);
    h.textContent = first > 0 ? '1. taksit ' + tl(first / 100) + ', diğer ' + (n - 1) + ' taksit ' + tl(x) + ' olacak.' : 'Bu taksit tutarı çok büyük, toplamı aşıyor.';
  }
  function saveQA() {
    if (!QA) return; readQA();
    const err = m => { $('#qaerr').textContent = m; };
    const a = W.parseAmount(QA.amount);
    if (!(a > 0)) return err('Tutar sıfırdan büyük olmalı');
    if (!QA.date) return err('Tarih seç');
    if (!QA.src) return err('Hesap seç');
    const old = QA.editId ? S.txs.find(x => x.id === QA.editId) : null;
    if (QA.editId && !old) return err('Bu işlem artık yok');
    // Değişiklikler önce bir kopyada denenir; hata varsa asıl kayda hiç dokunulmaz
    const t = old ? Object.assign({}, old) : { kind: QA.kind };
    const od = t.date;
    t.amount = a; t.date = QA.date; t.time = QA.time || ''; t.note = QA.note.trim();
    if (QA.kind === 'expense') { if (QA.nb) t.nb = 1; else delete t.nb; if (QA.np) t.np = 1; else delete t.np; }
    if (QA.kind === 'transfer') {
      if (!QA.to || QA.to === QA.src.slice(2)) return err('Farklı iki hesap seç');
      const f = accOf(QA.src.slice(2)), to = accOf(QA.to);
      t.accountId = f.id; t.toId = to.id;
    } else {
      if (QA.src[0] === 'c') { t.cardId = QA.src.slice(2); delete t.accountId; t.inst = Math.max(1, parseInt(QA.inst) || 1);
        const ia = W.parseAmount(QA.instAmt);
        if (t.inst > 1 && ia > 0) { if (Math.round(a * 100) - Math.round(ia * 100) * (t.inst - 1) <= 0) return err('Aylık taksit tutarı çok büyük, toplamı aşıyor'); t.instAmt = ia; } else delete t.instAmt; }
      else { t.accountId = QA.src.slice(2); delete t.cardId; delete t.inst; delete t.instAmt; }
      t.catId = QA.cat || (QA.kind === 'income' ? 'gdiger' : 'diger');
    }
    if (old) { Object.keys(old).forEach(k => { if (!(k in t)) delete old[k]; }); Object.assign(old, t); updTx(old, od); } else addTx(t);
    const withFee = QA.kind === 'transfer' && QA.fee && feeOf() > 0;
    if (withFee) addTx({ kind: 'expense', date: QA.date, time: QA.time || '', amount: feeOf(), accountId: t.accountId, catId: 'diger', note: 'EFT ücreti' });
    closeSheet(); toast(withFee ? 'Transfer ve EFT ücreti kaydedildi' : 'Kaydedildi'); render();
  }

  /* ---------- Adım adım ekleme ---------- */
  const WZK = 'cuzdan_wiz', WZ_KINDS = ['expense', 'income', 'transfer'], WZ_NAME = { expense: 'Gider', income: 'Gelir', transfer: 'Transfer' };
  function wizPref() { try { return localStorage.getItem(WZK) !== 'off'; } catch (e) { return true; } }
  function wizOn() { return UI.wizSess ? UI.wizSess === 'on' : wizPref(); }
  function setWizPref(on) { try { if (on) localStorage.removeItem(WZK); else localStorage.setItem(WZK, 'off'); } catch (e) { /* bu oturumda kalır */ } UI.wizSess = null; }
  function morphInto(el, html) { const tmp = document.createElement('div'); tmp.innerHTML = html; ANIM = true; patch(el, tmp, true); motion(); ANIM = false; }
  function wzEnsure() {
    const k = QA.kind, opts = (k === 'transfer' ? ACCS().map(a => 'a:' + a.id) : qaSources(k).map(o => o.v));
    if (opts.indexOf(QA.src) < 0) QA.src = opts[0] || '';
    if (k === 'transfer') { const ids = ACCS().map(a => a.id); if (ids.indexOf(QA.to) < 0 || QA.to === QA.src.slice(2)) QA.to = ids.find(i => i !== QA.src.slice(2)) || ''; }
  }

  function wzSteps() {
    const k = QA.kind, card = QA.src[0] === 'c';
    if (k === 'transfer') return ['from', 'to', 'amount', 'final'];
    return ['amount', 'cat'].concat(QA.lockSrc ? [] : ['src'], k === 'expense' && card ? ['inst'] : [], ['final']);
  }
  function wzSrcName(v) { return v ? (v[0] === 'c' ? (cardOf(v.slice(2)) || {}).name : (accOf(v.slice(2)) || {}).name) || '' : ''; }
  function wzLabel(id) {
    const a = W.parseAmount(QA.amount);
    if (id === 'amount') return a > 0 ? amt(a, qaUnit(), true) : 'Tutar';
    if (id === 'cat') return QA.cat ? catName(QA.cat) : 'Kategorisiz';
    if (id === 'src' || id === 'from') return wzSrcName(QA.src);
    if (id === 'to') return (accOf(QA.to) || {}).name || '';
    if (id === 'inst') return parseInt(QA.inst) > 1 ? QA.inst + ' taksit' : 'Tek çekim';
    return '';
  }
  function wzRow(on, act, f, v, name, sub, right) {
    return '<button type="button" class="row' + (on ? ' on' : '') + '" data-act="' + act + '" data-f="' + f + '" data-v="' + esc(v) + '"><span class="l"><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></span><span class="r num">' + esc(right) + '</span></button>';
  }
  function wzPane(id) {
    const k = QA.kind, q = t => '<h3 class="wzq">' + t + '</h3>';
    if (id === 'amount') {
      return q(k === 'transfer' ? 'Ne kadar çıkacak?' : k === 'income' ? 'Ne kadar girdi?' : 'Ne kadar harcadın?') + npadHtml('amount', k === 'transfer' ? 'Çıkan tutar' : 'Tutar', qaUnit()) +
        (k === 'transfer' ? '<p class="hint" style="text-align:center">' + esc(wzSrcName(QA.src)) + ' → ' + esc((accOf(QA.to) || {}).name || '') + '</p>' : '');
    }
    if (id === 'cat') {
      const cats = S.cats.filter(c => c.kind === (k === 'income' ? 'inc' : 'exp'));
      return q('Hangi kategori?') + '<div class="wzgrid">' + cats.map(c => '<button type="button" class="' + (QA.cat === c.id ? 'on' : '') + '" data-act="wzPick" data-f="cat" data-v="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') + '</div><p class="hint">Seçmezsen “Diğer” olarak kaydedilir. Devam ile geçebilirsin.</p>';
    }
    if (id === 'src' || id === 'from' || id === 'to') {
      const bal = W.balances(S, today()), list = (id === 'src' ? qaSources(k) : ACCS().filter(a => id === 'from' || 'a:' + a.id !== QA.src).map(a => ({ v: 'a:' + a.id, l: a.name }))).map(o => {
        if (o.v[0] === 'c') { const c = cardOf(o.v.slice(2)), cv = W.cardView(c, S.txs, today()); return wzRow(QA.src === o.v, 'wzPick', 'src', o.v, c.name, 'Kredi kartı', 'Kullanılabilir ' + tl(cv.available)); }
        const a = accOf(o.v.slice(2)); return wzRow((id === 'to' ? QA.to === a.id : QA.src === o.v), 'wzPick', id === 'to' ? 'to' : 'src', id === 'to' ? a.id : o.v, a.name, a.asset === 'TRY' ? 'Hesap' : a.asset, amt(bal[a.id] || 0, a.asset));
      });
      return q(id === 'src' ? (k === 'income' ? 'Hangi hesaba girdi?' : 'Nereden ödedin?') : id === 'from' ? 'Hangi hesaptan?' : 'Hangi hesaba?') + '<div class="list wzlist">' + list.join('') + '</div>';
    }
    if (id === 'inst') {
      const n = parseInt(QA.inst) || 1;
      return q('Kaç taksit?') + '<div class="wzgrid">' + [1, 2, 3, 4, 5, 6, 9, 12, 15, 18, 24].map(x => '<button type="button" class="' + (n === x ? 'on' : '') + '" data-act="wzInst" data-v="' + x + '">' + (x === 1 ? 'Tek çekim' : x + ' taksit') + '</button>').join('') + '</div>' +
        (n > 1 ? '<label class="fld" data-k="instamt"><span>Bankadaki aylık taksit (isteğe bağlı)</span><input id="qa_instAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="Boş bırakırsan eşit bölünür" value="' + esc(QA.instAmt) + '"></label><p class="hint" id="qa_instHint" data-k="insthint"></p>' : '');
    }
    const T = today(), y = W.iso(new Date(T.getFullYear(), T.getMonth(), T.getDate() - 1)), td = todayIso();
    return q('Ne zaman?') + '<div class="wzgrid" id="wz_dates"><button type="button" class="' + (QA.date === td ? 'on' : '') + '" data-act="wzDate" data-v="' + td + '">Bugün</button><button type="button" class="' + (QA.date === y ? 'on' : '') + '" data-act="wzDate" data-v="' + y + '">Dün</button></div>' +
      feeHtml() + exHtml() + '<div class="two"><label class="fld"><span>Tarih</span><input id="qa_date" type="date" value="' + esc(QA.date) + '"></label><label class="fld"><span>Saat (isteğe bağlı)</span><input id="qa_time" type="time" value="' + esc(QA.time || '') + '"></label></div><label class="fld"><span>Not (isteğe bağlı)</span><input id="qa_note" type="text" autocomplete="off" enterkeyhint="done" value="' + esc(QA.note) + '"></label>';
  }

  /* ---------- Uygulama içi sayı tuşları (telefon klavyesi açılmaz) ---------- */
  const NP_DEC = { TRY: 2 };
  function npFmt(raw) {
    if (!raw) return '';
    const p = raw.split(','), i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return i + (p.length > 1 ? ',' + p[1] : '');
  }
  function npadHtml(key, label, asset) {
    const raw = String(QA[key] || '').replace(/\./g, ''), f = npFmt(raw), sz = f.length > 13 ? ' xs' : f.length > 9 ? ' sm' : '';
    return '<div class="npl">' + esc(label) + '</div><div class="npdisp' + sz + '" id="npdisp" aria-live="polite"><span class="npu">' + esc(unitSym(asset)) + '</span><span class="npv' + (f ? '' : ' npe') + '" id="npv">' + esc(f || '0') + '</span><i class="npcaret"></i></div>' +
      '<input type="hidden" id="qa_' + key + '" value="' + esc(raw) + '">' +
      '<div class="npd" id="npd" role="group" aria-label="Sayı tuşları">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'del'].map(v => '<button type="button" data-act="np" data-v="' + v + '"' + (v === 'del' ? ' aria-label="Sil"' : '') + '>' + (v === 'del' ? ico('bksp', 24) : v) + '</button>').join('') + '</div>';
  }
  function npKey(v) {
    if (!QA || !$('#npd')) return;
    const key = 'amount', dec = 2;
    let raw = String(QA[key] || '').replace(/\./g, ''), bad = false;
    if (v === 'del') raw = raw.slice(0, -1);
    else if (v === 'clear') raw = '';
    else if (v === ',') { if (raw.indexOf(',') < 0 && dec > 0) raw = (raw || '0') + ','; else bad = true; }
    else {
      if (QA.fresh === key) { raw = ''; QA.fresh = null; }
      const p = raw.split(',');
      if (p.length > 1) { if (p[1].length >= dec) bad = true; else raw += v; }
      else if (p[0].length >= 12) bad = true;
      else raw = (p[0] === '' || p[0] === '0') ? v : p[0] + v;
    }
    QA.fresh = null;
    const disp = $('#npdisp'), val = $('#npv'), hid = $('#qa_' + key);
    if (bad) { if (disp && !REDUCED) disp.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }], { duration: 220 }); try { navigator.vibrate && navigator.vibrate(14); } catch (e) { /* titreşim yok */ } return; }
    QA[key] = raw;
    if (hid) hid.value = raw;
    const f = npFmt(raw);
    if (val) { val.textContent = f || '0'; val.classList.toggle('npe', !f); if (!REDUCED) val.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 140, easing: 'ease-out' }); }
    if (disp) { disp.classList.toggle('sm', f.length > 9 && f.length <= 13); disp.classList.toggle('xs', f.length > 13); }
    $('#qaerr') && ($('#qaerr').textContent = '');
    try { navigator.vibrate && navigator.vibrate(5); } catch (e) { /* titreşim yok */ }
    instHint();
  }
  let npLong = null, npLongDone = false;
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('#npd [data-v="del"]'); if (!b) return;
    npLongDone = false; clearTimeout(npLong); npLong = setTimeout(() => { npLongDone = true; npKey('clear'); }, 480);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => document.addEventListener(ev, () => clearTimeout(npLong)));
  /* Klavye açılıp kapanınca pencere bir anda sıçramasın, yeni yerine süzülsün */
  let lastIH = window.innerHeight;
  function glide() {
    const ih = window.innerHeight, d = lastIH - ih; lastIH = ih;
    const p = document.querySelector('#sheet.on .panel');
    if (!p || REDUCED || Math.abs(d) < 60) return;
    p.style.transition = 'none'; p.style.transform = 'translateY(' + d + 'px)'; void p.offsetWidth;
    p.style.transition = 'transform .26s cubic-bezier(.2,.9,.25,1)'; p.style.transform = '';
    clearTimeout(glide.t); glide.t = setTimeout(() => { p.style.transition = ''; }, 300);
  }
  window.addEventListener('resize', () => { glide(); fitNums(); });

  /* Geri tuşu / geri hareketi: en üstteki açık katmanı kapatır (menü, pencere, Özet dışı sekme) */
  const LAYERS = []; let sentinel = false, ignorePop = false, cleanT = null;
  const AP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App, NATIVE_BACK = !!(AP && AP.addListener) || CZ.ios;
  function layerPush(k) {
    if (LAYERS.indexOf(k) >= 0) return;
    if (k === 'tab') LAYERS.unshift(k); else LAYERS.push(k);
    CZ.layers(LAYERS);
    clearTimeout(cleanT); if (!sentinel && !NATIVE_BACK) { try { history.pushState({ cz: 1 }, ''); sentinel = true; } catch (e) { /* geçmiş yok */ } }
  }
  function layerPop(k) {
    const i = LAYERS.indexOf(k); if (i < 0) return; LAYERS.splice(i, 1); CZ.layers(LAYERS);
    if (!LAYERS.length && !NATIVE_BACK) { clearTimeout(cleanT); cleanT = setTimeout(() => { if (!LAYERS.length && sentinel) { sentinel = false; ignorePop = true; try { history.back(); } catch (e) { ignorePop = false; } } }, 90); }
  }
  function syncTabLayer() { if (UI.tab !== 'ozet') layerPush('tab'); else layerPop('tab'); }
  /* Bir geri adımı: en üstteki katmanı kapat. Kapatacak bir şey yoksa false döner. */
  function backStep() {
    const top = LAYERS[LAYERS.length - 1]; if (!top) return false;
    if (top === 'sheet') {
      const back = UI.fromMenu;
      if (QA && $('#wz')) wzBack(); else { UI.fromMenu = false; closeSheet(); }
      if (back && LAYERS.indexOf('sheet') < 0) { UI.fromMenu = false; setMenu(true); }
    } else if (top === 'menu') setMenu(false);
    else if (top === 'cpop') cpopClose();
    else if (top === 'tab') { LAYERS.splice(LAYERS.indexOf('tab'), 1); UI.tab = 'ozet'; render(); window.scrollTo(0, 0); }
    return true;
  }
  if (NATIVE_BACK && !AP) { /* iPhone: geri tuşu yok */ } else if (NATIVE_BACK) { // Android uygulaması: geri tuşu / hareketi doğrudan buraya gelir
    try { AP.addListener('backButton', () => { if (!backStep()) { try { AP.exitApp(); } catch (e) { /* çıkılamadı */ } } }); } catch (e) { /* eklenti yok */ }
  } else window.addEventListener('popstate', () => { // web: tarayıcı geçmişi
    if (ignorePop) { ignorePop = false; return; }
    sentinel = false;
    backStep();
    if (LAYERS.length && !sentinel) { try { history.pushState({ cz: 1 }, ''); sentinel = true; } catch (e) { /* geçmiş yok */ } }
  });

  function fitSheet() {
    const s = $('#sheet'), vv = window.visualViewport; if (!s || !vv) return;
    const kb = (CZ.ios ? window.innerHeight - vv.height : window.innerHeight - vv.height - vv.offsetTop) > 120; // sadece klavye gerçekten açıkken uygula, yoksa alt boşluk kalıyor
    const pn = CZ.ios && !REDUCED && s.classList.contains('on') && !s.classList.contains('out') ? $('#sheet .panel') : null, was = s.style.height !== '', y0 = pn ? pn.getBoundingClientRect().top : 0;
    if (s.classList.contains('on') && kb) { s.style.top = vv.offsetTop + 'px'; s.style.height = vv.height + 'px'; s.style.bottom = 'auto'; }
    else { s.style.top = ''; s.style.height = ''; s.style.bottom = ''; }
    if (pn && was !== (s.style.height !== '') && !pn.style.transform) { const dy = y0 - pn.getBoundingClientRect().top; if (Math.abs(dy) > 4) pn.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1)' }); }
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitSheet); visualViewport.addEventListener('scroll', fitSheet); }
  /* İçinde hazır "0" duran tutar kutusu dokununca boşalır (yoksa 01500 gibi yazılıyordu); boş bırakılırsa 0 geri gelir */
  document.addEventListener('focusin', e => { const t = e.target; if (t && t.matches && t.matches('#sheet input[inputmode]') && t.value === '0') { t.value = ''; t.dataset.zero = 1; } });
  document.addEventListener('focusout', e => { const t = e.target; if (t && t.dataset && t.dataset.zero) { delete t.dataset.zero; if (t.value.trim() === '') t.value = '0'; } });
  document.addEventListener('focusin', e => {
    const t = e.target; if (!t || !t.matches || !t.matches('#sheet input:not([type=hidden]),#sheet textarea,#sheet select')) return;
    setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) { /* kaydırılamadı */ } }, 320);
  });

  /* Adımların en yükseğine göre sahne yüksekliğini sabitle: geçişte alt sayfa büyüyüp küçülmez */
  let WZC = {};
  function wzFit() {
    const stage = $('#wzstage'), wz = $('#wz'); if (!stage || !QA) return;
    const ck = [stage.clientWidth, wz.style.getPropertyValue('--npk'), S.cats.length, ACCS().length, S.cards.length].join('|');
    if (WZC.k === ck && WZC.h) { stage.style.minHeight = WZC.h + 'px'; return; } // aynı ölçülerle yeniden ölçme (ağır düzen hesabı)
    const mx = wzMeasure(stage);
    stage.style.minHeight = mx + 'px'; WZC = { k: ck, h: mx };
  }
  /* Bütün adımları görünmez olarak birlikte çiz ve en yükseğini ölç */
  function wzMeasure(stage) {
    const k0 = QA.kind, st0 = QA.step, in0 = QA.inst, probe = document.createElement('div');
    probe.style.cssText = 'position:absolute;visibility:hidden;left:4px;right:4px;top:0;pointer-events:none';
    let h = ''; QA.inst = '6';
    try {
      WZ_KINDS.forEach(k => { QA.kind = k; (k === 'transfer' ? ['amount', 'final'] : ['amount', 'cat', 'inst', 'final']).forEach(id => { h += '<div class="wzpane" style="position:absolute;left:0;right:0;top:0">' + wzPane(id) + '</div>'; }); });
      probe.innerHTML = h; stage.appendChild(probe);
      return Math.max.apply(null, Array.from(probe.children).map(e => e.offsetHeight));
    } finally { QA.kind = k0; QA.step = st0; QA.inst = in0; probe.remove(); }
  }
  /* Ekleme penceresi ilk dokunuşta beklemesin: ölçüm, uygulama boştayken önceden yapılır */
  function wzWarm() {
    if (!S || QA || REDUCED || !wizPref() || (!ACCS().length && !S.cards.length)) return;
    const w = Math.min(560, window.innerWidth) - 32 + 8, ck = [w, '', S.cats.length, ACCS().length, S.cards.length].join('|');
    if (WZC.k === ck) return;
    const box = document.createElement('div'); box.className = 'wz'; box.style.cssText = 'position:fixed;left:0;top:0;width:' + (w - 8) + 'px;visibility:hidden;pointer-events:none;contain:layout paint';
    box.innerHTML = '<div class="wzstage"></div>'; document.body.appendChild(box);
    QA = { kind: 'expense', amount: '', src: '', cat: '', date: todayIso(), time: nowHM(), note: '', inst: '1', instAmt: '', to: '', step: 'amount' };
    try { wzEnsure(); const st = box.firstChild, h = wzMeasure(st); if (st.clientWidth === w) WZC = { k: ck, h }; } catch (e) { /* pencere açılınca ölçülür */ } finally { QA = null; box.remove(); }
  }
  function wzSwap(html, dir) {
    const stage = $('#wzstage'), old = stage.querySelector('.wzpane:not(.out)');
    const nw = document.createElement('div'); nw.className = 'wzpane'; nw.innerHTML = html;
    stage.querySelectorAll('.wzpane.out').forEach(n => n.remove());
    if (!dir || REDUCED || !old) { stage.innerHTML = ''; stage.appendChild(nw); return nw; }
    old.classList.add('out'); stage.appendChild(nw);
    const oa = old.animate([{ transform: 'none' }, { transform: 'translateX(' + (-dir * 44) + 'px)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: 'ease-out', fill: 'forwards' });
    oa.onfinish = oa.oncancel = () => old.remove();
    nw.animate([{ transform: 'translateX(' + (dir * 44) + 'px)' }, { transform: 'none' }], { duration: 300, easing: EASE });
    nw.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 190, delay: 60, easing: 'ease-out', fill: 'backwards' });
    return nw;
  }
  function wzDraw(dir) {
    const wz = $('#wz'); if (!wz || !QA) return;
    wzEnsure();
    const steps = wzSteps(); if (steps.indexOf(QA.step) < 0) QA.step = steps[0];
    const idx = steps.indexOf(QA.step), final = QA.step === 'final';
    WZ_KINDS.forEach(x => wz.classList.toggle('k-' + x, x === QA.kind));
    const seg = $('.wzseg'); seg.style.setProperty('--i', WZ_KINDS.indexOf(QA.kind));
    seg.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === QA.kind));
    morphInto($('#wzdots'), steps.map((s, i) => '<i class="' + (i < idx ? 'done' : i === idx ? 'now' : '') + '"></i>').join(''));
    morphInto($('#wzchips'), steps.slice(0, idx).map(s => '<button type="button" data-k="' + s + '" data-act="wzGo" data-v="' + s + '">' + esc(wzLabel(s)) + '</button>').join(''));
    morphInto($('#wzbar'), '<button class="ghost" data-act="wzBack">' + (idx ? '‹ Geri' : 'İptal') + '</button><button class="btn" data-act="wzNext">' + (final ? 'Kaydet' : 'Devam') + '</button>');
    $('#qaerr').textContent = '';
    QA.fresh = null;
    wzSwap(wzPane(QA.step), dir);
    if (dir) tapGuard();
    instHint();
  }
  function wizBuild() {
    wzEnsure();
    openSheet('Yeni işlem', '<div class="wz" id="wz"><div class="seg wzseg" role="group" aria-label="İşlem türü">' + WZ_KINDS.map(x => '<button type="button" data-act="wzKind" data-v="' + x + '">' + WZ_NAME[x] + '</button>').join('') + '</div><div class="wzdots" id="wzdots"></div><div class="wzchips" id="wzchips"></div><div class="wzstage" id="wzstage"></div><div class="err" id="qaerr" role="alert"></div><div class="wzbar" id="wzbar"></div><div class="wzfoot"><button class="ghost" data-act="wzOff">Tek ekranda göster</button></div></div>');
    const vh = (window.visualViewport ? visualViewport.height : window.innerHeight) || 700;
    if (vh < 740) $('#wz').classList.add('cmp');
    wzFit(); wzDraw(0); wzCompact();
  }
  /* Kısa ekranlarda sayı tuşları küçülür, hiçbir satır ve tuş ekran dışında kalmaz */
  function wzCompact() {
    const wz = $('#wz'), pb = $('#sheet .pbody'); if (!wz || !pb) return;
    let kh = 54;
    for (let i = 0; i < 4; i++) {
      const over = pb.scrollHeight - pb.clientHeight; if (over <= 1) break;
      if (kh > 36) kh = Math.max(36, kh - Math.ceil(over / 4)); else if (!wz.classList.contains('cmp')) wz.classList.add('cmp'); else break;
      wz.style.setProperty('--npk', kh + 'px'); wzFit();
    }
  }
  function wizStart() {
    wzEnsure();
    const a = W.parseAmount(QA.amount);
    QA.step = QA.kind === 'transfer' ? 'from' : 'amount';
    if (QA.kind !== 'transfer' && a > 0) QA.step = QA.cat ? 'final' : 'cat';
    wizBuild();
  }
  function wzGo(id, dir) { readQA(); QA.step = id; wzDraw(dir); }
  function wzNext() {
    if (!QA) return; readQA();
    const err = m => { $('#qaerr').textContent = m; };
    const steps = wzSteps(), i = steps.indexOf(QA.step);
    if (QA.step === 'amount' && !(W.parseAmount(QA.amount) > 0)) return err('Tutar sıfırdan büyük olmalı');
    if (QA.step === 'to' && !QA.to) return err('Giren hesabı seç');
    if (QA.step === 'inst') { const A = W.parseAmount(QA.amount), n = parseInt(QA.inst) || 1, x = W.parseAmount(QA.instAmt); if (n > 1 && x > 0 && Math.round(A * 100) - Math.round(x * 100) * (n - 1) <= 0) return err('Aylık taksit tutarı çok büyük, toplamı aşıyor'); }
    if (QA.step === 'final') return saveQA();
    QA.step = steps[i + 1]; wzDraw(1);
  }
  function wzBack() {
    if (!QA) return; readQA();
    const steps = wzSteps(), i = steps.indexOf(QA.step);
    if (i <= 0) return closeSheet();
    QA.step = steps[i - 1]; wzDraw(-1);
  }
  function wzKind(v) {
    if (!QA || v === QA.kind) return; readQA();
    const dir = WZ_KINDS.indexOf(v) > WZ_KINDS.indexOf(QA.kind) ? 1 : -1;
    QA.kind = v; QA.cat = ''; QA.step = v === 'transfer' ? 'from' : 'amount';
    wzDraw(dir);
  }
  function wzPick(el) {
    if (!QA) return; readQA();
    const f = el.dataset.f, v = el.dataset.v;
    if (f === 'cat') QA.cat = v; else if (f === 'src') { QA.src = v; } else if (f === 'to') { QA.to = v; }
    el.parentElement.querySelectorAll('[data-act="wzPick"]').forEach(b => b.classList.toggle('on', b === el));
    try { navigator.vibrate && navigator.vibrate(6); } catch (e) { /* titreşim yok */ }
    wzSoon();
  }
  /* Seçimden kısa süre sonra kendiliğinden ileri: çift dokunuş ya da araya giren "Devam" adım atlatmaz */
  let wzT = 0;
  function wzSoon() {
    const tok = QA, st = QA.step; clearTimeout(wzT);
    wzT = setTimeout(() => { if (QA === tok && QA.step === st && $('#wz')) wzNext(); }, 190);
  }
  function wzInst(v) {
    if (!QA) return; readQA();
    QA.inst = String(v); if (v === 1) QA.instAmt = '';
    if (v === 1) { morphInto($('.wzpane:not(.out)'), wzPane('inst')); wzSoon(); return; }
    clearTimeout(wzT); morphInto($('.wzpane:not(.out)'), wzPane('inst')); instHint();
  }

  function editTx(id) {
    const t = S.txs.find(x => x.id === id); if (!t) return;
    if (t.kind === 'cardpay' || t.kind === 'debtpay') return editPayTx(t);
    openQA({
      kind: t.kind, editId: id, nb: !!t.nb, np: !!t.np, amount: num2s(t.amount), date: t.date, time: t.time || '', note: t.note || '', cat: t.catId || '', inst: String(t.inst || 1), instAmt: t.instAmt > 0 ? num2s(t.instAmt) : '',
      src: t.cardId ? 'c:' + t.cardId : 'a:' + t.accountId, to: t.toId || '',
    });
  }

  /* ---------- Yedek ---------- */
  const backupJson = () => JSON.stringify({ app: 'cuzdan', v: 1, exported: todayIso(), data: S }, null, 1);
  async function backupDl() {
    const nm = 'cuzdan-yedek-' + todayIso() + '-' + new Date().toTimeString().slice(0, 5).replace(':', '') + '.json';
    const BK = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Backup;
    if (BK && BK.save) { // Android uygulaması: gerçek dosya olarak İndirilenler klasörüne kaydet
      try {
        const r = await BK.save({ name: nm, data: backupJson() });
        openShort('Yedek kaydedildi', '<p class="hint">Yedek telefonuna gerçek bir dosya olarak kaydedildi.</p><p><b>İndirilenler</b> klasörü<br><b>' + esc(r.name) + '</b><br>' + Math.max(1, Math.round(r.bytes / 1024)) + ' KB</p><p class="hint">Telefonu kaybetmeye ya da uygulamayı silmeye karşı bu dosyayı Drive gibi başka bir yere de kopyalamanı öneririm.</p><div class="btns"><button class="btn" data-act="closeSheet">Tamam</button></div>');
        return;
      } catch (e) {
        openShort('Yedek kaydedilemedi', '<p class="hint">Dosya telefona yazılamadı' + (e && e.message ? ' (' + esc(String(e.message)) + ')' : '') + '. Yedeği kaybetmemek için metin olarak kopyalıyorum.</p>');
        backupCopy(); return;
      }
    }
    const r = await CZ.saveFile(nm, backupJson(), todayIso());
    if (r === 'ok') { toast('Yedek alındı'); if (UI.tab === 'ayar') render(); }
    if (r === 'ok' || r === 'cancel') return;
    if (CZ.ios) { backupText(); return; }
    try {
      const d = await window.claude.use('downloads');
      if (!d) throw new Error('yok');
      await d.save({ filename: nm, data: backupJson() });
      toast('Yedek indirildi');
    } catch (e) { if (e && e.code === 'declined') return; backupCopy(); }
  }
  /* Paylaş penceresi açılamazsa: metni göster, kopyalansın */
  function backupText() {
    openSheet('Yedek', '<p class="hint">Dosya penceresi açılamadı. Yedeği metin olarak kopyala ve Notlar\'a ya da kendine WhatsApp\'tan gönder.</p><div class="btns"><button class="btn" data-act="backupCopy">Yedeği kopyala</button></div><label class="fld"><textarea id="bk" readonly>' + esc(backupJson()) + '</textarea></label>');
  }
  async function backupCopy() {
    try { await navigator.clipboard.writeText(backupJson()); toast('Yedek panoya kopyalandı'); }
    catch (e) { openSheet('Yedek', '<p class="hint">Aşağıdaki metni seçip kopyala ve güvenli bir yere yapıştır.</p><label class="fld"><textarea id="bk" readonly>' + esc(backupJson()) + '</textarea></label>'); const t = $('#bk'); if (t) t.select(); }
  }
  function backupLoad() {
    openSheet('Yedekten yükle', '<p class="hint">Yedek dosyasını seç ya da yedek metnini yapıştır. Mevcut verilerin yerine geçer.</p><label class="fld"><span>Dosya</span><input id="bkfile" type="file" accept=".json,application/json,.txt,text/plain"></label><label class="fld"><span>Veya metin</span><textarea id="bktext"></textarea></label><div class="err" id="bkerr" role="alert"></div><div class="btns"><button class="btn" data-act="bkgo">Yükle</button></div>');
  }
  function importText(txt) {
    let o;
    try { o = JSON.parse(txt); } catch (e) { return 'Bu bir yedek dosyası gibi görünmüyor'; }
    const d = o && o.data ? o.data : o;
    if (!d || !Array.isArray(d.accounts) || !Array.isArray(d.txs)) return 'Yedek biçimi tanınmadı';
    const r = W.sane(clone(d));
    if (d.txs.length && !r.data.txs.length) return 'Bu yedekteki işlemler okunamadı, verilerine dokunulmadı';
    S = r.data; UI.demo = false; OWN = null;
    dirtyAll(); persist(); importText.dropped = r.dropped;
    return '';
  }

  /* ---------- Olaylar ---------- */

  /* ---------- Kategori penceresi: satır yukarı fırlar, arkası bulanır, altında hareketler açılır ---------- */
  const SPRING = 'cubic-bezier(.2,.95,.25,1.08)', SOFT = 'cubic-bezier(.2,.9,.25,1)';
  /* Gerçek yay hareketi (hafif aşıp yerine oturur): iOS'taki gibi, CSS linear() eğrisi olarak üretilir */
  function springEase(w, z, ms) {
    try {
      const n = 56, wd = w * Math.sqrt(1 - z * z), pts = [];
      for (let i = 0; i <= n; i++) { const t = i / n * ms / 1000; pts.push((1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
      pts[n] = '1';
      const e = 'linear(' + pts.join(',') + ')';
      return window.CSS && CSS.supports && CSS.supports('animation-timing-function', e) ? e : SPRING;
    } catch (x) { return SPRING; }
  }
  function cpData() {
    const c = S.cats.find(x => x.id === CP.id); if (!c) return null;
    const r = rangeNow(), inc = c.kind === 'inc';
    const raw = W.catRows(S, r.from, r.to, c.id, inc ? 'income' : 'expense'), by = new Map(raw.map(x => [x.tx, x])), rows = sortTx(raw.map(x => x.tx)).map(t => by.get(t));
    const total = rows.reduce((a, x) => a + x.v, 0), lim = !inc && c.limit > 0 ? c.limit * W.monthsTouched(r.from, r.to) : 0;
    return { c, r, inc, rows, total, lim };
  }
  function cpFill() {
    const d = cpData(); if (!d) return false;
    const card = $('.cp-card', CP.root), panel = $('.cp-panel', CP.root);
    const pct = d.lim ? d.total / d.lim * 100 : 0, over = d.lim && d.total > d.lim, left = d.lim - d.total;
    card.innerHTML = '<div class="cp-top"><b class="cp-n">' + esc(d.c.name) + '</b><span class="cp-amt num ' + (d.inc ? 'pos' : '') + '">' + tl(d.total) + (d.lim ? ' <span class="muted">/ ' + tl(d.lim) + '</span>' : '') + '</span></div>' +
      (d.lim ? bar(pct, over ? 'over' : pct >= 85 ? 'warn' : '') : '') +
      '<div class="cp-extra"><span class="cp-sub">' + esc(d.r.label) + ' · ' + d.rows.length + (d.inc ? ' gelir' : ' harcama') + (d.lim ? ' · ' + (over ? tl(-left) + ' fazla' : tl(left) + ' kaldı') : '') + '</span><button class="cp-edit" data-act="editCat" data-id="' + esc(d.c.id) + '">Düzenle</button></div>';
    panel.innerHTML = d.rows.length ? '<div class="list">' + d.rows.map(x => txRow(x.tx)).join('') + '</div>' + (d.inc ? '' : '<p class="hint">Taksitli kart alışverişleri ve bütçeye sayılmayanlar listede yok.</p>') : '<div class="empty">Bu aralıkta ' + (d.inc ? 'gelir' : 'harcama') + ' yok</div>';
    return true;
  }
  const cpSrc = () => $('[data-act="catPop"][data-id="' + (window.CSS && CSS.escape ? CSS.escape(CP.id) : CP.id) + '"]');
  function cpopOpen(el) {
    if (CP) return;
    CP = { id: el.dataset.id, busy: false, dy: 0 };
    const root = document.createElement('div'); root.id = 'cpop'; root.className = 'cpop';
    root.innerHTML = '<div class="cp-back" data-act="cpClose"></div><div class="cp-wrap"><div class="cp-card" role="dialog" aria-modal="true"></div><div class="cp-panel"></div></div>';
    document.body.appendChild(root); CP.root = root;
    if (!cpFill()) { root.remove(); CP = null; return; }
    const src = el.getBoundingClientRect(), wrap = $('.cp-wrap', root), card = $('.cp-card', root), panel = $('.cp-panel', root), back = $('.cp-back', root), extra = $('.cp-extra', root);
    wrap.style.left = src.left + 'px'; wrap.style.width = src.width + 'px';
    const fin = card.getBoundingClientRect();
    CP.finTop = fin.top; CP.finH = fin.height;
    panel.style.maxHeight = Math.max(120, window.innerHeight - fin.bottom - 28) + 'px';
    syncLock(); layerPush('cpop'); tapGuard(350);
    el.style.visibility = 'hidden';
    try { navigator.vibrate && navigator.vibrate(10); } catch (e) { /* titreşim yok */ }
    if (REDUCED) return;
    const dy = src.top - fin.top, cut = Math.max(0, fin.height - src.height);
    const SP = springEase(10, .8, 800), SPS = springEase(12, .7, 700);
    back.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.25,.1,.25,1)' });
    // 1) satır önce hafifçe basılır, 2) yay gibi yukarı fırlar, hafifçe aşıp oturur
    card.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(0)' }], { duration: 760, easing: SP });
    card.animate([{ scale: 1 }, { scale: .965, offset: .09 }, { scale: 1.045, offset: .46 }, { scale: 1 }], { duration: 760, easing: 'ease-out' });
    card.animate([{ clipPath: 'inset(0 0 ' + cut + 'px 0 round 14px)' }, { clipPath: 'inset(0 0 0 0 round 18px)' }], { duration: 560, easing: 'cubic-bezier(.22,.8,.25,1)' });
    card.animate([{ boxShadow: '0 18px 50px rgba(0,0,0,0)' }, { boxShadow: '0 18px 50px rgba(0,0,0,.35)' }], { duration: 300, delay: 560, easing: 'ease-out', fill: 'backwards' }); // gölge, kart tam açıldıktan sonra yumuşakça belirir
    extra.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 260, easing: 'ease-out', fill: 'backwards' });
    panel.animate([{ opacity: 0, transform: 'translateY(-30px) scale(.84)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 170, easing: SPS, fill: 'backwards' });
    panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 170, easing: 'ease-out', fill: 'backwards' });
    panel.querySelectorAll('.row').forEach((r, i) => { if (i < 9) r.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 330 + i * 38, easing: 'cubic-bezier(.2,.9,.25,1)', fill: 'backwards' }); });
  }
  function cpopRefresh() {
    if (!CP || !CP.root || CP.busy) return;
    if (!cpFill()) { cpopClose(true); return; }
    const el = cpSrc(); if (el) el.style.visibility = 'hidden';
  }
  function cpopDone() {
    const el = CP && CP.root && cpSrc(); if (el) el.style.visibility = '';
    if (CP && CP.root) CP.root.remove();
    CP = null; syncLock();
  }
  function cpopClose(instant) {
    if (!CP || CP.busy) return;
    CP.busy = true; layerPop('cpop');
    const root = CP.root, el = cpSrc();
    if (instant === true || REDUCED || !el) return cpopDone();
    const wrap = $('.cp-wrap', root), card = $('.cp-card', root), panel = $('.cp-panel', root), back = $('.cp-back', root), extra = $('.cp-extra', root);
    const cur = CP.dy || 0, src = el.getBoundingClientRect(), dy = src.top - CP.finTop, cut = Math.max(0, CP.finH - src.height);
    wrap.style.transform = ''; back.style.opacity = '';
    const D = 520, E2 = 'cubic-bezier(.4,.0,.2,1)';
    const a = card.animate([{ transform: 'translateY(' + cur + 'px)' }, { transform: 'translateY(' + dy + 'px)' }], { duration: D, delay: 60, easing: E2, fill: 'both' });
    card.animate([{ scale: 1 }, { scale: 1.02, offset: .18 }, { scale: 1 }], { duration: D, delay: 60, easing: 'ease-in-out', fill: 'both' });
    card.animate([{ boxShadow: '0 18px 50px rgba(0,0,0,.35)' }, { boxShadow: '0 18px 50px rgba(0,0,0,0)' }], { duration: 150, easing: 'ease-out', fill: 'forwards' }); // önce gölge söner, sonra kart kısalır
    card.animate([{ clipPath: 'inset(0 0 0 0 round 18px)' }, { clipPath: 'inset(0 0 ' + cut + 'px 0 round 14px)' }], { duration: D - 60, delay: 150, easing: 'ease-in-out', fill: 'forwards' });
    extra.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    panel.animate([{ opacity: 1, transform: 'translateY(' + cur + 'px) scale(1)' }, { opacity: 0, transform: 'translateY(-22px) scale(.88)' }], { duration: 320, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
    back.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D + 40, easing: 'ease-in-out', fill: 'forwards' });
    a.onfinish = a.oncancel = cpopDone;
    setTimeout(() => { if (CP && CP.root === root) cpopDone(); }, D + 400);
  }
  /* Aşağı sürükleyerek kapatma: kategori penceresi, alt sayfalar ve + menüsü */
  (function () {
    let d = null;
    const spring = (node, from, ms) => node.animate([{ transform: 'translateY(' + from + 'px)' }, { transform: 'translateY(0)' }], { duration: ms || 340, easing: SPRING });
    document.addEventListener('touchstart', e => {
      if (d) return;
      const t = e.touches[0], tg = e.target; if (!tg || !tg.closest) return;
      let k = null;
      if (CP && !CP.busy && tg.closest('.cpop')) k = 'cp';
      else if ($('#sheet').classList.contains('on') && !$('#sheet').classList.contains('out') && tg.closest('#sheet .panel,#sheet .back')) k = 'sheet';
      else if (UI.menu && tg.closest('.qm')) k = 'menu';
      if (!k) return;
      const empty = !!tg.closest('#sheet .back,.qm-back,.cp-back'), head = empty || !!tg.closest('#sheet .phead,#sheet .grab,.qm-panel h2,.qm-panel .grab'), box = k === 'sheet' ? tg.closest('#sheet .panel') : k === 'menu' ? tg.closest('.qm-panel') : null;
      if (k !== 'cp' && !head) { // orta kısımdan çekme: içerik kaydırılmışsa önce kaydırma çalışsın
        for (let n = tg; n && n !== box; n = n.parentElement) if (n.scrollTop > 0) return;
      }
      d = { k, x: t.clientX, y: t.clientY, on: false, dy: 0, ly: t.clientY, lt: performance.now(), v: 0, inCard: !!tg.closest('.cp-card') || empty, pan: tg.closest('.cp-panel'), mid: k !== 'cp' && !head };
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!d) return;
      const t = e.touches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
      if (!d.on) {
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) { d = null; return; }
        const ok = d.k !== 'cp' || d.inCard || (d.pan && d.pan.scrollTop <= 0), thr = d.mid ? 30 : 8;
        if (CZ.ios && d.mid && dy > 8 && dy > Math.abs(dx) && e.cancelable && CZ.scroller(e.target, document.body)) e.preventDefault();
        if (d.mid && dy > 8 && dy < thr && Math.abs(dx) * 1.6 > dy) { return; } // belirgin değilse bekle
        if (dy > thr && ok && (!d.mid || dy > Math.abs(dx) * 1.7)) { d.on = true; try { const ae = document.activeElement; if (ae && ae.blur && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && d.k !== 'cp') ae.blur(); } catch (x) { /* odak kalır */ } }
        else { if (dy < -8 && (d.mid || !(d.k !== 'cp' || d.inCard))) d = null; return; }
        d.y = t.clientY - Math.max(0, dy) + 0; // eşik sonrası hareket baştan akar
        d.y = t.clientY; d.ly = t.clientY; d.lt = performance.now();
        const mv = d.k === 'sheet' ? $('#sheet .panel') : d.k === 'menu' ? $('.qm-panel') : null; if (mv) mv.style.willChange = 'transform'; // her karede yeniden boyanmasın
      }
      if (e.cancelable) e.preventDefault();
      const y = Math.max(0, t.clientY - d.y), now = performance.now();
      d.v = 0.7 * d.v + 0.3 * ((t.clientY - d.ly) / Math.max(1, now - d.lt)); d.ly = t.clientY; d.lt = now; d.dy = y;
      if (d.k === 'cp') { $('.cp-wrap', CP.root).style.transform = 'translateY(' + y + 'px)'; $('.cp-back', CP.root).style.opacity = String(1 - Math.min(1, y / 320) * .85); CP.dy = y; }
      else if (d.k === 'sheet') { $('#sheet .panel').style.transform = 'translateY(' + y + 'px)'; $('#sheet .back').style.opacity = String(1 - Math.min(1, y / 360)); }
      else { $('.qm-panel').style.transform = 'translateY(' + y + 'px)'; $('.qm-back').style.opacity = String(1 - Math.min(1, y / 360)); $('.qm-x').style.opacity = String(1 - Math.min(1, y / 200)); }
      CZ.fade(1 - Math.min(1, y / 360));
    }, { passive: false });
    const end = () => {
      const x = d; d = null; if (!x || !x.on) return;
      CZ.fade(null);
      const go = x.dy > 110 || x.v > 0.55;
      if (x.k === 'cp') {
        if (go) { cpopClose(); return; }
        const w = $('.cp-wrap', CP.root), b = $('.cp-back', CP.root); w.style.transform = ''; b.style.opacity = ''; CP.dy = 0;
        if (!REDUCED) { spring(w, x.dy); b.animate([{ opacity: 1 - Math.min(1, x.dy / 320) * .85 }, { opacity: 1 }], { duration: 300 }); }
      } else if (x.k === 'sheet') {
        const pn = $('#sheet .panel'), bk = $('#sheet .back');
        if (go) {
          CZ.dim(0);
          const h = pn.offsetHeight + 20, ms = REDUCED ? 0 : Math.max(140, Math.min(260, 260 - x.v * 120));
          const a = pn.animate([{ transform: 'translateY(' + x.dy + 'px)' }, { transform: 'translateY(' + h + 'px)' }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
          bk.animate([{ opacity: parseFloat(bk.style.opacity) || 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
          a.onfinish = () => closeSheet(false, true); // pencere zaten ekrandan çıktı: beklemeden kaldır
        } else { pn.style.transform = ''; pn.style.willChange = ''; bk.style.opacity = ''; if (!REDUCED) { spring(pn, x.dy); bk.animate([{ opacity: 1 - Math.min(1, x.dy / 360) }, { opacity: 1 }], { duration: 300 }); } }
      } else {
        const pn = $('.qm-panel'), bk = $('.qm-back'), xb = $('.qm-x');
        if (go) {
          CZ.dim(0);
          const h = pn.offsetHeight + 140, ms = REDUCED ? 0 : 230;
          const a = pn.animate([{ transform: 'translateY(' + x.dy + 'px)' }, { transform: 'translateY(' + h + 'px)' }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
          bk.animate([{ opacity: parseFloat(bk.style.opacity) || 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
          if (xb) xb.animate([{ opacity: parseFloat(xb.style.opacity) || 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
          a.onfinish = () => setMenu(false, true);
        } else {
          pn.style.transform = ''; pn.style.willChange = ''; bk.style.opacity = ''; if (xb) xb.style.opacity = '';
          if (!REDUCED) { spring(pn, x.dy); bk.animate([{ opacity: 1 - Math.min(1, x.dy / 360) }, { opacity: 1 }], { duration: 300 }); if (xb) xb.animate([{ opacity: 1 - Math.min(1, x.dy / 200) }, { opacity: 1 }], { duration: 300 }); }
        }
      }
    };
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  })();

  const ACT = {
    theme: () => setTheme(isDark() ? 'light' : 'dark'),
    setTheme: el => setTheme(el.dataset.v),
    spendView: el => { UI.spendView = el.dataset.v; render(); },
    yukSel: el => { UI.yukM = parseInt(el.dataset.v, 10) || 0; try { navigator.vibrate && navigator.vibrate(8); } catch (e) { /* titreşim yok */ } render(); },
    pieSel: el => { UI.pieSel = UI.pieSel === el.dataset.v ? '' : el.dataset.v; try { navigator.vibrate && navigator.vibrate(8); } catch (e) {} render(); },
    payInst: el => { closeSheet(); payInst(el.dataset.id, +el.dataset.v); },
    tab: el => { const to = el.dataset.v; if ((to === 'hesap' || to === 'kart') && (UI.tab === 'hesap' || UI.tab === 'kart')) { goHK(to); return; } UI.tab = to; if (UI.tab === 'hesap' || UI.tab === 'kart') { HK = UI.tab; try { localStorage.setItem('cuzdan_hk', HK); } catch (e) { /* kayıt yok */ } } render(); window.scrollTo(0, 0); },
    range: () => {
      const r = rangeNow();
      openShort('Tarih aralığı', '<div class="opts">' + [['ay', 'Bu ay'], ['gecen', 'Geçen ay'], ['30', 'Son 30 gün']].map(x => '<button class="opt ' + (UI.range.key === x[0] ? 'on' : '') + '" data-act="setRange" data-v="' + x[0] + '">' + x[1] + '</button>').join('') +
        '</div><div class="two"><label class="fld"><span>Başlangıç</span><input id="r_from" type="date" value="' + r.from + '"></label><label class="fld"><span>Bitiş</span><input id="r_to" type="date" value="' + r.to + '"></label></div><div class="err" id="rerr" role="alert"></div><button class="btn wide" data-act="setCustom">Bu aralığı uygula</button>');
    },
    setRange: el => { UI.range = { key: el.dataset.v, from: '', to: '' }; closeSheet(); render(); },
    setCustom: () => {
      const f = $('#r_from').value, t = $('#r_to').value;
      if (!f || !t || f > t) { $('#rerr').textContent = 'Başlangıç, bitişten önce olmalı'; return; }
      UI.range = { key: 'ozel', from: f, to: t }; closeSheet(); render();
    },
    closeSheet: () => closeSheet(),
    saveName: () => { const v = (($('#set_name') || {}).value || '').trim(); setName(v); toast(v ? 'Kaydedildi: ' + v : 'Ad silindi'); },
    catPop: el => cpopOpen(el), cpClose: () => cpopClose(),
    txFilter: el => { UI.txFilter = el.dataset.v; render(); },
    fresh: () => { if (!CZ.blockTab()) startFresh(); },
    loadDemo: () => { if (UI.demo) return; OWN = S; S = W.demo(new Date()); UI.demo = true; UI.tab = 'ozet'; render(); window.scrollTo(0, 0); toast('Örnek veri gösteriliyor, kaydedilmez'); },
    wipe: el => {
      if (UI.demo) { startFresh(); return; } // örnek veri açıkken gerçek kayda dokunma, sadece örnekten çık
      if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Silmek için tekrar dokun'; return; }
      S = W.empty(); UI.demo = false; dirtyAll(); persist();
      toast('Tüm veriler silindi'); render();
    },
    addAcc: () => editAcc(), editAcc: el => editAcc(el.dataset.id),
    addCard: () => editCard(), editCard: el => editCard(el.dataset.id),
    addDebt: () => addDebt(), newDebt: el => { closeSheet(true); editDebt(null, el.dataset.v); }, editDebt: el => editDebt(el.dataset.id),
    addCat: el => editCat(null, el.dataset.v), editCat: el => editCat(el.dataset.id),
    payCard: el => payCard(el.dataset.id), payDebt: el => payDebt(el.dataset.id),
    cardSel: el => { UI.cardSel = UI.cardSel === el.dataset.id ? '' : el.dataset.id; try { navigator.vibrate && navigator.vibrate(6); } catch (e) {} render(); },
    toggleCard: el => { UI.cardOpen[el.dataset.id] = !UI.cardOpen[el.dataset.id]; render(); },
    menu: () => setMenu(true), menuClose: () => setMenu(false),
    qmGo: el => { UI.fromMenu = true; quickGo(el.dataset.v); if ($('#sheet').classList.contains('on')) menuHandover(); else { UI.fromMenu = false; setMenu(false); } },
    pickCard: el => { closeSheet(true); payCard(el.dataset.id); }, pickDebt: el => { closeSheet(true); payDebt(el.dataset.id); },
    qtEx: el => { const i = $('#qt_text'); i.value = el.dataset.v; i.focus(); qtPreview(); },
    qtGo: () => { const p = qtParse(); if (!(p.amount > 0)) { $('#qt_err').textContent = 'Bir tutar yaz (örn. market 250)'; return; } closeSheet(true); openQA({ kind: p.kind, amount: num2s(p.amount), src: p.src, cat: p.cat, date: p.date, note: p.note, inst: p.inst }); },
    addGoal: () => editGoal(), editGoal: el => editGoal(el.dataset.id), goalAdd: el => goalAdd(el.dataset.id),
    txAll: () => { UI.txAll = !UI.txAll; render(); },
    syncCard: el => syncCard(el.dataset.id),
    qa: () => openQA(), qaCard: el => openQA({ src: 'c:' + el.dataset.id }),
    qakind: el => { readQA(); QA.kind = el.dataset.v; QA.cat = ''; QA.src = ''; drawQA(); },
    np: el => { if (npLongDone) { npLongDone = false; return; } npKey(el.dataset.v); },
    remOn: el => {
      const c = remCfg(); c.on = el.dataset.v === '1'; remSave(c); remPush(); render();
      if (c.on) remPerm().then(ok => { if (!ok) toast('Bildirim izni kapalı. Telefon ayarlarından aç'); });
    },
    remTest: () => {
      const P = NP(); if (!P) return;
      remPerm().then(ok => {
        if (!ok) { toast('Bildirim izni kapalı. Telefon ayarlarından aç'); return; }
        quiet(Promise.resolve(P.testNotif()).then(r => toast(r && r.shown ? 'Bildirim gönderildi' : 'Bildirim gösterilemedi')));
      });
    },
    wcash: el => { try { localStorage.setItem(WCK, el.dataset.v); } catch (e) { /* kayıt yok */ } render(); },
    noop: () => {},
    editBudget: () => editBudget(),
    bview: el => { const v = el.dataset.v; swapBudgetView(() => { if (v === 'fixed') BM = 'fixed'; else { BM = 'pool'; BP = v === 'all' ? 'all' : 'cash'; } try { localStorage.setItem('cuzdan_bmode', BM); localStorage.setItem('cuzdan_bpool', BP); } catch (e) { /* kayıt yok */ } }); },
    bmode: el => swapBudgetView(() => { BM = el.dataset.v === 'pool' ? 'pool' : 'fixed'; try { localStorage.setItem('cuzdan_bmode', BM); } catch (e) { /* kayıt yok */ } }),
    bpool: el => swapBudgetView(() => { BP = el.dataset.v === 'all' ? 'all' : 'cash'; try { localStorage.setItem('cuzdan_bpool', BP); } catch (e) { /* kayıt yok */ } }),
    bsheet: el => budgetSheet(el.dataset.v),
    hide: () => { HIDE = !HIDE; try { localStorage.setItem(HIDE_KEY, HIDE ? '1' : '0'); } catch (e) { /* kayıt yok */ } render(); toast(HIDE ? 'Tutarlar gizlendi' : 'Tutarlar görünüyor'); },
    wzKind: el => wzKind(el.dataset.v), wzNext: () => wzNext(), wzBack: () => wzBack(), wzPick: el => wzPick(el), wzInst: el => wzInst(+el.dataset.v),
    wzGo: el => { const st = wzSteps(); wzGo(el.dataset.v, st.indexOf(el.dataset.v) > st.indexOf(QA.step) ? 1 : -1); },
    qaNb: el => { QA.nb = !QA.nb; el.classList.toggle('on', !!QA.nb); el.setAttribute('aria-pressed', QA.nb ? 'true' : 'false'); },
    qaNp: el => { QA.np = !QA.np; el.classList.toggle('on', !!QA.np); el.setAttribute('aria-pressed', QA.np ? 'true' : 'false'); },
    qaFee: el => { QA.fee = !QA.fee; el.classList.toggle('on', !!QA.fee); el.setAttribute('aria-pressed', QA.fee ? 'true' : 'false'); },
    wzDate: el => { readQA(); QA.date = el.dataset.v; const d = $('#qa_date'); if (d) d.value = QA.date; document.querySelectorAll('#wz_dates button').forEach(b => b.classList.toggle('on', b === el)); },
    wzOff: () => { readQA(); UI.wizSess = 'off'; drawQA(); },
    wzOn: () => { readQA(); UI.wizSess = 'on'; QA.lockSrc = QA.lockSrc || false; QA.step = QA.kind === 'transfer' ? 'from' : 'amount'; wizBuild(); },
    setWiz: el => { setWizPref(el.dataset.v === 'on'); render(); },
    qacat: el => { QA.cat = el.dataset.v; document.querySelectorAll('#qa_cats button').forEach(b => b.classList.toggle('on', b === el)); },
    qasave: () => saveQA(),
    qadel: el => {
      if (!QA) return;
      if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Silmek için tekrar dokun'; return; }
      delTx(QA.editId); closeSheet(); toast('Silindi'); render();
    },
    editTx: el => editTx(el.dataset.id),
    fixDel: el => {
      const c = cardOf(el.dataset.id); if (!c) return;
      if (el.dataset.v === 'adj') c.adj = 0; else c.fixes = (c.fixes || []).filter((_, i) => i !== +el.dataset.v);
      touchCfg(); closeSheet(); render(); toast('Düzeltme silindi'); setTimeout(() => syncCard(c.id), 260);
    },
    syncTab: el => {
      if (!FORM) return; FORM.tab = el.dataset.v;
      document.querySelectorAll('#sheet .ftab').forEach(x => x.classList.toggle('hide', x.dataset.tab !== FORM.tab));
      const bs = document.querySelectorAll('#synctabs button'); bs.forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $('#synctabs').style.setProperty('--i', FORM.tab === 'stm' ? 1 : 0); const e = $('#ferr'); if (e) e.textContent = '';
    },
    fsave: () => {
      if (!FORM) return;
      const r = readForm(); const e = $('#ferr');
      if (r.err) { e.textContent = r.err; return; }
      const res = FORM.onSave(r.v);
      if (typeof res === 'string') { e.textContent = res; return; }
      closeSheet(); toast('Kaydedildi'); render();
    },
    fdel: el => {
      if (!FORM) return;
      if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Silmek için tekrar dokun'; if (FORM.delInfo) { const m = FORM.delInfo(); if (m) $('#ferr').textContent = m; } return; }
      const res = FORM.onDelete();
      if (typeof res === 'string') { $('#ferr').textContent = res; el.dataset.sure = ''; el.textContent = 'Sil'; return; }
      closeSheet(); toast('Silindi'); render();
    },
    backupDl: () => { if (UI.demo) toast('Örnek veri yedeklenmez'); else backupDl(); }, backupCopy: () => { if (UI.demo) toast('Örnek veri yedeklenmez'); else backupCopy(); }, backupLoad: () => { if (!CZ.blockTab()) backupLoad(); },
    bkgo: () => {
      const txt = ($('#bktext').value || '').trim();
      if (!txt) { $('#bkerr').textContent = 'Önce dosya seç ya da metni yapıştır'; return; }
      const e = importText(txt);
      if (e) { $('#bkerr').textContent = e; return; }
      closeSheet(); toast(importText.dropped ? 'Yedek yüklendi, ' + importText.dropped + ' bozuk kayıt atlandı' : 'Yedek yüklendi'); render();
    },
  };
  document.addEventListener('click', e => {
    if (ghostTap(e)) { e.preventDefault(); e.stopPropagation(); return; }
    LASTTAP = { x: e.clientX, y: e.clientY };
    const el = e.target.closest('[data-act]');
    if (!el || el.closest('#sheet.out,.qm.out,.qm.go')) return; // kapanmakta olan pencerenin düğmeleri artık çalışmaz
    if (ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el, e); }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'qa_src' || t.id === 'qa_to') { readQA(); drawQA(); }
    else if (t.id === 'qa_inst') { readQA(); drawQA(); instHint(); }
    else if (t.id === 'bkfile' && t.files && t.files[0]) {
      const fr = new FileReader();
      fr.onload = () => { const a = $('#bktext'); if (a) a.value = String(fr.result || ''); };
      fr.readAsText(t.files[0]);
    }
  });
  document.addEventListener('change', e => {
    const id = e.target && e.target.id;
    if (id !== 'rem_t1' && id !== 'rem_t2') return;
    const c = remCfg(), v = e.target.value;
    if (!okTime(v)) { e.target.value = id === 'rem_t1' ? c.t1 : c.t2; return; }
    if (id === 'rem_t1') c.t1 = v; else c.t2 = v;
    remSave(c); remPush(); toast('Hatırlatma saati kaydedildi');
  });
  document.addEventListener('input', e => { if (e.target.id === 'qa_instAmt' || e.target.id === 'qa_amount') instHint(); else if (e.target.id === 'qt_text') qtPreview(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && UI.menu) setMenu(false);
    else if (e.key === 'Enter' && e.target.id === 'qt_text') { e.preventDefault(); ACT.qtGo(); }
    else if ($('#npd') && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') && !e.ctrlKey && !e.metaKey) {
      if (/^[0-9]$/.test(e.key)) npKey(e.key); else if (e.key === ',' || e.key === '.') npKey(','); else if (e.key === 'Backspace') npKey('del'); else if (e.key === 'Enter') { e.preventDefault(); wzNext(); }
    }
    else if (e.key === 'Enter' && $('#wz') && /^qa_(amount|instAmt|note|date)$/.test(e.target.id)) { e.preventDefault(); wzNext(); }
  });

  /* Uygulama gece boyunca arkada açık kaldıysa "Bugün" dünkü tutarı gösteriyordu: öne gelince ya da gece yarısı geçince yenilenir */
  let DAY = todayIso(), dayT = 0;
  function dayCheck() {
    clearTimeout(dayT); const n = new Date();
    dayT = setTimeout(dayCheck, Math.min(36e5, new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 2) - n));
    const d = todayIso(); if (d === DAY) return;
    DAY = d; if (!S) return;
    if (UI.demo && !OWN && !readLocal()) S = W.demo(new Date());
    render();
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') dayCheck(); });
  window.addEventListener('focus', dayCheck);
  dayCheck();

  /* ---------- Başlangıç ---------- */
  function boot() {
    const loc = readLocal();
    if (loc) { S = loc; UI.storage = 'local'; }
    splashInit();
    render();
    if (!S) enterDemo(); // kayıt yoksa bekleme, örnek veriyle başla
    initDb();
    nativeBoot();
    setTimeout(() => keepSafe(), 400); // açılışta kopya her zaman güncel olsun
    const warm = () => { if (window.requestIdleCallback) requestIdleCallback(wzWarm, { timeout: 1500 }); else wzWarm(); };
    const fr = document.fonts && document.fonts.ready; if (fr && fr.then) fr.then(() => { fitNums(true); setTimeout(warm, 500); }); else setTimeout(warm, 900);
  }
  try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (themeMode() !== 'auto') return; paintTheme('auto'); if (S) render(); }); } catch (e) { /* eski tarayıcı */ }
  CZ.ready.then(() => { CZ.booted = true; boot(); });
})();
