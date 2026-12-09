'use strict';

/* ---------- Jalali calendar (jalaali algorithm), dates kept as day numbers ---------- */
const div = (a, b) => ~~(a / b);
const mod = (a, b) => a - ~~(a / b) * b;
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
function jalCal(jy) {
  const gy = jy + 621;
  let leapJ = -14, jp = BREAKS[0], jump = 0;
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ += div(jump, 33) * 8 + div(mod(jump, 33), 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ += div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
  if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
  const march = 20 + leapJ - (div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150);
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
  let leap = mod(mod(n + 1, 33) - 1, 4);
  if (leap === -1) leap = 4;
  return { leap, gy, march };
}
const dayNum = (gy, gm, gd) => Date.UTC(gy, gm - 1, gd) / 864e5;
function fromJ(y, m, d) {
  const r = jalCal(y);
  return dayNum(r.gy, 3, r.march) + (m - 1) * 31 - div(m, 7) * (m - 7) + d - 1;
}
function toJ(n) {
  const gy = new Date(n * 864e5).getUTCFullYear();
  let y = gy - 621;
  const r = jalCal(y);
  let k = n - dayNum(gy, 3, r.march);
  if (k >= 0) {
    if (k <= 185) return { y, m: 1 + div(k, 31), d: mod(k, 31) + 1 };
    k -= 186;
  } else {
    y -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  return { y, m: 7 + div(k, 30), d: mod(k, 30) + 1 };
}
const monthLen = (y, m) => (m <= 6 ? 31 : m <= 11 ? 30 : jalCal(y).leap === 0 ? 30 : 29);
function shiftMonth(y, m, by) {
  const t = y * 12 + (m - 1) + by;
  return { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 + 1 };
}
function addMonths(n, by) {
  const j = toJ(n);
  const t = shiftMonth(j.y, j.m, by);
  return fromJ(t.y, t.m, Math.min(j.d, monthLen(t.y, t.m)));
}
const now = new Date();
const TODAY = dayNum(now.getFullYear(), now.getMonth() + 1, now.getDate());
const TJ = toJ(TODAY);
const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const WEEKDAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
const weekday = (n) => new Date(n * 864e5).getUTCDay(); // 0 = Sunday

/* ---------- formatting ---------- */
const fa = (n) => Number(n).toLocaleString('fa-IR');
const faPlain = (n) => Number(n).toLocaleString('fa-IR', { useGrouping: false });
const money = (n) => `${fa(n)}<span class="unit">تومان</span>`;
function short(n) {
  const f = (v) => v.toLocaleString('fa-IR', { maximumFractionDigits: 1 });
  if (n >= 1e9) return `${f(n / 1e9)} میلیارد`;
  if (n >= 1e6) return `${f(n / 1e6)} م`;
  if (n >= 1e3) return `${f(n / 1e3)} هزار`;
  return f(n);
}
const dateText = (n, year) => {
  const j = toJ(n);
  return `${fa(j.d)} ${MONTHS[j.m - 1]}${year || j.y !== TJ.y ? ' ' + faPlain(j.y) : ''}`;
};
function relative(n) {
  const d = n - TODAY;
  if (d === 0) return 'امروز';
  if (d === 1) return 'فردا';
  if (d === -1) return 'دیروز';
  return d > 0 ? `${fa(d)} روز دیگر` : `${fa(-d)} روز گذشته`;
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const latinDigits = (s) => String(s)
  .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 1776)
  .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632);

/* ---------- icons ---------- */
const PATHS = {
  home: 'M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z',
  loans: 'M4 7h16v11H4zM4 11h16M7.5 15h3',
  renew: 'M19 8a8 8 0 0 0-14.5 2M5 16a8 8 0 0 0 14.5-2M19 3.5V8h-4.5M5 20.500V16h4.500',
  calendar: 'M5 6h14v14H5zM5 10.500h14M8.500 3.500V7M15.500 3.500V7',
  plus: 'M12 5v14M5 12h14',
  bell: 'M6.500 10a5.500 5.500 0 0 1 11 0c0 5 2 6 2 7h-15c0-1 2-2 2-7zM10 20a2.200 2.200 0 0 0 4 0',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M5.300 18.700 7 17M17 7l1.700-1.700',
  moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z',
  check: 'M5.500 12.500 10 17l8.500-9.500',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'M14.500 6 8.500 12l6 6',
  prev: 'M9.500 6l6 6-6 6',
  bank: 'M3.500 9.500 12 4.500l8.500 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16',
  bag: 'M6 8h12l1 12H5zM9 10V7a3 3 0 0 1 6 0v3',
  car: 'M5 16v-4l2-5h10l2 5v4zM5 12h14M7 16v2.500M17 16v2.500',
  people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17.500 14.500c2.300.6 3.500 2.500 3.500 5.500',
  dots: 'M6 12h.01M12 12h.01M18 12h.01',
  play: 'M5 5h14v14H5zM10 9l5 3-5 3z',
  wifi: 'M3.500 9.500a12 12 0 0 1 17 0M6.500 13a8 8 0 0 1 11 0M9.500 16.500a4 4 0 0 1 5 0M12 19.500h.01',
  shield: 'M12 3.500 19 6v6c0 4.500-3 7-7 8.500-4-1.500-7-4-7-8.500V6zM9 12l2 2 4-4',
  bolt: 'M13 3 5.500 13.500H11L10 21l8-11h-5.500z',
  dumbbell: 'M4 9v6M7 6.500v11M17 6.500v11M20 9v6M7 12h10',
  cloud: 'M7 18a4.500 4.500 0 0 1-.5-9A6 6 0 0 1 18 10.500 3.800 3.800 0 0 1 17 18z',
  building: 'M6 20V5h9v15M15 10h4v10M4 20h16M9 9h3M9 13h3',
};
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'dots' ? 3 : 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

/* ---------- domain ---------- */
const TYPES = {
  loan: { label: 'قسط', color: 'var(--loan)' },
  sub: { label: 'اشتراک', color: 'var(--sub)' },
  bill: { label: 'قبض و شارژ', color: 'var(--bill)' },
};
const CATS = {
  loan: { bank: ['وام بانکی', 'bank', 'var(--loan)'], shop: ['خرید قسطی', 'bag', 'var(--sub)'], car: ['خودرو', 'car', 'var(--bill)'], family: ['قرض‌الحسنه و دوستان', 'people', '#1f9c8a'], other: ['سایر', 'dots', '#8b928b'] },
  sub: { media: ['فیلم و موسیقی', 'play'], net: ['اینترنت', 'wifi'], cloud: ['نرم‌افزار و فضای ابری', 'cloud'], sport: ['باشگاه و کلاس', 'dumbbell'], insurance: ['بیمه', 'shield'], other: ['سایر', 'dots'] },
  bill: { utility: ['آب، برق، گاز', 'bolt'], phone: ['تلفن و موبایل', 'wifi'], building: ['شارژ ساختمان', 'building'], other: ['سایر', 'dots'] },
};
const EVERY = { 1: 'ماهانه', 3: 'سه‌ماهه', 6: 'شش‌ماهه', 12: 'سالانه' };
const catOf = (it) => CATS[it.type][it.cat] || CATS[it.type].other;

const dueDate = (it, i) => addMonths(it.anchor, (i - it.offset) * it.every);
const limit = (it) => (it.type === 'loan' ? it.count : 1200);
function occurrences(it, from, to) {
  const out = [];
  for (let i = 0; i < limit(it); i++) {
    const date = dueDate(it, i);
    if (date > to) break;
    if (date >= from) out.push({ it, i, date, paid: !!it.paid[i] });
  }
  return out;
}
const allOccurrences = (from, to) => state.items.flatMap((it) => occurrences(it, from, to)).sort((a, b) => a.date - b.date);
const nextUnpaid = (it) => {
  for (let i = 0; i < limit(it); i++) if (!it.paid[i]) return { it, i, date: dueDate(it, i), paid: false };
  return null;
};
const unpaidUpTo = (to) => allOccurrences(-Infinity, to).filter((o) => !o.paid);
const reminders = () => unpaidUpTo(TODAY + 30).filter((o) => o.date - TODAY <= o.it.remind);
const monthRange = (y, m) => [fromJ(y, m, 1), fromJ(y, m, monthLen(y, m))];
const sum = (list) => list.reduce((s, o) => s + o.it.amount, 0);
const paidCount = (it) => Object.keys(it.paid).length;

/* ---------- storage ---------- */
const KEY = 'moed.v1';
function sample() {
  const make = (id, type, title, cat, amount, inDays, extra = {}) => {
    const it = { id, type, title, cat, amount, anchor: TODAY + inDays, offset: 0, every: 1, count: null, remind: 3, paid: {}, ...extra };
    for (let i = 0; i < it.offset; i++) it.paid[i] = true;
    return it;
  };
  const items = [
    make('s1', 'loan', 'وام مسکن', 'bank', 8450000, 4, { count: 144, offset: 31, remind: 5 }),
    make('s2', 'loan', 'وام ازدواج', 'bank', 3125000, 12, { count: 60, offset: 22 }),
    make('s3', 'loan', 'لپ‌تاپ', 'shop', 4900000, 1, { count: 12, offset: 7 }),
    make('s4', 'loan', 'قسط خودرو', 'car', 11200000, 19, { count: 36, offset: 9 }),
    make('s5', 'loan', 'صندوق خانوادگی', 'family', 2000000, -2, { count: 20, offset: 13 }),
    make('s6', 'sub', 'اینترنت خانه', 'net', 459000, 2),
    make('s7', 'sub', 'فیلم و سریال', 'media', 189000, 9),
    make('s8', 'sub', 'بیمهٔ شخص ثالث', 'insurance', 9800000, 24, { every: 12, remind: 14 }),
    make('s9', 'sub', 'باشگاه', 'sport', 1500000, 15),
    make('s10', 'bill', 'شارژ ساختمان', 'building', 950000, 6),
    make('s11', 'bill', 'قبض موبایل', 'phone', 286000, 11),
  ];
  // two things already paid earlier this month, so the month card has a history to show
  [['p1', 'قبض برق', 'utility', 412000, -5], ['p2', 'قبض گاز', 'utility', 238000, -8]].forEach(([id, title, cat, amount, d]) => {
    if (toJ(TODAY + d).m === TJ.m) items.push(make(id, 'bill', title, cat, amount, d, { every: 1, paid: { 0: true } }));
  });
  return items;
}
let state;
try { state = JSON.parse(localStorage.getItem(KEY)); } catch { state = null; }
if (!state || !Array.isArray(state.items)) {
  state = { items: sample(), sample: true, theme: 'auto', notified: 0 };
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('ذخیره نشد؛ حافظهٔ مرورگر در دسترس نیست'); } };

