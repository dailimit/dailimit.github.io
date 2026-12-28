(() => {
  const panel = document.querySelector('.daily-demo');
  const get = id => panel.querySelector('#demo-' + id);
  const spend = get('spend');
  const buttons = panel.querySelectorAll('button[data-total]');
  function update() {
    const total = Number(spend.value);
    const left = 20 - total;
    const remaining = 600 - total;
    const tomorrow = (Math.round(remaining * 100 / 29) / 100).toFixed(2);
    get('spent').textContent = '$' + total;
    get('label').textContent = left < 0 ? 'Over today' : 'Left today';
    get('left').textContent = '$' + Math.abs(left);
    panel.classList.toggle('over', left < 0);
    spend.setAttribute('aria-valuetext', '$' + total + ' spent, $' + Math.abs(left) + (left < 0 ? ' over today' : ' left today'));
    const limit = document.createElement('strong');
    limit.textContent = '$' + tomorrow;
    get('hint').replaceChildren('Tomorrow’s limit ', limit, ' · $' + remaining + ' over 29 days');
    buttons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.total) === total)));
  }
  spend.addEventListener('input', update);
  buttons.forEach(button => button.addEventListener('click', () => {
    spend.value = button.dataset.total;
    update();
  }));
  update();
  get('controls').hidden = false;
})();
