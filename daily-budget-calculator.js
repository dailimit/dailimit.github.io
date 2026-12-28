const form = document.querySelector('#payday-calculator');
const amount = form.querySelector('#amount');
const payday = form.querySelector('#payday');
const byDays = form.querySelector('#by-days');
const daysInput = form.querySelector('#days');
const bills = form.querySelector('#bills');
const currency = form.querySelector('#currency');
const spent = form.querySelector('#spent');
const breakdown = document.querySelector('#breakdown');
const note = document.querySelector('#scenario-note');
const sample = document.querySelector('#lunch');
const results = document.querySelector('#results');
const fi = document.documentElement.lang === 'fi';
const error = form.querySelector('#calculation-error');
const result = document.querySelector('#daily-result');
const resultDetails = document.querySelector('#daily-details');
const resultAmount = result.querySelector('output');
const resultDays = result.querySelector('#result-days');
const millisecondsPerDay = 86_400_000;
const locale = document.documentElement.lang === 'fi' ? 'fi-FI' : 'en';

function localDayNumber() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / millisecondsPerDay;
}

function updateMinimumDate() {
  const tomorrow = new Date((localDayNumber() + 1) * millisecondsPerDay);
  payday.min = tomorrow.toISOString().slice(0, 10);
}

function parseCents(value) {
  const pattern = /^(\d{1,9}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,2})(?:[.,](\d{1,2}))?$/u;
  const match = pattern.exec(value.trim());
  if (!match) return null;

  const whole = Number(match[1].replace(/[ \u00a0\u202f]/gu, ''));
  const fraction = Number((match[2] ?? '').padEnd(2, '0'));
  return whole * 100 + fraction;
}

function clearFeedback() {
  breakdown.hidden = true;
  note.hidden = true;
  spent.removeAttribute('aria-invalid');
  daysInput.removeAttribute('aria-invalid');
  bills.removeAttribute('aria-invalid');
  error.textContent = '';
  error.hidden = true;
  amount.removeAttribute('aria-invalid');
  payday.removeAttribute('aria-invalid');
  resultAmount.value = '–';
  resultDetails.hidden = true;
}

function showError(field) {
  field.setAttribute('aria-invalid', 'true');
  error.textContent = field.dataset.error;
  error.hidden = false;
  field.focus();
}

function daily(total, days) {
  return Math.floor(total / days) + Number((total % days) * 2 >= days);
}

function calculate() {
  clearFeedback();
  updateMinimumDate();

  const starting = parseCents(amount.value);
  if (starting === null) {
    showError(amount);
    return;
  }

  const days = byDays.checked
    ? (/^[0-9]{1,4}$/.test(daysInput.value.trim()) ? Number(daysInput.value) : NaN)
    : payday.valueAsNumber / millisecondsPerDay - localDayNumber();
  if (!Number.isInteger(days) || days < 1) {
    showError(byDays.checked ? daysInput : payday);
    return;
  }

  const reserved = bills.value.trim() ? parseCents(bills.value) : 0;
  if (reserved === null || reserved > starting) {
    showError(bills);
    return;
  }
  const cents = starting - reserved;

  const purchase = spent.value.trim() ? parseCents(spent.value) : 0;
  if (purchase === null) {
    showError(spent);
    return;
  }
  const dailyCents = daily(cents, days);
  const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency: currency.value });
  resultAmount.value = formatter.format(dailyCents / 100);
  resultDays.textContent = new Intl.NumberFormat(locale).format(days);
  resultDetails.hidden = false;
  const money = n => formatter.format(n / 100);
  document.querySelector('#net-row').hidden = reserved === 0;
  document.querySelector('#net-total').textContent = money(cents);
  const balance = cents - purchase;
  const left = dailyCents - purchase;
  document.querySelector('#today-label').textContent = left < 0
    ? (fi ? 'Päiväbudjetin ylitys' : 'Over today’s limit')
    : (fi ? 'Tänään jäljellä' : 'Left today');
  document.querySelector('#today-total').textContent = money(Math.abs(left));
  document.querySelector('#balance-total').textContent = money(balance);
  const hasTomorrow = days > 1 && balance >= 0;
  document.querySelector('#tomorrow-row').hidden = !hasTomorrow;
  if (hasTomorrow) {
    document.querySelector('#tomorrow-total').textContent = money(daily(balance, days - 1));
  }
  note.textContent = balance < 0
    ? (fi ? 'Menot ylittävät koko jakson budjetin.' : 'This spending exceeds your entire budget for the period.')
    : days === 1
      ? (fi ? 'Tämä budjettijakso päättyy tänään.' : 'Today is the last day of this budget.')
      : (fi ? 'Huomisen arvio olettaa, ettet käytä tänään enempää rahaa.' : 'Tomorrow’s estimate assumes no further spending today.');
  note.hidden = false;
  breakdown.hidden = false;
  return true;
}

function updatePeriod() {
  const count = byDays.checked;
  form.querySelector('#date-field').hidden = count;
  form.querySelector('#days-field').hidden = !count;
  payday.disabled = count;
  payday.required = !count;
  daysInput.disabled = !count;
  daysInput.required = count;
  clearFeedback();
}

updatePeriod();
form.querySelector('#by-date').addEventListener('change', updatePeriod);
byDays.addEventListener('change', updatePeriod);
updateMinimumDate();
payday.addEventListener('focus', updateMinimumDate);
form.addEventListener('input', clearFeedback);
form.addEventListener('submit', event => {
  event.preventDefault();
  if (calculate() && window.matchMedia('(max-width: 48rem)').matches) results.focus();
});

function lunchExample() {
  amount.value = '600';
  bills.value = '';
  daysInput.value = '30';
  payday.value = new Date((localDayNumber() + 30) * millisecondsPerDay).toISOString().slice(0, 10);
  currency.value = fi ? 'EUR' : 'USD';
  spent.value = '12';
  if (calculate()) results.focus({ preventScroll: true });
  const target = window.matchMedia('(max-width: 48rem)').matches ? results : form;
  target.scrollIntoView({ block: 'start' });
}
sample.hidden = false;
sample.addEventListener('click', lunchExample);
function applyExampleLink() {
  if (location.hash === '#lunch') lunchExample();
}
window.addEventListener('load', applyExampleLink, { once: true });
window.addEventListener('hashchange', applyExampleLink);
