// Pro Fight Night Audio & Voice Coach Engine (iPhone / iOS Safari / Android / Desktop)
// Key iOS WebKit rules enforced:
// 1. NEVER set el.currentTime = 0 right after changing el.src (throws InvalidStateError on iOS!)
// 2. Unlock <audio> elements UNMUTED with a silent WAV on first user tap + audioSession='playback'
// 3. Keep reusable <audio playsinline> elements mounted in DOM for reliable timed playback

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
    // Older browsers
  }
}

function createMountedAudio() {
  if (typeof document === 'undefined') return null;
  const el = document.createElement('audio');
  el.preload = 'auto';
  el.playsInline = true;
  el.setAttribute('playsinline', '');
  el.setAttribute('webkit-playsinline', '');
  el.style.display = 'none';
  document.body.appendChild(el);
  return el;
}

function getSfxEl() {
  if (!sfxAudio) sfxAudio = createMountedAudio();
  return sfxAudio;
}

function getVoiceEl() {
  if (!voiceAudio) voiceAudio = createMountedAudio();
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
    if (!el.src || el.ended || el.paused) {
      el.muted = false;
      el.volume = 1;
      el.src = SILENT_WAV;
      const p = el.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (el.src === SILENT_WAV) {
            el.pause();
          }
        }).catch(() => {});
      }
    }
  } catch {
    // Ignore
  }
}

// Call synchronously inside any button tap to unlock iOS & Android audio channels!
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

// Warm HTTP cache safely (does NOT touch AudioContext before a tap)
export function preloadCoachClips(clipIds = []) {
  if (typeof fetch !== 'function') return;
  const all = [...new Set(['bell-1', 'bell-2', 'bell-3', 'clapper', 'chime', ...clipIds])];
  all.forEach((id) => {
    fetch(clipUrl(id), { cache: 'force-cache' }).catch(() => {});
  });
}

// Fallback via Web Audio API if HTML5 <audio>.play() ever fails
async function playViaWebAudioFallback(clipId) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') await ctx.resume();
    const res = await fetch(clipUrl(clipId));
    if (!res.ok) return;
    const arr = await res.arrayBuffer();
    const buffer = await ctx.decodeAudioData(arr);
    await new Promise((resolve) => {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.onended = resolve;
      src.start(0);
    });
  } catch {
    // Ignore fallback errors
  }
}

function playElClip(el, clipId, volume = 1) {
  return new Promise((resolve) => {
    if (!el) {
      playViaWebAudioFallback(clipId).then(resolve);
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

      const nextUrl = new URL(clipUrl(clipId), window.location.href).href;
      if (el.src === nextUrl && el.readyState >= 1) {
        // Safe to rewind only when same source is already loaded
        el.currentTime = 0;
      } else {
        // Assigning new src automatically starts at 0 (NEVER set currentTime before load on iOS!)
        el.src = nextUrl;
        el.load();
      }

      el.onended = done;
      el.onerror = () => {
        cleanup();
        playViaWebAudioFallback(clipId).then(resolve);
      };

      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          cleanup();
          playViaWebAudioFallback(clipId).then(resolve);
        });
      }
    } catch {
      cleanup();
      playViaWebAudioFallback(clipId).then(resolve);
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

// Authentic Boxing Bell (plays via HTML5 media channel — works on iPhone even in Silent Mode!)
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