/* ---------- views ---------- */
const $ = (s, root = document) => root.querySelector(s);
const view = $('#view');
const sheet = $('#sheet');
const ui = { tab: 'home', loanCat: 'all', renewType: 'all', cal: { y: TJ.y, m: TJ.m }, day: TODAY };

const chipIco = (it) => {
  const color = it.type === 'loan' ? catOf(it)[2] : TYPES[it.type].color;
  return `<span class="chip-ico" style="--c:${color}">${icon(catOf(it)[1])}</span>`;
};
function row(o, { pay = true, showDate = true } = {}) {
  const late = !o.paid && o.date < TODAY;
  const unit = o.it.type === 'loan' ? `قسط ${fa(o.i + 1)} از ${fa(o.it.count)}` : 'تومان';
  const when = o.paid ? `پرداخت شد · ${dateText(o.date)}` : showDate ? `${dateText(o.date)} · ${relative(o.date)}` : relative(o.date);
  return `<li class="row">
    ${chipIco(o.it)}
    <button class="row-body" data-act="detail" data-id="${o.it.id}">
      <b>${esc(o.it.title)}</b><small class="${late ? 'late' : ''}">${when}</small>
    </button>
    <div class="row-end"><b>${fa(o.it.amount)}</b><small>${unit}</small></div>
    ${pay ? `<button class="pay ${o.paid ? 'done' : ''}" data-act="pay" data-id="${o.it.id}" data-i="${o.i}" aria-pressed="${o.paid}" aria-label="${o.paid ? 'برگرداندن به پرداخت‌نشده' : 'پرداخت شد'}: ${esc(o.it.title)}">${icon('check', 18)}</button>` : ''}
  </li>`;
}
const list = (rows, empty) => rows.length ? `<ul class="list">${rows.join('')}</ul>` : `<p class="empty">${empty}</p>`;

