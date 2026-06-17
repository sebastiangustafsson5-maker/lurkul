// js/games/medAndraOrd.js
// Ansvar: Spel 2 "Med andra ord" — 60-sekunders rundor med slumpade ord.
// Svep UPP = rätt gissning, svep NER = skip/fel. Buzzer + slutskärm när tiden tar slut.

(function () {
  const words = () => window.LURKUL_DATA.moa;

  const DURATION = 60;          // sekunder
  const SWIPE_THRESHOLD = 90;   // px innan swipe registreras
  const SWIPE_VELOCITY = 0.6;   // px/ms — snabb svep registreras tidigare

  let pool = [];
  let rightCount = 0;
  let skipCount = 0;
  let timeLeft = DURATION;
  let timerId = null;
  let running = false;
  let audioCtx = null;

  // Drag-state
  let dragging = false;
  let startY = 0;
  let startX = 0;
  let startT = 0;
  let dy = 0;
  let pointerId = null;

  const els = {};

  function cacheEls() {
    els.start       = document.getElementById('moa-start');
    els.startBtn    = document.getElementById('moa-startBtn');
    els.play        = document.getElementById('moa-play');
    els.end         = document.getElementById('moa-end');
    els.timer       = document.getElementById('moa-timer');
    els.bar         = document.getElementById('moa-bar');
    els.card        = document.getElementById('moa-card');
    els.word        = document.getElementById('moa-word');
    els.overlay     = document.getElementById('moa-overlay');
    els.overlayIcon = document.getElementById('moa-overlayIcon');
    els.hintUp      = document.getElementById('moa-hintUp');
    els.hintDown    = document.getElementById('moa-hintDown');
    els.right       = document.getElementById('moa-right');
    els.skip        = document.getElementById('moa-skip');
    els.finalRight  = document.getElementById('moa-finalRight');
    els.finalSkip   = document.getElementById('moa-finalSkip');
    els.again       = document.getElementById('moa-again');
    els.quit        = document.getElementById('moa-quit');
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function fillPool() { pool = shuffle(words()); }

  function setWord(w) {
    els.word.classList.remove('is-swapping');
    void els.word.offsetWidth;
    els.word.classList.add('is-swapping');
    setTimeout(() => { els.word.textContent = w; }, 100);
  }

  function nextWord() {
    if (!running) return;
    if (pool.length === 0) fillPool();
    setWord(pool.pop());
  }

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  }

  function tick() {
    timeLeft -= 1;
    els.timer.textContent = formatTime(Math.max(timeLeft, 0));
    els.bar.style.width = `${(timeLeft / DURATION) * 100}%`;
    if (timeLeft <= 10) els.timer.classList.add('low');
    if (timeLeft <= 0) stopRound(true);
  }

  function startRound() {
    fillPool();
    rightCount = 0;
    skipCount = 0;
    els.right.textContent = '0';
    els.skip.textContent  = '0';
    timeLeft = DURATION;
    els.timer.textContent = formatTime(DURATION);
    els.timer.classList.remove('low');
    els.bar.style.width = '100%';

    els.start.classList.add('hidden');
    els.end.classList.add('hidden');
    els.play.classList.remove('hidden');

    resetCardTransform();
    running = true;
    nextWord();
    if (timerId) clearInterval(timerId);
    timerId = setInterval(tick, 1000);
  }

  function buzzerSound() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx;
      const now = ctx.currentTime;
      [0, 0.18].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(220, now + delay);
        osc.frequency.exponentialRampToValueAtTime(110, now + delay + 0.15);
        gain.gain.setValueAtTime(0.0001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.35, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + 0.18);
      });
    } catch (e) {}
  }

  function tinyTick(positive) {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(positive ? 660 : 320, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (e) {}
  }

  function vibrate() {
    if (navigator.vibrate) navigator.vibrate([200, 80, 200, 80, 300]);
  }

  function stopRound(buzzer = false) {
    running = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    resetCardTransform();
    els.play.classList.add('hidden');
    els.end.classList.remove('hidden');
    els.finalRight.textContent = rightCount;
    els.finalSkip.textContent  = skipCount;

    if (buzzer) {
      buzzerSound();
      vibrate();
      document.body.classList.remove('flash');
      void document.body.offsetWidth;
      document.body.classList.add('flash');
      setTimeout(() => document.body.classList.remove('flash'), 700);

      const buzz = document.getElementById('buzzer');
      if (buzz) {
        buzz.classList.remove('animate-buzz');
        void buzz.offsetWidth;
        buzz.classList.add('animate-buzz');
      }
    }
  }

  function reset() {
    running = false;
    if (timerId) { clearInterval(timerId); timerId = null; }
    resetCardTransform();
    els.play.classList.add('hidden');
    els.end.classList.add('hidden');
    els.start.classList.remove('hidden');
    els.timer.classList.remove('low');
    els.timer.textContent = formatTime(DURATION);
    els.bar.style.width = '100%';
    rightCount = 0;
    skipCount = 0;
  }

  // ===== Swipe / drag =====
  function resetCardTransform() {
    els.card.style.transition = '';
    els.card.style.transform = '';
    els.overlay.style.opacity = '0';
    els.overlay.style.background = '';
    els.overlayIcon.textContent = '';
    if (els.hintUp)   els.hintUp.style.opacity   = '1';
    if (els.hintDown) els.hintDown.style.opacity = '1';
  }

  function updateDragVisual(delta) {
    const abs = Math.abs(delta);
    const tilt = (delta / 20).toFixed(2);
    els.card.style.transition = 'none';
    els.card.style.transform = `translateY(${delta}px) rotate(${tilt}deg)`;

    const intensity = Math.min(abs / SWIPE_THRESHOLD, 1);
    els.overlay.style.opacity = intensity * 0.85;
    if (delta < 0) {
      // upp = rätt → grön
      els.overlay.style.background = 'rgba(83,123,66,0.55)';
      els.overlayIcon.textContent = '✓';
    } else {
      // ner = skip → mörkare korall
      els.overlay.style.background = 'rgba(132,60,60,0.55)';
      els.overlayIcon.textContent = '✕';
    }

    // Dämpa hints när man drar
    if (els.hintUp)   els.hintUp.style.opacity   = delta < 0 ? '0' : `${1 - intensity}`;
    if (els.hintDown) els.hintDown.style.opacity = delta > 0 ? '0' : `${1 - intensity}`;
  }

  function flyOut(direction) {
    // direction: -1 upp (rätt), +1 ner (skip)
    const distance = direction * (window.innerHeight * 0.9);
    els.card.style.transition = 'transform 220ms ease-out, opacity 220ms ease-out';
    els.card.style.transform = `translateY(${distance}px) rotate(${direction * 8}deg)`;
    els.card.style.opacity = '0';

    if (direction < 0) { rightCount += 1; els.right.textContent = rightCount; tinyTick(true); }
    else                { skipCount  += 1; els.skip.textContent  = skipCount;  tinyTick(false); }

    setTimeout(() => {
      // återställ position omedelbart innan nytt ord visas
      els.card.style.transition = 'none';
      els.card.style.opacity = '0';
      els.card.style.transform = `translateY(${-direction * 40}px)`;
      nextWord();
      // Animera in från andra hållet
      requestAnimationFrame(() => {
        els.card.style.transition = 'transform 220ms ease-out, opacity 220ms ease-out';
        els.card.style.transform = 'translateY(0) rotate(0deg)';
        els.card.style.opacity = '1';
        els.overlay.style.opacity = '0';
        els.overlayIcon.textContent = '';
        if (els.hintUp)   els.hintUp.style.opacity   = '1';
        if (els.hintDown) els.hintDown.style.opacity = '1';
      });
    }, 220);
  }

  function snapBack() {
    els.card.style.transition = 'transform 200ms ease-out';
    els.card.style.transform = 'translateY(0) rotate(0deg)';
    els.overlay.style.opacity = '0';
    if (els.hintUp)   els.hintUp.style.opacity   = '1';
    if (els.hintDown) els.hintDown.style.opacity = '1';
  }

  function onPointerDown(e) {
    if (!running) return;
    dragging = true;
    pointerId = e.pointerId;
    startY = e.clientY;
    startX = e.clientX;
    startT = performance.now();
    dy = 0;
    try { els.card.setPointerCapture(pointerId); } catch (err) {}
  }

  function onPointerMove(e) {
    if (!dragging || e.pointerId !== pointerId) return;
    dy = e.clientY - startY;
    updateDragVisual(dy);
  }

  function onPointerEnd(e) {
    if (!dragging) return;
    if (e.pointerId !== pointerId && e.type !== 'pointercancel') return;
    dragging = false;
    try { els.card.releasePointerCapture(pointerId); } catch (err) {}

    const elapsed = performance.now() - startT;
    const velocity = Math.abs(dy) / Math.max(elapsed, 1); // px/ms
    const crossed = Math.abs(dy) > SWIPE_THRESHOLD || velocity > SWIPE_VELOCITY;

    if (crossed && dy < 0)      flyOut(-1); // upp → rätt
    else if (crossed && dy > 0) flyOut(+1); // ner → skip
    else                         snapBack();
  }

  function onKey(e) {
    if (!running) return;
    if (e.key === 'ArrowUp')   { e.preventDefault(); flyOut(-1); }
    if (e.key === 'ArrowDown') { e.preventDefault(); flyOut(+1); }
  }

  function init() {
    cacheEls();
    els.startBtn.addEventListener('click', startRound);
    els.again.addEventListener('click', startRound);
    els.quit.addEventListener('click', () => {
      reset();
      window.LurKul.navigate('home');
    });

    // Pointer events täcker mus + touch + penna
    els.card.addEventListener('pointerdown',   onPointerDown);
    els.card.addEventListener('pointermove',   onPointerMove);
    els.card.addEventListener('pointerup',     onPointerEnd);
    els.card.addEventListener('pointercancel', onPointerEnd);
    els.card.addEventListener('keydown',       onKey);
  }

  window.MOAGame = { init, reset, stop: () => stopRound(false) };
})();
