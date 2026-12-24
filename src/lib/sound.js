// Pro Fight Night Audio & Real Voice Coach Engine
// Plays real pre-recorded coach clips (.m4a) through Web Audio API (same engine as the brass bell)
// -> 100% reliable on macOS Chrome, Safari, iOS & Android with zero browser SpeechSynthesis bugs!

let audioCtx = null;
let voiceChain = null; // Speech clarity chain: highpass -> presence boost -> compressor
const bufferCache = new Map(); // clipId -> Promise<AudioBuffer | null>
let activeSource = null;
let sequenceToken = 0;

function getAudioCtx() {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

// Voice clarity processing: cut low rumble, lift consonants (2.5–4 kHz),
// then compress so quiet words are as loud as strong ones — without clipping.
function getVoiceChain(ctx) {
  if (voiceChain) return voiceChain;
  try {
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 140;

    const presence = ctx.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 3200;
    presence.Q.value = 0.9;
    presence.gain.value = 5;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -24;
    compressor.knee.value = 12;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;

    const makeup = ctx.createGain();
    makeup.gain.value = 1.6;

    highpass.connect(presence);
    presence.connect(compressor);
    compressor.connect(makeup);
    makeup.connect(ctx.destination);
    voiceChain = highpass;
  } catch {
    voiceChain = ctx.destination;
  }
  return voiceChain;
}

function withAudio(fn) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().then(() => fn(ctx)).catch(() => {});
  } else {
    fn(ctx);
  }
}

// Unlock Web Audio synchronously inside a button click (critical for iOS/Safari)
export function unlockAudioAndSpeech() {
  const ctx = getAudioCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore
  }
}

function loadClipBuffer(clipId) {
  if (bufferCache.has(clipId)) return bufferCache.get(clipId);
  const ctx = getAudioCtx();
  if (!ctx) return Promise.resolve(null);

  const promise = fetch(`./audio/coach/${clipId}.m4a`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr))
    .catch(() => null);

  bufferCache.set(clipId, promise);
  return promise;
}

export function preloadCoachClips(clipIds = []) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  clipIds.forEach((id) => loadClipBuffer(id));
}

export function stopSpeaking() {
  sequenceToken += 1;
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
    } catch {
      // Already stopped
    }
    activeSource = null;
  }
}

// Play one or more voice coach clips in sequence through Web Audio API
export function playCoachClips(enabled, clipIds, { delayMs = 0 } = {}) {
  if (!enabled) return false;
  const list = Array.isArray(clipIds) ? clipIds.filter(Boolean) : [clipIds].filter(Boolean);
  if (!list.length) return false;

  stopSpeaking();
  const myToken = ++sequenceToken;

  const run = async () => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return;
      }
    }

    for (const clipId of list) {
      if (myToken !== sequenceToken) return;
      const buffer = await loadClipBuffer(clipId);
      if (!buffer || myToken !== sequenceToken) continue;

      await new Promise((resolve) => {
        try {
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.connect(getVoiceChain(ctx));
          activeSource = src;
          src.onended = () => {
            if (activeSource === src) activeSource = null;
            resolve();
          };
          src.start(0);
        } catch {
          resolve();
        }
      });
    }
  };

  if (delayMs > 0) {
    setTimeout(() => {
      if (myToken === sequenceToken) run();
    }, delayMs);
  } else {
    run();
  }
  return true;
}

// Backwards-compatible helper mapped to real clips
export function speakCoach(enabled, clipIdOrText, opts = {}) {
  return playCoachClips(enabled, clipIdOrText, opts);
}

export function beep(enabled, freq = 880, dur = 0.14, type = 'sine', vol = 0.35) {
  if (!enabled) return;
  withAudio((ctx) => {
    const t0 = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  });
}

// Single metallic strike of a real ringside brass boxing bell
function scheduleRingBell(ctx, startDelay = 0, ringDur = 1.5) {
  const t0 = ctx.currentTime + 0.02 + startDelay;

  const partials = [
    { freq: 832, gain: 0.45, decay: ringDur },
    { freq: 1688, gain: 0.28, decay: ringDur * 0.78 },
    { freq: 2496, gain: 0.20, decay: ringDur * 0.54 },
    { freq: 3420, gain: 0.12, decay: ringDur * 0.34 },
    { freq: 4580, gain: 0.07, decay: ringDur * 0.18 }
  ];

  partials.forEach(({ freq, gain, decay }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + decay);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + decay + 0.05);
  });

  // Metallic hammer strike click transient
  const clickOsc = ctx.createOscillator();
  const clickGain = ctx.createGain();
  clickOsc.type = 'triangle';
  clickOsc.frequency.setValueAtTime(2100, t0);
  clickOsc.frequency.exponentialRampToValueAtTime(440, t0 + 0.035);
  clickGain.gain.setValueAtTime(0.4, t0);
  clickGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.045);
  clickOsc.connect(clickGain);
  clickGain.connect(ctx.destination);
  clickOsc.start(t0);
  clickOsc.stop(t0 + 0.05);
}

// Authentic Boxing Bell: 2 rings for round start/end, 3 rings for final bell
export function playBoxingBell(enabled, rings = 2) {
  if (!enabled) return;
  withAudio((ctx) => {
    for (let i = 0; i < rings; i++) {
      scheduleRingBell(ctx, i * 0.28, i === rings - 1 ? 1.55 : 0.85);
    }
  });
  try {
    if (navigator.vibrate) {
      navigator.vibrate(rings >= 3 ? [220, 80, 220, 80, 320] : [240, 90, 240]);
    }
  } catch {}
}

// Authentic 10-second boxing wooden clapper (CLACK-CLACK-CLACK!)
export function playTenSecondClapper(enabled) {
  if (!enabled) return;
  withAudio((ctx) => {
    [0, 0.14, 0.28].forEach((delay) => {
      const t0 = ctx.currentTime + 0.02 + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1180, t0);
      osc.frequency.exponentialRampToValueAtTime(260, t0 + 0.045);
      gain.gain.setValueAtTime(0.36, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.06);
    });
  });
  try {
    if (navigator.vibrate) navigator.vibrate([90, 60, 90, 60, 90]);
  } catch {}
}

export function playSetDone(enabled) {
  beep(enabled, 740, 0.09, 'triangle', 0.28);
  try {
    if (navigator.vibrate) navigator.vibrate(25);
  } catch {}
}

export function playRestFinished(enabled) {
  withAudio((ctx) => {
    [
      { f: 660, d: 0.14, t: 0 },
      { f: 880, d: 0.16, t: 0.15 },
      { f: 1174, d: 0.28, t: 0.32 }
    ].forEach(({ f, d, t }) => {
      const t0 = ctx.currentTime + 0.02 + t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t0);
      gain.gain.setValueAtTime(0.36, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + d + 0.02);
    });
  });
  try {
    if (navigator.vibrate) navigator.vibrate([160, 80, 160]);
  } catch {}
}

export function playHiitCue(enabled, isSprint) {
  if (!enabled) return;
  if (isSprint) {
    withAudio((ctx) => {
      [
        { f: 980, d: 0.16, t: 0 },
        { f: 1320, d: 0.24, t: 0.17 }
      ].forEach(({ f, d, t }) => {
        const t0 = ctx.currentTime + 0.02 + t;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t0);
        gain.gain.setValueAtTime(0.3, t0);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + d + 0.02);
      });
    });
  } else {
    beep(enabled, 520, 0.22, 'sine', 0.3);
  }
}