let lastPct = 0;
function home() {
  const [a, b] = monthRange(TJ.y, TJ.m);
  const month = allOccurrences(a, b);
  const total = sum(month);
  const paid = sum(month.filter((o) => o.paid));
  const pct = total ? Math.round((paid / total) * 100) : 0;
  const C = 2 * Math.PI * 40;
  const rem = reminders();
  const remKeys = new Set(rem.map((o) => o.it.id + ':' + o.i));
  const soon = unpaidUpTo(TODAY + 30).filter((o) => !remKeys.has(o.it.id + ':' + o.i)).slice(0, 7);
  const future = Array.from({ length: 6 }, (_, k) => {
    const t = shiftMonth(TJ.y, TJ.m, k);
    return { ...t, total: sum(allOccurrences(...monthRange(t.y, t.m))) };
  });
  const max = Math.max(1, ...future.map((f) => f.total));

  view.innerHTML = `${state.sample ? '<div class="sample-note glass"><span>این‌ها اطلاعات نمونه‌اند.</span><button data-act="fresh">شروع با اطلاعات خودم</button></div>' : ''}<div class="grid two-col">
    <div class="col">
      <article class="card glass hero">
        <div class="hero-main">
          <div>
            <p class="label">هزینهٔ ${MONTHS[TJ.m - 1]}</p>
            <p class="amount-xl">${money(total)}</p>
            <p class="hero-sub pair"><span>مانده <b>${fa(total - paid)}</b></span><span>پرداخت‌شده <b>${fa(paid)}</b></span></p>
          </div>
          <div class="ring" role="img" aria-label="${fa(pct)} درصد پرداخت شده">
            <svg width="92" height="92" viewBox="0 0 92 92"><circle class="bg" cx="46" cy="46" r="40"/><circle class="fg" cx="46" cy="46" r="40" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - lastPct / 100)}" data-to="${C * (1 - pct / 100)}" ${pct || lastPct ? '' : 'style="opacity:0"'}/></svg>
            <span>${fa(pct)}٪<small>پرداخت‌شده</small></span>
          </div>
        </div>
        <div class="split">${Object.entries(TYPES).map(([k, t]) => `<div><span><i class="dot" style="--c:${t.color}"></i>${t.label}</span><b>${short(sum(month.filter((o) => o.it.type === k)))}</b></div>`).join('')}</div>
      </article>
      <article class="card glass">
        <div class="card-head"><h2>یادآوری‌ها</h2><small>${rem.length ? `${fa(rem.length)} مورد، ${short(sum(rem))} تومان` : ''}</small></div>
        ${list(rem.map((o) => row(o)), 'فعلاً چیزی سررسید نشده. خیالت راحت.')}
      </article>
    </div>
    <div class="col">
      <article class="card glass">
        <div class="card-head"><h2>شش ماه پیش رو</h2><small>تومان · م = میلیون</small></div>
        <div class="bars">${future.map((f) => `<button data-act="month" data-y="${f.y}" data-m="${f.m}" aria-label="${MONTHS[f.m - 1]}: ${fa(f.total)} تومان"><em>${short(f.total)}</em><i style="--h:${Math.round((f.total / max) * 105)}px"></i><span>${MONTHS[f.m - 1]}</span></button>`).join('')}</div>
      </article>
      <article class="card glass">
        <div class="card-head"><h2>پیش رو</h2><small>تا ۳۰ روز آینده</small></div>
        ${list(soon.map((o) => row(o, { pay: false })), 'تا یک ماه آینده سررسید دیگری نداری.')}
      </article>
    </div>
  </div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const fg = $('.ring .fg');
    if (fg) fg.style.strokeDashoffset = fg.dataset.to;
  }));
  lastPct = pct;
}

function loans() {
  const items = state.items.filter((it) => it.type === 'loan');
  const left = (it) => (it.count - paidCount(it)) * it.amount;
  const totalLeft = items.reduce((s, it) => s + left(it), 0);
  const active = items.filter((it) => left(it) > 0);
  const monthly = Math.round(active.reduce((s, it) => s + it.amount / it.every, 0));
  const end = active.length ? Math.max(...active.map((it) => dueDate(it, it.count - 1))) : null;
  const cats = Object.entries(CATS.loan)
    .map(([key, [label, , color]]) => ({ key, label, color, items: items.filter((it) => it.cat === key) }))
    .filter((c) => c.items.length);
  if (!cats.some((c) => c.key === ui.loanCat)) ui.loanCat = 'all';
  const shown = ui.loanCat === 'all' ? cats : cats.filter((c) => c.key === ui.loanCat);

  const card = (it) => {
    const n = paidCount(it);
    const nxt = nextUnpaid(it);
    return `<button class="card glass loan" data-act="detail" data-id="${it.id}">
      <span class="loan-top">${chipIco(it)}
        <span class="row-body"><b>${esc(it.title)}</b><small class="${nxt && nxt.date < TODAY ? 'late' : ''}">${nxt ? `${dateText(nxt.date)} · ${relative(nxt.date)}` : 'تسویه شد'}</small></span>
        <span class="row-end"><b>${fa(it.amount)}</b><small>${it.every === 1 ? 'تومان در ماه' : 'تومان، ' + EVERY[it.every]}</small></span>
      </span>
      <span class="progress"><i style="--w:${(n / it.count) * 100}%;--c:${catOf(it)[2]}"></i></span>
      <span class="loan-meta"><span><b>${fa(n)}</b> از ${fa(it.count)} قسط پرداخت شده</span><span>مانده <b>${short(left(it))}</b> تومان</span></span>
    </button>`;
  };

  view.innerHTML = items.length ? `<div class="col">
    <article class="card glass hero">
      <p class="label">مجموع بدهی باقی‌مانده</p>
      <p class="amount-xl">${money(totalLeft)}</p>
      <div class="stack" aria-hidden="true">${cats.map((c) => `<i style="--c:${c.color};flex:${c.items.reduce((s, it) => s + left(it), 0)} 1 0"></i>`).join('')}</div>
      <div class="split">
        <div><span>قسط ماهانه</span><b>${short(monthly)}</b></div>
        <div><span>وام‌های باز</span><b>${fa(active.length)} مورد</b></div>
        <div><span>آخرین قسط</span><b>${end ? `${MONTHS[toJ(end).m - 1]} ${faPlain(toJ(end).y)}` : 'تمام شد'}</b></div>
      </div>
    </article>
    <div class="chips" role="group" aria-label="دسته‌ها">
      <button data-act="loanCat" data-v="all" aria-pressed="${ui.loanCat === 'all'}">همه</button>
      ${cats.map((c) => `<button data-act="loanCat" data-v="${c.key}" aria-pressed="${ui.loanCat === c.key}"><i class="dot" style="--c:${c.color}"></i>${c.label}</button>`).join('')}
    </div>
    ${shown.map((c) => `
      <div class="group-head"><h2>${c.label}</h2><span>مانده ${short(c.items.reduce((s, it) => s + left(it), 0))} تومان</span></div>
      <div class="cards">${c.items.map(card).join('')}</div>`).join('')}
  </div>` : `<article class="card glass"><p class="empty">هنوز قسطی ثبت نکرده‌ای. با دکمهٔ + اولی را اضافه کن.</p></article>`;
}

function renew() {
  const items = state.items.filter((it) => it.type !== 'loan');
  const yearly = items.reduce((s, it) => s + it.amount * (12 / it.every), 0);
  const shown = items
    .filter((it) => ui.renewType === 'all' || it.type === ui.renewType)
    .map(nextUnpaid).filter(Boolean).sort((a, b) => a.date - b.date);
  view.innerHTML = `<div class="grid two-col">
    <div class="col">
      <article class="card glass hero">
        <p class="label">هزینهٔ سالانهٔ اشتراک‌ها و قبض‌ها</p>
        <p class="amount-xl">${money(yearly)}</p>
        <p class="hero-sub">به‌طور میانگین ماهی <b>${fa(Math.round(yearly / 12))}</b> تومان</p>
      </article>
      <div class="chips" role="group" aria-label="نوع">
        ${[['all', 'همه'], ['sub', 'اشتراک‌ها'], ['bill', 'قبض و شارژ']].map(([v, l]) => `<button data-act="renewType" data-v="${v}" aria-pressed="${ui.renewType === v}">${l}</button>`).join('')}
      </div>
    </div>
    <article class="card glass">
      <div class="card-head"><h2>تمدیدهای بعدی</h2><small>${fa(shown.length)} مورد</small></div>
      <ul class="list">${shown.map((o) => `<li class="row">
        ${chipIco(o.it)}
        <button class="row-body" data-act="detail" data-id="${o.it.id}"><b>${esc(o.it.title)}</b><small class="${o.date < TODAY ? 'late' : ''}">${dateText(o.date)} · ${EVERY[o.it.every]}</small></button>
        <div class="row-end"><b>${relative(o.date)}</b><small>${fa(o.it.amount)} تومان</small></div>
        <button class="pay" data-act="pay" data-id="${o.it.id}" data-i="${o.i}" aria-pressed="false" aria-label="تمدید و پرداخت شد: ${esc(o.it.title)}">${icon('check', 18)}</button>
      </li>`).join('') || '<li class="empty">موردی ثبت نشده.</li>'}</ul>
    </article>
  </div>`;
}

function calendar() {
  const { y, m } = ui.cal;
  const [a, b] = monthRange(y, m);
  if (ui.day < a || ui.day > b) ui.day = TODAY >= a && TODAY <= b ? TODAY : a;
  const month = allOccurrences(a, b);
  const lead = (weekday(a) + 1) % 7; // week starts on Saturday
  let cells = '<span></span>'.repeat(lead);
  for (let n = a; n <= b; n++) {
    const day = month.filter((o) => o.date === n);
    const colors = [...new Set(day.filter((o) => !o.paid).map((o) => TYPES[o.it.type].color))];
    if (day.length && !colors.length) colors.push('var(--muted)');
    cells += `<button class="${n === TODAY ? 'is-today' : ''}" data-act="day" data-v="${n}" aria-pressed="${n === ui.day}" aria-label="${dateText(n)}${day.length ? `، ${fa(day.length)} سررسید` : ''}">${fa(n - a + 1)}<span class="dots">${colors.map((c) => `<i style="--c:${c}"></i>`).join('')}</span></button>`;
  }
  const selected = month.filter((o) => o.date === ui.day);
  view.innerHTML = `<div class="grid two-col">
    <article class="card glass">
      <div class="cal-head">
        <button data-act="calMove" data-v="-1" aria-label="ماه قبل">${icon('prev')}</button>
        <h2>${MONTHS[m - 1]} ${faPlain(y)}</h2>
        <button data-act="calMove" data-v="1" aria-label="ماه بعد">${icon('next')}</button>
      </div>
      <div class="cal">${['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'].map((d) => `<span class="wd">${d}</span>`).join('')}${cells}</div>
      <div class="split">
        <div><span>جمع ماه</span><b>${short(sum(month))}</b></div>
        <div><span>پرداخت‌شده</span><b>${short(sum(month.filter((o) => o.paid)))}</b></div>
        <div><span>مانده</span><b>${short(sum(month.filter((o) => !o.paid)))}</b></div>
      </div>
    </article>
    <article class="card glass">
      <div class="card-head"><h2>${WEEKDAYS[weekday(ui.day)]}، ${dateText(ui.day)}</h2><small>${selected.length ? short(sum(selected)) + ' تومان' : ''}</small></div>
      ${list(selected.map((o) => row(o, { showDate: false })), 'در این روز سررسیدی نداری.')}
    </article>
  </div>`;
}

const VIEWS = {
  home: ['خانه', 'home', home],
  loans: ['قسط‌ها', 'loans', loans],
  renew: ['تمدیدها', 'renew', renew],
  calendar: ['تقویم', 'calendar', calendar],
};
function render() {
  const [label, , fn] = VIEWS[ui.tab];
  $('#title').textContent = ui.tab === 'home' ? 'این ماهِ تو' : label;
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === ui.tab ? 'page' : 'false'));
  fn();
  const n = reminders().length;
  $('#bellBtn').innerHTML = icon('bell') + (n ? `<span class="badge">${fa(n)}</span>` : '');
}

/* ---------- sheets ---------- */
function openSheet(title, body) {
  sheet.innerHTML = `<div class="sheet-head"><h2>${title}</h2><button class="icon-btn glass" data-act="close" aria-label="بستن">${icon('close')}</button></div>${body}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}

