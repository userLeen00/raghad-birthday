/* =========================================================
   Birthday Chaos — main script
   Stages: gate → lock (countdown) → chaos (meme takeover) → party
   ========================================================= */
(function () {
  'use strict';

  const C = window.BDAY;
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const rand = function (a, b) { return a + Math.random() * (b - a); };
  const pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };
  const clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  const pad = function (n) { return String(n).padStart(2, '0'); };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- setup ---------- */
  const params = new URLSearchParams(location.search);
  const isPreview = !!C.previewKey && params.get('preview') === C.previewKey;
  let target = Date.parse(C.birthday);
  if (isPreview) {
    const secs = parseFloat(params.get('in'));
    target = Date.now() + (isFinite(secs) ? secs * 1000 : 0);
  }

  $$('[data-name]').forEach(function (el) { el.textContent = C.name; });
  $$('[data-os-name]').forEach(function (el) { el.textContent = C.name + 'OS'; });

  let phase = 'gate';
  let unlocked = false;

  const lock = $('#lock'), party = $('#party'), chaos = $('#chaos');
  const toastEl = $('#toast');
  let toastTimer = null;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2400);
  }

  /* ---------- mute / music ---------- */
  const muteBtn = $('#muteBtn'), musicBtn = $('#musicBtn');
  function renderMute() {
    const m = Sound.isMuted();
    muteBtn.textContent = m ? '🔇' : '🔊';
    muteBtn.setAttribute('aria-label', m ? 'Unmute sound' : 'Mute sound');
  }
  renderMute();
  muteBtn.addEventListener('click', function () {
    Sound.init();
    Sound.setMuted(!Sound.isMuted());
    renderMute();
  });
  function renderMusic() {
    const on = Sound.isSongOn();
    musicBtn.textContent = on ? '⏸ song' : '▶ song';
    musicBtn.setAttribute('aria-label', on ? 'Pause the song' : 'Play the song');
  }
  musicBtn.addEventListener('click', function () {
    if (Sound.isSongOn()) Sound.stopSong(); else Sound.startSong();
    renderMusic();
  });

  /* ---------- Amman clock + date label ---------- */
  const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Amman', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Amman', month: 'long', day: 'numeric' });
  $('#unlockDateLabel').textContent = isPreview ? 'the timer ends' : dateFmt.format(new Date(target)) + ' (Amman time)';
  if (isPreview) {
    const badge = document.createElement('a');
    badge.className = 'preview-badge mono';
    badge.href = location.pathname;
    badge.textContent = '🧪 TEST MODE: countdown skipped · tap for the real link';
    document.body.appendChild(badge);
  }
  function updateClock() { $('#clock').textContent = 'AMM ' + clockFmt.format(new Date()); }
  updateClock();
  setInterval(updateClock, 1000);

  /* =========================================================
     STAGE 0 — GATE
     ========================================================= */
  const gate = $('#gate');
  $('#gateBtn').addEventListener('click', function () {
    Sound.init();
    Sound.play('whoosh');
    gate.classList.add('gone');
    setTimeout(function () { gate.remove(); }, 650);
    if (isPreview && params.get('skip') === 'party') { startParty(); return; }
    phase = 'lock';
    startTerminal();
  });

  /* =========================================================
     STAGE 1 — COUNTDOWN
     ========================================================= */
  const cd = { d: $('#cdD'), h: $('#cdH'), m: $('#cdM'), s: $('#cdS') };
  const last = {};
  const DECRYPT_WINDOW = 7 * 24 * 3600 * 1000;

  function setNum(key, val) {
    if (last[key] === val) return;
    last[key] = val;
    const el = cd[key];
    el.textContent = val;
    if (!reduceMotion) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }

  function render(diff) {
    const total = Math.max(0, Math.ceil(diff / 1000));
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    setNum('d', pad(d)); setNum('h', pad(h)); setNum('m', pad(m)); setNum('s', pad(s));
    const pct = diff <= 0 ? 100 : clamp(100 - (diff / DECRYPT_WINDOW) * 100, 0, 99.9);
    $('#decryptPct').textContent = pct.toFixed(1) + '%';
    $('#decryptBar').style.width = pct + '%';
    lock.classList.toggle('final', diff > 0 && diff <= 10000);
    if (diff > 0 && diff <= 10000 && phase === 'lock') setTaunt(total + '… ' + pick(['omg omg omg', 'brace yourself', 'it\'s happening', 'hold ur phone tight', 'no going back']));
  }

  function countdownLoop() {
    const diff = target - Date.now();
    if (diff <= 0) { render(0); if (!unlocked) onUnlockReady(); return; }
    render(diff);
    if (phase === 'lock') Sound.play('tick');
    // re-sync to the exact second boundary each time
    setTimeout(countdownLoop, (diff % 1000) + 15);
  }
  // (countdownLoop is started at the bottom, once everything is set up)

  /* terminal log */
  const LOG = [
    '[sys] hiding the cake from ' + C.name + '…',
    '[sys] inflating balloons (32%)',
    '[warn] birthday levels rising',
    '[sys] bribing the clock to go faster… denied',
    '[sys] loading memes.zip (4.2 GB)',
    '[ok] confetti cannons armed',
    '[warn] aura readings off the charts',
    '[sys] teaching the button to run away',
    '[sys] rehearsing the birthday song 🎤',
    '[err] patience.exe not found',
    '[ok] vibes: immaculate',
    '[sys] counting candles… no comment',
    '[warn] slay levels exceed safe limits',
    '[sys] writing a very serious message'
  ];
  let logI = 0, logTimer = null;
  function startTerminal() {
    const term = $('#terminal');
    function add() {
      if (phase !== 'lock') return;
      const p = document.createElement('p');
      p.textContent = '> ' + LOG[logI++ % LOG.length];
      term.appendChild(p);
      while (term.children.length > 5) term.removeChild(term.firstChild);
    }
    add();
    logTimer = setInterval(add, 2600);
  }

  /* ---------- the mischievous UNLOCK button ---------- */
  const btn = $('#unlockBtn');
  const tauntEl = $('#taunt'), attemptsEl = $('#attempts');
  let floating = false, attempts = 0, lastMove = 0;
  const TAUNTS = [
    'nice try 💀', 'not yet bestie', 'skill issue fr', 'nuh uh 🙅‍♀️', 'it\'s not giving unlocked',
    'patience is a virtue (allegedly)', 'the audacity 😭', 'sir this is a countdown',
    'ur too early, touch grass 🌱', 'bro thought 💀', 'lol. lmao even.', 'error: too impatient',
    'the button said no ✋', 'caught in 4k trying to cheat 📸', 'respectfully… no'
  ];
  function setTaunt(t) {
    tauntEl.textContent = t;
    tauntEl.classList.remove('pop'); void tauntEl.offsetWidth; tauntEl.classList.add('pop');
  }
  function bumpAttempts() {
    attempts++;
    let note = 'attempts: ' + attempts;
    if (attempts >= 30) note += ' — ok you\'re actually unhinged 😭';
    else if (attempts >= 15) note += ' — respect. still no.';
    else if (attempts >= 8) note += ' — this is getting embarrassing';
    attemptsEl.textContent = note;
  }

  function toFloating() {
    if (floating) return;
    const r = btn.getBoundingClientRect();
    btn.style.left = r.left + 'px';
    btn.style.top = r.top + 'px';
    btn.classList.add('floating');
    floating = true;
  }

  function moveAway(px, py) {
    if (unlocked || phase !== 'lock') return;
    const now = performance.now();
    if (now - lastMove < 140) return;
    lastMove = now;
    toFloating();
    const r = btn.getBoundingClientRect();
    const bw = r.width, bh = r.height;
    const padX = 12, topPad = 64;
    const maxX = Math.max(padX, window.innerWidth - bw - padX);
    const maxY = Math.max(topPad, window.innerHeight - bh - padX);
    const cx = r.left + bw / 2, cy = r.top + bh / 2;
    const ang = Math.atan2(cy - py, cx - px) + rand(-0.8, 0.8);
    const dist = rand(130, 260);
    let nx = cx + Math.cos(ang) * dist - bw / 2;
    let ny = cy + Math.sin(ang) * dist - bh / 2;
    if (nx < padX || nx > maxX || ny < topPad || ny > maxY) {
      // cornered → teleport somewhere far from the finger/cursor
      for (let i = 0; i < 16; i++) {
        const rx = rand(padX, maxX), ry = rand(topPad, maxY);
        if (Math.hypot(rx + bw / 2 - px, ry + bh / 2 - py) > 220) { nx = rx; ny = ry; break; }
      }
    }
    btn.style.left = clamp(nx, padX, maxX) + 'px';
    btn.style.top = clamp(ny, topPad, maxY) + 'px';
    btn.style.setProperty('--rot', rand(-14, 14).toFixed(1) + 'deg');
    btn.classList.remove('squish'); void btn.offsetWidth; btn.classList.add('squish');
    bumpAttempts();
    setTaunt(pick(TAUNTS));
    Sound.play('nope');
  }

  function distToBtn(x, y) {
    const r = btn.getBoundingClientRect();
    const dx = Math.max(r.left - x, 0, x - r.right);
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    return Math.hypot(dx, dy);
  }

  // desktop: dodge when the cursor gets close
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || unlocked || phase !== 'lock') return;
    if (distToBtn(e.clientX, e.clientY) < 70) moveAway(e.clientX, e.clientY);
  });
  // touch: dodge when a finger lands near it (passive → scrolling stays normal)
  document.addEventListener('touchstart', function (e) {
    if (unlocked || phase !== 'lock' || e.target === btn || btn.contains(e.target)) return;
    const t = e.touches[0];
    if (t && distToBtn(t.clientX, t.clientY) < 60) moveAway(t.clientX, t.clientY);
  }, { passive: true });
  // touching the button itself: block the tap and run
  btn.addEventListener('touchstart', function (e) {
    if (unlocked) return;
    e.preventDefault();
    const t = e.touches[0];
    moveAway(t.clientX, t.clientY);
  }, { passive: false });
  btn.addEventListener('click', function (e) {
    if (!unlocked) {
      e.preventDefault();
      const r = btn.getBoundingClientRect();
      lastMove = 0;
      moveAway(r.left + r.width / 2 + rand(-20, 20), r.top + r.height / 2 + rand(-20, 20));
      return;
    }
    startChaos();
  });
  window.addEventListener('resize', function () {
    if (!floating) return;
    const r = btn.getBoundingClientRect();
    btn.style.left = clamp(r.left, 12, Math.max(12, window.innerWidth - r.width - 12)) + 'px';
    btn.style.top = clamp(r.top, 64, Math.max(64, window.innerHeight - r.height - 12)) + 'px';
  });

  function onUnlockReady() {
    unlocked = true;
    lock.classList.remove('final');
    lock.classList.add('ready');
    // fly the button back home (FLIP)
    if (floating) {
      const from = btn.getBoundingClientRect();
      btn.classList.remove('floating');
      btn.style.left = btn.style.top = '';
      floating = false;
      const to = btn.getBoundingClientRect();
      btn.animate([
        { transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px)' },
        { transform: 'translate(0,0)' }
      ], { duration: 600, easing: 'cubic-bezier(.2,1.4,.4,1)' });
    }
    btn.style.setProperty('--rot', '0deg');
    $('.lock-ic', btn).textContent = '🔓';
    $('.unlock-label', btn).textContent = 'UNLOCK IT';
    const title = $('#lockTitle');
    title.textContent = 'IT\'S TIME.';
    title.setAttribute('data-text', 'IT\'S TIME.');
    $('.kicker').innerHTML = '&gt; system.scan() — <span class="warn">the wait is over</span>';
    setTaunt('ok fine. you win. click me 🫡');
    attemptsEl.textContent = attempts ? 'after ' + attempts + ' attempts, you\'ve earned it' : '';
    document.title = '🔓 it\'s time';
    if (phase === 'lock') Sound.play('win');
  }

  /* =========================================================
     STAGE 2 — MEME TAKEOVER
     ========================================================= */
  const WINDOWS = [
    ['🎂', 'birthday.exe', 'Too much slay detected.', 'System cannot cope.'],
    ['⚠️', 'Warning', 'Aura levels critical', C.name + '\'s aura exceeds safe limits (+10,000).'],
    ['🔍', 'Error 404', 'Chill not found.', 'Have you tried being less iconic?'],
    ['💾', 'Software Update', 'Installing main_character_energy.dmg', 'Progress: 100%. Restart not required. Already perfect.'],
    ['🔋', 'Low Battery', 'Your phone: 1%', C.name + '\'s vibe: 100%.'],
    ['🛡️', 'Security Alert', 'Unauthorized amount of cuteness', 'detected on this device.'],
    ['🧠', 'System', 'It\'s giving…', 'birthday. It\'s giving birthday.'],
    ['📋', 'Task Manager', '"being iconic" is not responding', '(it\'s busy serving.)'],
    ['🦠', 'Antivirus', 'Threat found: BIRTHDAY_VIRUS', 'Recommended action: let it spread 🎉'],
    ['🗿', 'Notice', 'No cap detected 🧢', 'This is the best day of the year. Fact-checked.'],
    ['📈', 'Analytics', 'Rizz levels: unmeasurable', 'The graph literally left the screen.'],
    ['💅', 'Fashion Police', 'You\'ve been cited', 'for serving way too hard.']
  ];
  const BUTTONS = [['ok', 'slay'], ['ignore', 'period.'], ['cancel', 'real'], ['no', 'YES'], ['close', 'ate']];
  const NOTIFS = [
    ['📅', 'Calendar', 'It\'s ' + C.name + '\'s birthday. Act accordingly.'],
    ['💬', 'The Group Chat (99+)', 'HAPPY BIRTHDAY 🎉🎉🎉🎉'],
    ['📸', 'Photos', 'New memory unlocked ✨'],
    ['🎂', 'Cake Delivery', 'Your order: 1 cake, extra candles. Out for delivery.'],
    ['🚨', 'Breaking News', 'Local legend turns a year older, still iconic.'],
    ['⭐', 'Aura', '+1000 aura received'],
    ['🎧', 'Now Playing', 'birthday girl anthem (sped up)'],
    ['🌍', 'The Universe', 'ok it\'s literally ur day today'],
    ['🔔', 'Reminder', 'eat cake. no thoughts.']
  ];
  const EMOJI_MEMES = [['💀', 'bruh'], ['😭', 'i\'m crying'], ['🗿', 'real'], ['🔥', 'ate'], ['💅', 'slay'], ['🥳', 'W day'], ['✨', 'it\'s giving'], ['🫶', 'bestie'], ['🎉', 'no cap'], ['👑', 'icon']];

  // preload meme images; only use the ones that exist
  const memeImgs = [];
  (C.memes || []).forEach(function (src) {
    const img = new Image();
    img.onload = function () { memeImgs.push(src); };
    img.src = src;
  });

  let chaosTimers = [], zTop = 10, winI = 0, notifI = 0;
  function later(fn, ms) { chaosTimers.push(setTimeout(fn, ms)); }
  function every(fn, ms) { const id = setInterval(fn, ms); chaosTimers.push(id); return id; }
  function clearChaos() { chaosTimers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); chaosTimers = []; }

  function spawnWindow() {
    const layer = $('#chaosLayer');
    const d = WINDOWS[winI++ % WINDOWS.length];
    const b = pick(BUTTONS);
    const w = document.createElement('div');
    w.className = 'win';
    w.innerHTML =
      '<div class="win-bar"><span class="dots"><i></i><i></i><i></i></span><span></span></div>' +
      '<div class="win-body"><span class="win-ic"></span><p><b></b><span></span></p></div>' +
      '<div class="win-actions"><button type="button"></button><button type="button"></button></div>';
    $('.win-bar > span:last-child', w).textContent = d[1];
    $('.win-ic', w).textContent = d[0];
    $('.win-body b', w).textContent = d[2];
    $('.win-body p > span', w).textContent = d[3];
    const btns = $$('.win-actions button', w);
    btns[0].textContent = b[0]; btns[1].textContent = b[1];
    const width = Math.min(320, window.innerWidth - 32);
    w.style.left = rand(16, Math.max(16, window.innerWidth - width - 16)) + 'px';
    w.style.top = rand(60, Math.max(60, window.innerHeight - 220)) + 'px';
    w.style.setProperty('--tilt', rand(-6, 6).toFixed(1) + 'deg');
    w.style.zIndex = ++zTop;
    w.addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      Sound.play('pop');
      w.classList.add('closing');
      setTimeout(function () { w.remove(); }, 220);
    });
    layer.appendChild(w);
    Sound.play('error');
    const all = $$('.win', layer);
    if (all.length > 9) all[0].remove();
  }

  function spawnNotif() {
    const wrap = $('#notifs');
    const d = NOTIFS[notifI++ % NOTIFS.length];
    const n = document.createElement('div');
    n.className = 'notif';
    n.innerHTML = '<span class="n-ic"></span><div><b></b><span class="n-txt"></span></div><small>now</small>';
    $('.n-ic', n).textContent = d[0];
    $('b', n).textContent = d[1];
    $('.n-txt', n).textContent = d[2];
    wrap.prepend(n);
    Sound.play('notif');
    while (wrap.children.length > 3) wrap.lastChild.remove();
    setTimeout(function () { n.classList.add('out'); setTimeout(function () { n.remove(); }, 300); }, 3200);
  }

  function spawnMeme() {
    const layer = $('#chaosLayer');
    const m = document.createElement('div');
    m.className = 'meme';
    m.style.setProperty('--tilt', rand(-18, 18).toFixed(0) + 'deg');
    const useImg = memeImgs.length && Math.random() < 0.6;
    const e = pick(EMOJI_MEMES);
    if (useImg) {
      const img = document.createElement('img');
      img.src = pick(memeImgs); img.alt = '';
      m.appendChild(img);
    } else {
      const s = document.createElement('span');
      s.className = 'emo'; s.textContent = e[0];
      m.appendChild(s);
    }
    const cap = document.createElement('span');
    cap.className = 'cap'; cap.textContent = e[1];
    m.appendChild(cap);
    m.style.left = rand(4, 70) + 'vw';
    m.style.top = rand(12, 70) + 'vh';
    m.style.zIndex = ++zTop;
    layer.appendChild(m);
    if (Math.random() < 0.5) Sound.play('boom');
    setTimeout(function () { m.classList.add('out'); setTimeout(function () { m.remove(); }, 320); }, 2200);
  }

  function shake() {
    if (reduceMotion) return;
    document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake');
    chaos.classList.remove('glitching'); void chaos.offsetWidth; chaos.classList.add('glitching');
  }

  function startChaos() {
    if (phase === 'chaos') return;
    phase = 'chaos';
    clearInterval(logTimer);
    Sound.init();
    Sound.stopSong();
    renderMusic();
    $('#chaosLayer').innerHTML = '';
    $('#notifs').innerHTML = '';
    $('#reboot').hidden = true;
    chaos.hidden = false;
    document.body.classList.add('phase-chaos');
    document.title = '⚠️ SYSTEM COMPROMISED';

    Sound.play('boom');
    shake();
    later(function () { Sound.play('airhorn'); }, 400);
    later(spawnWindow, 300);
    later(function () { every(spawnWindow, 520); }, 600);
    later(function () { spawnNotif(); every(spawnNotif, 1100); }, 900);
    later(function () { spawnMeme(); every(spawnMeme, 750); }, 1300);
    later(function () { every(shake, 1600); }, 1600);
    later(function () { Sound.play('airhorn'); }, 4200);
    later(reboot, 8200);
  }

  function reboot() {
    clearChaos();
    const box = $('#reboot');
    const bar = $('#rebootBar');
    const log = $('#rebootLog');
    box.hidden = false;
    bar.style.width = '0%';
    log.textContent = '';
    const steps = [
      '> killing chaos.exe ……… done',
      '> deleting 4,812 memes ……… jk keeping them',
      '> baking cake.dll ……… done 🎂',
      '> inflating balloons ……… 100% 🎈',
      '> loading birthday playlist ……… done',
      '> enabling PARTY MODE ……… ✓'
    ];
    steps.forEach(function (s, i) {
      later(function () {
        log.textContent += s + '\n';
        bar.style.width = ((i + 1) / steps.length * 100) + '%';
        Sound.play('sparkle');
      }, 250 + i * 330);
    });
    later(showCall, 250 + steps.length * 330 + 500);
  }

  $('#skipChaos').addEventListener('click', function () { showCall(); });

  /* =========================================================
     STAGE 2.5 — INCOMING VIDEO CALL (between chaos and party)
     ========================================================= */
  const call = $('#call'), callVideo = $('#callVideo');
  const V = C.videos || {};
  let callRingTimer = null;
  function showCall() {
    clearChaos();
    if (!V.call) { startParty(); return; }
    phase = 'call';
    chaos.hidden = true;
    call.hidden = false;
    $('#callRing').hidden = false;
    $('#callStage').hidden = true;
    document.title = '📞 incoming call…';
    if (!callVideo.getAttribute('src')) callVideo.src = V.call;
    callVideo.onerror = function () { endCall(); };
    Sound.play('notif');
    clearInterval(callRingTimer);
    callRingTimer = setInterval(function () { Sound.play('notif'); }, 1400);
  }
  function endCall() {
    clearInterval(callRingTimer);
    try { callVideo.pause(); } catch (e) {}
    call.hidden = true;
    if (phase !== 'party') startParty();
  }
  $('#callAccept').addEventListener('click', function () {
    clearInterval(callRingTimer);
    $('#callRing').hidden = true;
    $('#callStage').hidden = false;
    callVideo.muted = Sound.isMuted();
    callVideo.currentTime = 0;
    const pr = callVideo.play();
    if (pr && pr.catch) pr.catch(function () { callVideo.muted = true; callVideo.play().catch(endCall); });
  });
  $('#callDecline').addEventListener('click', function () {
    const b = $('#callDecline');
    b.classList.toggle('nope', false); void b.offsetWidth; b.classList.add('nope');
    Sound.play('nope');
    toast('declining is not an option 💀');
  });
  callVideo.addEventListener('ended', function () { setTimeout(endCall, 400); });
  $('#callSkip').addEventListener('click', endCall);

  /* =========================================================
     STAGE 3 — PARTY
     ========================================================= */
  let partyReady = false, balloonTimer = null;

  function startParty() {
    clearChaos();
    clearInterval(logTimer);
    phase = 'party';
    chaos.hidden = true;
    call.hidden = true;
    clearInterval(callRingTimer);
    lock.hidden = true;
    if (gate.isConnected) gate.remove();
    party.hidden = false;
    document.body.classList.remove('phase-lock', 'phase-chaos', 'shake');
    document.body.classList.add('phase-party');
    $('meta[name="theme-color"]').setAttribute('content', '#fff4d6');
    document.title = 'happy birthday ' + C.name + ' 🎂';
    window.scrollTo(0, 0);

    const flash = document.createElement('div');
    flash.className = 'flash';
    document.body.appendChild(flash);
    setTimeout(function () { flash.remove(); }, 800);

    party.classList.remove('enter'); void party.offsetWidth; party.classList.add('enter');
    musicBtn.hidden = false;
    Sound.init();
    Sound.play('win');
    Sound.startSong();
    renderMusic();
    setTimeout(function () { Confetti.cannons(); }, 150);
    setTimeout(function () { Confetti.rain(140); }, 900);

    if (!partyReady) { partyReady = true; initParty(); }
    const pfpEl = $('#pfp');
    pfpEl.classList.remove('pop'); void pfpEl.offsetWidth; pfpEl.classList.add('pop');
    clearInterval(balloonTimer);
    for (let i = 0; i < 6; i++) setTimeout(spawnBalloon, i * 280);
    balloonTimer = setInterval(spawnBalloon, 1500);
  }

  function initParty() {
    buildTitle();
    initPfp();
    initDancer();
    initPresent();
    initBuddy();
    initCake();
    initAura();
    initPhotos();
    initMessage();
    // tap anywhere → mini confetti
    party.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button, a, .balloon, .shot, .candle, input')) return;
      Confetti.burst(e.clientX, e.clientY, 18, { speed: 7 });
      sparkle(e.clientX, e.clientY);
      Sound.play('sparkle');
    });
    $('#replayBtn').addEventListener('click', function () {
      clearInterval(balloonTimer);
      $('#balloons').innerHTML = '';
      Sound.stopSong();
      window.scrollTo(0, 0);
      party.hidden = true;
      document.body.classList.remove('phase-party');
      document.body.classList.add('phase-chaos');
      startChaos();
    });
  }

  function sparkle(x, y) {
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = pick(['✨', '⭐', '💖', '🎉', '💫', '🫶']);
    s.style.left = (x - 13) + 'px'; s.style.top = (y - 13) + 'px';
    document.body.appendChild(s);
    setTimeout(function () { s.remove(); }, 800);
  }

  function buildTitle() {
    const colors = ['var(--orange)', 'var(--purple)', 'var(--teal)', 'var(--pink)', 'var(--yellow)', 'var(--cyan)', 'var(--lime)'];
    const h = $('#hbTitle');
    let i = 0;
    ['HAPPY', 'BIRTHDAY'].forEach(function (word) {
      const w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (ch) {
        const s = document.createElement('span');
        s.className = 'ch'; s.textContent = ch;
        s.style.setProperty('--i', i);
        s.style.setProperty('--c', colors[i % colors.length]);
        i++;
        w.appendChild(s);
      });
      h.appendChild(w);
    });
  }

  /* big profile picture */
  function initPfp() {
    const el = $('#pfp');
    el.innerHTML = '<span class="pfp-fallback">🎂</span>';
    if (!C.pfpPhoto) return;
    const img = new Image();
    img.alt = C.name;
    img.onload = function () { el.innerHTML = ''; el.appendChild(img); };
    img.src = C.pfpPhoto;
    el.addEventListener('click', function () {
      const r = el.getBoundingClientRect();
      Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 60, { speed: 11 });
      Sound.play('win');
    });
  }

  /* dancing meme on top of the party */
  function initDancer() {
    if (!V.dancer) return;
    const d = $('#dancer');
    d.onload = function () { d.hidden = false; };
    d.src = V.dancer;
  }

  /* 🎁 the present: unwrap → singing video → balloon pop party */
  function initPresent() {
    const zone = $('#presentZone'), btn = $('#presentBtn'), stage = $('#presentStage');
    const vid = $('#presentVideo'), hint = $('#presentHint');
    if (!V.present) { zone.hidden = true; return; }
    vid.src = V.present;
    let opened = false, songWasOn = false;
    btn.addEventListener('click', function () {
      if (opened) return;
      opened = true;
      zone.classList.add('opened');
      Sound.play('whoosh');
      const r = btn.getBoundingClientRect();
      Confetti.burst(r.left + r.width / 2, r.top + r.height / 3, 80, { speed: 12 });
      songWasOn = Sound.isSongOn();
      Sound.stopSong(); renderMusic();
      setTimeout(function () {
        stage.hidden = false;
        hint.textContent = '🎤 a little song for you…';
        vid.muted = Sound.isMuted();
        vid.currentTime = 0;
        const pr = vid.play();
        if (pr && pr.catch) pr.catch(function () { vid.muted = true; vid.play().catch(function () {}); });
      }, 450);
    });
    vid.addEventListener('ended', function () {
      hint.textContent = 'tap the video to play it again 🔁';
      balloonFinale();
      if (songWasOn) setTimeout(function () { Sound.startSong(); renderMusic(); }, 2600);
    });
    vid.addEventListener('click', function () {
      if (vid.paused) { vid.muted = Sound.isMuted(); vid.play(); hint.textContent = '🎤 a little song for you…'; }
      else vid.pause();
    });
  }

  function balloonFinale() {
    // pop every balloon on screen, then a fresh wave that pops itself
    $$('.balloon:not(.popped)').forEach(function (b, i) { setTimeout(function () { popBalloon(b); }, i * 90); });
    const wave = [];
    for (let i = 0; i < 16; i++) {
      const b = spawnBalloon(true);
      if (b) wave.push(b);
    }
    wave.forEach(function (b, i) { setTimeout(function () { popBalloon(b); }, 900 + i * 140); });
    Sound.play('airhorn');
    Confetti.cannons();
    setTimeout(function () { Confetti.rain(160); }, 700);
    setTimeout(function () { toast('🎈 BALLOON PARTY 🎈 happy birthday ' + C.name + '!!', 3200); }, 900);
  }

  /* party buddy */
  function initBuddy() {
    const buddy = $('#buddy'), bubble = $('#buddyBubble');
    const LINES = [
      'it\'s ur day!! 🥳', 'slay queen 👑', 'no thoughts just cake', 'ur aura is insane rn',
      'birthday girl behavior', 'ate and left no crumbs', 'certified birthday icon ✨',
      'one year older, 10x cooler', 'the girlies are celebrating', 'this is ur era fr',
      'stop poking me 😭', 'ok one more poke', 'i\'m literally just a guy', 'W birthday 🏆'
    ];
    let dance = 1, pokes = 0;
    buddy.addEventListener('click', function () {
      pokes++;
      bubble.textContent = pokes >= 12 && pokes % 6 === 0 ? 'poke count: ' + pokes + '. seek help 💀' : pick(LINES);
      bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
      buddy.classList.remove('dance-' + dance, 'jump');
      void buddy.offsetWidth;
      buddy.classList.add('jump');
      Sound.play('boing');
      const r = buddy.getBoundingClientRect();
      Confetti.burst(r.left + r.width / 2, r.top + 40, 30, { speed: 8 });
      dance = dance % 3 + 1;
      setTimeout(function () { buddy.classList.remove('jump'); buddy.classList.add('dance-' + dance); }, 620);
    });
  }

  /* balloons */
  let popped = 0;
  const BCOLORS = ['#ff5a36', '#7b5cff', '#00c2a8', '#ffd23f', '#ff4fa8', '#3de0ff', '#c6ff3d'];
  function popBalloon(b, x, y) {
    if (!b || b.classList.contains('popped')) return;
    const r = b.getBoundingClientRect();
    b.classList.add('popped');
    Sound.play('pop');
    Confetti.burst(x == null ? r.left + r.width / 2 : x, y == null ? r.top + r.height / 2 : y, 26, { speed: 7 });
    popped++;
    const pc = $('#popCounter');
    $('#popCount').textContent = popped;
    pc.classList.toggle('pop', false); void pc.offsetWidth; pc.classList.add('pop');
    const msg = { 5: '5 balloons. ur on a roll 🎈', 10: '10?? ur on a mission fr', 20: '20 balloons. certified menace 😈', 30: '30. the balloons are scared of u', 50: '50 BALLOONS. legend status 🏆' }[popped];
    if (msg) { toast(msg); Sound.play('win'); }
    setTimeout(function () { b.parentNode && b.parentNode.removeChild(b); }, 220);
  }

  function spawnBalloon(force) {
    const layer = $('#balloons');
    if (phase !== 'party' || (!force && layer.children.length > 12)) return null;
    const b = document.createElement('div');
    b.className = 'balloon';
    b.style.setProperty('--bc', pick(BCOLORS));
    b.style.setProperty('--dur', (force ? rand(3.5, 5) : rand(9, 15)).toFixed(1) + 's');
    b.style.setProperty('--drift', rand(-80, 80).toFixed(0) + 'px');
    b.style.left = rand(2, 92) + 'vw';
    const sc = rand(0.75, 1.15);
    b.style.width = 62 * sc + 'px'; b.style.height = 78 * sc + 'px';
    if (force) b.style.animationDelay = rand(0, 0.4).toFixed(2) + 's';
    b.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      popBalloon(b, e.clientX, e.clientY);
    });
    b.addEventListener('animationend', function (e) { if (e.animationName === 'rise' && b.parentNode) b.parentNode.removeChild(b); });
    layer.appendChild(b);
    return b;
  }

  /* cake + candles + mic */
  function initCake() {
    const wrap = $('#candles'), stage = $('#cakeStage');
    const relight = $('#relightBtn'), micBtn = $('#micBtn');
    const ccol = ['#ff5a36', '#7b5cff', '#00c2a8', '#ffd23f', '#ff4fa8', '#3de0ff'];
    const n = clamp(C.candles || 5, 1, 9);
    for (let i = 0; i < n; i++) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'candle';
      c.setAttribute('aria-label', 'Blow out candle ' + (i + 1));
      c.style.setProperty('--c', ccol[i % ccol.length]);
      c.innerHTML = '<span class="flame"></span>';
      c.addEventListener('click', function () { blowOut(c); });
      wrap.appendChild(c);
    }
    function lit() { return $$('.candle:not(.out)', wrap); }
    function blowOut(c) {
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      Sound.play('blow');
      const sm = document.createElement('span');
      sm.className = 'smoke';
      c.appendChild(sm);
      setTimeout(function () { sm.remove(); }, 1200);
      if (!lit().length) allOut();
    }
    function allOut() {
      stage.classList.add('wished');
      relight.hidden = false;
      stopMic();
      Sound.play('win');
      setTimeout(function () { Sound.play('airhorn'); }, 300);
      Confetti.cannons();
      toast('wish sent to the universe ✨');
    }
    relight.addEventListener('click', function () {
      $$('.candle', wrap).forEach(function (c) { c.classList.remove('out'); });
      stage.classList.remove('wished');
      relight.hidden = true;
      Sound.play('sparkle');
    });

    // 🎤 live mic blow detection
    let stream = null, raf = null;
    function stopMic() {
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
      cancelAnimationFrame(raf);
      $('#micMeter').hidden = true;
      stage.style.setProperty('--wind', 0);
      micBtn.classList.remove('live');
      micBtn.textContent = '🎤 blow for real';
    }
    micBtn.addEventListener('click', function () {
      if (stream) { stopMic(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('no mic here — tap the candles 🕯️'); return; }
      Sound.init();
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s;
        const ctx = Sound.context();
        const src = ctx.createMediaStreamSource(s);
        const an = ctx.createAnalyser();
        an.fftSize = 1024;
        src.connect(an);
        const data = new Uint8Array(an.fftSize);
        let loud = 0;
        micBtn.classList.add('live');
        micBtn.textContent = '🌬️ blow now! (tap to stop)';
        $('#micMeter').hidden = false;
        (function loop() {
          an.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) { const v = (data[i] - 128) / 128; sum += v * v; }
          const rms = Math.sqrt(sum / data.length);
          $('#micLevel').style.width = Math.min(100, rms * 400) + '%';
          stage.style.setProperty('--wind', Math.min(1, rms * 4).toFixed(2));
          loud = rms > 0.12 ? loud + 1 : Math.max(0, loud - 1);
          if (loud > 8) {
            const l = lit();
            if (l.length) blowOut(pick(l));
            loud = 0;
          }
          if (stream) raf = requestAnimationFrame(loop);
        })();
      }).catch(function () {
        toast('mic said no 🙅‍♀️ — tap the candles instead');
      });
    });
  }

  /* aura meter */
  function initAura() {
    const ring = $('#auraRing'), pctEl = $('#auraPct'), tierEl = $('#auraTier'), b = $('#auraBtn');
    let aura = 0, maxed = false;
    const TIERS = [[0, 'npc 🧍'], [15, 'lowkey glowing'], [35, 'highkey slaying 💅'], [55, 'main character 🎬'], [75, 'menace to society 😈'], [90, 'ALMOST LEGENDARY…']];
    function draw() {
      ring.style.setProperty('--p', aura.toFixed(1));
      pctEl.textContent = Math.round(aura) + '%';
      if (!maxed) {
        let t = TIERS[0][1];
        TIERS.forEach(function (x) { if (aura >= x[0]) t = x[1]; });
        tierEl.textContent = 'tier: ' + t;
      }
    }
    b.addEventListener('click', function () {
      if (maxed) {
        maxed = false; aura = 0; ring.classList.remove('maxed');
        b.textContent = 'TAP TAP TAP'; draw(); return;
      }
      aura = Math.min(100, aura + 6.5);
      ring.classList.add('hit'); setTimeout(function () { ring.classList.remove('hit'); }, 90);
      Sound.play('sparkle');
      const r = ring.getBoundingClientRect();
      if (Math.random() < 0.5) sparkle(r.left + rand(0, r.width), r.top + rand(0, r.height / 2));
      if (aura >= 100) {
        maxed = true;
        ring.classList.add('maxed');
        tierEl.textContent = 'AURA MAXXED 🔥 (+∞)';
        b.textContent = 'again?';
        Sound.play('airhorn');
        Confetti.burst(r.left + r.width / 2, r.top + r.height / 2, 120, { speed: 14 });
      }
      draw();
    });
    setInterval(function () {
      if (maxed || aura <= 0 || phase !== 'party') return;
      aura = Math.max(0, aura - 1.2);
      draw();
    }, 120);
    draw();
  }

  /* photos + lightbox */
  let lbIndex = 0;
  const loadedPhotos = [];
  function initPhotos() {
    const photos = C.photos || [];
    const bgs = ['var(--purple)', 'var(--orange)', 'var(--teal)', 'var(--pink)', 'var(--yellow)'];
    function makeShot(p, i, isCopy) {
      const f = document.createElement('button');
      f.type = 'button';
      f.className = 'shot';
      f.style.setProperty('--bg', bgs[i % bgs.length]);
      f.setAttribute('aria-label', 'Open photo ' + (i + 1));
      if (isCopy) { f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; }
      const ph = document.createElement('div');
      ph.className = 'placeholder';
      ph.innerHTML = '<span class="big">📸</span>';
      f.appendChild(ph);
      const img = new Image();
      img.alt = '';
      img.decoding = 'async';
      img.onload = function () {
        ph.remove(); f.prepend(img); loadedPhotos[i] = p;
        f.classList.add('loaded');
        f.classList.toggle('landscape', img.naturalWidth > img.naturalHeight);
      };
      img.src = p.src;
      f.addEventListener('click', function () {
        if (!loadedPhotos[i]) { toast('this photo is still loading… 👀'); return; }
        openLb(i);
      });
      return f;
    }
    // photos alternate between the two rows; each row holds two copies for a seamless loop
    const buckets = [[], []];
    photos.forEach(function (p, i) { buckets[i % 2].push(i); });
    [$('#photoRow1'), $('#photoRow2')].forEach(function (row, r) {
      const track = document.createElement('div');
      track.className = 'marquee-track';
      [false, true].forEach(function (isCopy) {
        buckets[r].forEach(function (i) { track.appendChild(makeShot(photos[i], i, isCopy)); });
      });
      track.style.setProperty('--dur', Math.max(20, buckets[r].length * 5) + 's');
      row.appendChild(track);
      let resume = null;
      row.addEventListener('pointerdown', function () { clearTimeout(resume); row.classList.add('paused'); });
      function go() { clearTimeout(resume); resume = setTimeout(function () { row.classList.remove('paused'); }, 1500); }
      row.addEventListener('pointerup', go);
      row.addEventListener('pointercancel', go);
      row.addEventListener('pointerleave', go);
    });

    const lb = $('#lightbox');
    function list() { return (C.photos || []).map(function (p, i) { return loadedPhotos[i] ? i : -1; }).filter(function (i) { return i >= 0; }); }
    function show(i) { const p = C.photos[i]; $('#lbImg').src = p.src; $('#lbImg').alt = p.caption || ''; $('#lbCap').textContent = p.caption || ''; lbIndex = i; }
    function openLb(i) { show(i); lb.hidden = false; Sound.play('whoosh'); }
    function step(dir) { const l = list(); if (!l.length) return; const pos = l.indexOf(lbIndex); show(l[(pos + dir + l.length) % l.length]); }
    $('#lbClose').addEventListener('click', function () { lb.hidden = true; });
    $('#lbPrev').addEventListener('click', function () { step(-1); });
    $('#lbNext').addEventListener('click', function () { step(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.hidden = true; });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lb.hidden = true;
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
    let sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      sx = null;
    });
  }

  /* message as chat bubbles, typed when scrolled into view */
  function initMessage() {
    const body = $('#chatBody'), status = $('#chatStatus');
    const lines = (C.message || []).slice();
    let started = false;
    function run() {
      if (started) return;
      started = true;
      let i = 0;
      (function next() {
        if (i >= lines.length) {
          status.textContent = 'seen just now';
          const sign = document.createElement('div');
          sign.className = 'msg sign';
          sign.textContent = '— ' + C.from;
          body.appendChild(sign);
          Sound.play('notif');
          return;
        }
        status.textContent = 'typing…';
        const t = document.createElement('div');
        t.className = 'typing';
        t.innerHTML = '<i></i><i></i><i></i>';
        body.appendChild(t);
        setTimeout(function () {
          t.remove();
          const m = document.createElement('div');
          m.className = 'msg';
          m.dir = 'auto';
          m.textContent = lines[i++];
          body.appendChild(m);
          Sound.play('notif');
          setTimeout(next, 500);
        }, Math.min(1800, 500 + lines[i].length * 22));
      })();
    }
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { run(); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe($('#messageSection'));
    } else run();
  }

  countdownLoop();
})();
