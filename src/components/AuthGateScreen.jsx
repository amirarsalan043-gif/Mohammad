import { useState } from 'react';
import { Dumbbell, LogIn, UserPlus, Users, ShieldCheck, Sparkles } from 'lucide-react';

// Full-Screen Sign Up & Log In Entry Screen (No email required — Username + PIN/Password only!)
// Automatically assigns a unique Athlete User ID (`GYM-XXXXXX`) upon Sign Up / Log In.
export function AuthGateScreen({
  savedProfiles = [],
  onLogin,
  onRegister,
  onQuickProfile,
  toast
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setErrorMsg('');
    setBusy(true);
    try {
      if (mode === 'register') {
        await onRegister({ username, pin });
      } else {
        await onLogin({ username, pin });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Could not connect to server — check your connection');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-gate-wrap page-enter">
      {/* Top Open Showcase Window showing the Dark Iron Gym Wallpaper */}
      <div className="auth-hero-brand">
        <div className="auth-orb-logo">
          <Dumbbell size={28} strokeWidth={2.5} />
        </div>
        <span className="auth-kicker mono">IRON &amp; RING • CLOUD SQLITE</span>
        <h1 className="auth-title">SPINESAFE PRO</h1>
        <p className="auth-sub">
          Log in or create a username to get your Athlete ID, add friends &amp; compare lifts.
        </p>
      </div>

      <section className="auth-gate-card">
        {/* 1-Tap Quick Re-Entry if profiles were previously saved on this device */}
        {savedProfiles.length > 0 && (
          <div className="auth-quick-block">
            <span className="auth-quick-lbl mono">SAVED ON THIS DEVICE</span>
            <div className="cloud-profile-chips">
              {savedProfiles.map((prof) => (
                <button
                  key={prof.user.username}
                  type="button"
                  className="cloud-profile-chip"
                  disabled={busy}
                  onClick={async () => {
                    setErrorMsg('');
                    setBusy(true);
                    try {
                      await onQuickProfile(prof);
                    } catch (err) {
                      setErrorMsg(err?.message || 'Session expired — enter PIN below');
                      setUsername(prof.user.username);
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <Users size={13} />
                  <span>@{prof.user.username}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Segmented Log In / Sign Up Switch */}
        <div className="cloud-auth-tabs">
          <button
            type="button"
            className={`cloud-tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
          >
            <LogIn size={15} /> Log In
          </button>
          <button
            type="button"
            className={`cloud-tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setErrorMsg('');
            }}
          >
            <UserPlus size={15} /> Sign Up
          </button>
        </div>

        <form className="cloud-auth-form" onSubmit={handleSubmit}>
          <label className="input-field">
            <span>Username (no email needed)</span>
            <input
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              autoComplete="username"
              placeholder="e.g. amir or bro"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>

          <label className="input-field">
            <span>PIN or Password (4+ digits/characters)</span>
            <input
              type="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              placeholder="e.g. 1234"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              required
            />
          </label>

          {errorMsg && <div className="auth-error-box">{errorMsg}</div>}

          <button type="submit" className="focus-cta" disabled={busy}>
            {mode === 'register' ? <Sparkles size={16} /> : <LogIn size={16} />}
            <span>
              {busy
                ? 'Connecting...'
                : mode === 'register'
                  ? 'CREATE ACCOUNT & GET USER ID'
                  : 'LOG IN TO WORKOUT'}
            </span>
          </button>
        </form>

        <div className="auth-foot-note">
          <ShieldCheck size={13} />
          <span>
            {mode === 'register'
              ? 'Generates your unique GYM-XXXXXX ID so friends can add & compare workouts.'
              : 'Your workouts, PRs & friends sync automatically across all devices.'}
          </span>
        </div>
      </section>

      {toast && <div className="toast-pill">{toast}</div>}
    </div>
  );
}