function detail(id) {
  const it = state.items.find((x) => x.id === id);
  if (!it) return sheet.close();
  const loan = it.type === 'loan';
  const nxt = nextUnpaid(it);
  const first = nxt ? nxt.i : it.count;
  const from = Math.max(0, first - 2);
  const to = Math.min(limit(it), loan ? it.count : from + 8);
  let rows = '';
  for (let i = from; i < to; i++) {
    const date = dueDate(it, i);
    const paid = !!it.paid[i];
    rows += `<li class="row"><div class="row-body"><b>${loan ? `قسط ${fa(i + 1)}` : dateText(date, true)}</b><small class="${!paid && date < TODAY ? 'late' : ''}">${loan ? dateText(date, true) + ' · ' : ''}${paid ? 'پرداخت شد' : relative(date)}</small></div>
      <button class="pay ${paid ? 'done' : ''}" data-act="pay" data-id="${it.id}" data-i="${i}" data-sheet="1" aria-pressed="${paid}" aria-label="پرداخت ${dateText(date)}">${icon('check', 18)}</button></li>`;
  }
  const left = loan ? (it.count - paidCount(it)) * it.amount : 0;
  openSheet(esc(it.title), `
    <div class="facts">
      <div><span>${loan ? 'مبلغ هر قسط' : 'مبلغ'}</span><b>${fa(it.amount)} تومان</b></div>
      <div><span>دسته</span><b>${catOf(it)[0]}</b></div>
      ${loan ? `<div><span>مانده</span><b>${fa(left)} تومان</b></div><div><span>تسویهٔ کامل</span><b>${dateText(dueDate(it, it.count - 1), true)}</b></div>`
        : `<div><span>دوره</span><b>${EVERY[it.every]}</b></div><div><span>یادآوری</span><b>${it.remind ? `${fa(it.remind)} روز قبل` : 'همان روز'}</b></div>`}
    </div>
    <ul class="list schedule">${rows}</ul>
    <button class="btn primary" data-act="edit" data-id="${it.id}">ویرایش</button>
    <button class="btn danger" data-act="remove" data-id="${it.id}">حذف</button>`);
  const current = sheet.querySelector('.schedule .pay:not(.done)');
  if (current) $('.schedule', sheet).scrollTop = Math.max(0, current.closest('li').offsetTop - current.closest('ul').offsetTop - 60);
}

