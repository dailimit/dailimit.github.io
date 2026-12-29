// Support older links without keeping a second copy of the policy.
if (['#privacy','#privacy-policy'].includes(location.hash)) location.replace('/privacy/');
if (location.hash === '#budget-guides') location.replace('/how-to-calculate-a-daily-budget/#budget-guides');
(() => {
  const menu = document.querySelector('.language-menu');
  if (!menu) return;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  const closeOutside = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  window.addEventListener('pageshow', () => { menu.open = false; });
})();

