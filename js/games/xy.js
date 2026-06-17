// js/games/xy.js
// Ansvar: Spel 1 "X & Y" — slumpar ihop två situationer ur poolen i data.js.
// De två situationerna kommer ALLTID från olika kategorier. Tap växlar mellan
// situationerna, knappen "Nästa par" drar ett nytt par. Exponerar window.XYGame.

(function () {
  const data = () => window.LURKUL_DATA.xy;

  let pair = null;     // { x: {text,category}, y: {text,category} }
  let side = 0;        // 0 = första situationen, 1 = andra
  let pairNo = 0;      // räknare för visade par
  let busy = false;    // skydd mot dubbla taps under animation
  let recent = [];     // index på senast visade situationer (undvik direkt upprepning)

  const els = {};

  function cacheEls() {
    els.start    = document.getElementById('xy-start');
    els.play     = document.getElementById('xy-play');
    els.startBtn = document.getElementById('xy-startBtn');
    els.card     = document.getElementById('xy-card');
    els.label    = document.getElementById('xy-cardLabel');
    els.text     = document.getElementById('xy-cardText');
    els.counter  = document.getElementById('xy-counter');
    els.next     = document.getElementById('xy-next');
  }

  function randInt(n) { return Math.floor(Math.random() * n); }

  // Plockar ett slumpat index ur en lista av kandidater, helst ett som inte
  // nyligen visats. Om alla nyligen visats faller vi tillbaka på hela listan.
  function pickFrom(indices) {
    const fresh = indices.filter((i) => !recent.includes(i));
    const list = fresh.length ? fresh : indices;
    return list[randInt(list.length)];
  }

  // Slumpar fram ett par där de två situationerna har olika kategori.
  function pickPair() {
    const pool = data();
    const allIdx = pool.map((_, i) => i);

    const xi = pickFrom(allIdx);
    const xCat = pool[xi].category;

    const yCandidates = allIdx.filter((i) => i !== xi && pool[i].category !== xCat);
    const yi = pickFrom(yCandidates);

    // Kom ihåg de senaste fyra för att undvika direkt upprepning
    recent = [xi, yi, ...recent].slice(0, 4);

    return { x: pool[xi], y: pool[yi] };
  }

  function renderSide() {
    if (side === 0) {
      els.label.textContent = 'Något man kan säga…';
      els.text.textContent  = pair.x.text;
      els.card.classList.remove('is-flipped');
    } else {
      els.label.textContent = '…och även:';
      els.text.textContent  = pair.y.text;
      els.card.classList.add('is-flipped');
    }
    els.counter.textContent = `Par ${pairNo}`;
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
      pair = pickPair();
      pairNo += 1;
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
    recent = [];
    pair = pickPair();
    pairNo = 1;
    side = 0;
    renderSide();
  }

  function reset() {
    els.start.classList.remove('hidden');
    els.play.classList.add('hidden');
    pair = null;
    pairNo = 0;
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

  window.XYGame = { init, reset };
})();
