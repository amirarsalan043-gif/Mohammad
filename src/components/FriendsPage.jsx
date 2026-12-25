import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  UserPlus,
  Users,
  RefreshCw,
  X,
  Dumbbell,
  TrendingUp,
  BarChart3,
  Calendar,
  Flame,
  UserMinus
} from 'lucide-react';
import {
  fetchFriendsList,
  sendFriendRequest,
  respondFriendRequest,
  fetchFriendActivity
} from '../lib/cloudSync';
import {
  buildActivityFeed,
  buildComparisonData,
  formatActivityDate
} from '../lib/activity';
import { fmtTime } from '../lib/workout';
import { PageHeader } from './PageHeader';

// Dedicated Page 1: Friends Hub (Your GYM-XXXXXX User ID + Send/Accept Requests + Friends List)
export function FriendsHubPage({
  token,
  currentUser,
  onOpenFriend,
  onBackHome,
  onIncomingCountChange,
  onNotify
}) {
  const [data, setData] = useState({ friends: [], incoming: [], outgoing: [] });
  const [meInfo, setMeInfo] = useState(currentUser || null);
  const [targetInput, setTargetInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadFriends = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetchFriendsList(token);
      setData({
        friends: res.friends || [],
        incoming: res.incoming || [],
        outgoing: res.outgoing || []
      });
      if (res.me) setMeInfo(res.me);
      onIncomingCountChange?.((res.incoming || []).length);
    } catch (err) {
      onNotify?.(err?.message || 'Could not load friends list');
    } finally {
      setLoading(false);
    }
  }, [token, onIncomingCountChange, onNotify]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const userCode = meInfo?.userCode || currentUser?.userCode || 'GYM------';
  const myUsername = meInfo?.username || currentUser?.username || 'athlete';

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(userCode);
      setCopied(true);
      onNotify?.(`Copied your User ID: ${userCode}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify?.(`Your User ID: ${userCode}`);
    }
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    const cleaned = targetInput.trim();
    if (!cleaned || busy) return;
    setBusy(true);
    try {
      const res = await sendFriendRequest(token, cleaned);
      setTargetInput('');
      onNotify?.(res.message || 'Friend request sent!');
      await loadFriends();
    } catch (err) {
      onNotify?.(err?.message || 'Could not send friend request');
    } finally {
      setBusy(false);
    }
  };

  const handleRespond = async (friendshipId, action, labelMsg) => {
    if (busy) return;
    setBusy(true);
    try {
      await respondFriendRequest(token, friendshipId, action);
      onNotify?.(labelMsg);
      await loadFriends();
    } catch (err) {
      onNotify?.(err?.message || 'Action failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-enter neu-page">
      <header className="neu-top-bar">
        <button type="button" className="neu-sq-btn mint-icon" onClick={onBackHome} aria-label="Back to Gym">
          <ChevronLeft size={18} />
        </button>
        <span className="neu-top-title">FRIENDS &amp; SQUAD</span>
        <button
          type="button"
          className="neu-sq-btn"
          onClick={loadFriends}
          title="Refresh requests"
          aria-label="Refresh friends"
        >
          <RefreshCw size={15} className={loading ? 'spin-anim' : ''} />
        </button>
      </header>

      {/* Card 1: Your Generated Athlete User ID */}
      <section className="friend-id-hero-card">
        <div className="friend-id-left">
          <span className="friend-id-kicker mono">YOUR ATHLETE USER ID • @{myUsername}</span>
          <strong className="friend-id-code mono">{userCode}</strong>
          <span className="friend-id-hint">Share this ID so friends can add you &amp; compare workouts</span>
        </div>
        <button type="button" className="friend-copy-btn" onClick={handleCopyId}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          <span>{copied ? 'Copied' : 'Copy ID'}</span>
        </button>
      </section>

      {/* Card 2: Send Friend Request */}
      <section className="glass-card">
        <div className="card-head-row">
          <h3>Add a Gym Friend</h3>
          <span className="muted-sm mono">BY ID OR @NAME</span>
        </div>
        <form className="friend-add-form" onSubmit={handleSendRequest}>
          <input
            type="text"
            className="friend-add-input"
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="Enter User ID or @username"
            value={targetInput}
            onChange={(e) => setTargetInput(e.target.value)}
          />
          <button type="submit" className="neu-pill-mint friend-send-btn" disabled={busy || !targetInput.trim()}>
            <UserPlus size={15} />
            <span>Add</span>
          </button>
        </form>
      </section>

      {/* Card 3: Incoming Friend Requests */}
      {data.incoming.length > 0 && (
        <section className="glass-card incoming-highlight">
          <div className="card-head-row">
            <h3>Friend Requests</h3>
            <span className="crimson-pill mono">{data.incoming.length} NEW</span>
          </div>
          <div className="friend-req-list">
            {data.incoming.map((req) => (
              <div key={req.friendshipId} className="friend-req-row">
                <div className="friend-req-meta">
                  <strong>@{req.username}</strong>
                  <span className="mono">{req.userCode}</span>
                </div>
                <div className="friend-req-actions">
                  <button
                    type="button"
                    className="friend-accept-btn"
                    disabled={busy}
                    onClick={() =>
                      handleRespond(req.friendshipId, 'accept', `You and @${req.username} are now friends!`)
                    }
                  >
                    <Check size={14} strokeWidth={2.6} /> Accept
                  </button>
                  <button
                    type="button"
                    className="friend-decline-btn"
                    disabled={busy}
                    onClick={() => handleRespond(req.friendshipId, 'decline', 'Friend request declined')}
                    aria-label="Decline"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Card 4: Accepted Friends List (Tap any friend to inspect exercises, weights & comparison graph!) */}
      <section className="glass-card">
        <div className="card-head-row">
          <h3>My Friends</h3>
          <span className="muted-sm mono">{data.friends.length} CONNECTED</span>
        </div>

        {loading && data.friends.length === 0 ? (
          <p className="card-hint">Loading your gym squad...</p>
        ) : data.friends.length === 0 ? (
          <p className="card-hint">
            No friends added yet. Copy your <strong>{userCode}</strong> ID above or enter your friend&apos;s ID to unlock their live exercise weights &amp; comparison chart!
          </p>
        ) : (
          <div className="neu-compact-list" style={{ marginTop: 8 }}>
            {data.friends.map((fr) => (
              <button
                key={fr.userId}
                type="button"
                className="neu-row-card"
                onClick={() => onOpenFriend(fr)}
              >
                <div className="neu-circle-icon glow">
                  <Users size={17} />
                </div>
                <div className="neu-row-text">
                  <strong>@{fr.username}</strong>
                  <span className="mono">
                    {fr.userCode} • Tap for exercises, weights &amp; graph
                  </span>
                </div>
                <div className="neu-inset-box checked">
                  <ChevronRight size={15} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Card 5: Pending Sent Requests */}
      {data.outgoing.length > 0 && (
        <section className="glass-card">
          <div className="card-head-row">
            <h3>Sent Requests</h3>
            <span className="muted-sm mono">WAITING</span>
          </div>
          <div className="friend-req-list">
            {data.outgoing.map((req) => (
              <div key={req.friendshipId} className="friend-req-row">
                <div className="friend-req-meta">
                  <strong>@{req.username}</strong>
                  <span className="mono">{req.userCode} • Pending acceptance</span>
                </div>
                <button
                  type="button"
                  className="tool-chip"
                  disabled={busy}
                  onClick={() => handleRespond(req.friendshipId, 'cancel', 'Cancelled sent request')}
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

// 7-Day Dual SVG Trend & Volume Comparison Graph (You vs Friend)
function SevenDayComparisonSvg({ days7, myName, friendName }) {
  const maxVol = Math.max(
    500,
    ...days7.map((d) => Math.max(d.myVol || 0, d.friendVol || 0))
  );

  const W = 340;
  const H = 148;
  const padX = 24;
  const topY = 18;
  const botY = 118;
  const usableH = botY - topY;
  const stepX = (W - padX * 2) / Math.max(1, days7.length - 1);

  const xAt = (idx) => padX + idx * stepX;
  const yAt = (val) => botY - (Math.min(maxVol, Math.max(0, val)) / maxVol) * usableH;

  const myLine = days7.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.myVol)}`).join(' ');
  const frLine = days7.map((d, i) => `${i === 0 ? 'M' : 'L'} ${xAt(i)} ${yAt(d.friendVol)}`).join(' ');

  return (
    <div className="comp-svg-wrap">
      <div className="comp-legend-row">
        <span className="comp-legend-item">
          <i className="comp-dot me" /> You (@{myName})
        </span>
        <span className="comp-legend-item">
          <i className="comp-dot friend" /> @{friendName}
        </span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="comp-svg">
        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = botY - ratio * usableH;
          return (
            <line
              key={ratio}
              x1={padX - 8}
              y1={y}
              x2={W - padX + 8}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeDasharray={ratio === 0 ? undefined : '3 3'}
            />
          );
        })}

        {/* Paired vertical volume bars per day */}
        {days7.map((d, i) => {
          const cx = xAt(i);
          const myH = Math.max(d.myVol > 0 ? 5 : 2, (d.myVol / maxVol) * usableH);
          const frH = Math.max(d.friendVol > 0 ? 5 : 2, (d.friendVol / maxVol) * usableH);
          return (
            <g key={d.date}>
              <rect
                x={cx - 9}
                y={botY - myH}
                width="7"
                height={myH}
                rx="3.5"
                fill="var(--main-color)"
                opacity={d.myVol > 0 ? '0.92' : '0.2'}
              />
              <rect
                x={cx + 2}
                y={botY - frH}
                width="7"
                height={frH}
                rx="3.5"
                fill="var(--accent-teal)"
                opacity={d.friendVol > 0 ? '0.92' : '0.2'}
              />
              <text
                x={cx}
                y={H - 10}
                textAnchor="middle"
                fill="rgba(248,250,252,0.68)"
                fontSize="9.5"
                fontWeight="700"
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Smooth overlay trend lines */}
        <path
          d={frLine}
          fill="none"
          stroke="var(--accent-teal)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d={myLine}
          fill="none"
          stroke="var(--mint-light)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

// Dedicated Page 2: Single Friend Activity Feed (Today & Before + Exact Weights) & Comparison Graph
export function FriendActivityPage({
  token,
  myUser,
  myState,
  friendSummary,
  onBack,
  onRemovedFriend,
  onNotify
}) {
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartMode, setChartMode] = useState('weights'); // 'weights' | 'volume'
  const [feedFilter, setFeedFilter] = useState('all');    // 'all' | 'today' | 'past'

  const loadActivity = useCallback(async () => {
    if (!token || !friendSummary?.userId) return;
    setLoading(true);
    try {
      const res = await fetchFriendActivity(token, friendSummary.userId);
      setPayload(res);
    } catch (err) {
      onNotify?.(err?.message || 'Could not load friend activity');
    } finally {
      setLoading(false);
    }
  }, [token, friendSummary?.userId, onNotify]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const friendState = payload?.state || {};
  const friendLogs = payload?.logs || [];
  const friendInfo = payload?.friend || friendSummary;

  const feed = useMemo(
    () => buildActivityFeed(friendState, friendLogs),
    [friendState, friendLogs]
  );

  const comparison = useMemo(
    () => buildComparisonData(myState, friendState),
    [myState, friendState]
  );

  const visibleSessions =
    feedFilter === 'today'
      ? feed.todayItems
      : feedFilter === 'past'
        ? feed.previousItems
        : feed.allItems;

  const myName = myUser?.username || 'you';
  const friendName = friendInfo?.username || 'friend';

  const handleRemoveFriend = async () => {
    if (!friendSummary?.friendshipId) return;
    try {
      await respondFriendRequest(token, friendSummary.friendshipId, 'remove');
      onNotify?.(`Removed @${friendName} from friends`);
      onRemovedFriend?.();
    } catch (err) {
      onNotify?.(err?.message || 'Could not remove friend');
    }
  };

  return (
    <div className="page-enter">
      <PageHeader
        title={`@${friendName}`}
        subtitle={`${friendInfo?.userCode || ''} • Activity & Comparison`}
        backLabel="Friends"
        onBack={onBack}
        rightSlot={
          <button
            type="button"
            className="glass-icon-btn"
            onClick={loadActivity}
            title="Refresh friend workouts"
          >
            <RefreshCw size={14} className={loading ? 'spin-anim' : ''} />
          </button>
        }
      />

      <div className="matte-deck" style={{ paddingTop: 12 }}>
        {/* Head-to-Head Summary Scoreboard */}
        <section className="comp-scoreboard">
          <div className="comp-score-col">
            <span className="comp-score-lbl mono">7-DAY VOLUME</span>
            <strong className="mono">{comparison.summary.my7dVol.toLocaleString()} kg</strong>
            <small className="comp-vs-sub mono">
              vs @{friendName}: {comparison.summary.friend7dVol.toLocaleString()} kg
            </small>
          </div>
          <div className="comp-score-col">
            <span className="comp-score-lbl mono">7-DAY SETS</span>
            <strong className="mono">{comparison.summary.my7dSets}</strong>
            <small className="comp-vs-sub mono">
              vs @{friendName}: {comparison.summary.friend7dSets}
            </small>
          </div>
        </section>

        {/* Interactive You vs Friend Comparison Graph */}
        <section className="neu-chart-panel">
          <div className="neu-seg-bar">
            <button
              type="button"
              className={`neu-seg-btn ${chartMode === 'weights' ? 'active' : ''}`}
              onClick={() => setChartMode('weights')}
            >
              <BarChart3 size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
              Exercise Weights (kg)
            </button>
            <button
              type="button"
              className={`neu-seg-btn ${chartMode === 'volume' ? 'active' : ''}`}
              onClick={() => setChartMode('volume')}
            >
              <TrendingUp size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
              7-Day Volume Graph
            </button>
          </div>

          {chartMode === 'weights' ? (
            <div className="comp-lifts-wrap">
              <div className="comp-legend-row">
                <span className="comp-legend-item">
                  <i className="comp-dot me" /> You (@{myName})
                </span>
                <span className="comp-legend-item">
                  <i className="comp-dot friend" /> @{friendName}
                </span>
              </div>

              {comparison.lifts.length === 0 ? (
                <p className="card-hint" style={{ padding: '10px 4px' }}>
                  Once you or @{friendName} log weighted sets, your side-by-side exercise weight bars will appear here automatically!
                </p>
              ) : (
                <div className="comp-lifts-list">
                  {comparison.lifts.map((item) => {
                    const maxKg = Math.max(1, item.myKg, item.friendKg);
                    const myPct = Math.round((item.myKg / maxKg) * 100);
                    const frPct = Math.round((item.friendKg / maxKg) * 100);
                    const diff = Math.round((item.myKg - item.friendKg) * 10) / 10;

                    return (
                      <div key={item.slotId} className="comp-lift-row">
                        <div className="comp-lift-head">
                          <strong>{item.label}</strong>
                          <span className="comp-diff-tag mono">
                            {item.myKg > 0 && item.friendKg > 0
                              ? diff > 0
                                ? `You +${diff}kg`
                                : diff < 0
                                  ? `@${friendName} +${Math.abs(diff)}kg`
                                  : 'Tied!'
                              : 'Max Lift'}
                          </span>
                        </div>

                        {/* My Bar */}
                        <div className="comp-bar-line">
                          <span className="comp-who mono">YOU</span>
                          <div className="comp-bar-track">
                            <div
                              className="comp-bar-fill me"
                              style={{ width: `${item.myKg > 0 ? Math.max(10, myPct) : 0}%` }}
                            />
                          </div>
                          <span className="comp-kg-val mono">
                            {item.myKg > 0 ? `${item.myKg}kg` : '—'}
                          </span>
                        </div>

                        {/* Friend Bar */}
                        <div className="comp-bar-line">
                          <span className="comp-who friend mono">
                            {friendName.slice(0, 4).toUpperCase()}
                          </span>
                          <div className="comp-bar-track">
                            <div
                              className="comp-bar-fill friend"
                              style={{ width: `${item.friendKg > 0 ? Math.max(10, frPct) : 0}%` }}
                            />
                          </div>
                          <span className="comp-kg-val friend mono">
                            {item.friendKg > 0 ? `${item.friendKg}kg` : '—'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <SevenDayComparisonSvg
              days7={comparison.days7}
              myName={myName}
              friendName={friendName}
            />
          )}
        </section>

        {/* Friend's Workout Activity Feed: Today & Previous Days + Exact Weights */}
        <section className="glass-card">
          <div className="card-head-row">
            <div>
              <h3>@{friendName}&apos;s Workouts &amp; Weights</h3>
              <span className="muted-sm mono">TODAY &amp; PREVIOUS SESSIONS</span>
            </div>
            <Calendar size={16} className="accent-gold" />
          </div>

          <div className="activity-filter-row">
            {[
              { id: 'all', label: `All (${feed.allItems.length})` },
              { id: 'today', label: `Today (${feed.todayItems.length})` },
              { id: 'past', label: `Before (${feed.previousItems.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`preset-pill mono ${feedFilter === tab.id ? 'active' : ''}`}
                onClick={() => setFeedFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading && !payload ? (
            <p className="card-hint">Loading @{friendName}&apos;s workouts from SQLite...</p>
          ) : visibleSessions.length === 0 ? (
            <p className="card-hint">
              {feedFilter === 'today'
                ? `@${friendName} hasn't checked off any exercises today yet.`
                : `No logged workouts in this filter for @${friendName} yet.`}
            </p>
          ) : (
            <div className="activity-session-list">
              {visibleSessions.map((sess) => (
                <div key={sess.id} className={`activity-session-card ${sess.isLive ? 'live' : ''}`}>
                  <div className="activity-session-head">
                    <div>
                      <strong>{sess.dayTitle}</strong>
                      <div className="activity-session-sub mono">
                        {sess.doneSets} sets
                        {sess.totalVolume > 0 ? ` • ${sess.totalVolume.toLocaleString()} kg vol` : ''}
                        {sess.durationSec > 0 ? ` • ${fmtTime(sess.durationSec)}` : ''}
                      </div>
                    </div>
                    <span className={`status-pill mono ${sess.isLive ? 'green' : 'crimson'}`}>
                      {sess.isLive ? '● LIVE TODAY' : formatActivityDate(sess.date)}
                    </span>
                  </div>

                  {Array.isArray(sess.exercises) && sess.exercises.length > 0 ? (
                    <div className="activity-ex-list">
                      {sess.exercises.map((ex, idx) => (
                        <div key={`${ex.id}-${idx}`} className="activity-ex-item">
                          <div className="activity-ex-top">
                            <span className="activity-ex-name">
                              {ex.isBoxingDrill ? <Flame size={12} /> : <Dumbbell size={12} />}
                              {ex.nameEn}
                            </span>
                            {ex.topWeight > 0 && (
                              <span className="activity-top-kg mono">TOP {ex.topWeight} kg</span>
                            )}
                          </div>

                          <div className="activity-set-chips">
                            {(ex.sets || []).map((s, sIdx) => (
                              <span key={sIdx} className="activity-set-chip mono">
                                {s.label
                                  ? s.label
                                  : ex.timed
                                    ? `S${sIdx + 1}: ${s.r}s`
                                    : `S${sIdx + 1}: ${s.w}kg × ${s.r}`}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted-sm" style={{ marginTop: 6 }}>
                      Session logged ({sess.doneSets} sets completed)
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {friendSummary?.friendshipId && (
          <button type="button" className="btn-danger wide" onClick={handleRemoveFriend}>
            <UserMinus size={14} /> Remove @{friendName} from Friends
          </button>
        )}
      </div>
    </div>
  );
}
