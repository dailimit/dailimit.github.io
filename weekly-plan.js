(() => {
  'use strict'
  const el = id => document.getElementById(id)
  const rows = [...document.querySelectorAll('.week tbody tr')]
  const money = el('money'), unit = el('currency'), start = el('start')
  const costs = rows.map(r => r.querySelector('input'))
  function cents(input) {
    const s = input.value.trim()
    const ok = (!s && input !== money) || /^\d{1,8}([.,]\d{1,2})?$/.test(s)
    input.setAttribute('aria-invalid', String(!ok))
    return ok ? Math.round(Number(s.replace(',', '.')) * 100) : NaN
  }
  function update() {
    const format = new Intl.NumberFormat('en-US', {style:'currency', currency:unit.value})
    const fmt = n => Number.isFinite(n) ? format.format(n / 100) : '—'
    const budget = cents(money), values = costs.map(cents)
    const reserved = values.reduce((a,b) => a+b, 0), rest = budget - reserved
    const invalid = !Number.isFinite(rest), blocked = invalid || rest < 0
    const base = Math.floor(rest / 7), extra = rest % 7
    el('unit').textContent = unit.value
    el('print').disabled = blocked
    el('amount').textContent = invalid ? '—' : fmt(rest < 0 ? -rest : base)
    el('what').textContent = invalid ? 'Check the highlighted amounts' : rest < 0 ? 'Over the weekly budget' : extra ? 'Daily base before spare cents' : 'Per day after planned costs'
    el('detail').textContent = invalid ? 'Enter 0 to 99999999.99 without thousands separators. Use up to two decimals.' :
      rest < 0 ? 'Reduce planned costs or increase the weekly amount.' :
      extra ? 'One extra cent on the first ' + (extra === 1 ? 'day.' : extra + ' days.') :
      fmt(budget) + ' − ' + fmt(reserved) + ' = ' + fmt(rest) + ' for 7 days'
    el('amount').classList.toggle('warn',blocked)
    el('reserved').textContent = fmt(reserved)
    el('total').textContent = blocked ? '—' : fmt(budget)
    rows.forEach((row,i) => {
      const offset = (i - Number(start.value) + 7) % 7
      row.querySelector('output').textContent = blocked ? '—' : fmt(values[i] + base + (offset < extra ? 1 : 0))
      row.querySelector('.paper').textContent = fmt(values[i])
    })
  }
  function sortDays() {
    const tbody = rows[0].parentNode
    rows.forEach((_,i) => tbody.append(rows[(i + Number(start.value)) % 7]))
    update()
  }
  start.onchange = sortDays
  unit.onchange = update
  for (const input of [money,...costs]) input.oninput = update
  el('empty').onclick = () => { costs.forEach(i => i.value = ''); update() }
  el('sample').onclick = () => {
    for (const i of [money,...costs]) i.value = i.defaultValue
    start.value = '0'
    unit.value = 'USD'
    sortDays()
  }
  el('print').onclick = () => window.print()
  sortDays()
})()
