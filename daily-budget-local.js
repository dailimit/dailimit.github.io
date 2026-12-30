(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const config = JSON.parse(get('#calc-config').textContent);
  const { locale } = config;
  const form = get('#payday-calculator');
  const amount = get('#amount');
  const currency = get('#currency');
  if (typeof Intl.DisplayNames === 'function') {
    try {
      const names = new Intl.DisplayNames([locale], {type:'currency'});
      for (const option of currency.options) {
        const name = names.of(option.value);
        if (name && name !== option.value) option.textContent = option.value + ' · ' + name;
      }
    } catch { /* ISO codes remain usable on older browsers. */ }
  }
  const byDays = get('#by-days');
  const daysInput = get('#days');
  const payday = get('#payday');
  const bills = get('#bills');
  const spent = get('#spent');
  const results = get('#results');
  const result = get('#daily-result').querySelector('output');
  const details = get('#daily-details');
  const breakdown = get('#breakdown');
  const note = get('#scenario-note');
  const error = get('#calculation-error');
  const sample = get('#lunch');
  const msPerDay = 86400000;
  const integers = new Intl.NumberFormat(locale);
  const groups = integers.formatToParts(123456789);
  const localGroup = groups.find(p => p.type === 'group')?.value;
  const indianGroups = groups.filter(p => p.type === 'integer').length === 4;
  let scale, money;

  // Use UTC for differences between calendar dates, even across a daylight-saving change.
  function localDay() {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / msPerDay;
  }

  function dateIn(days) {
    return new Date((localDay() + days) * msPerDay).toISOString().slice(0, 10);
  }

  function setMinimum() {
    payday.min = dateIn(1);
  }

  function updateCurrency() {
    const code = currency.value;
    const digits = new Intl.NumberFormat(locale, { style: 'currency', currency: code })
      .resolvedOptions().maximumFractionDigits === 0 ? 0 : 2;
    scale = digits === 0 ? 1 : 100;
    const precision = { minimumFractionDigits: digits, maximumFractionDigits: digits };
    const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency: code, ...precision });
    money = units => formatter.format(units / scale);
    const plain = new Intl.NumberFormat(locale, { ...precision, useGrouping: false });
    amount.placeholder = plain.format(config.budget);
    bills.placeholder = spent.placeholder = plain.format(0);
  }

  // Accept common mobile keyboards, including Arabic, Persian, Hindi and Thai digits.
  const zeros = [0x0660, 0x06f0, 0x0966, 0x09e6, 0x0be6, 0x0e50, 0xff10];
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

  function clearFeedback() {
    for (const field of [amount, payday, daysInput, bills, spent]) {
      field.removeAttribute('aria-invalid');
      const old = field.getAttribute('aria-describedby');
      if (old && old.includes('calculation-error')) {
        const keep = old.split(/\s+/).filter(id => id !== 'calculation-error').join(' ');
        if (keep) field.setAttribute('aria-describedby', keep);
        else field.removeAttribute('aria-describedby');
      }
    }
    error.textContent = '';
    error.hidden = breakdown.hidden = note.hidden = details.hidden = true;
    result.value = '–';
  }

  function invalid(field) {
    field.setAttribute('aria-invalid', 'true');
    const hint = field.getAttribute('aria-describedby');
    field.setAttribute('aria-describedby', hint ? 'calculation-error ' + hint : 'calculation-error');
    error.textContent = field.dataset.error;
    error.hidden = false;
    field.focus();
    return false;
  }

  function daily(total, days) {
    return Math.floor(total / days) + Number((total % days) * 2 >= days);
  }

  function calculate() {
    clearFeedback();
    setMinimum();
    const starting = parseAmount(amount.value);
    if (starting === null) return invalid(amount);
    const count = normalize(daysInput.value);
    const days = byDays.checked
      ? (/^\d{1,4}$/.test(count) ? Number(count) : NaN)
      : payday.valueAsNumber / msPerDay - localDay();
    if (!Number.isInteger(days) || days < 1) return invalid(byDays.checked ? daysInput : payday);

    const reserved = bills.value.trim() ? parseAmount(bills.value) : 0;
    if (reserved === null || reserved > starting) return invalid(bills);
    const purchase = spent.value.trim() ? parseAmount(spent.value) : 0;
    if (purchase === null) return invalid(spent);

    const budget = starting - reserved;
    const limit = daily(budget, days);
    const balance = budget - purchase;
    const left = limit - purchase;
    result.value = money(limit);
    get('#result-days').textContent = integers.format(days);
    get('#net-row').hidden = reserved === 0;
    get('#net-total').textContent = money(budget);
    get('#today-label').textContent = left < 0 ? config.over : config.left;
    get('#today-total').textContent = money(Math.abs(left));
    get('#balance-total').textContent = money(balance);
    const hasTomorrow = days > 1 && balance >= 0;
    get('#tomorrow-row').hidden = !hasTomorrow;
    get('#tomorrow-total').textContent = hasTomorrow ? money(daily(balance, days - 1)) : '';
    note.textContent = balance < 0 ? config.overspent : days === 1 ? config.lastDay : config.estimate;
    details.hidden = note.hidden = breakdown.hidden = false;
    return true;
  }

  function updatePeriod() {
    const count = byDays.checked;
    get('#date-field').hidden = payday.disabled = daysInput.required = count;
    get('#days-field').hidden = daysInput.disabled = payday.required = !count;
    clearFeedback();
  }

  const narrow = () => window.matchMedia('(max-width: 48rem)').matches;
  function showExample(widget = false) {
    currency.value = config.currency;
    updateCurrency();
    amount.value = String(widget ? 600 : config.budget);
    bills.value = '';
    daysInput.value = '30';
    payday.value = dateIn(30);
    spent.value = String(widget ? 15 : config.lunch);
    if (calculate()) results.focus({ preventScroll: true });
    (narrow() ? results : form).scrollIntoView({ block: 'start' });
  }

  function applyExampleLink() {
    if (location.hash === '#lunch') showExample();
    if (locale === 'fi-FI' && location.hash === '#widget-example') showExample(true);
  }

  currency.value = currency.value || config.currency;
  updateCurrency();
  updatePeriod();
  setMinimum();
  get('#by-date').addEventListener('change', updatePeriod);
  byDays.addEventListener('change', updatePeriod);
  payday.addEventListener('focus', setMinimum);
  form.addEventListener('input', event => {
    if (event.target !== currency) clearFeedback();
  });
  currency.addEventListener('change', () => {
    updateCurrency();
    if (details.hidden) clearFeedback();
    else calculate();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (calculate() && narrow()) results.focus();
  });
  const widgetSample = get('#widget-example');
  if (locale === 'fi-FI' && widgetSample) {
    widgetSample.hidden = false;
    widgetSample.addEventListener('click', () => showExample(true));
  }
  sample.hidden = false;
  sample.addEventListener('click', () => showExample());
  window.addEventListener('load', applyExampleLink, { once: true });
  window.addEventListener('hashchange', applyExampleLink);
})();
