import { useRef, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  TrendingUp,
  Download,
  Upload,
  RotateCcw,
  Database,
  Globe,
  Volume2,
  VolumeX,
  Plus,
  Cloud,
  Users,
  RefreshCw,
  LogOut,
  UserPlus,
  LogIn,
  Check
} from 'lucide-react';
import { TRAINING_DATA } from '../data/program';
import { fetchCloudRoster } from '../lib/cloudSync';
import { PageHeader } from './PageHeader';

// Dark Neumorphic Guide & Settings Hub (opened via top-right Gear icon!) + Multi-User Cloud SQLite
export function GuideView({
  section = 'hub',
  onSelectSection,
  onBackHome,
  state,
  cloudAuth,
  savedProfiles = [],
  syncStatus = 'local',
  syncVersion = 0,
  onSyncNow,
  onRegisterAccount,
  onLoginAccount,
  onSwitchProfile,
  onLogoutAccount,
  onToggleSound,
  onToggleLang,
  onImportState,
  onResetWeek,
  onNotify
}) {
  const fileRef = useRef(null);
  const isFa = state.lang === 'fa';

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [showAddAnother, setShowAddAnother] = useState(false);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [keepCurrentData, setKeepCurrentData] = useState(() => !cloudAuth);
  const [busy, setBusy] = useState(false);
  const [roster, setRoster] = useState([]);

  useEffect(() => {
    if (section !== 'cloud') return;
    let cancelled = false;
    fetchCloudRoster()
      .then((res) => {
        if (!cancelled && Array.isArray(res?.athletes)) {
          setRoster(res.athletes);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [section, cloudAuth?.user?.username, syncVersion]);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spinesafe-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup JSON downloaded');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportState(parsed);
        onNotify('Backup restored successfully!');
      } catch {
        onNotify('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      if (authMode === 'register') {
        const user = await onRegisterAccount({ username, pin, keepCurrentData });
        onNotify(`Created SQLite profile @${user.username}!`);
      } else {
        const user = await onLoginAccount({ username, pin });
        onNotify(`Signed in as @${user.username} — synced from SQLite!`);
      }
      setUsername('');
      setPin('');
      setShowAddAnother(false);
    } catch (err) {
      onNotify(err?.message || 'Could not connect to Cloud SQLite');
    } finally {
      setBusy(false);
    }
  };

  const handleManualSync = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await onSyncNow();
      if (res?.ok) {
        onNotify(`Cloud SQLite synced (v${res.version || syncVersion || 1})`);
      } else {
        onNotify(res?.error || 'Sync paused — saved locally');
      }
    } finally {
      setBusy(false);
    }
  };

  const syncLabel =
    syncStatus === 'syncing'
      ? 'SYNCING...'
      : syncStatus === 'synced'
        ? `SQLITE v${syncVersion || 1}`
        : syncStatus === 'offline'
          ? 'OFFLINE CACHE'
          : 'LOCAL ONLY';

  if (section === 'hub') {
    return (
      <div className="page-enter neu-page">
        <header className="neu-top-bar">
          <button type="button" className="neu-sq-btn mint-icon" onClick={onBackHome} aria-label="Back to Planner">
            <ChevronLeft size={18} />
          </button>
          <span className="neu-top-title">SETTINGS &amp; GUIDE</span>
          <span style={{ width: 38 }} />
        </header>

        {/* Open Ali Showcase Window */}
        <div className="neu-compact-spacer" />

        {/* Multi-User Cloud SQLite Card */}
        <button type="button" className="neu-plus-card" onClick={() => onSelectSection('cloud')}>
          <div className="neu-plus-badge">
            <Cloud size={18} />
          </div>
          <div className="neu-row-text">
            <strong>
              {cloudAuth?.user
                ? `@${cloudAuth.user.username} • ${cloudAuth.user.userCode || 'SQLite'}`
                : 'Cloud SQLite Account'}
            </strong>
            <span className="mono">
              {cloudAuth?.user
                ? `${syncLabel} • Tap to switch user or sign out`
                : 'Sign in or create user • Sync across phones'}
            </span>
          </div>
          <ChevronRight size={16} className="accent-mint" />
        </button>

        {/* Dual Reference Pills: Language + Sound */}
        <div className="neu-dual-pills">
          <button type="button" className="neu-pill-slate" onClick={onToggleLang}>
            <Globe size={14} />
            <span>{isFa ? 'English' : 'فارسی'}</span>
          </button>

          <button
            type="button"
            className={state.soundOn ? 'neu-pill-mint' : 'neu-pill-slate'}
            onClick={onToggleSound}
          >
            {state.soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>Sound {state.soundOn ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Compact 2-Column Guide Tiles */}
        <div className="neu-grid-2">
          <button type="button" className="neu-tile" onClick={() => onSelectSection('progression')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon teal"><TrendingUp size={18} /></div>
              <span className="neu-tile-stat teal mono">+2.5kg</span>
            </div>
            <div className="neu-tile-title">Progression</div>
            <div className="neu-tile-sub">Level-up &amp; deload rules</div>
          </button>

          <button type="button" className="neu-tile" onClick={() => onSelectSection('forbidden')}>
            <div className="neu-tile-top">
              <div className="neu-circle-icon warn"><ShieldAlert size={18} /></div>
              <span className="neu-tile-stat mono">7</span>
            </div>
            <div className="neu-tile-title">Forbidden Moves</div>
            <div className="neu-tile-sub">Spine-safe swaps</div>
          </button>
        </div>

        {/* Reference Bottom Action Tile */}
        <button type="button" className="neu-plus-card" onClick={() => onSelectSection('backup')}>
          <div className="neu-plus-badge gold">
            <Database size={18} />
          </div>
          <div className="neu-row-text">
            <strong>Backup, Restore &amp; Weekly Reset</strong>
            <span className="mono">Export JSON • Start fresh week</span>
          </div>
          <Plus size={16} className="accent-mint" />
        </button>
      </div>
    );
  }

  if (section === 'cloud') {
    const otherSaved = savedProfiles.filter(
      (p) => p?.user?.username && p.user.username !== cloudAuth?.user?.username
    );
    const showAuthForm = !cloudAuth?.user || showAddAnother;

    return (
      <div className="page-enter">
        <PageHeader
          title="Cloud SQLite"
          subtitle={cloudAuth?.user ? `@${cloudAuth.user.username}` : 'Multi-User Sync'}
          backLabel="Settings"
          onBack={() => {
            setShowAddAnother(false);
            onSelectSection('hub');
          }}
        />

        <div className="matte-deck" style={{ paddingTop: 12 }}>
          {cloudAuth?.user && (
            <section className="glass-card">
              <div className="card-head-row">
                <div>
                  <span className="crimson-pill mono">{syncLabel}</span>
                  <h3 style={{ marginTop: 6 }}>@{cloudAuth.user.username}</h3>
                  {cloudAuth.user.userCode && (
                    <span className="muted-sm mono" style={{ display: 'block', marginTop: 2 }}>
                      User ID: {cloudAuth.user.userCode}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  className="tool-chip"
                  disabled={busy}
                  onClick={handleManualSync}
                >
                  <RefreshCw size={13} /> Sync Now
                </button>
              </div>

              <p className="card-hint">
                Every set, weight, PR, swap, and boxing round saves automatically to Cloudflare D1 SQLite and stays isolated to your username.
              </p>

              <div className="timer-action-row">
                <button
                  type="button"
                  className="neu-pill-slate wide"
                  onClick={() => {
                    setKeepCurrentData(false);
                    setAuthMode('login');
                    setShowAddAnother((v) => !v);
                  }}
                >
                  <Users size={14} /> {showAddAnother ? 'Hide Switch Form' : 'Add / Switch User'}
                </button>

                <button
                  type="button"
                  className="btn-danger wide"
                  disabled={busy}
                  onClick={async () => {
                    await onLogoutAccount({ removeSaved: false });
                    onNotify('Signed out (switched to local guest mode)');
                  }}
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            </section>
          )}

          {/* 1-Tap Quick Switch for Profiles Already Signed In on This Device */}
          {otherSaved.length > 0 && (
            <section className="glass-card">
              <div className="card-head-row">
                <h3>Quick Switch on This Device</h3>
                <span className="muted-sm mono">{otherSaved.length} SAVED</span>
              </div>
              <div className="cloud-profile-chips">
                {otherSaved.map((prof) => (
                  <button
                    key={prof.user.username}
                    type="button"
                    className="cloud-profile-chip"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await onSwitchProfile(prof);
                        setShowAddAnother(false);
                        onNotify(`Switched to @${prof.user.username}`);
                      } catch (err) {
                        onNotify(err?.message || 'Please sign in with PIN');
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
            </section>
          )}

          {/* Sign In / Create Account Form */}
          {showAuthForm && (
            <section className="glass-card">
              <div className="cloud-auth-tabs">
                <button
                  type="button"
                  className={`cloud-tab-btn ${authMode === 'login' ? 'active' : ''}`}
                  onClick={() => setAuthMode('login')}
                >
                  <LogIn size={14} /> Sign In
                </button>
                <button
                  type="button"
                  className={`cloud-tab-btn ${authMode === 'register' ? 'active' : ''}`}
                  onClick={() => setAuthMode('register')}
                >
                  <UserPlus size={14} /> Create User
                </button>
              </div>

              <form className="cloud-auth-form" onSubmit={handleAuthSubmit}>
                <label className="input-field">
                  <span>Username (2–24 letters or numbers)</span>
                  <input
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    placeholder="e.g. amir or bro"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </label>

                <label className="input-field">
                  <span>PIN or Password (4+ digits/chars)</span>
                  <input
                    type="password"
                    placeholder="e.g. 1234"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    required
                  />
                </label>

                {authMode === 'register' && (
                  <button
                    type="button"
                    className={`cloud-seed-toggle ${keepCurrentData ? 'checked' : ''}`}
                    onClick={() => setKeepCurrentData((v) => !v)}
                  >
                    <span className="cloud-seed-box">
                      {keepCurrentData && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span>
                      {keepCurrentData
                        ? 'Copy current workouts on this phone into new account'
                        : 'Start this new user with a clean empty workout log'}
                    </span>
                  </button>
                )}

                <button type="submit" className="focus-cta" disabled={busy}>
                  {authMode === 'register' ? <UserPlus size={16} /> : <LogIn size={16} />}
                  <span>
                    {busy
                      ? 'Connecting to SQLite...'
                      : authMode === 'register'
                        ? 'Create SQLite User'
                        : 'Sign In & Sync SQLite'}
                  </span>
                </button>
              </form>
            </section>
          )}

          {/* Active Athletes in Shared SQLite Database */}
          <section className="glass-card">
            <div className="card-head-row">
              <h3>SQLite Athletes</h3>
              <span className="muted-sm mono">{roster.length} USERS</span>
            </div>
            {roster.length === 0 ? (
              <p className="card-hint">
                No cloud profiles created yet — create your first username above so multiple users can train simultaneously!
              </p>
            ) : (
              <div className="cloud-roster-list">
                {roster.map((a) => {
                  const isMe = cloudAuth?.user?.username === a.username;
                  return (
                    <div key={a.username} className={`cloud-roster-row ${isMe ? 'me' : ''}`}>
                      <div>
                        <strong>@{a.username}</strong>
                        {isMe && <span className="cloud-you-tag mono">YOU</span>}
                      </div>
                      <span className="mono muted-sm">{Number(a.sessionsCount || 0)} sessions</span>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  if (section === 'progression') {
    return (
      <div className="page-enter">
        <PageHeader title="Double Progression" subtitle="Weight Guide" backLabel="Guide" onBack={() => onSelectSection('hub')} />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <ol className="guide-list">
              <li>
                <strong>Master the rep ceiling:</strong> Keep weight steady until every set reaches the top rep target (e.g., 12 reps) with crisp neutral-spine form.
              </li>
              <li>
                <strong>1-Tap Level Up:</strong> Once all sets hit the ceiling cleanly, a mint <strong>+2.5 kg Level Up</strong> badge unlocks automatically on that exercise.
              </li>
              <li>
                <strong>Back Pain Guard:</strong> Set Back Guard to <strong>4+ Deload</strong> on stiff days to auto-reduce suggested loads by 15% and protect your right lumbar facet.
              </li>
            </ol>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'forbidden') {
    return (
      <div className="page-enter">
        <PageHeader title="7 Forbidden Moves" subtitle="Spine Safety" backLabel="Guide" onBack={() => onSelectSection('hub')} />
        <div className="matte-deck" style={{ paddingTop: 12 }}>
          <section className="glass-card">
            <div className="forbidden-list">
              {TRAINING_DATA.forbidden.map((item, idx) => (
                <div key={idx} className="forbidden-item">
                  <div className="forbidden-name">{item.name}</div>
                  <div className="forbidden-why fa-text" dir="rtl">{item.why}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <PageHeader title="Backup & Weekly Reset" subtitle="Data Tools" backLabel="Guide" onBack={() => onSelectSection('hub')} />
      <div className="matte-deck" style={{ paddingTop: 12 }}>
        <section className="glass-card">
          <div className="timer-action-row">
            <button type="button" className="neu-pill-slate wide" onClick={handleExport}>
              <Download size={14} /> Export JSON
            </button>
            <button type="button" className="neu-pill-mint wide" onClick={() => fileRef.current?.click()}>
              <Upload size={14} /> Restore JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={handleImport} />
          </div>
          <button
            type="button"
            className="btn-danger wide"
            onClick={() => {
              onResetWeek();
              onNotify('Set & drill checkmarks cleared — weights & PRs kept!');
            }}
          >
            <RotateCcw size={14} /> Reset This Week&apos;s Checkmarks (Keep Weights)
          </button>
        </section>
      </div>
    </div>
  );
}
