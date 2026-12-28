(() => {
  const byId = id => document.getElementById(id)
  const field = byId('store-link'), channel = byId('channel'), status = byId('copy-status')
  const sync = () => {
    field.value = channel.value
    status.textContent = ''
  }
  byId('copy-tools').hidden = false
  byId('copy').hidden = false
  channel.addEventListener('change', sync)
  sync()
  field.addEventListener('click', () => field.select())
  byId('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(field.value)
      status.textContent = 'Google Play link copied.'
    } catch {
      field.focus()
      field.select()
      status.textContent = 'Link selected. Use your device’s Copy command.'
    }
  })
})()
