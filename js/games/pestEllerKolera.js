// js/games/pestEllerKolera.js
// Ansvar: Spel 4 "Pest eller kolera" — två otrevliga eller roliga alternativ per par.
// Tap på kortet växlar mellan Alternativ A och B. Knappen "Nästa par" laddar nytt par.

(function () {
  const data = () => window.LURKUL_DATA.pek;

  let order = [];
  let cursor = 0;
  let side = 0;        // 0 = A, 1 = B
  let busy = false;

  const els = {};

  function cacheEls() {
    els.start    = document.getElementById('pek-start');
    els.play     = document.getElementById('pek-play');
    els.startBtn = document.getElementById('pek-startBtn');
    els.card     = document.getElementById('pek-card');
    els.label    = document.getElementById('pek-cardLabel');
    els.text     = document.getElementById('pek-cardText');
    els.counter  = document.getElementById('pek-counter');
    els.next     = document.getElementById('pek-next');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildOrder() {
    order = shuffle(data().map((_, i) => i));
    cursor = 0;
  }

  function currentPair() {
    return data()[order[cursor]];
  }

  function renderSide() {
    const pair = currentPair();
    if (side === 0) {
      els.label.textContent = 'Alternativ A';
      els.text.textContent  = pair.a;
      els.card.classList.remove('is-flipped');
    } else {
      els.label.textContent = 'Alternativ B';
      els.text.textContent  = pair.b;
      els.card.classList.add('is-flipped');
    }
    els.counter.textContent = `Par ${cursor + 1}`;
  }

  function flipSide() {
    if (busy) return;
    busy = true;
    els.card.classList.add('is-flipping');
    setTimeout(() => {
      side = side === 0 ? 1 : 0;
      renderSide();
      els.card.classList.remove('is-flipping');
      els.card.classList.add('flip-in');
      setTimeout(() => {
        els.card.classList.remove('flip-in');
        busy = false;
      }, 280);
    }, 220);
  }

  function nextPair() {
    if (busy) return;
    busy = true;
    els.card.classList.add('is-flipping');
    setTimeout(() => {
      cursor += 1;
      if (cursor >= order.length) buildOrder();
      side = 0;
      renderSide();
      els.card.classList.remove('is-flipping');
      els.card.classList.add('flip-in');
      setTimeout(() => {
        els.card.classList.remove('flip-in');
        busy = false;
      }, 280);
    }, 220);
  }

  function start() {
    els.start.classList.add('hidden');
    els.play.classList.remove('hidden');
    buildOrder();
    side = 0;
    renderSide();
  }

  function reset() {
    els.start.classList.remove('hidden');
    els.play.classList.add('hidden');
    cursor = 0;
    side = 0;
  }

  function init() {
    cacheEls();
    els.startBtn.addEventListener('click', start);
    els.card.addEventListener('click', flipSide);
    els.card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipSide(); }
    });
    els.next.addEventListener('click', (e) => { e.stopPropagation(); nextPair(); });
  }

  window.PEKGame = { init, reset };
})();
