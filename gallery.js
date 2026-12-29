// Support older links without keeping a second copy of the policy.
if (['#privacy','#privacy-policy'].includes(location.hash)) location.replace('/privacy/');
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
  const film = document.querySelector('#tutorials');
  const zoom = document.querySelector('#zoom');
  if (!film?.showModal || !zoom?.showModal) return;
  const video = film.querySelector('video');
  const list = film.querySelector('select');
  const photo = zoom.querySelector('img');
  const cards = [...document.querySelectorAll('.shot')];
  let current = 0;
  const play = index => {
    if (!film.open) return;
    list.selectedIndex = (index + list.length) % list.length;
    video.src = list.value;
    video.play().catch(() => { /* Native play remains available if autoplay is blocked. */ });
  };
  const display = index => {
    current = (index + cards.length) % cards.length;
    photo.src = cards[current].href;
    photo.alt = cards[current].querySelector('img').alt;
    zoom.querySelector('.step span').textContent = (current + 1) + ' / ' + cards.length;
  };
  document.querySelector('.watch').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    film.showModal();
    play(0);
  });
  list.onchange = () => play(list.selectedIndex);
  video.addEventListener('ended', () => {
    if (film.open && video.ended && list.selectedIndex < list.length - 1) play(list.selectedIndex + 1);
  });
  film.onclose = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  };
  cards.forEach((card, i) => card.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    display(i);
    zoom.showModal();
  }));
  function wire(box, move) {
    box.querySelector('.back').onclick = () => move(-1);
    box.querySelector('.forward').onclick = () => move(1);
    box.querySelector('.dismiss').onclick = () => box.close();
    box.addEventListener('keydown', e => {
      if (e.target === list || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    box.addEventListener('click', e => {
      if (e.target !== box) return;
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
    });
  }
  wire(film, delta => play(list.selectedIndex + delta));
  wire(zoom, delta => display(current + delta));
  let start, suppressUntil = 0;
  photo.addEventListener('touchstart', e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  photo.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.35 * Math.abs(dy)) {
      suppressUntil = Date.now() + 450;
      display(current + (dx < 0 ? 1 : -1));
    }
  }, {passive:true});
  photo.ontouchcancel = () => {start = null};
  photo.onclick = () => {if (Date.now() > suppressUntil) zoom.close()};
})();
