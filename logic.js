/* Cüzdan: hesap mantığı (arayüzden bağımsız, test edilebilir) */
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const toC = a => Math.round((+a || 0) * 100);
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

  // Ayın gününü ay uzunluğuna göre kırparak tarih üretir (31 -> şubat 28/29)
  function cutOf(y, m, day) {
    const last = new Date(y, m + 1, 0).getDate();
    return new Date(y, m, Math.min(day, last));
  }
  function cutOnOrAfter(d, day) {
    let c = cutOf(d.getFullYear(), d.getMonth(), day);
    if (c < d) c = cutOf(d.getFullYear(), d.getMonth() + 1, day);
    return c;
  }
  function cutOnOrBefore(d, day) {
    let c = cutOf(d.getFullYear(), d.getMonth(), day);
    if (c > d) c = cutOf(d.getFullYear(), d.getMonth() - 1, day);
    return c;
  }
  const nextCut = (c, day) => cutOf(c.getFullYear(), c.getMonth() + 1, day);
  function dueAfter(c, day) {
    let x = cutOf(c.getFullYear(), c.getMonth(), day);
    if (x <= c) x = cutOf(c.getFullYear(), c.getMonth() + 1, day);
    return x;
  }
  const addMonths = (d, n) => cutOf(d.getFullYear(), d.getMonth() + n, d.getDate());
  const monthsTouched = (from, to) => {
    const a = parse(from), b = parse(to);
    return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + 1;
  };

  const PRICE_KEYS = ['USD', 'EUR', 'GOLD', 'BTC', 'ETH'];
  const priceOf = (P, a) => (a === 'TRY' ? 1 : +P[a] || 0);

  /* Bir çizim sürerken (W.once) aynı kartın, borcun ya da bakiyenin hesabı bir kez yapılır; çizim bitince saklanan sonuç silinir. */
  let MEMO = null;
  function once(fn) {
    if (MEMO) return fn();
    MEMO = new Map();
    try { return fn(); } finally { MEMO = null; }
  }
  function keep(obj, txs, todayIn, make) {
    if (!MEMO) return make();
    const day = iso(midnight(todayIn)), h = MEMO.get(obj);
    if (h && h.txs === txs && h.day === day) return h.v;
    const v = make(); MEMO.set(obj, { txs, day, v });
    return v;
  }

  /* ---------- Kredi kartı ---------- */
  const cardView = (card, txs, todayIn) => keep(card, txs, todayIn, () => cardCalc(card, txs, todayIn));
  function cardCalc(card, txs, todayIn) {
    const today = midnight(todayIn), todayIso = iso(today);
    const cd = +card.cutDay || 1, dd = +card.dueDay || 1;
    const start = parse(card.start || todayIso);
    const map = new Map();
    const slot = c => {
      const k = iso(c);
      let s = map.get(k);
      if (!s) { s = { key: k, cut: k, cents: 0, rows: [] }; map.set(k, s); }
      return s;
    };
    const openCut = cutOnOrAfter(today, cd);
    const openCutIso = iso(openCut);
    slot(openCut);

    const baseCut = cutOnOrBefore(addDays(start, -1), cd); // takipten önce kesilmiş son ekstre
    const openingC = toC(card.opening);
    if (openingC > 0) {
      const s = slot(baseCut);
      s.cents += openingC;
      s.rows.push({ label: 'Devreden ekstre borcu', cents: openingC, opening: true });
    }

    let paidC = 0;
    const inst = [];
    for (const t of txs) {
      if (t.cardId !== card.id) continue;
      if (t.date > todayIso) continue; // ileri tarihli işlem henüz borç değil
      if (t.kind === 'cardpay') { paidC += toC(t.amount); continue; }
      if (t.kind !== 'expense') continue;
      const n = Math.max(1, parseInt(t.inst) || 1);
      const A = toC(t.amount);
      let base = Math.floor(A / n);
      const fx = n > 1 && +t.instAmt > 0 ? toC(t.instAmt) : 0; // bankadaki gerçek aylık taksit: kalan fark ilk taksite gider
      if (fx > 0 && A - fx * (n - 1) > 0) base = fx;
      let c = cutOnOrAfter(parse(t.date), cd);
      let remCount = 0, remC = 0;
      for (let i = 0; i < n; i++) {
        const part = i === 0 ? A - base * (n - 1) : base; // fark (kuruş ya da bankanın yuvarlaması) ilk taksite eklenir
        if (c > baseCut) {
          const s = slot(c);
          s.cents += part;
          s.rows.push({ txId: t.id, date: t.date, catId: t.catId, note: t.note, cents: part, i: i + 1, n });
          if (c >= today) { remCount++; remC += part; }
        }
        c = nextCut(c, cd);
      }
      if (n > 1 && remCount > 0) {
        inst.push({ txId: t.id, note: t.note, catId: t.catId, date: t.date, n, monthly: base / 100, remCount, rem: remC / 100, no: n - remCount + 1 });
      }
    }

    (card.fixes || []).forEach(f => { // bankayla eşitleme: faiz / fark, ilgili ekstreye yazılır
      const c = toC(f.amount); if (!c || !f.cut) return;
      const s = slot(parse(f.cut)); s.cents += c; s.rows.push({ label: 'Faiz / bankayla eşitleme', cents: c, fix: true });
    });
    const list = [...map.values()].sort((a, b) => (a.cut < b.cut ? -1 : 1));
    const minPct = card.minPct == null ? 20 : +card.minPct;
    let pool = paidC, totalC = 0;
    for (const s of list) {
      totalC += s.cents;
      const al = Math.min(pool, s.cents);
      pool -= al;
      s.status = s.cut < todayIso ? 'closed' : (s.cut === openCutIso ? 'open' : 'future');
      s.due = iso(dueAfter(parse(s.cut), dd));
      const remC = s.cents - al;
      s.amount = s.cents / 100;
      s.paid = al / 100;
      s.rem = remC / 100;
      let minC = s.status === 'closed' ? Math.max(0, Math.min(remC, Math.round(s.cents * minPct / 100) - al)) : 0;
      if (card.openMinPaid && s.rows.length && s.rows[0].opening) minC = 0; // takibe başlarken girilen borcun asgarisi zaten ödenmiş
      s.min = minC / 100;
      s.overdue = s.status === 'closed' && minC > 0 && s.due < todayIso;
    }
    const adjC = toC(card.adj || 0); // bankayla eşitleme farkı (+/−)
    const debtC = Math.max(0, totalC - paidC + adjC);
    const closed = list.filter(s => s.status === 'closed');
    const closedUnpaid = closed.filter(s => s.rem > 0.004);
    const open = list.find(s => s.status === 'open');
    const future = list.filter(s => s.status === 'future');
    return {
      list, closed, closedUnpaid, open, future, inst,
      lastClosed: closed.length ? closed[closed.length - 1] : null,
      debt: debtC / 100,
      adj: adjC / 100,
      credit: Math.max(0, paidC - totalC - adjC) / 100,
      limit: +card.limit || 0,
      available: (toC(card.limit) - debtC) / 100,
      futureTotal: future.reduce((a, s) => a + s.cents, 0) / 100,
    };
  }

  /* ---------- Hesap bakiyeleri ---------- */
  const balances = (S, todayIn) => keep(S, S.txs, todayIn, () => balanceCalc(S, todayIn));
  function balanceCalc(S, todayIn) {
    const todayIso = iso(midnight(todayIn));
    const b = {};
    const debts = {};
    S.accounts.forEach(a => { b[a.id] = +a.opening || 0; });
    S.debts.forEach(d => { debts[d.id] = d; });
    for (const t of S.txs) {
      if (t.date > todayIso) continue;
      const amt = +t.amount || 0;
      if (t.kind === 'expense') { if (t.accountId in b) b[t.accountId] -= amt; }
      else if (t.kind === 'income') { if (t.accountId in b) b[t.accountId] += amt; }
      else if (t.kind === 'transfer') {
        if (t.accountId in b) b[t.accountId] -= amt;
        if (t.toId in b) b[t.toId] += (t.amountTo != null && t.amountTo !== '' ? +t.amountTo : amt);
      } else if (t.kind === 'cardpay') { if (t.accountId in b) b[t.accountId] -= amt; }
      else if (t.kind === 'debtpay') {
        const d = debts[t.debtId];
        if (t.accountId in b) b[t.accountId] += (d && d.dir === 'alacak') ? amt : -amt;
      }
    }
    return b;
  }

  /* ---------- Borçlar ---------- */
  const debtView = (d, txs, todayIn) => keep(d, txs, todayIn, () => debtCalc(d, txs, todayIn));
  function debtCalc(d, txs, todayIn) {
    const todayIso = iso(midnight(todayIn));
    const pays = txs.filter(t => t.kind === 'debtpay' && t.debtId === d.id && t.date <= todayIso);
    const paid = pays.reduce((a, t) => a + (+t.amount || 0), 0);
    if (d.kind === 'loan') {
      const n = parseInt(d.n) || 0, monthly = +d.monthly || 0;
      const p0 = Math.min(n, Math.max(0, parseInt(d.paid0) || 0));
      const paidSet = new Set(), byNo = {};
      for (let i = 1; i <= p0; i++) paidSet.add(i);
      const ordered = pays.slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
      // Taksit numarası kaydedilmiş ödemeler önce; numarasız (eski) ödemeler sıradaki ilk ödenmemişe yazılır
      ordered.forEach(t => { const k = parseInt(t.inst) || 0; if (k >= 1 && k <= n) { paidSet.add(k); byNo[k] = t.id; } });
      ordered.forEach(t => {
        if (parseInt(t.inst) > 0) return;
        let k = 1; while (paidSet.has(k)) k++;
        if (k <= n) { paidSet.add(k); byNo[k] = t.id; }
      });
      const base = d.next0 ? parse(d.next0) : midnight(todayIn); // next0: (ödenmiş taksit + 1). taksitin vadesi
      const sched = [];
      for (let k = 1; k <= n; k++) {
        sched.push({ no: k, due: iso(addMonths(base, k - (p0 + 1))), paid: paidSet.has(k), txId: byNo[k] || null, amount: monthly });
      }
      const cnt = paidSet.size, left = n - cnt;
      const nextU = sched.find(x => !x.paid);
      return { kind: 'loan', n, cnt, left, monthly, remaining: left * monthly, total: n * monthly, nextDue: nextU ? nextU.due : null, done: left === 0, sched };
    }
    const remaining = Math.max(0, (+d.amount || 0) - paid);
    return { kind: 'person', paid, remaining, total: +d.amount || 0, nextDue: d.due || null, done: remaining < 0.005 };
  }

  function netWorth(S, todayIn) {
    const bal = balances(S, todayIn);
    let assets = 0, liab = 0;
    S.accounts.forEach(a => { if ((a.asset || 'TRY') === 'TRY') assets += bal[a.id] || 0; }); // yalnızca TL hesaplar
    S.debts.forEach(d => {
      const v = debtView(d, S.txs, todayIn);
      if (d.dir === 'alacak') assets += v.remaining; else liab += v.remaining;
    });
    S.cards.forEach(c => { liab += cardView(c, S.txs, todayIn).debt; });
    return { assets, liab, net: assets - liab, bal };
  }

  /* Gider parçaları: taksitli kart alışverişi her ay kendi taksitiyle sayılır (TL). */
  function expParts(S, t, acc, noInst) {
    const n = Math.max(1, parseInt(t.inst) || 1);
    if (noInst && t.nb) return []; // "bütçeye sayma" işaretli (örn. aileye gönderilen para)
    if (noInst && t.cardId && n > 1) return []; // bütçe: taksitli alışverişler zaten ödeniyor, sayılmaz
    if (t.cardId && n > 1) {
      const A = Math.round((+t.amount || 0) * 100);
      let base = Math.floor(A / n);
      const fx = +t.instAmt > 0 ? Math.round(+t.instAmt * 100) : 0;
      if (fx > 0 && A - fx * (n - 1) > 0) base = fx;
      const d0 = parse(t.date), out = [];
      for (let i = 0; i < n; i++) {
        const dd = new Date(d0.getFullYear(), d0.getMonth() + i, 1);
        dd.setDate(Math.min(d0.getDate(), new Date(dd.getFullYear(), dd.getMonth() + 1, 0).getDate()));
        out.push({ date: iso(dd), v: (i === 0 ? A - base * (n - 1) : base) / 100 });
      }
      return out;
    }
    const asset = t.cardId ? 'TRY' : ((acc[t.accountId] || {}).asset || 'TRY');
    return [{ date: t.date, v: (+t.amount || 0) * priceOf(S.prices, asset) }];
  }

  /* ---------- Aralık özeti (TL) ---------- */
  function summarize(S, from, to, noInst) {
    const acc = {};
    S.accounts.forEach(a => { acc[a.id] = a; });
    let inc = 0, exp = 0;
    const byCat = {}, incByCat = {};
    for (const t of S.txs) {
      const k = t.catId || 'diger';
      if (t.kind === 'expense') {
        if (!noInst && t.np) continue; // "pastaya sayma" işaretli: gider toplamı ve pastada yok
        expParts(S, t, acc, noInst).forEach(p => { if (p.date >= from && p.date <= to) { exp += p.v; byCat[k] = (byCat[k] || 0) + p.v; } });
      } else if (t.kind === 'income') {
        if (t.date < from || t.date > to) continue;
        const v = (+t.amount || 0) * priceOf(S.prices, (acc[t.accountId] || {}).asset || 'TRY');
        inc += v; incByCat[k] = (incByCat[k] || 0) + v;
      }
    }
    return { inc, exp, net: inc - exp, byCat, incByCat };
  }

  /* Pasta/kategori listesi için: aralığa düşen gider parçaları (taksitli alışverişin o ayki taksiti dahil). summarize ile aynı kuralı kullanır. */
  function spendRows(S, from, to) {
    const acc = {}; S.accounts.forEach(a => { acc[a.id] = a; });
    const out = [];
    S.txs.forEach(t => {
      if (t.kind !== 'expense' || t.np) return;
      const parts = expParts(S, t, acc, false), multi = t.cardId && (parseInt(t.inst) || 1) > 1;
      parts.forEach((p, i) => { if (p.date >= from && p.date <= to) out.push({ tx: t, date: p.date, v: p.v, i: i + 1, n: parts.length, multi: !!multi }); });
    });
    return out;
  }

  /* Bütçe sekmesi: bir kategorinin aralıktaki hareketleri. summarize(S, from, to, true) ile aynı kural (taksitli kart alışverişi ve "bütçeye sayma" dışarıda). */
  function catRows(S, from, to, catId, kind) {
    const acc = {}; S.accounts.forEach(a => { acc[a.id] = a; });
    const out = [];
    S.txs.forEach(t => {
      if ((t.catId || 'diger') !== catId) return;
      if (kind === 'income') {
        if (t.kind !== 'income' || t.date < from || t.date > to) return;
        out.push({ tx: t, date: t.date, v: (+t.amount || 0) * priceOf(S.prices, (acc[t.accountId] || {}).asset || 'TRY') });
      } else if (t.kind === 'expense') {
        expParts(S, t, acc, true).forEach(p => { if (p.date >= from && p.date <= to) out.push({ tx: t, date: p.date, v: p.v }); });
      }
    });
    return out;
  }

  function upcoming(S, todayIn, horizon) {
    const t = iso(midnight(todayIn));
    const lim = iso(addDays(midnight(todayIn), horizon == null ? 45 : horizon));
    const out = [];
    S.cards.forEach(c => {
      cardView(c, S.txs, todayIn).closedUnpaid.forEach(s => {
        if (s.due < t && s.min <= 0) return;
        out.push({ date: s.due, title: c.name + ' ekstresi', amount: s.rem, min: s.min, overdue: s.overdue, kind: 'card', cardId: c.id });
      });
    });
    S.debts.forEach(d => {
      if (d.dir === 'alacak') return;
      const v = debtView(d, S.txs, todayIn);
      if (v.done || !v.nextDue) return;
      out.push({ date: v.nextDue, title: d.name, amount: d.kind === 'loan' ? v.monthly : v.remaining, overdue: v.nextDue < t, kind: 'debt', debtId: d.id });
    });
    return out.filter(x => x.date <= lim).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }


  /* ---------- Önümüzdeki 12 ay ödeme yükü ----------
     Ay = paranın çıkacağı ay (kartta son ödeme günü, kredide taksit vadesi). Geçmiş vadeli ve hâlâ ödenmemiş tutar bu aya yazılır.
     Her ay için: tam tutar (all) ve zorunlu en az tutar (min). Asgarisi ödenmiş bir ekstrenin kalanı "isteğe bağlı" sayılır. */
  function yukPlani(S, todayIn, months) {
    const N = months || 12, t = midnight(todayIn), todayIso = iso(t);
    const curKey = todayIso.slice(0, 7);
    const mk = i => { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); return { key: iso(d).slice(0, 7), y: d.getFullYear(), m: d.getMonth(), cardInst: 0, cardOther: 0, loan: 0, person: 0, all: 0, min: 0, items: [] }; };
    const ms = []; for (let i = 0; i < N; i++) ms.push(mk(i));
    const byKey = {}; ms.forEach(x => { byKey[x.key] = x; });
    const at = dueIso => { const k = dueIso.slice(0, 7); if (k < curKey) return { m: byKey[curKey], late: dueIso < todayIso }; return { m: byKey[k], late: false }; };
    const r2 = v => Math.round(v * 100) / 100;
    S.cards.forEach(c => {
      const v = cardView(c, S.txs, todayIn), pct = c.minPct == null ? 20 : +c.minPct;
      // Bu ekstrenin asgarisi ödenmiş ve kalan borç varsa: kalan, bir sonraki (açık) ekstreye devreder
      const carriedSlots = v.list.filter(s => s.status === 'closed' && s.rem > 0.004 && s.min <= 0.004);
      const carried = r2(carriedSlots.reduce((q, s) => q + s.rem, 0));
      const target = v.open || null;
      v.list.forEach(s => {
        if (!(s.rem > 0.004)) return;
        if (carriedSlots.indexOf(s) >= 0 && target) return; // devredenler hedef ekstrede toplanır
        const a = at(s.due); if (!a.m) return;
        const instC = s.rows.reduce((q, r) => q + (r.n > 1 ? r.cents : 0), 0), frac = s.cents ? s.rem / s.amount : 0;
        let inst = r2(instC / 100 * frac), other = r2(s.rem - inst), amount = s.rem, car = 0;
        if (target && s === target && carried > 0) { car = carried; amount = r2(s.rem + carried); other = r2(other + carried); }
        const mn = s.status === 'closed' ? s.min : r2(amount * pct / 100);
        a.m.cardInst += inst; a.m.cardOther += other; a.m.all += amount; a.m.min += mn;
        a.m.items.push({ kind: 'card', cardId: c.id, title: c.name + ' ekstresi', cut: s.cut, due: s.due, amount, inst, carried: car, min: mn, late: a.late && s.overdue, carry: a.late && !s.overdue, status: s.status });
      });
      if (carried > 0 && target && !(target.rem > 0.004)) { // hedef ekstre boşsa devreden tek başına yazılır
        const a = at(target.due);
        if (a.m) { const mn = r2(carried * pct / 100); a.m.cardOther += carried; a.m.all += carried; a.m.min += mn; a.m.items.push({ kind: 'card', cardId: c.id, title: c.name + ' ekstresi', cut: target.cut, due: target.due, amount: carried, inst: 0, carried, min: mn, late: false, carry: false, status: target.status }); }
      }
    });
    S.debts.forEach(d => {
      if (d.dir === 'alacak') return;
      const v = debtView(d, S.txs, todayIn);
      if (v.done) return;
      if (d.kind === 'loan') {
        v.sched.forEach(x => {
          if (x.paid) return;
          const a = at(x.due); if (!a.m) return;
          a.m.loan += x.amount; a.m.all += x.amount; a.m.min += x.amount;
          a.m.items.push({ kind: 'loan', debtId: d.id, title: d.name, no: x.no, n: v.n, due: x.due, amount: x.amount, min: x.amount, late: a.late });
        });
      } else if (d.due) {
        const a = at(d.due); if (!a.m) return;
        a.m.person += v.remaining; a.m.all += v.remaining; a.m.min += v.remaining;
        a.m.items.push({ kind: 'person', debtId: d.id, title: d.name, due: d.due, amount: v.remaining, min: v.remaining, late: a.late });
      }
    });
    const noDate = S.debts.filter(d => d.dir !== 'alacak' && d.kind !== 'loan' && !d.due).reduce((q, d) => q + debtView(d, S.txs, todayIn).remaining, 0);
    ms.forEach(x => { x.cardInst = r2(x.cardInst); x.cardOther = r2(x.cardOther); x.all = r2(x.all); x.min = r2(Math.min(x.min, x.all)); x.fixed = r2(x.loan + x.cardInst); x.items.sort((p, q) => q.amount - p.amount); });
    // Yükün düştüğü ilk ay (kredi + kart taksitleri üzerinden)
    let drop = null;
    for (let i = 1; i < ms.length; i++) {
      const d = ms[i - 1].fixed - ms[i].fixed;
      if (d >= Math.max(300, ms[0].fixed * 0.05)) { drop = { i, amount: r2(d) }; break; }
    }
    return { months: ms, total: r2(ms.reduce((q, x) => q + x.all, 0)), minTotal: r2(ms.reduce((q, x) => q + x.min, 0)), drop, noDate: r2(noDate) };
  }

  /* ---------- Giriş ayrıştırma ---------- */
  function parseAmount(s) {
    s = String(s == null ? '' : s).trim().replace(/\s/g, '').replace(/[₺$€]/g, '');
    if (!s) return NaN;
    if (s.includes(',') && s.includes('.')) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (s.includes(',')) s = s.replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const v = Number(s);
    return isFinite(v) ? v : NaN;
  }


  /* ---------- Yazarak hızlı giriş: "market 250", "dün 120 benzin", "maaş 38000" ---------- */
  const TRL = x => String(x).toLocaleLowerCase('tr');
  const KW = {
    market: 'market bakkal manav kasap migros bim a101 şok carrefour pazar süt ekmek',
    yeme: 'yemek restoran restaurant kafe cafe kahve çay döner lokanta yemeksepeti getir öğle akşam kahvaltı pizza burger tatlı dışarıda',
    fatura: 'fatura elektrik su doğalgaz gaz internet telefon aidat',
    ulasim: 'benzin yakıt mazot otobüs metro taksi otopark akbil ulaşım köprü hgs ogs dolum bilet',
    konut: 'kira ev tadilat mobilya',
    saglik: 'eczane ilaç doktor hastane sağlık diş muayene',
    giyim: 'giyim kıyafet ayakkabı pantolon tişört mont elbise',
    eglence: 'sinema eğlence oyun konser bar tiyatro',
    abonelik: 'netflix spotify youtube abonelik abone icloud disney',
    egitim: 'kurs okul kitap eğitim ders',
    maas: 'maaş mesai',
    ek: 'prim ikramiye freelance harçlık satış tahsilat iade faiz',
  };
  const INC_PHRASES = ['kira geliri', 'ek gelir', 'gelir'];
  const hasWord = (t, w) => new RegExp('(^|[^\\p{L}\\d])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'u').test(t);
  function parseQuick(text, ctx) {
    const orig = String(text || '').trim();
    let t = TRL(orig);
    const out = { kind: 'expense', amount: '', cat: '', date: iso(midnight(ctx.today)), inst: '1', src: '', note: '' };
    let m = t.match(/(\d+)\s*taksit/u);
    if (m) { out.inst = String(Math.min(60, Math.max(1, +m[1]))); t = t.replace(m[0], ' '); }
    if (/(^|[^\p{L}])evvelsi gün|önceki gün/u.test(t)) { out.date = iso(addDays(ctx.today, -2)); t = t.replace(/evvelsi gün|önceki gün/u, ' '); }
    else if ((m = t.match(/(\d+)\s*gün önce/u))) { out.date = iso(addDays(ctx.today, -(+m[1]))); t = t.replace(m[0], ' '); }
    else if (hasWord(t, 'dün')) { out.date = iso(addDays(ctx.today, -1)); t = t.replace(/dün/u, ' '); }
    else if (hasWord(t, 'bugün')) t = t.replace(/bugün/u, ' ');
    const nums = [];
    const re = /(?<![\p{L}\d])(\d[\d.,]*)(\s*bin)?/gu;
    while ((m = re.exec(t))) {
      let tok = m[1].replace(/[.,]+$/, ''), v = parseAmount(tok);
      if (isNaN(v)) continue;
      if (m[2]) v *= 1000;
      nums.push({ v, raw: m[0] });
    }
    if (nums.length) { const n = nums[nums.length - 1]; out.amount = n.v; t = t.replace(n.raw, ' '); }
    // tür
    const catsAll = ctx.cats || [];
    if (t.startsWith('+') || INC_PHRASES.some(p => hasWord(t, p)) || KW.maas.split(' ').concat(KW.ek.split(' ')).some(w => hasWord(t, w))) out.kind = 'income';
    const pool = catsAll.filter(c => c.kind === (out.kind === 'income' ? 'inc' : 'exp'));
    let best = null;
    pool.forEach(c => {
      if (best) return;
      const kws = (KW[c.id] || '').split(' ').filter(Boolean);
      TRL(c.name).split(/[^\p{L}]+/u).filter(w => w.length >= 4).forEach(w => kws.push(w.slice(0, Math.max(4, w.length - 2))));
      if (kws.some(w => hasWord(t, w))) best = c;
    });
    if (best) out.cat = best.id;
    // hesap / kart
    const named = [];
    (ctx.accounts || []).forEach(a => named.push({ v: 'a:' + a.id, n: TRL(a.name), cash: a.type === 'cash' }));
    (ctx.cards || []).forEach(c => named.push({ v: 'c:' + c.id, n: TRL(c.name) }));
    let hit = named.find(x => x.n.length >= 2 && t.includes(x.n));
    if (!hit && hasWord(t, 'nakit')) hit = named.find(x => x.cash);
    if (!hit && /kart/u.test(t) && (ctx.cards || []).length) hit = named.find(x => x.v[0] === 'c');
    if (hit && !(out.kind === 'income' && hit.v[0] === 'c')) out.src = hit.v;
    out.note = orig.replace(/\d+\s*taksit(le)?/giu, '').replace(/(^|\s)(evvelsi gün|önceki gün|\d+\s*gün önce|dün|bugün)(?=\s|$)/giu, ' ').replace(/(^|\s)[+]?\d[\d.,]*(\s*bin)?(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
    if (out.note) out.note = out.note.charAt(0).toLocaleUpperCase('tr') + out.note.slice(1);
    return out;
  }

  /* ---------- Hedefler ve bütçe tahmini ---------- */
  function goalView(g, S, todayIn, bal) {
    const t = midnight(todayIn), target = +g.target || 0;
    let saved = 0, accName = '';
    if (g.mode === 'acc') {
      const a = S.accounts.find(x => x.id === g.accId);
      if (a) { saved = Math.max(0, (bal[a.id] || 0) * priceOf(S.prices, a.asset)); accName = a.name; }
    } else saved = Math.max(0, +g.saved || 0);
    const remaining = Math.max(0, target - saved), pct = target ? Math.min(100, saved / target * 100) : 0;
    let monthly = null, daysLeft = null;
    if (g.due && remaining > 0) { daysLeft = Math.round((parse(g.due) - t) / 864e5); if (daysLeft > 0) monthly = remaining / Math.max(1, daysLeft / 30.4375); }
    return { saved, target, remaining, pct, done: target > 0 && saved >= target, monthly, daysLeft, accName };
  }
  /* Bu ayın hızına göre ay sonu tahmini. Ayın 7. gününden önce tahmin yok.
     Tek bir harcama kategorinin %60ından fazlasıysa (fatura gibi) hıza katılmaz, olduğu gibi eklenir. */

  /* Genel aylık bütçe: bugün, bu hafta ve ay sonuna kadar ne kadar kaldı.
     Nakit/hesap giderleri ve taksitsiz kart harcamaları sayılır; taksitli alışverişler bütçe dışıdır. Kart ve borç ödemeleri sayılmaz. */
  function monthBudget(S, todayIn) {
    const B = Math.max(0, +S.budget || 0), t = midnight(todayIn), today = iso(t);
    const sd = Math.min(28, Math.max(1, parseInt(S.budgetDay) || 1));
    // dönem: her ayın sd. gününden sonraki ayın sd-1. gününe kadar (sd=1: takvim ayı)
    const ps = t.getDate() >= sd ? new Date(t.getFullYear(), t.getMonth(), sd) : new Date(t.getFullYear(), t.getMonth() - 1, sd);
    const pe = new Date(ps.getFullYear(), ps.getMonth() + 1, sd - 1);
    const first = iso(ps), last = iso(pe), dim = Math.round((pe - ps) / 864e5) + 1, day = Math.round((t - ps) / 864e5) + 1;
    const acc = {}; S.accounts.forEach(a => { acc[a.id] = a; });
    let before = 0, todaySp = 0;
    const add = (d, v) => { if (d === today) todaySp += v; else before += v; };
    S.txs.forEach(x => {
      if (x.kind !== 'expense') return;
      expParts(S, x, acc, true).forEach(p => { if (p.date >= first && p.date <= last) add(p.date, p.v); });
    });
    const r2 = v => Math.round(v * 100) / 100;
    before = r2(before); todaySp = r2(todaySp);
    const spent = r2(before + todaySp), remDays = dim - day + 1;
    const monthLeft = r2(B - spent);
    const dailyRate = B > 0 ? r2(Math.max(0, (B - before) / remDays)) : 0;
    const todayLeft = r2(dailyRate - todaySp);
    const dow = (t.getDay() + 6) % 7, weekDays = Math.min(7 - dow, remDays);
    const weekLeft = r2(Math.min(dailyRate * weekDays - todaySp, monthLeft));
    const expected = r2(B * day / dim), diff = r2(spent - expected);
    const status = !B ? 'none' : spent > B ? 'over' : diff > B * 0.08 ? 'fast' : 'ok';
    return { set: B > 0, budget: B, startDay: sd, last, first, spent, before, todaySp, remDays, dim, day, monthLeft, dailyRate, todayLeft, weekDays, weekLeft, expected, diff, status, pct: B > 0 ? spent / B * 100 : 0, expPct: B > 0 ? expected / B * 100 : 0 };
  }

  /* "Eldeki her şey" bütçesi: TL hesap bakiyeleri (+ istenirse kartların kullanılabilir limiti), dönem sonuna kadar günlere bölünür.
     Yaklaşan ödemeler düşülmez; ödeme yapıldıkça bakiye/limit değişir ve hesap kendiliğinden güncellenir. */
  function poolBudget(S, todayIn, withCards) {
    const t = midnight(todayIn), today = iso(t);
    const sd = Math.min(28, Math.max(1, parseInt(S.budgetDay) || 1));
    const ps = t.getDate() >= sd ? new Date(t.getFullYear(), t.getMonth(), sd) : new Date(t.getFullYear(), t.getMonth() - 1, sd);
    const pe = new Date(ps.getFullYear(), ps.getMonth() + 1, sd - 1);
    const first = iso(ps), last = iso(pe), dim = Math.round((pe - ps) / 864e5) + 1, day = Math.round((t - ps) / 864e5) + 1, remDays = dim - day + 1;
    const bal = balances(S, todayIn), r2 = v => Math.round(v * 100) / 100;
    let cash = 0; S.accounts.forEach(a => { if ((a.asset || 'TRY') === 'TRY') cash += bal[a.id] || 0; });
    let cards = 0; S.cards.forEach(c => { cards += Math.max(0, cardView(c, S.txs, todayIn).available); });
    cash = r2(cash); cards = r2(cards);
    const pool = r2(cash + (withCards ? cards : 0));
    let todaySp = 0;
    S.txs.forEach(x => { if (x.kind === 'expense' && !x.nb && x.date === today && !(x.cardId && (parseInt(x.inst) || 1) > 1)) todaySp += +x.amount || 0; }); // taksitli alışverişler sayılmaz
    todaySp = r2(todaySp);
    const allow = r2(Math.max(0, (pool + todaySp) / remDays)), todayLeft = r2(allow - todaySp);
    const dow = (t.getDay() + 6) % 7, weekDays = Math.min(7 - dow, remDays);
    const weekLeft = r2(Math.min(allow * weekDays - todaySp, pool));
    return { withCards: !!withCards, cash, cards, pool, first, last, dim, day, remDays, allow, todaySp, todayLeft, weekDays, weekLeft };
  }

  function forecast(S, todayIn) {
    const t = midnight(todayIn), day = t.getDate(), dim = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    const from = iso(new Date(t.getFullYear(), t.getMonth(), 1)), to = iso(t);
    const acc = {}; S.accounts.forEach(a => { acc[a.id] = a; });
    const per = {};
    S.txs.forEach(x => {
      if (x.kind !== 'expense') return;
      expParts(S, x, acc, true).forEach(q => {
        if (q.date < from || q.date > to) return;
        const v = q.v, k = x.catId || 'diger', p = per[k] || (per[k] = { spent: 0, big: 0 });
        p.spent += v; if (v > p.big) p.big = v;
      });
    });
    const ready = day >= 7, items = {}; let total = 0, totalLimit = 0;
    S.cats.filter(c => c.kind === 'exp').forEach(c => {
      const p = per[c.id] || { spent: 0, big: 0 };
      const lumpUsed = p.big >= p.spent * 0.6 && p.spent !== p.big ? p.big : 0;
      const proj = ready ? lumpUsed + (p.spent - lumpUsed) / day * dim : p.spent;
      const lim = +c.limit || 0;
      items[c.id] = { spent: p.spent, proj, limit: lim, willExceed: ready && lim > 0 && p.spent <= lim && proj > lim * 1.0001, over: lim > 0 && p.spent > lim };
      total += proj; totalLimit += lim;
    });
    return { ready, day, dim, items, total, totalLimit };
  }

  /* ---------- Varsayılanlar ve örnek veri ---------- */
  const defaultPrices = () => ({ USD: 44.0, EUR: 51.5, GOLD: 6200, BTC: 3850000, ETH: 140000 });
  function defaultCats() {
    const e = (id, name) => ({ id, name, kind: 'exp', limit: 0 });
    const i = (id, name) => ({ id, name, kind: 'inc', limit: 0 });
    return [
      e('market', 'Market'), e('yeme', 'Yeme-içme'), e('fatura', 'Faturalar'), e('ulasim', 'Ulaşım ve yakıt'),
      e('konut', 'Kira ve konut'), e('saglik', 'Sağlık'), e('giyim', 'Giyim'), e('eglence', 'Eğlence'),
      e('abonelik', 'Abonelikler'), e('egitim', 'Eğitim'), e('diger', 'Diğer'),
      i('maas', 'Maaş'), i('ek', 'Ek gelir'), i('gdiger', 'Diğer gelir'),
    ];
  }
  const empty = () => ({ accounts: [], cards: [], debts: [], goals: [], budget: 0, cats: defaultCats(), prices: defaultPrices(), txs: [] });

  /* Yedekten gelen veriyi denetle: bozuk kayıtlar ayıklanır, eksik bölümler varsayılanla tamamlanır. Sağlam veri aynen kalır. */
  function sane(d) {
    const objs = x => (Array.isArray(x) ? x.filter(y => y && typeof y === 'object' && !Array.isArray(y) && y.id != null && y.id !== '') : []);
    const day = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(parse(s)), num = v => v != null && v !== '' && isFinite(+v);
    const KIND = { expense: 1, income: 1, transfer: 1, cardpay: 1, debtpay: 1 };
    const o = Object.assign(empty(), d), all = Array.isArray(d.txs) ? d.txs : [];
    o.txs = objs(all).filter(t => KIND[t.kind] && day(t.date) && num(t.amount));
    o.accounts = objs(d.accounts); o.cards = objs(d.cards); o.debts = objs(d.debts); o.goals = objs(d.goals);
    o.accounts.concat(o.cards, o.debts, o.goals).forEach(x => { if (typeof x.name !== 'string') x.name = x.name == null ? 'Adsız' : String(x.name); });
    o.cards.forEach(c => { if (!day(c.start)) c.start = o.txs.reduce((m, t) => (t.cardId === c.id && t.date < m ? t.date : m), iso(new Date())); });
    const cats = objs(d.cats).filter(c => typeof c.name === 'string' && (c.kind === 'exp' || c.kind === 'inc'));
    o.cats = cats.length ? cats : defaultCats();
    if (!d.prices || typeof d.prices !== 'object') o.prices = defaultPrices();
    if (!num(o.budget)) o.budget = 0;
    return { data: o, dropped: all.length - o.txs.length };
  }

  function demo(todayIn) {
    const t = midnight(todayIn);
    const ago = n => iso(addDays(t, -n));
    const S = empty();
    const lim = { market: 9000, yeme: 4500, fatura: 3500, ulasim: 2800, eglence: 1800, giyim: 2500, abonelik: 700 };
    S.cats.forEach(c => { if (lim[c.id]) c.limit = lim[c.id]; });
    S.accounts = [
      { id: 'a1', name: 'Maaş hesabı', type: 'bank', asset: 'TRY', opening: 24850.4 },
      { id: 'a2', name: 'Cüzdandaki nakit', type: 'cash', asset: 'TRY', opening: 1350 },
    ];
    const dayOf = n => Math.min(28, addDays(t, n).getDate());
    S.cards = [
      { id: 'c1', name: 'Ana kart', bank: 'Banka A', limit: 75000, cutDay: dayOf(-5), dueDay: dayOf(9), minPct: 20, start: ago(33), opening: 5600 },
      { id: 'c2', name: 'Alışveriş kartı', bank: 'Banka B', limit: 40000, cutDay: dayOf(-12), dueDay: dayOf(2), minPct: 20, start: ago(33), opening: 0 },
    ];
    const next0 = new Date(t.getFullYear(), t.getMonth(), 20);
    S.debts = [
      { id: 'd1', kind: 'person', dir: 'borc', name: 'Ahmet', amount: 5000, due: ago(-12) },
      { id: 'd2', kind: 'person', dir: 'alacak', name: 'Mehmet', amount: 2500, due: '' },
      { id: 'd3', kind: 'loan', dir: 'borc', name: 'İhtiyaç kredisi', monthly: 4180.5, n: 24, paid0: 7, next0: iso(next0) },
    ];
    S.budget = 28000;
    S.goals = [
      { id: 'g1', name: 'Tatil fonu', target: 30000, mode: 'manual', saved: 12500, due: iso(new Date(t.getFullYear() + (t.getMonth() > 4 ? 1 : 0), 5, 15)) },
      { id: 'g2', name: 'Acil durum fonu', target: 60000, mode: 'acc', accId: 'a1', saved: 0, due: '' },
    ];
    let k = 0;
    const tx = o => { S.txs.push(Object.assign({ id: 'dm' + (++k) }, o)); };
    const y = t.getFullYear(), m = t.getMonth();
    tx({ kind: 'income', date: iso(new Date(y, m, 1)), amount: 38500, accountId: 'a1', catId: 'maas', note: 'Maaş' });
    tx({ kind: 'income', date: iso(new Date(y, m - 1, 1)), amount: 38500, accountId: 'a1', catId: 'maas', note: 'Maaş' });
    tx({ kind: 'expense', date: ago(1), amount: 642.9, accountId: 'a1', catId: 'market', note: 'Haftalık market' });
    tx({ kind: 'expense', date: ago(2), amount: 215, accountId: 'a2', catId: 'yeme', note: 'Öğle yemeği' });
    tx({ kind: 'expense', date: ago(3), amount: 1850, cardId: 'c1', catId: 'giyim', note: 'Mont', inst: 1 });
    tx({ kind: 'expense', date: ago(4), amount: 780, cardId: 'c1', catId: 'ulasim', note: 'Yakıt', inst: 1 });
    tx({ kind: 'expense', date: ago(5), amount: 389.99, cardId: 'c2', catId: 'abonelik', note: 'Dijital abonelikler', inst: 1 });
    tx({ kind: 'cardpay', date: ago(24), amount: 5600, cardId: 'c1', accountId: 'a1', note: 'Kart ödemesi' });
    tx({ kind: 'expense', date: ago(8), amount: 1240, accountId: 'a1', catId: 'fatura', note: 'Elektrik ve doğalgaz' });
    tx({ kind: 'expense', date: ago(9), amount: 1150, cardId: 'c2', catId: 'market', note: 'Market', inst: 1 });
    tx({ kind: 'expense', date: ago(11), amount: 560, cardId: 'c1', catId: 'eglence', note: 'Sinema ve yemek', inst: 1 });
    tx({ kind: 'transfer', date: ago(13), amount: 2000, accountId: 'a1', toId: 'a2', note: 'Nakit çekimi' });
    tx({ kind: 'expense', date: ago(15), amount: 18000, cardId: 'c1', catId: 'diger', note: 'Telefon', inst: 6 });
    tx({ kind: 'expense', date: ago(17), amount: 930, accountId: 'a1', catId: 'market', note: 'Market' });
    tx({ kind: 'expense', date: ago(19), amount: 2450, cardId: 'c2', catId: 'saglik', note: 'Diş kontrolü', inst: 3 });
    tx({ kind: 'expense', date: ago(24), amount: 410, accountId: 'a2', catId: 'ulasim', note: 'Toplu taşıma' });
    tx({ kind: 'expense', date: ago(27), amount: 1380, accountId: 'a1', catId: 'yeme', note: 'Dışarıda yemek' });
    tx({ kind: 'income', date: ago(22), amount: 2750, accountId: 'a1', catId: 'ek', note: 'Ek iş' });
    return S;
  }

  root.WL = {
    pad, iso, parse, midnight, toC, addDays, addMonths, monthsTouched, cutOf, cutOnOrAfter, cutOnOrBefore, nextCut, dueAfter,
    PRICE_KEYS, priceOf, cardView, balances, debtView, netWorth, summarize, spendRows, catRows, upcoming, yukPlani, parseAmount, parseQuick, goalView, forecast, monthBudget, poolBudget, defaultPrices, defaultCats, empty, demo, once, sane,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.WL;
})(typeof window !== 'undefined' ? window : globalThis);
