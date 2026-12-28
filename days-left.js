(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const form = get('#days-tool');
  const starting = get('#funds'), daily = get('#rate'), payday = get('#payday');
  const currency = get('#currency'), example = get('#try-ten'), error = get('#calculation-error');
  const result = get('#results'), output = get('#duration'), summary = get('#summary');
  const baseline = get('#initial'), comparison = get('#comparison');
  const cfg = JSON.parse(get('#days-config').textContent);
  const locale = cfg.locale, oneDay = 86400000;
  const count = new Intl.NumberFormat(locale);
  const parts = count.formatToParts(123456789);
  const localGroup = parts.find(part => part.type === 'group')?.value;
  const indianGroups = parts.filter(part => part.type === 'integer').length === 4;
  const datefmt = new Intl.DateTimeFormat(locale, {dateStyle:'long', timeZone:'UTC'});
  const wholeDates = () => {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / oneDay;
  };
  const lastDate = Date.UTC(9999, 11, 31) / oneDay;
  const iso = day => new Date(day * oneDay).toISOString().slice(0,10);
  function setMin() { payday.min = iso(wholeDates()+1); }
  let scale, asMoney;
  function configureCurrency() {
    const digits = ['JPY','VND','KRW'].includes(currency.value) ? 0 : 2;
    scale = digits === 0 ? 1 : 100;
    const dp = {minimumFractionDigits:digits,maximumFractionDigits:digits};
    const money = new Intl.NumberFormat(locale,{style:'currency',currency:currency.value,...dp});
    asMoney = x => money.format(x / scale);
    const plain = new Intl.NumberFormat(locale,{...dp,useGrouping:false});
    starting.placeholder = plain.format(cfg.funds);
    daily.placeholder = plain.format(cfg.rate);
    daily.inputMode = starting.inputMode = digits === 0 ? 'numeric' : 'decimal';
  }
  // Accept common mobile keyboards, including Arabic, Persian, Hindi and Thai digits.
  const zeros = [0x0660, 0x06f0, 0x0966, 0x0e50, 0xff10];
  function normalize(raw) {
    return raw.trim().replace(/[٠-٩۰-۹०-९๐-๙０-９]/gu, char => {
      const code = char.charCodeAt(0);
      return String(code - zeros.find(z => code >= z && code < z + 10));
    });
  }

  // Parse directly into integer minor units. A decimal separator is never stripped as
  // grouping unless its shape and character match a valid thousands group for this locale.
  function parseAmount(raw) {
    let whole = normalize(raw).replace(/[\u00a0\u202f\u2009]/gu, ' ');
    if (!whole || whole.length > 22) return null;
    const decimal = /([.,٫])(\d{1,2})$/u.exec(whole);
    let fraction = 0;
    if (decimal) {
      if (scale === 1) return null;
      whole = whole.slice(0, decimal.index);
      if (whole.includes(decimal[1])) return null;
      fraction = Number(decimal[2].padEnd(2, '0'));
    }
    const group = /\D/u.exec(whole)?.[0];
    if (group) {
      if (group !== ' ' && group !== '٬' && group !== localGroup) return null;
      const parts = whole.split(group);
      const standard = /^[1-9]\d{0,2}$/.test(parts[0]) && parts.slice(1).every(p => /^\d{3}$/.test(p));
      const indian = indianGroups && /^[1-9]\d?$/.test(parts[0]) &&
        parts.slice(1, -1).every(p => /^\d{2}$/.test(p)) && /^\d{3}$/.test(parts[parts.length - 1]);
      if (!standard && !indian) return null;
      whole = parts.join('');
    }
    return /^\d{1,9}$/.test(whole) ? Number(whole) * scale + fraction : null;
  }
  const fields = [starting,daily,payday];
  const hints = new Map(fields.map(field=>[field,field.getAttribute('aria-describedby')]));
  function resetResults() {
    for(const field of fields) {
      field.removeAttribute('aria-invalid');
      field.setAttribute('aria-describedby',hints.get(field));
    }
    error.hidden = true;
    error.textContent = '';
    output.value = '–';
    summary.hidden = comparison.hidden = true;
    baseline.hidden = false;
  }
  function invalid(field) {
    error.hidden = false;
    error.textContent = field.dataset.error;
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-describedby','calculation-error '+hints.get(field));
    field.focus();
    return false;
  }
  const text = (selector,value) => { get(selector).textContent=value; };
  function calculate() {
    resetResults();
    setMin();
    const total = parseAmount(starting.value);
    const each = parseAmount(daily.value);
    if(total === null) return invalid(starting);
    if(each === null || each <= 0) return invalid(daily);
    const today=wholeDates();
    const until = payday.valueAsNumber / oneDay - today;
    const compare = Boolean(payday.value);
    if (payday.validity.badInput || (compare && (!Number.isInteger(until) || until < 1 || today + until > lastDate))) return invalid(payday);
    const days = Math.floor(total / each);
    const change = total % each;
    output.value = count.format(days);
    text('#remainder',asMoney(change));
    get('#date-row').hidden = today + days > lastDate;
    if (today + days <= lastDate) text('#first-short',datefmt.format(new Date((today+days)*oneDay)));
    if (compare) {
      // Work in minor units. Round the daily limit down so repeating it never exceeds the balance.
      const limit = Math.floor(total / until);
      const difference = BigInt(total) - BigInt(until) * BigInt(each);
      const short = difference < 0n;
      const exact = difference === 0n;
      text('#until-days',count.format(until));
      text('#limit-value',asMoney(limit));
      get('#less-row').hidden = !short;
      if(short) text('#reduce',asMoney(each-limit));
      get('#delta-row').hidden=exact;
      get('#exact').hidden=!exact;
      if(!exact) {
        text('#delta-label',short ? cfg.gap : cfg.spare);
        // Keep cents exact even for a very distant date and a high daily amount.
        const magnitude = short ? -difference : difference;
        const major = magnitude / BigInt(scale);
        const minor = magnitude % BigInt(scale);
        const pattern = new Intl.NumberFormat(locale,{style:'currency',currency:currency.value,minimumFractionDigits:scale===1?0:2,maximumFractionDigits:scale===1?0:2});
        const frac = new Intl.NumberFormat(locale,{minimumIntegerDigits:2,useGrouping:false}).format(Number(minor));
        text('#delta-value',pattern.formatToParts(major).map(p=>p.type==='fraction'?frac:p.value).join(''));
      }
      get('#delta-value').classList.toggle('deficit',short);
      const pct = Math.min(1,total / each / until) * 100;
      get('#progress').style.setProperty('--covered',pct+'%');
      get('#progress').style.setProperty('--segments',until <= 31 ? until : 1);
    }
    baseline.hidden = true;
    summary.hidden = false;
    comparison.hidden = !compare;
    return true;
  }
  function run() {
    if (calculate() && window.matchMedia('(max-width: 48rem)').matches) result.focus();
  }
  function tryTen() {
    currency.value = cfg.currency;
    configureCurrency();
    starting.value = String(cfg.funds);
    daily.value = String(cfg.rate);
    payday.value = iso(wholeDates()+10);
    if (!calculate()) return;
    const target = window.matchMedia('(max-width: 48rem)').matches ? result : form;
    result.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
  setMin();
  configureCurrency();
  payday.addEventListener('focus',setMin);
  form.addEventListener('input',e=>{ if(e.target!==currency) resetResults(); });
  currency.addEventListener('change',()=>{
    configureCurrency();
    if(summary.hidden) resetResults();
    else calculate();
  });
  form.addEventListener('submit',e=>{e.preventDefault();run();});
  example.hidden = false;
  example.addEventListener('click',tryTen);
  function openSample() { if (location.hash === '#try-ten') tryTen(); }
  window.addEventListener('load', openSample, {once:true});
  window.addEventListener('hashchange', openSample);
})();