let draft;
function form(it) {
  const nxt = it && (nextUnpaid(it) || { date: dueDate(it, it.count - 1) });
  draft = it
    ? { id: it.id, type: it.type, title: it.title, cat: it.cat, amount: it.amount, date: nxt.date, every: it.every, count: it.count || 12, done: paidCount(it), remind: it.remind }
    : { type: ui.tab === 'renew' ? 'sub' : 'loan', title: '', cat: '', amount: '', date: ui.tab === 'calendar' ? ui.day : TODAY + 7, every: 1, count: 12, done: 0, remind: 3 };
  drawForm();
}
const options = (entries, value) => entries.map(([v, l]) => `<option value="${v}" ${String(v) === String(value) ? 'selected' : ''}>${l}</option>`).join('');
function drawForm() {
  const j = toJ(draft.date);
  const loan = draft.type === 'loan';
  const years = Array.from({ length: 8 }, (_, k) => TJ.y - 2 + k);
  if (!years.includes(j.y)) years.push(j.y);
  openSheet(draft.id ? 'ویرایش' : 'مورد تازه', `
    ${draft.id ? '' : `<details class="paste"><summary>پیامک سررسید داری؟ همین‌جا بچسبان</summary>
      <textarea id="sms" placeholder="مثلاً: قسط وام شما به مبلغ ۳۲٬۵۰۰٬۰۰۰ ریال، سررسید ۱۴۰۵/۱۰/۰۵" aria-label="متن پیامک"></textarea>
      <button type="button" class="btn" data-act="parse">خواندن مبلغ و تاریخ</button><p class="hint" id="parseMsg">متن فقط روی همین دستگاه خوانده می‌شود.</p></details>`}
    <form id="form" novalidate>
      <div class="seg" role="group" aria-label="نوع">${Object.entries(TYPES).map(([k, t]) => `<button type="button" data-act="type" data-v="${k}" aria-pressed="${draft.type === k}">${t.label}</button>`).join('')}</div>
      <label class="field"><span>عنوان</span><input name="title" value="${esc(draft.title)}" placeholder="${loan ? 'مثلاً وام خودرو' : draft.type === 'sub' ? 'مثلاً اینترنت خانه' : 'مثلاً شارژ ساختمان'}" autocomplete="off" maxlength="60"></label>
      <div class="two">
        <label class="field"><span>مبلغ (تومان)</span><input name="amount" inputmode="numeric" value="${draft.amount ? fa(draft.amount) : ''}" placeholder="۰" autocomplete="off"></label>
        <label class="field"><span>دسته</span><select name="cat">${options(Object.entries(CATS[draft.type]).map(([k, v]) => [k, v[0]]), draft.cat)}</select></label>
      </div>
      <fieldset class="field"><legend>${loan ? 'سررسید قسط بعدی' : 'تاریخ تمدید بعدی'}</legend>
        <div class="date">
          <select name="d" aria-label="روز">${options(Array.from({ length: 31 }, (_, k) => [k + 1, fa(k + 1)]), j.d)}</select>
          <select name="m" aria-label="ماه">${options(MONTHS.map((n, k) => [k + 1, n]), j.m)}</select>
          <select name="y" aria-label="سال">${options(years.sort().map((v) => [v, faPlain(v)]), j.y)}</select>
        </div>
      </fieldset>
      ${loan ? `<div class="two">
        <label class="field"><span>تعداد کل قسط‌ها</span><input name="count" inputmode="numeric" value="${fa(draft.count)}"></label>
        <label class="field"><span>چند تا را داده‌ای؟</span><input name="done" inputmode="numeric" value="${fa(draft.done)}"></label>
      </div>` : ''}
      <div class="two">
        <label class="field"><span>تکرار</span><select name="every">${options(Object.entries(EVERY), draft.every)}</select></label>
        <label class="field"><span>یادآوری</span><select name="remind">${options([[0, 'همان روز'], [1, '۱ روز قبل'], [3, '۳ روز قبل'], [5, '۵ روز قبل'], [7, '۱ هفته قبل'], [14, '۲ هفته قبل']], draft.remind)}</select></label>
      </div>
      <p class="error" id="formError" role="alert"></p>
      <button class="btn primary" type="submit">ذخیره</button>
    </form>`);
}
const toNumber = (v) => Number(latinDigits(v).replace(/[^\d]/g, '')) || 0;
function readForm() {
  const f = $('#form', sheet);
  if (!f) return;
  const v = Object.fromEntries(new FormData(f));
  const y = Number(v.y), m = Number(v.m);
  Object.assign(draft, {
    title: v.title.trim(), amount: toNumber(v.amount), cat: v.cat,
    date: fromJ(y, m, Math.min(Number(v.d), monthLen(y, m))),
    every: Number(v.every), remind: Number(v.remind),
  });
  if ('count' in v) { draft.count = toNumber(v.count); draft.done = toNumber(v.done); }
}
function submit() {
  readForm();
  const err = (msg) => { $('#formError', sheet).textContent = msg; };
  const loan = draft.type === 'loan';
  if (!draft.title) return err('یک عنوان بنویس.');
  if (!draft.amount) return err('مبلغ را وارد کن.');
  if (loan && (draft.count < 1 || draft.count > 600)) return err('تعداد قسط‌ها باید بین ۱ تا ۶۰۰ باشد.');
  if (loan && draft.done > draft.count) return err('قسط‌های داده‌شده از کل قسط‌ها بیشتر است.');

  const old = state.items.find((x) => x.id === draft.id);
  const it = {
    id: draft.id || 'i' + Date.now().toString(36),
    type: draft.type, title: draft.title, cat: draft.cat, amount: draft.amount,
    every: draft.every, remind: draft.remind, count: loan ? draft.count : null,
  };
  const nxt = old && (nextUnpaid(old) || { date: dueDate(old, old.count - 1) });
  const sameSchedule = old && old.type === it.type && old.every === it.every && nxt.date === draft.date
    && (!loan || (old.count === it.count && paidCount(old) === draft.done));
  if (sameSchedule) Object.assign(it, { anchor: old.anchor, offset: old.offset, paid: old.paid });
  else {
    it.anchor = draft.date;
    it.offset = loan ? Math.min(draft.done, draft.count - 1) : 0;
    it.paid = {};
    if (loan) for (let i = 0; i < draft.done; i++) it.paid[i] = true;
  }
  if (old) state.items[state.items.indexOf(old)] = it;
  else state.items.push(it);
  save();
  sheet.close();
  if (!old) ui.tab = loan ? 'loans' : 'renew';
  ui.loanCat = ui.renewType = 'all';
  render();
  toast(old ? 'ذخیره شد' : `«${it.title}» اضافه شد`);
}

