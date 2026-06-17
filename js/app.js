// js/app.js
// Ansvar: Huvudlogik — navigation mellan vyer (Hem, X&Y, Med andra ord),
// dropdown "Välj spel", meatball-meny i toppbaren samt orkestrering av spelen.

(function () {
  const views = {
    home: document.getElementById('view-home'),
    xy:   document.getElementById('view-xy'),
    moa:  document.getElementById('view-moa'),
    song: document.getElementById('view-song'),
    pek:  document.getElementById('view-pek'),
  };

  const chooseGameBtn  = document.getElementById('chooseGameBtn');
  const chooseGameMenu = document.getElementById('chooseGameMenu');
  const chooseGameChev = document.getElementById('chooseGameChev');

  const meatballBtn  = document.getElementById('meatballBtn');
  const meatballMenu = document.getElementById('meatballMenu');

  const brandBtn = document.getElementById('brandBtn');

  function closeAllMenus() {
    chooseGameMenu.classList.add('hidden');
    chooseGameBtn.setAttribute('aria-expanded', 'false');
    chooseGameChev.classList.remove('rotate-180');

    meatballMenu.classList.add('hidden');
    meatballBtn.setAttribute('aria-expanded', 'false');
  }

  function navigate(target) {
    closeAllMenus();
    Object.entries(views).forEach(([key, el]) => {
      if (!el) return;
      if (key === target) {
        el.classList.remove('hidden');
        // re-trigga fade-in animation
        el.classList.remove('view');
        void el.offsetWidth;
        el.classList.add('view');
      } else {
        el.classList.add('hidden');
      }
    });

    // återställ ev. pågående tillstånd
    if (target !== 'xy'   && window.XYGame)   window.XYGame.reset();
    if (target !== 'moa'  && window.MOAGame)  window.MOAGame.reset();
    if (target !== 'song' && window.SongGame) window.SongGame.reset();
    if (target !== 'pek'  && window.PEKGame)  window.PEKGame.reset();

    // Scrolla upp på vybyte
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  // ----- Dropdown "Välj spel" -----
  chooseGameBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = chooseGameMenu.classList.contains('hidden');
    closeAllMenus();
    if (isHidden) {
      chooseGameMenu.classList.remove('hidden');
      chooseGameBtn.setAttribute('aria-expanded', 'true');
      chooseGameChev.classList.add('rotate-180');
    }
  });

  // ----- Meatball-meny -----
  meatballBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = meatballMenu.classList.contains('hidden');
    closeAllMenus();
    if (isHidden) {
      meatballMenu.classList.remove('hidden');
      meatballBtn.setAttribute('aria-expanded', 'true');
    }
  });

  // Klicka utanför stänger menyer
  document.addEventListener('click', (e) => {
    if (!chooseGameMenu.contains(e.target) && !chooseGameBtn.contains(e.target) &&
        !meatballMenu.contains(e.target)   && !meatballBtn.contains(e.target)) {
      closeAllMenus();
    }
  });

  // Escape stänger menyer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllMenus();
  });

  // Alla element med [data-nav]
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      navigate(el.getAttribute('data-nav'));
    });
  });

  brandBtn.addEventListener('click', () => navigate('home'));

  // Exponera navigation globalt så spelen kan navigera ut
  window.LurKul = { navigate };

  // Initiera spel
  if (window.XYGame)   window.XYGame.init();
  if (window.MOAGame)  window.MOAGame.init();
  if (window.SongGame) window.SongGame.init();
  if (window.PEKGame)  window.PEKGame.init();

  // Starta på hem
  navigate('home');
})();
