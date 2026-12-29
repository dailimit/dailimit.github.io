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

(() => {
 const dialog = document.querySelector('#tutorials');
 if (!dialog.showModal) return;
 const player = dialog.querySelector('video');
 const choices = dialog.querySelector('select');
 const zoom = document.querySelector('#zoom');
 const photo = zoom.querySelector('img');
 const play = () => {
   player.src = choices.value;
   player.play().catch(() => { /* Keep native controls available. */ });
 };
 document.querySelector('.watch').addEventListener('click', event => {
   if (event.ctrlKey || event.metaKey || event.shiftKey) return;
   event.preventDefault();
   dialog.showModal();
   play();
 });
 choices.addEventListener('change', play);
 dialog.addEventListener('close', () => {
   player.pause();
   player.removeAttribute('src');
   player.load();
 });
 for (const link of document.querySelectorAll('.shot')) {
   link.addEventListener('click', event => {
     if(event.ctrlKey || event.metaKey || event.shiftKey) return;
     event.preventDefault();
     photo.src = link.href;
     photo.alt = link.firstElementChild.alt;
     zoom.showModal();
   });
 }
 for (const box of [dialog,zoom]) {
   box.querySelector('button').onclick = () => box.close();
   box.addEventListener('click', event => {
     if (event.target === box || event.target === photo) box.close();
   });
 }
})();