function parseSms(text) {
  const t = latinDigits(text).replace(/(\d)[,٬،](?=\d{3})/g, '$1').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
  const out = {};
  const money = t.match(/(\d{4,})\s*(ریال|تومان)/) || t.match(/مبلغ\D{0,8}?(\d{4,})/);
  if (money) out.amount = money[2] === 'تومان' ? Number(money[1]) : money[2] === 'ریال' || /ریال/.test(t) ? Math.round(money[1] / 10) : Number(money[1]);
  const valid = (y, m, d) => m >= 1 && m <= 12 && d >= 1 && d <= monthLen(y, m);
  const full = t.match(/(1[34]\d\d)[/.-](\d{1,2})[/.-](\d{1,2})/);
  const named = t.match(new RegExp(`(\\d{1,2})\\s*(${MONTHS.join('|')})`));
  if (full && valid(+full[1], +full[2], +full[3])) out.date = fromJ(+full[1], +full[2], +full[3]);
  else if (named) {
    const m = MONTHS.indexOf(named[2]) + 1;
    const y = m < TJ.m ? TJ.y + 1 : TJ.y;
    if (valid(y, m, +named[1])) out.date = fromJ(y, m, +named[1]);
  }
  if (/قسط|تسهیلات|وام/.test(t)) Object.assign(out, { type: 'loan', cat: 'bank', title: 'قسط وام' });
  else if (/قبض/.test(t)) Object.assign(out, { type: 'bill', cat: /همراه|موبایل|تلفن/.test(t) ? 'phone' : 'utility', title: /برق/.test(t) ? 'قبض برق' : /گاز/.test(t) ? 'قبض گاز' : /آب/.test(t) ? 'قبض آب' : 'قبض' });
  else if (/بیمه/.test(t)) Object.assign(out, { type: 'sub', cat: 'insurance', title: 'تمدید بیمه' });
  else if (/اینترنت/.test(t)) Object.assign(out, { type: 'sub', cat: 'net', title: 'اینترنت' });
  else if (/اشتراک|تمدید/.test(t)) Object.assign(out, { type: 'sub', cat: 'other', title: 'اشتراک' });
  return out;
}

