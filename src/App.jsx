import { useState, useEffect, useMemo } from 'react';
import { Dumbbell, Swords, Heart, X } from 'lucide-react';
import { TRAINING_DATA } from './data/program';
import { useTrainingStore } from './hooks/useTrainingStore';
import { useRestTimer } from './hooks/useRestTimer';
import { calcDayStats, fmtTime, getResolvedDayExercises } from './lib/workout';
import { playSetDone, playRestFinished, stopSpeaking } from './lib/sound';
import { HomePlannerPage } from './components/HomePlannerPage';
import { DayWorkoutPage } from './components/DayWorkoutPage';
import { FocusModal } from './components/FocusModal';
import { BoxingHubPage } from './components/BoxingHubPage';
import { HandsFreeBoxingPage } from './components/HandsFreeBoxingPage';
import { BoxingDrillsListPage, BoxingDrillDetailPage } from './components/BoxingDrillsPage';
import { ConditioningPage } from './components/ConditioningPage';
import { ProgressView } from './components/ProgressView';
import { GuideView } from './components/GuideView';

const ALL_DAYS = [TRAINING_DATA.warmup, ...TRAINING_DATA.days];

export default function App() {
  const store = useTrainingStore();
  const { state } = store;
  const restTimer = useRestTimer(state.soundOn);

  // Clean multi-page navigation state (zero Contexts, zero router bloat)
  const [route, setRoute] = useState({ view: 'home' });
  const [focusExId, setFocusExId] = useState(null);
  const [sessionSec, setSessionSec] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);
  const [toast, setToast] = useState('');

  const navigate = (nextRoute) => {
    if (route.view === 'boxing-live' && nextRoute.view !== 'boxing-live') {
      stopSpeaking();
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const activeDay = useMemo(() => {
    const id = route.view === 'day' ? route.dayId : state.selectedDayId;
    return ALL_DAYS.find((d) => d.id === id) || TRAINING_DATA.days[0];
  }, [route, state.selectedDayId]);

  const activeDrill = useMemo(() => {
    if (route.view !== 'boxing-drill-detail') return null;
    return TRAINING_DATA.boxing.drills.find((d) => d.id === route.drillId) || TRAINING_DATA.boxing.drills[0];
  }, [route]);

  const activeDayExercises = useMemo(
    () => getResolvedDayExercises(activeDay, state),
    [activeDay, state]
  );

  const focusEx = useMemo(
    () => activeDayExercises.find((e) => e.id === focusExId) || null,
    [activeDayExercises, focusExId]
  );

  // Wall-clock session stopwatch starts on first logged set
  useEffect(() => {
    if (!sessionActive) return undefined;
    const started = Date.now() - sessionSec * 1000;
    const id = setInterval(() => {
      setSessionSec(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [sessionActive]);

  const notify = (msg) => setToast(msg);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  const handleToggleSet = (ex, setIdx) => {
    const becameDone = store.toggleSetDone(ex, setIdx);
    if (becameDone) {
      if (!sessionActive) setSessionActive(true);
      playSetDone(state.soundOn);
      if (ex.restSeconds > 0) {
        restTimer.start(ex.restSeconds);
      }
    }
  };

  const handleLevelUp = (ex) => {
    store.applyLevelUp(ex);
    playRestFinished(state.soundOn);
    notify(`Level Up! +${ex.stepKg}kg applied to ${ex.nameEn}`);
  };

  const handleFinishSession = () => {
    const stats = calcDayStats(activeDay, state);
    if (stats.doneSets === 0) {
      notify('Complete at least one set first');
      return;
    }
    store.finishSession(activeDay, sessionSec);
    playRestFinished(state.soundOn);
    setSessionActive(false);
    setSessionSec(0);
    notify(`Session saved! ${stats.doneSets} sets • ${stats.totalVolume.toLocaleString()} kg`);
  };

  // Determine active bottom-nav highlight
  const activeNavTab =
    route.view === 'home' || route.view === 'day'
      ? 'home'
      : route.view.startsWith('boxing') || route.view === 'conditioning'
        ? 'boxing'
        : route.view === 'progress'
          ? 'progress'
          : 'guide';

  return (
    <div className="app-backdrop">
      <div className="desktop-ambient" aria-hidden="true">
        <img src="./ali-bg.jpg" alt="" className="desktop-ambient-img" />
      </div>

      <div className="app-shell">
        {/* Full-screen expanded Muhammad Ali "NEVER GIVE UP" wallpaper across the entire app */}
        <div className="shell-ali-bg" aria-hidden="true">
          <img src="./ali-bg.jpg" alt="" className="shell-ali-img" />
          <div className="shell-ali-scrim" />
        </div>
        {/* Sticky Floating Rest Timer Pill (across gym pages) */}
        {restTimer.running && !focusEx && route.view !== 'boxing-live' && (
          <div className="floating-rest-bar">
            <div className="floating-rest-top">
              <div className="floating-rest-info">
                <span className="rest-kicker">REST TIMER</span>
                <strong className="mono rest-clock">{fmtTime(restTimer.remainingSec)}</strong>
              </div>
              <div className="floating-rest-actions">
                <button type="button" className="rest-mini-btn" onClick={() => restTimer.adjust(-15)}>−15s</button>
                <button type="button" className="rest-mini-btn" onClick={() => restTimer.adjust(15)}>+15s</button>
                <button type="button" className="rest-mini-btn skip" onClick={restTimer.skip} aria-label="Skip rest">
                  <X size={13} />
                </button>
              </div>
            </div>
            <div className="rest-progress-track">
              <div className="rest-progress-fill" style={{ width: `${restTimer.progress * 100}%` }} />
            </div>
          </div>
        )}

        <main className="view-main">
          {/* PAGE 1: HOME PLANNER */}
          {route.view === 'home' && (
            <HomePlannerPage
              state={state}
              onOpenDay={(dayId) => {
                store.setSelectedDayId(dayId);
                navigate({ view: 'day', dayId });
              }}
              onOpenBoxing={() => navigate({ view: 'boxing-hub' })}
              onOpenLiveCoach={(focus) => navigate({ view: 'boxing-live', focus })}
              onOpenDrills={() => navigate({ view: 'boxing-drills' })}
              onOpenConditioning={() => navigate({ view: 'conditioning' })}
              onOpenGuide={() => navigate({ view: 'guide', section: 'hub' })}
              onToggleSound={store.toggleSound}
              onToggleLang={store.toggleLang}
            />
          )}

          {/* PAGE 2: DEDICATED SINGLE-DAY WORKOUT (PRE-WORKOUT MANAGER -> LOCKED FIGHT NIGHT UI) */}
          {route.view === 'day' && (
            <DayWorkoutPage
              day={activeDay}
              state={state}
              sessionSec={sessionSec}
              restTimer={restTimer}
              onBack={() => navigate({ view: 'home' })}
              onSetPain={(val) => {
                store.setTodayPain(val);
                if (val >= 4) notify('Back Guard active: weights auto-deloaded −15%');
              }}
              onToggleKeep={store.toggleKeepExercise}
              onSwapExercise={(dayId, origId, altId) => {
                store.swapExercise(dayId, origId, altId);
                notify(altId ? 'Swapped to equivalent exercise' : 'Restored original exercise');
              }}
              onStartWorkout={(dayId, keptCount) => {
                store.lockDayWorkout(dayId);
                if (!sessionActive) setSessionActive(true);
                notify(`Workout locked (${keptCount} moves) — let's work!`);
              }}
              onUpdateField={store.updateSetField}
              onToggleSet={handleToggleSet}
              onCopySetOne={(target) => {
                store.copySetOneToAll(target);
                notify('Copied Set 1 to all sets');
              }}
              onAdjustSets={store.adjustSetCount}
              onLevelUp={handleLevelUp}
              onFinishSession={handleFinishSession}
            />
          )}

          {/* PAGE 3: BOXING HUB */}
          {route.view === 'boxing-hub' && (
            <BoxingHubPage
              state={state}
              restTimer={restTimer}
              onOpenLiveCoach={(focus) => navigate({ view: 'boxing-live', focus })}
              onOpenDrills={() => navigate({ view: 'boxing-drills' })}
              onOpenDrillDetail={(drillId) => navigate({ view: 'boxing-drill-detail', drillId })}
              onToggleDrill={store.toggleBoxingDrill}
              onOpenConditioning={() => navigate({ view: 'conditioning' })}
              onOpenGuide={() => navigate({ view: 'guide', section: 'hub' })}
              onBack={() => navigate({ view: 'home' })}
            />
          )}

          {/* PAGE 4: HANDS-FREE VOICE BOXING COACH */}
          {route.view === 'boxing-live' && (
            <HandsFreeBoxingPage
              initialFocus={route.focus || 'all'}
              soundOn={state.soundOn}
              onToggleSound={store.toggleSound}
              onBack={() => navigate({ view: 'boxing-hub' })}
              onLogBoxingSession={store.logBoxingSession}
              onNotify={notify}
            />
          )}

          {/* PAGE 5: ALI DRILLS LIST */}
          {route.view === 'boxing-drills' && (
            <BoxingDrillsListPage
              state={state}
              onBack={() => navigate({ view: 'boxing-hub' })}
              onOpenDrill={(drillId) => navigate({ view: 'boxing-drill-detail', drillId })}
              onToggleDrill={store.toggleBoxingDrill}
            />
          )}

          {/* PAGE 6: SINGLE ALI DRILL PAGE */}
          {route.view === 'boxing-drill-detail' && activeDrill && (
            <BoxingDrillDetailPage
              drill={activeDrill}
              state={state}
              onBack={() => navigate({ view: 'boxing-drills' })}
              onToggleDrill={store.toggleBoxingDrill}
              onTrainHandsFree={(focus) => navigate({ view: 'boxing-live', focus })}
            />
          )}

          {/* PAGE 7: CONDITIONING (REST & HIIT BIKE) */}
          {route.view === 'conditioning' && (
            <ConditioningPage
              restTimer={restTimer}
              soundOn={state.soundOn}
              onBack={() => navigate({ view: 'boxing-hub' })}
            />
          )}

          {/* PAGE 8: FUEL & STATS HUB + SUB-PAGES */}
          {route.view === 'progress' && (
            <ProgressView
              section={route.section || 'hub'}
              onSelectSection={(section) => navigate({ view: 'progress', section })}
              onOpenGuide={() => navigate({ view: 'guide', section: 'hub' })}
              onBackHome={() => navigate({ view: 'home' })}
              state={state}
              onAddNutrition={store.addNutrition}
              onResetNutrition={() => {
                store.resetTodayNutrition();
                notify('Daily fuel reset');
              }}
              onAddHealthLog={store.addHealthLog}
              onUpdateCalc={store.updateCalc}
              onNotify={notify}
            />
          )}

          {/* PAGE 9: GUIDE & SETTINGS HUB + SUB-PAGES */}
          {route.view === 'guide' && (
            <GuideView
              section={route.section || 'hub'}
              onSelectSection={(section) => navigate({ view: 'guide', section })}
              onBackHome={() => navigate({ view: 'home' })}
              state={state}
              cloudAuth={store.cloudAuth}
              savedProfiles={store.savedProfiles}
              syncStatus={store.syncStatus}
              syncVersion={store.syncVersion}
              onSyncNow={store.syncNow}
              onRegisterAccount={store.registerAccount}
              onLoginAccount={store.loginAccount}
              onSwitchProfile={store.switchSavedProfile}
              onLogoutAccount={store.logoutAccount}
              onToggleSound={store.toggleSound}
              onToggleLang={store.toggleLang}
              onImportState={store.importFullState}
              onResetWeek={store.resetWeekChecks}
              onNotify={notify}
            />
          )}
        </main>

        {/* Toast Notification */}
        {toast && <div className="toast-pill">{toast}</div>}

        {/* Reference-Matched Neumorphic Bottom Navigation (Raised Glowing Mint Center Dumbbell Orb!) */}
        <nav className="neu-bottom-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`neu-nav-side ${activeNavTab === 'boxing' ? 'active' : ''}`}
            onClick={() => navigate({ view: 'boxing-hub' })}
            aria-label="Boxing Camp"
          >
            <Swords size={22} strokeWidth={activeNavTab === 'boxing' ? 2.4 : 1.9} />
            <span>Boxing</span>
          </button>

          <button
            type="button"
            className={`neu-nav-center-orb ${activeNavTab === 'home' ? 'active' : ''}`}
            onClick={() => navigate({ view: 'home' })}
            aria-label="Workout Planner"
          >
            <Dumbbell size={26} strokeWidth={2.4} />
          </button>

          <button
            type="button"
            className={`neu-nav-side ${activeNavTab === 'progress' ? 'active' : ''}`}
            onClick={() => navigate({ view: 'progress', section: 'hub' })}
            aria-label="Fuel & Stats"
          >
            <Heart size={22} strokeWidth={activeNavTab === 'progress' ? 2.4 : 1.9} />
            <span>Stats</span>
          </button>
        </nav>

        {/* Full-Screen Fight Night Focus Mode Modal */}
        {focusEx && (
          <FocusModal
            ex={focusEx}
            dayExercises={activeDayExercises}
            state={state}
            restTimer={restTimer}
            onClose={() => setFocusExId(null)}
            onSelectExercise={(target) => setFocusExId(target.id)}
            onUpdateField={store.updateSetField}
            onToggleSet={handleToggleSet}
          />
        )}
      </div>
    </div>
  );
}
