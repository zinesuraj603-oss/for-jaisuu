(() => {
  'use strict';

  // --- Elements ---
  const unwrapScreen = document.getElementById('unwrapScreen');
  const unwrapBtn = document.getElementById('unwrapBtn');
  const careContent = document.getElementById('careContent');
  const petalLayer = document.getElementById('petalLayer');

  const bgAudio = document.getElementById('bgAudio');
  const musicPill = document.getElementById('musicPill');
  const musicIcon = document.getElementById('musicIcon');
  const musicLabel = document.getElementById('musicLabel');

  const jaismeenPhoto = document.getElementById('jaismeenPhoto');
  const photoFallback = document.getElementById('photoFallback');

  const teddyBtn = document.getElementById('teddyBtn');
  const hugActionBtn = document.getElementById('hugActionBtn');
  const teddySvg = document.getElementById('teddySvg');
  const hugCountEl = document.getElementById('hugCount');
  const teddyQuoteEl = document.getElementById('teddyQuote');
  const heatingPadBtn = document.getElementById('heatingPadBtn');
  const warmthGlow = document.getElementById('warmthGlow');
  const heatStatus = document.getElementById('heatStatus');

  const chocoGrid = document.getElementById('chocoGrid');
  const chocoNoteText = document.getElementById('chocoNoteText');
  const refillChocoBtn = document.getElementById('refillChocoBtn');

  const bouquetGrid = document.getElementById('bouquetGrid');
  const flowerWishText = document.getElementById('flowerWishText');
  const sprinklePetalsBtn = document.getElementById('sprinklePetalsBtn');

  const moodButtons = document.getElementById('moodButtons');
  const moodResponse = document.getElementById('moodResponse');

  const breathCircle = document.getElementById('breathCircle');
  const breathLabel = document.getElementById('breathLabel');
  const breathToggleBtn = document.getElementById('breathToggleBtn');

  const bubbleGrid = document.getElementById('bubbleGrid');
  const resetBubblesBtn = document.getElementById('resetBubblesBtn');

  const couponGrid = document.getElementById('couponGrid');

  const openLetterBtn = document.getElementById('openLetterBtn');
  const letterPaper = document.getElementById('letterPaper');

  // --- 1. Auto-detect Photo in assets/ ---
  function loadImageWithFallback(baseName, imgEl, fallbackEl) {
    const exts = ['jpg', 'png', 'jpeg', 'webp'];
    function attempt(idx) {
      if (idx >= exts.length) return;
      const src = `assets/${baseName}.${exts[idx]}`;
      const probe = new Image();
      probe.onload = () => {
        imgEl.src = src;
        imgEl.classList.remove('hidden');
        fallbackEl.classList.add('hidden');
      };
      probe.onerror = () => attempt(idx + 1);
      probe.src = src;
    }
    attempt(0);
  }

  loadImageWithFallback('photo', jaismeenPhoto, photoFallback);

  // --- 2. Audio Setup (assets/song.mp3 or Cozy Built-in Melody) ---
  const songCandidates = ['assets/song.mp3', 'assets/song.ogg', 'assets/song.wav'];
  let usingCustomSong = false;
  let customSongSrc = '';
  let isMusicPlaying = false;
  let audioCtx = null;
  let melodyTimer = null;
  let melodyStep = 0;

  // Soft music-box melody notes (C major pentatonic lullaby)
  const lullabyNotes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];

  function probeSong(index) {
    if (index >= songCandidates.length) return;
    const tester = document.createElement('audio');
    tester.preload = 'metadata';
    tester.onloadedmetadata = () => {
      usingCustomSong = true;
      customSongSrc = songCandidates[index];
      bgAudio.src = customSongSrc;
      updateMusicUI();
    };
    tester.onerror = () => probeSong(index + 1);
    tester.src = songCandidates[index];
  }
  probeSong(0);

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playSoftNote(freq) {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  function playPopSound() {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.09);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  function startMusic() {
    if (isMusicPlaying) return;
    if (usingCustomSong && customSongSrc) {
      bgAudio.volume = 0.55;
      bgAudio.play().then(() => {
        isMusicPlaying = true;
        updateMusicUI();
      }).catch(() => {
        startBuiltInMelody();
      });
    } else {
      startBuiltInMelody();
    }
  }

  function startBuiltInMelody() {
    getAudioContext();
    isMusicPlaying = true;
    clearInterval(melodyTimer);
    playSoftNote(lullabyNotes[melodyStep % lullabyNotes.length]);
    melodyStep += 1;
    melodyTimer = setInterval(() => {
      if (!isMusicPlaying) return;
      playSoftNote(lullabyNotes[melodyStep % lullabyNotes.length]);
      melodyStep += 1;
    }, 850);
    updateMusicUI();
  }

  function pauseMusic() {
    isMusicPlaying = false;
    bgAudio.pause();
    clearInterval(melodyTimer);
    melodyTimer = null;
    updateMusicUI();
  }

  function updateMusicUI() {
    const title = usingCustomSong ? 'Background Song' : 'Cozy Melody';
    musicIcon.textContent = isMusicPlaying ? '🎵' : '🔇';
    musicLabel.textContent = isMusicPlaying ? `${title}: Playing` : `${title}: Paused`;
    musicPill.classList.toggle('playing', isMusicPlaying);
  }

  musicPill.addEventListener('click', () => {
    if (isMusicPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  });

  // --- 3. Floating Petals & Hearts ---
  const petalSymbols = ['🌸', '🌷', '💗', '✨', '🌺'];

  function spawnFallingPetal(fastBurst = false) {
    const petal = document.createElement('span');
    petal.className = 'floating-petal';
    petal.textContent = petalSymbols[Math.floor(Math.random() * petalSymbols.length)];
    petal.style.left = `${Math.random() * 98}vw`;
    petal.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
    const duration = fastBurst ? 3.5 + Math.random() * 2.5 : 7 + Math.random() * 5;
    petal.style.animationDuration = `${duration}s`;
    petalLayer.appendChild(petal);
    setTimeout(() => petal.remove(), duration * 1000);
  }

  function spawnHeartBurst(x, y, count = 4) {
    const icons = ['💖', '💕', '🧸', '🌸', '✨'];
    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement('span');
      heart.className = 'float-heart';
      heart.textContent = icons[Math.floor(Math.random() * icons.length)];
      heart.style.left = `${x + (Math.random() - 0.5) * 70}px`;
      heart.style.top = `${y + (Math.random() - 0.5) * 30}px`;
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1200);
    }
  }

  setInterval(() => {
    if (!careContent.classList.contains('hidden')) {
      spawnFallingPetal(false);
    }
  }, 1400);

  // --- 4. Unwrap Gift Box ---
  unwrapBtn.addEventListener('click', (e) => {
    const rect = unwrapBtn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 10);
    unwrapScreen.classList.add('hidden');
    careContent.classList.remove('hidden');
    musicPill.classList.remove('hidden');
    startMusic();
    for (let i = 0; i < 8; i += 1) {
      setTimeout(() => spawnFallingPetal(true), i * 160);
    }
  });

  // --- 5. Teddy Bear Hugs + Heating Pad ---
  let hugs = 0;
  let heatingOn = false;
  const teddyQuotes = [
    '"Lo ek warm sa virtual hug, Jassu. Aaj zyada thakna mat 🧸"',
    '"Aaj ka rule simple hai: no extra kaam, sirf rest aur snacks."',
    '"Cramps annoying hote hain yaar, par tu strong hai — nikal jayega ye din bhi."',
    '"Thoda garm paani ya chai pee lena, sach mein farak padta hai ☕"',
    '"Bas ek deep breath lo Jaismeen, kisi cheez ki jaldi nahi hai aaj 🌸"',
    '"Paani piya? Ek chhota sip le lo aur shoulders relax karo 💧"',
  ];

  function triggerHug(event) {
    hugs += 1;
    hugCountEl.textContent = String(hugs);
    teddySvg.classList.remove('squish');
    void teddySvg.offsetWidth;
    teddySvg.classList.add('squish');
    setTimeout(() => teddySvg.classList.remove('squish'), 260);

    teddyQuoteEl.textContent = teddyQuotes[hugs % teddyQuotes.length];

    const rect = teddyBtn.getBoundingClientRect();
    const cx = event.clientX || rect.left + rect.width / 2;
    const cy = event.clientY || rect.top + rect.height / 2;
    spawnHeartBurst(cx, cy, 5);
  }

  teddyBtn.addEventListener('click', triggerHug);
  hugActionBtn.addEventListener('click', triggerHug);

  heatingPadBtn.addEventListener('click', () => {
    heatingOn = !heatingOn;
    teddySvg.classList.toggle('heating-on', heatingOn);
    warmthGlow.classList.toggle('active', heatingOn);
    heatingPadBtn.classList.toggle('active', heatingOn);
    heatingPadBtn.setAttribute('aria-pressed', String(heatingOn));
    heatingPadBtn.textContent = heatingOn ? '🔥 Heating Pad: ON' : '🔥 Turn On Heating Pad';
    heatStatus.textContent = heatingOn
      ? 'Warmth mode on hai! Thoda aaram se baitho ya let jao, sab theek ho jayega 💗'
      : 'Heating pad abhi off hai — cramp warmth ke liye on kar sakti ho.';
  });

  // --- 6. Interactive Pink Chocolate Box ---
  const chocolates = [
    {
      name: 'Strawberry Swirl',
      base: '#ff7bab',
      drizzle: '#fff0f6',
      shape: 'round',
      note: 'Chocolate koi sawal nahi poochti, bas mood theek kar deti hai. Enjoy Jassu 🍓',
    },
    {
      name: 'Dark Velvet',
      base: '#5a3335',
      drizzle: '#ffb3ce',
      shape: 'square',
      note: 'Fun fact: Dark chocolate mein magnesium hota hai, jo cramps relax karne mein help karta hai. Toh ye literally medicine hai 🍫',
    },
    {
      name: 'Caramel Heart',
      base: '#8a4f46',
      drizzle: '#ffd180',
      shape: 'heart',
      note: 'Aaj Jaismeen ke paas full permission hai bed pe pade rehne aur snacks khane ki 👑',
    },
    {
      name: 'Pink Rose Cream',
      base: '#ffa5c6',
      drizzle: '#ffffff',
      shape: 'round',
      note: 'Thoda grumpy feel hona bilkul normal hai aaj, kisi baat ka stress mat lena 🌸',
    },
    {
      name: 'Hazelnut Crunch',
      base: '#6f3e37',
      drizzle: '#f4c095',
      shape: 'square',
      note: 'Cramps agar insaan hote toh unko bahar nikal dete, tab tak ye chocolate hi sahi 😅',
    },
    {
      name: 'Raspberry Kiss',
      base: '#d94d80',
      drizzle: '#ffe0ec',
      shape: 'heart',
      note: 'Aaj sirf unhi logon ko reply karna jo mood kharab na karein, baaki sabko ignore maro.',
    },
    {
      name: 'White Vanilla',
      base: '#fff1e6',
      drizzle: '#ff85b3',
      shape: 'round',
      note: 'Periods ke time kisi bhi chocolate mein calories count nahi hoti, simple rule hai ✨',
    },
    {
      name: 'Cookie Ganache',
      base: '#4b2c2e',
      drizzle: '#ffd6e6',
      shape: 'square',
      note: 'Aaj ka din bhi smoothly nikal jayega, Jassu. Bas khud ka dhyan rakhna 💕',
    },
  ];

  function createChocoSvg(item, eaten) {
    if (eaten) {
      return `
        <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="40" cy="42" r="24" fill="#ffe0ec" stroke="#f29cbc" stroke-width="2.5" stroke-dasharray="4 4"/>
          <circle cx="33" cy="38" r="3" fill="#8a585c"/>
          <circle cx="46" cy="46" r="2.5" fill="#8a585c"/>
          <circle cx="44" cy="35" r="2" fill="#8a585c"/>
        </svg>
      `;
    }
    if (item.shape === 'heart') {
      return `
        <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 66 C40 66 14 48 14 30 C14 20 23 14 32 18 C36 20 39 24 40 27 C41 24 44 20 48 18 C57 14 66 20 66 30 C66 48 40 66 40 66 Z" fill="${item.base}" stroke="#4e3236" stroke-width="2.5"/>
          <path d="M24 30 Q40 24 54 34" stroke="${item.drizzle}" stroke-width="3" stroke-linecap="round"/>
          <path d="M28 42 Q40 37 50 45" stroke="${item.drizzle}" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
      `;
    }
    if (item.shape === 'square') {
      return `
        <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="16" width="48" height="48" rx="12" fill="${item.base}" stroke="#4e3236" stroke-width="2.5"/>
          <path d="M22 28 L58 28 M22 40 L58 40 M22 52 L58 52" stroke="${item.drizzle}" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
        </svg>
      `;
    }
    return `
      <svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="40" cy="40" r="25" fill="${item.base}" stroke="#4e3236" stroke-width="2.5"/>
        <path d="M24 34 Q40 22 56 34 Q40 46 24 46 Q40 58 56 46" stroke="${item.drizzle}" stroke-width="3" stroke-linecap="round" fill="none"/>
      </svg>
    `;
  }

  const eatenSet = new Set();

  function renderChocolates() {
    chocoGrid.innerHTML = '';
    chocolates.forEach((item, idx) => {
      const eaten = eatenSet.has(idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `choco-slot${eaten ? ' eaten' : ''}`;
      btn.innerHTML = `
        ${createChocoSvg(item, eaten)}
        <span class="choco-name">${eaten ? 'Yum! (Eaten)' : item.name}</span>
      `;
      btn.addEventListener('click', (e) => {
        if (eatenSet.has(idx)) {
          chocoNoteText.textContent = item.note;
          return;
        }
        eatenSet.add(idx);
        playPopSound();
        chocoNoteText.textContent = `${item.name}: ${item.note}`;
        spawnHeartBurst(e.clientX, e.clientY, 4);
        renderChocolates();
      });
      chocoGrid.appendChild(btn);
    });
  }

  refillChocoBtn.addEventListener('click', () => {
    eatenSet.clear();
    renderChocolates();
    chocoNoteText.textContent = 'Nayi chocolates aa gayi hain! Phir se try kar sakti ho, Jassu 🍫✨';
  });

  renderChocolates();

  // --- 7. Fresh Pink Bouquets (4 Photos + Comfort Wishes) ---
  const bouquets = [
    {
      src: 'assets/bouquet1.jpg',
      caption: 'Bouquet #1 — Cozy Wishes 🌸',
      wish: 'Wish #1: Jaldi se cramps kam ho jayein aur aaj ka din thoda easy lage, Jassu 🌸',
    },
    {
      src: 'assets/bouquet2.jpg',
      caption: 'Bouquet #2 — Soft Comfort 🌹',
      wish: 'Wish #2: Garm chai/coffee, cozy blanket, aur bilkul zero stress aaj Jaismeen ke liye 🌹',
    },
    {
      src: 'assets/bouquet3.jpg',
      caption: 'Bouquet #3 — Sweet Energy 🌷',
      wish: 'Wish #3: Achhi neend aur jo bhi khane ka mann kare wo mil jaye aaj 🌷',
    },
    {
      src: 'assets/bouquet4.jpg',
      caption: 'Bouquet #4 — Good Vibes ✨',
      wish: 'Wish #4: Bas apna khayal rakhna, aur jab bhi bore ho toh text kar dena — Suraj ✨',
    },
  ];

  let activeBouquetIdx = -1;

  function selectBouquet(idx, clientX, clientY) {
    activeBouquetIdx = idx;
    const item = bouquets[idx];
    flowerWishText.textContent = item.wish;

    const cards = bouquetGrid.querySelectorAll('.bouquet-card');
    cards.forEach((c, i) => {
      c.classList.toggle('active', i === idx);
      if (i === idx) {
        c.classList.remove('pop');
        void c.offsetWidth;
        c.classList.add('pop');
        setTimeout(() => c.classList.remove('pop'), 240);
      }
    });

    if (clientX && clientY) {
      spawnHeartBurst(clientX, clientY, 5);
    } else if (cards[idx]) {
      const rect = cards[idx].getBoundingClientRect();
      spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 5);
    }
    for (let i = 0; i < 6; i += 1) {
      setTimeout(() => spawnFallingPetal(true), i * 80);
    }
  }

  function renderBouquets() {
    bouquetGrid.innerHTML = '';
    bouquets.forEach((b, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bouquet-card';
      btn.innerHTML = `
        <div class="bouquet-frame">
          <img src="${b.src}" alt="${b.caption}" class="bouquet-img" loading="lazy" />
        </div>
        <span class="bouquet-caption">${b.caption}</span>
        <span class="bouquet-tap-tag">Tap for wish ✨</span>
      `;
      btn.addEventListener('click', (e) => selectBouquet(idx, e.clientX, e.clientY));
      bouquetGrid.appendChild(btn);
    });
  }

  sprinklePetalsBtn.addEventListener('click', () => {
    const nextIdx = (activeBouquetIdx + 1) % bouquets.length;
    selectBouquet(nextIdx);
    for (let i = 0; i < 10; i += 1) {
      setTimeout(() => spawnFallingPetal(true), i * 80);
    }
  });

  renderBouquets();

  // --- 8. Mood Selector ---
  const moodReplies = {
    cramps:
      'Upar wala heating pad on karo, aur sach mein ek hot water bag ya garm paani ki bottle rakh lo. Thoda garm paani piyo aur neeche wala breathing circle 2 baar try karo — thoda better lagega.',
    cravings:
      'Toh wait kis baat ka! Upar wala chocolate box khatam karo pehle, aur neeche Coupon #1 claim kar lena — real chocolate bhi banti hai 🍫',
    tired:
      'Sach bolun toh low energy aur chidchidapan aaj bilkul valid hai. Phone side mein rakho, blanket lo aur ek achhi si nap le lo, Jassu 😴',
    laugh:
      'Ek bekar sa joke suno: Teddy bear ne dessert khane se mana kyun kiya? Kyunki wo pehle se stuffed tha! 🧸 ...Theek hai joke average tha, par thodi si smile toh aayi hogi 😄',
  };

  moodButtons.addEventListener('click', (e) => {
    const btn = e.target.closest('.mood-btn');
    if (!btn) return;
    moodButtons.querySelectorAll('.mood-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const key = btn.dataset.mood;
    moodResponse.textContent = moodReplies[key] || '';
  });

  // --- 9. 4-7-8 Calm Breathing Bubble ---
  let breathRunning = false;
  let breathTimers = [];

  function clearBreathTimers() {
    breathTimers.forEach((id) => clearTimeout(id));
    breathTimers = [];
  }

  function runBreathCycle() {
    if (!breathRunning) return;
    breathCircle.className = 'breath-circle inhale';
    breathLabel.textContent = 'Inhale (4s)';

    breathTimers.push(
      setTimeout(() => {
        if (!breathRunning) return;
        breathCircle.className = 'breath-circle hold';
        breathLabel.textContent = 'Hold (7s)';
      }, 4000)
    );

    breathTimers.push(
      setTimeout(() => {
        if (!breathRunning) return;
        breathCircle.className = 'breath-circle exhale';
        breathLabel.textContent = 'Exhale (8s)';
      }, 11000)
    );

    breathTimers.push(
      setTimeout(() => {
        if (breathRunning) runBreathCycle();
      }, 19000)
    );
  }

  breathToggleBtn.addEventListener('click', () => {
    breathRunning = !breathRunning;
    clearBreathTimers();
    if (breathRunning) {
      breathToggleBtn.textContent = 'Pause Breathing';
      runBreathCycle();
    } else {
      breathCircle.className = 'breath-circle';
      breathLabel.textContent = 'Ready';
      breathToggleBtn.textContent = 'Start Breathing';
    }
  });

  // --- 10. Heart Bubble Wrap ---
  function renderBubbles() {
    bubbleGrid.innerHTML = '';
    for (let i = 0; i < 16; i += 1) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'heart-bubble';
      b.textContent = '💗';
      b.setAttribute('aria-label', 'Pop heart bubble');
      b.addEventListener('click', () => {
        if (b.classList.contains('popped')) return;
        b.classList.add('popped');
        b.textContent = '✨';
        playPopSound();
      });
      bubbleGrid.appendChild(b);
    }
  }

  resetBubblesBtn.addEventListener('click', renderBubbles);
  renderBubbles();

  // --- 11. Real-Life Care Coupons ---
  const coupons = [
    {
      icon: '🍫',
      title: 'Chocolate / Snack Treat',
      desc: 'Apni pasand ki chocolate ya ice cream ke liye valid — bina kisi formality ke.',
      code: 'JASSU-SNACK-01',
    },
    {
      icon: '💬',
      title: 'No-Judgment Rant Pass',
      desc: 'Kisi baat pe gussa ya irritation ho toh text kar dena, main bas sununga.',
      code: 'RANT-PASS-02',
    },
    {
      icon: '😂',
      title: 'Distraction / Meme Drop',
      desc: 'Bore ho rahi ho ya dard se dhyaan hatana ho, toh funny reels ya random baatein ready hain.',
      code: 'CHILL-VIBE-03',
    },
    {
      icon: '😴',
      title: 'Zero-Reply Peace Pass',
      desc: 'Messages seen chhod ke aaram se so sakti ho, koi bura nahi manega.',
      code: 'REST-MODE-04',
    },
  ];

  const claimedCoupons = new Set();

  function renderCoupons() {
    couponGrid.innerHTML = '';
    coupons.forEach((c, idx) => {
      const claimed = claimedCoupons.has(idx);
      const card = document.createElement('div');
      card.className = `coupon-card${claimed ? ' claimed' : ''}`;
      card.innerHTML = `
        <div class="coupon-top">
          <span class="coupon-icon">${c.icon}</span>
          <div>
            <h3>${c.title}</h3>
            <p>${c.desc}</p>
          </div>
        </div>
        <div class="coupon-foot">
          <span class="coupon-code">${c.code}</span>
          <button type="button" class="coupon-btn">${claimed ? 'Claimed ✓' : 'Claim Ticket'}</button>
        </div>
      `;
      card.querySelector('.coupon-btn').addEventListener('click', (e) => {
        if (claimedCoupons.has(idx)) {
          claimedCoupons.delete(idx);
        } else {
          claimedCoupons.add(idx);
          spawnHeartBurst(e.clientX, e.clientY, 6);
        }
        renderCoupons();
      });
      couponGrid.appendChild(card);
    });
  }

  renderCoupons();

  // --- 12. Sealed Envelope Letter ---
  openLetterBtn.addEventListener('click', (e) => {
    const rect = openLetterBtn.getBoundingClientRect();
    spawnHeartBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
    openLetterBtn.classList.add('hidden');
    letterPaper.classList.remove('hidden');
  });
})();