function settings() {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const permText = { granted: 'اعلان مرورگر روشن است', denied: 'اعلان در تنظیمات مرورگر مسدود شده', default: 'روشن کردن اعلان مرورگر', unsupported: 'این مرورگر اعلان ندارد' }[perm];
  openSheet('یادآوری و تنظیمات', `
    <div class="block"><h3>ظاهر</h3>
      <div class="seg" role="group" aria-label="ظاهر">${[['light', 'روز'], ['dark', 'شب'], ['auto', 'خودکار']].map(([v, l]) => `<button type="button" data-act="setTheme" data-v="${v}" aria-pressed="${state.theme === v}">${l}</button>`).join('')}</div></div>
    <div class="block"><h3>تقویم گوشی</h3>
      <p class="note">سررسیدهای ۱۲ ماه آینده را با هشدار به تقویم گوشی اضافه کن تا وقتی اپ بسته است هم خبردار شوی.</p>
      <button class="btn primary" data-act="ics">${icon('calendar')} ساخت فایل تقویم</button></div>
    <div class="block"><h3>اعلان اپ</h3>
      <p class="note">هر روز اولین باری که اپ را باز کنی، سررسیدهای نزدیک اعلام می‌شوند.</p>
      <button class="btn" data-act="notify" ${perm === 'default' ? '' : 'disabled'}>${icon('bell')} ${permText}</button></div>
    <div class="block"><h3>اطلاعات تو</h3>
      <p class="note">همه‌چیز فقط روی همین دستگاه ذخیره می‌شود و جایی فرستاده نمی‌شود.${state.sample ? ' فعلاً داده‌ها نمونه‌اند.' : ''}</p>
      <button class="btn" data-act="export">گرفتن نسخهٔ پشتیبان</button>
      <button class="btn" data-act="import">بازیابی از پشتیبان</button>
      <input type="file" id="file" accept="application/json,.json" hidden>
      <button class="btn danger" data-act="wipe">${state.sample ? 'پاک کردن نمونه‌ها و شروع از صفر' : 'پاک کردن همهٔ اطلاعات'}</button>
      <button class="btn" data-act="demo">نمایش دوبارهٔ نمونه‌ها</button></div>`);
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function buildIcs() {
  const day = (n) => new Date(n * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  const clean = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const events = unpaidUpTo(addMonths(TODAY, 12)).filter((o) => o.date >= TODAY).map((o) => [
    'BEGIN:VEVENT', `UID:${o.it.id}-${o.i}@moed`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(o.date)}`, `DTEND;VALUE=DATE:${day(o.date + 1)}`,
    `SUMMARY:${clean(`سررسید ${o.it.title}: ${fa(o.it.amount)} تومان`)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${clean(o.it.title)}`,
    // 09:00 on the reminder day (all-day events start at midnight)
    `TRIGGER:${o.it.remind ? `-PT${o.it.remind * 24 - 9}H` : 'PT9H'}`,
    'END:VALARM', 'END:VEVENT',
  ].join('\r\n'));
  return { count: events.length, text: ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//moed//FA', ...events, 'END:VCALENDAR'].join('\r\n') };
}

function notify() {
  if (!('Notification' in window) || Notification.permission !== 'granted' || state.notified === TODAY) return;
  const rem = reminders();
  if (!rem.length) return;
  const body = rem.slice(0, 3).map((o) => `${o.it.title}: ${relative(o.date)}`).join('\n');
  const options = { body, icon: 'icon.svg', lang: 'fa', dir: 'rtl', tag: 'moed' };
  const title = `سرِ وقت: ${fa(rem.length)} سررسید نزدیک`;
  // Android only allows notifications through the service worker
  if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then((r) => r.showNotification(title, options));
  else { try { new Notification(title, options); } catch { return; } }
  state.notified = TODAY;
  save();
}

/* ---------- toast ---------- */
// kept as a reference: redrawing the sheet would otherwise remove it from the page
const toastEl = $('#toast');
let toastTimer, undo;
function toast(text, onUndo) {
  const el = toastEl;
  // inside an open dialog the toast must live in it to stay above the backdrop
  (sheet.open ? sheet : document.body).appendChild(el);
  undo = onUndo;
  el.innerHTML = `<span>${esc(text)}</span>${onUndo ? '<button data-act="undo">برگردان</button>' : ''}`;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}

/* ---------- theme ---------- */
function applyTheme() {
  const dark = state.theme === 'dark' || (state.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = dark ? '#0d100e' : '#dfe4de';
  $('#daynight').innerHTML = [['light', 'sun', 'حالت روز', !dark], ['dark', 'moon', 'حالت شب', dark]]
    .map(([v, i, label, on]) => `<button data-act="setTheme" data-v="${v}" aria-pressed="${on}" aria-label="${label}">${icon(i, 18)}</button>`).join('');
}

/* ---------- events ---------- */
let armed;
const ACTIONS = {
  add: () => form(),
  close: () => sheet.close(),
  settings,
  setTheme: (el) => { state.theme = el.dataset.v; save(); applyTheme(); if (sheet.open) settings(); },
  fresh: () => {
    const before = state.items;
    state.items = []; state.sample = false; save(); render();
    toast('نمونه‌ها پاک شدند. از دکمهٔ + شروع کن', () => { state.items = before; state.sample = true; save(); render(); });
  },
  detail: (el) => detail(el.dataset.id),
  edit: (el) => form(state.items.find((x) => x.id === el.dataset.id)),
  remove: (el) => {
    const i = state.items.findIndex((x) => x.id === el.dataset.id);
    const [gone] = state.items.splice(i, 1);
    save(); sheet.close(); render();
    toast(`«${gone.title}» حذف شد`, () => { state.items.splice(i, 0, gone); save(); render(); });
  },
  pay: (el) => {
    const it = state.items.find((x) => x.id === el.dataset.id);
    const i = Number(el.dataset.i);
    const was = !!it.paid[i];
    const flip = (on) => { if (on) it.paid[i] = true; else delete it.paid[i]; save(); };
    const refresh = () => { render(); if (sheet.open) detail(it.id); };
    flip(!was);
    el.classList.toggle('done', !was);
    el.disabled = true;
    if (!was && !el.dataset.sheet) setTimeout(() => el.closest('.row')?.classList.add('leaving'), 250);
    setTimeout(() => {
      refresh();
      toast(was ? 'به پرداخت‌نشده برگشت' : `پرداخت «${it.title}» ثبت شد`, () => { flip(was); refresh(); });
    }, el.dataset.sheet ? 350 : 600);
  },
  loanCat: (el) => { ui.loanCat = el.dataset.v; render(); },
  renewType: (el) => { ui.renewType = el.dataset.v; render(); },
  day: (el) => { ui.day = Number(el.dataset.v); render(); },
  calMove: (el) => { ui.cal = shiftMonth(ui.cal.y, ui.cal.m, Number(el.dataset.v)); render(); },
  month: (el) => { ui.cal = { y: +el.dataset.y, m: +el.dataset.m }; ui.tab = 'calendar'; render(); scrollTo(0, 0); },
  type: (el) => { readForm(); draft.type = el.dataset.v; draft.cat = ''; drawForm(); },
  parse: () => {
    const text = $('#sms', sheet).value;
    const found = parseSms(text);
    if (!found.amount && !found.date) { $('#parseMsg', sheet).textContent = 'مبلغ یا تاریخی در متن پیدا نشد. خودت پایین وارد کن.'; return; }
    readForm();
    Object.assign(draft, found, { title: draft.title || found.title || '' });
    drawForm();
    const what = [found.amount && 'مبلغ', found.date && 'تاریخ'].filter(Boolean).join(' و ');
    toast(`${what} خوانده شد؛ قبل از ذخیره نگاهش کن`);
  },
  ics: () => {
    const { count, text } = buildIcs();
    if (!count) return toast('سررسیدی برای افزودن نیست');
    download('sarevaght.ics', text, 'text/calendar');
    toast(`${fa(count)} سررسید در فایل است؛ بازش کن`);
  },
  notify: () => Notification.requestPermission().then(() => { settings(); notify(); }),
  export: () => download('sarevaght-backup.json', JSON.stringify({ items: state.items }, null, 2), 'application/json'),
  import: () => $('#file', sheet).click(),
  wipe: (el) => {
    if (armed !== el) { armed = el; el.textContent = 'مطمئنی؟ دوباره بزن'; return; }
    state.items = []; state.sample = false; save(); sheet.close(); render();
    toast('پاک شد. از دکمهٔ + شروع کن');
  },
  demo: (el) => {
    if (!state.sample && state.items.length && armed !== el) { armed = el; el.textContent = 'اطلاعات فعلی جایگزین می‌شود. دوباره بزن'; return; }
    state.items = sample(); state.sample = true; save(); sheet.close(); render();
  },
  undo: () => { toastEl.classList.remove('show'); undo?.(); },
};

document.addEventListener('click', (e) => {
  const tab = e.target.closest('[data-tab]');
  if (tab) { location.hash = tab.dataset.tab; ui.tab = tab.dataset.tab; render(); scrollTo(0, 0); return; }
  if (e.target === sheet) return sheet.close(); // backdrop
  const el = e.target.closest('[data-act]');
  if (el) ACTIONS[el.dataset.act]?.(el);
});
document.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
document.addEventListener('input', (e) => {
  if (e.target.name !== 'amount') return;
  const n = toNumber(e.target.value);
  e.target.value = n ? fa(n) : '';
});
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'file') return;
  try {
    const { items } = JSON.parse(await e.target.files[0].text());
    const ok = Array.isArray(items) && items.every((x) => Object.hasOwn(TYPES, x.type) && /^[\w-]+$/.test(x.id) && typeof x.title === 'string'
      && [x.amount, x.anchor, x.offset, x.every, x.remind].every(Number.isFinite) && x.every > 0 && x.paid && typeof x.paid === 'object'
      && (x.type !== 'loan' || (x.count > 0 && x.count <= 600)));
    if (!ok) throw new Error('bad file');
    state.items = items; state.sample = false; save(); sheet.close(); render();
    toast('اطلاعات برگشت');
  } catch { toast('این فایل، پشتیبان «سرِ وقت» نیست'); }
});
sheet.addEventListener('close', () => { armed = null; document.body.appendChild(toastEl); });

// back and forward move between sections
addEventListener('hashchange', () => {
  const tab = location.hash.slice(1) || 'home';
  if (Object.hasOwn(VIEWS, tab) && tab !== ui.tab) { ui.tab = tab; render(); }
});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (state.theme === 'auto') applyTheme(); });

/* ---------- start ---------- */
if (Object.hasOwn(VIEWS, location.hash.slice(1))) ui.tab = location.hash.slice(1);
$('#today').textContent = `${WEEKDAYS[weekday(TODAY)]} ${dateText(TODAY, true)}`;
for (const [key, [label, ico]] of Object.entries(VIEWS)) $(`[data-tab="${key}"]`).innerHTML = icon(ico, 22) + `<span>${label}</span>`;
$('.tabs .add').innerHTML = icon('plus', 24) + '<span>مورد تازه</span>';
applyTheme();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
setTimeout(notify, 1200);
