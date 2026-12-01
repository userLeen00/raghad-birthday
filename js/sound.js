/* Sound engine: plays files from config.audio when they exist,
   otherwise synthesizes every sound with the Web Audio API. */
window.Sound = (function () {
  'use strict';
  let ctx = null, master = null, songBus = null, noiseBuf = null;
  const buffers = {};
  let muted = false, tickFlip = false, songOn = false, songTimer = null, songSrc = null;
  try { muted = localStorage.getItem('bday-muted') === '1'; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    master.connect(ctx.destination);
    makeNoise();
    loadFiles();
  }

  function loadFiles() {
    const files = (window.BDAY && window.BDAY.audio) || {};
    Object.keys(files).forEach(function (key) {
      if (!files[key]) return;
      fetch(files[key])
        .then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); })
        .then(function (b) { return ctx.decodeAudioData(b); })
        .then(function (buf) { buffers[key] = buf; })
        .catch(function () { /* missing file → synth fallback */ });
    });
  }

  function makeNoise() {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function playBuffer(key, vol, loop, dest) {
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buffers[key];
    src.loop = !!loop;
    g.gain.value = vol == null ? 1 : vol;
    src.connect(g); g.connect(dest || master);
    src.start();
    return src;
  }

  function tone(freq, t, dur, type, vol, dest, slideTo) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function noise(t, dur, vol, filterType, freq) {
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseBuf;
    f.type = filterType || 'highpass';
    f.frequency.value = freq || 1000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  const synth = {
    tick: function (t) {
      tickFlip = !tickFlip;
      tone(tickFlip ? 2400 : 1900, t, 0.035, 'square', 0.035);
      noise(t, 0.02, 0.05, 'highpass', 4000);
    },
    nope: function (t) {
      tone(620, t, 0.09, 'square', 0.06);
      tone(380, t + 0.08, 0.14, 'square', 0.06);
    },
    boom: function (t) {
      tone(140, t, 0.9, 'sine', 0.9, null, 38);
      tone(90, t, 0.7, 'triangle', 0.5, null, 30);
      noise(t, 0.25, 0.25, 'lowpass', 400);
    },
    airhorn: function (t) {
      [0, 0.18, 0.36, 0.62].forEach(function (off, i) {
        const len = i === 3 ? 0.7 : 0.14;
        [466, 470, 233].forEach(function (f) { tone(f, t + off, len, 'sawtooth', 0.07); });
      });
    },
    error: function (t) {
      tone(880, t, 0.12, 'square', 0.05);
      tone(660, t + 0.12, 0.18, 'square', 0.05);
    },
    notif: function (t) {
      tone(1320, t, 0.12, 'sine', 0.12);
      tone(1760, t + 0.1, 0.25, 'sine', 0.1);
    },
    pop: function (t) {
      noise(t, 0.12, 0.6, 'bandpass', 1800);
      tone(600, t, 0.08, 'sine', 0.2, null, 120);
    },
    whoosh: function (t) {
      const s = ctx.createBufferSource();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 2;
      f.frequency.setValueAtTime(300, t);
      f.frequency.exponentialRampToValueAtTime(4000, t + 0.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.4, t + 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t); s.stop(t + 0.8);
    },
    win: function (t) {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        tone(f, t + i * 0.08, 0.35, 'triangle', 0.12);
        tone(f * 2, t + i * 0.08, 0.2, 'sine', 0.04);
      });
    },
    sparkle: function (t) {
      const base = 1200 + Math.random() * 1200;
      tone(base, t, 0.12, 'sine', 0.06);
      tone(base * 1.5, t + 0.05, 0.15, 'sine', 0.04);
    },
    boing: function (t) {
      tone(180, t, 0.35, 'sine', 0.3, null, 520);
    },
    blow: function (t) {
      noise(t, 0.4, 0.25, 'lowpass', 900);
    }
  };

  function play(name) {
    if (!ctx || muted) return;
    if (ctx.state === 'suspended') ctx.resume();
    if (buffers[name]) { playBuffer(name, name === 'tick' ? 0.5 : 0.9); return; }
    if (synth[name]) synth[name](ctx.currentTime + 0.01);
  }

  /* Happy Birthday (traditional melody, public domain) as a chiptune */
  const N = { G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
  const MELODY = [
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
    ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
    ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
    ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]
  ];
  const BASS = [[130.81, 3], [196, 3], [196, 3], [130.81, 3], [130.81, 3], [174.61, 3], [130.81, 3], [196, 1.5], [130.81, 1.5]];
  const BEAT = 0.36;

  function playMelodyOnce(start) {
    let t = start;
    MELODY.forEach(function (n) {
      const f = N[n[0]], len = n[1] * BEAT;
      tone(f, t, len * 0.92, 'square', 0.045, songBus);
      tone(f, t, len * 0.92, 'triangle', 0.09, songBus);
      t += len;
    });
    // bouncy bass + hats underneath (starts on the first downbeat after the pickup)
    let b = start + BEAT;
    BASS.forEach(function (n) {
      const beats = n[1];
      for (let i = 0; i < beats; i += 1) {
        const bt = b + i * BEAT;
        tone(i % 3 === 0 ? n[0] : n[0] * 2, bt, BEAT * 0.5, 'triangle', 0.1, songBus);
        noiseTo(bt + BEAT / 2, 0.03, 0.04);
      }
      b += beats * BEAT;
    });
    return t - start;
  }
  function noiseTo(t, dur, vol) {
    const s = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(songBus);
    s.start(t); s.stop(t + dur + 0.02);
  }

  function startSong() {
    if (!ctx) return;
    stopSong();
    songOn = true;
    songBus = ctx.createGain();
    songBus.gain.value = 0.85;
    songBus.connect(master);
    if (buffers.song) { songSrc = playBuffer('song', 0.8, true, songBus); return; }
    (function loop() {
      if (!songOn) return;
      const len = playMelodyOnce(ctx.currentTime + 0.05);
      songTimer = setTimeout(loop, (len + 1.4) * 1000);
    })();
  }

  function stopSong() {
    songOn = false;
    clearTimeout(songTimer);
    if (songSrc) { try { songSrc.stop(); } catch (e) {} songSrc = null; }
    if (songBus) {
      const bus = songBus;
      try {
        bus.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        setTimeout(function () { bus.disconnect(); }, 300);
      } catch (e) {}
      songBus = null;
    }
  }

  function setMuted(m) {
    muted = !!m;
    try { localStorage.setItem('bday-muted', muted ? '1' : '0'); } catch (e) {}
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.02);
  }

  return {
    init: init,
    play: play,
    startSong: startSong,
    stopSong: stopSong,
    isSongOn: function () { return songOn; },
    setMuted: setMuted,
    isMuted: function () { return muted; },
    context: function () { return ctx; }
  };
})();
