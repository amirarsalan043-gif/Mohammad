// Pro Fight Night Audio & Voice Coach Engine (iPhone / Android / Desktop Bulletproof)
// Uses unlocked HTML5 <audio> channels + iOS audioSession='playback' so BOTH the brass
// boxing bell and the voice coach play loud & clear on iPhone EVEN when the side Silent
// switch is ON, and continue playing across timed rounds with zero user touches!

const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let audioCtx = null;
let sfxAudio = null;
let voiceAudio = null;
let unlocked = false;
let sequenceToken = 0;
let pendingTimer = null;

function setPlaybackAudioSession() {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
  } catch {
    // Not supported on older browsers
  }
}

function getSfxEl() {
  if (typeof window === 'undefined') return null;
  if (!sfxAudio) {
    sfxAudio = new Audio();
    sfxAudio.preload = 'auto';
    sfxAudio.playsInline = true;
    sfxAudio.setAttribute('playsinline', '');
  }
  return sfxAudio;
}

function getVoiceEl() {
  if (typeof window === 'undefined') return null;
  if (!voiceAudio) {
    voiceAudio = new Audio();
    voiceAudio.preload = 'auto';
    voiceAudio.playsInline = true;
    voiceAudio.setAttribute('playsinline', '');
  }
  return voiceAudio;
}

function getAudioCtx() {
  try {
    if (!audioCtx && typeof window !== 'undefined') {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function primeHtmlAudio(el) {
  if (!el) return;
  try {
    // Only prime if not currently playing a real clip
    if (!el.src || el.ended || el.paused) {
      el.muted = true;
      el.src = SILENT_WAV;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (el.src === SILENT_WAV) {
            el.pause();
            el.currentTime = 0;
          }
          el.muted = false;
        }).catch(() => {
          el.muted = false;
        });
      } else {
        el.muted = false;
      }
    }
  } catch {
    el.muted = false;
  }
}

// Call synchronously inside any button click/tap to unlock iOS & Android audio channels!
export function unlockAudioAndSpeech() {
  setPlaybackAudioSession();
  const sfx = getSfxEl();
  const voice = getVoiceEl();
  if (!unlocked) {
    unlocked = true;
    primeHtmlAudio(sfx);
    primeHtmlAudio(voice);
  }
  const ctx = getAudioCtx();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

// Auto-unlock on the user's very first touch/click anywhere in the app
if (typeof window !== 'undefined') {
  const firstGestureUnlock = () => {
    unlockAudioAndSpeech();
    window.removeEventListener('touchstart', firstGestureUnlock);
    window.removeEventListener('pointerdown', firstGestureUnlock);
  };
  window.addEventListener('touchstart', firstGestureUnlock, { passive: true });
  window.addEventListener('pointerdown', firstGestureUnlock, { passive: true });
}

function clipUrl(clipId) {
  return `./audio/coach/${clipId}.m4a`;
}

// Warm HTTP cache safely (does NOT create AudioContext before a user tap!)
export function preloadCoachClips(clipIds = []) {
  if (typeof fetch !== 'function') return;
  const all = [...new Set(['bell-1', 'bell-2', 'bell-3', 'clapper', 'chime', ...clipIds])];
  all.forEach((id) => {
    fetch(clipUrl(id), { cache: 'force-cache' }).catch(() => {});
  });
}

function playElClip(el, clipId, volume = 1) {
  return new Promise((resolve) => {
    if (!el) {
      resolve();
      return;
    }
    setPlaybackAudioSession();

    const cleanup = () => {
      el.onended = null;
      el.onerror = null;
    };

    const done = () => {
      cleanup();
      resolve();
    };

    try {
      cleanup();
      el.pause();
      el.muted = false;
      el.volume = Math.min(1, Math.max(0, volume));
      el.src = clipUrl(clipId);
      el.currentTime = 0;
      el.onended = done;
      el.onerror = done;

      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => done());
      }
    } catch {
      done();
    }
  });
}

export function stopSpeaking() {
  sequenceToken += 1;
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    pendingTimer = null;
  }
  if (voiceAudio) {
    try {
      voiceAudio.onended = null;
      voiceAudio.onerror = null;
      voiceAudio.pause();
      voiceAudio.currentTime = 0;
    } catch {
      // Ignore
    }
  }
}

// Play one or more voice coach clips cleanly in sequence on the unlocked HTML5 voice channel
export function playCoachClips(enabled, clipIds, { delayMs = 0 } = {}) {
  if (!enabled) return false;
  const list = Array.isArray(clipIds) ? clipIds.filter(Boolean) : [clipIds].filter(Boolean);
  if (!list.length) return false;

  stopSpeaking();
  const myToken = ++sequenceToken;
  const el = getVoiceEl();

  const run = async () => {
    for (const clipId of list) {
      if (myToken !== sequenceToken) return;
      await playElClip(el, clipId, 1);
    }
  };

  if (delayMs > 0) {
    pendingTimer = setTimeout(() => {
      pendingTimer = null;
      if (myToken === sequenceToken) run();
    }, delayMs);
  } else {
    run();
  }
  return true;
}

export function speakCoach(enabled, clipIdOrText, opts = {}) {
  return playCoachClips(enabled, clipIdOrText, opts);
}

// Authentic Boxing Bell (plays via HTML5 media channel — works on iPhone Silent Mode!)
export function playBoxingBell(enabled, rings = 2) {
  if (!enabled) return;
  const count = rings >= 3 ? 3 : rings === 1 ? 1 : 2;
  playElClip(getSfxEl(), `bell-${count}`, 1);
  try {
    if (navigator.vibrate) {
      navigator.vibrate(count >= 3 ? [220, 80, 220, 80, 320] : [240, 90, 240]);
    }
  } catch {}
}

// Authentic 10-second wooden clapper (CLACK-CLACK-CLACK!)
export function playTenSecondClapper(enabled) {
  if (!enabled) return;
  playElClip(getSfxEl(), 'clapper', 1);
  try {
    if (navigator.vibrate) navigator.vibrate([90, 60, 90, 60, 90]);
  } catch {}
}

// Rest finished chime
export function playRestFinished(enabled) {
  if (!enabled) return;
  playElClip(getSfxEl(), 'chime', 1);
  try {
    if (navigator.vibrate) navigator.vibrate([160, 80, 160]);
  } catch {}
}

// Quick tactile Web Audio beep (used for subtle 3-2-1 prep ticks & set checkmarks)
export function beep(enabled, freq = 880, dur = 0.12, type = 'sine', vol = 0.3) {
  if (!enabled) return;
  const ctx = getAudioCtx();
  if (!ctx) return;
  const fire = () => {
    try {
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
    } catch {}
  };
  if (ctx.state === 'suspended') {
    ctx.resume().then(fire).catch(() => {});
  } else {
    fire();
  }
}

export function playSetDone(enabled) {
  beep(enabled, 740, 0.09, 'triangle', 0.28);
  try {
    if (navigator.vibrate) navigator.vibrate(25);
  } catch {}
}

export function playHiitCue(enabled, isSprint) {
  if (!enabled) return;
  if (isSprint) {
    playElClip(getSfxEl(), 'bell-1', 0.9);
  } else {
    playElClip(getSfxEl(), 'chime', 0.9);
  }
}
