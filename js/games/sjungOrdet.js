// js/games/sjungOrdet.js
// Ansvar: Spel 3 "Sjung ordet" — visar ett ord (svenskt eller engelskt) i taget.
// Spelarna ska sjunga en låt som innehåller ordet. Inget tidtagarur — tap för nästa.

(function () {
  const data = () => window.LURKUL_DATA.song;

  let pool = [];
  let round = 0;
  let busy = false;

  const els = {};

  function cacheEls() {
    els.start    = document.getElementById('song-start');
    els.startBtn = document.getElementById('song-startBtn');
    els.play     = document.getElementById('song-play');
    els.card     = document.getElementById('song-card');
    els.word     = document.getElementById('song-word');
    els.count    = document.getElementById('song-count');
    els.endBtn   = document.getElementById('song-end');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fillPool() { pool = shuffle(data()); }

  function showNextWord() {
    if (pool.length === 0) fillPool();
    const w = pool.pop();
    els.word.classList.remove('is-swapping');
    void els.word.offsetWidth;
    els.word.classList.add('is-swapping');
    setTimeout(() => { els.word.textContent = w; }, 100);
    round += 1;
    els.count.textContent = round;
  }

  function onCardTap() {
    if (busy) return;
    busy = true;
    showNextWord();
    setTimeout(() => { busy = false; }, 220);
  }

  function start() {
    fillPool();
    round = 0;
    els.start.classList.add('hidden');
    els.play.classList.remove('hidden');
    showNextWord();
  }

  function reset() {
    els.play.classList.add('hidden');
    els.start.classList.remove('hidden');
    round = 0;
    pool = [];
  }

  function init() {
    cacheEls();
    els.startBtn.addEventListener('click', start);
    els.card.addEventListener('click', onCardTap);
    els.card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onCardTap(); }
    });
    els.endBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      reset();
      window.LurKul.navigate('home');
    });
  }

  window.SongGame = { init, reset };
})();
