'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundEngine } from '@/lib/game/audio';
import { GameEngine } from '@/lib/game/engine';
import { getCopy, pickFailMessage } from '@/lib/game/i18n';
import { STAGES } from '@/lib/game/levels';
import {
  createDefaultSave,
  loadSaveData,
  persistSaveData,
} from '@/lib/game/storage';

const INITIAL_HUD = {
  phase: 'title',
  mode: 'stage',
  stageIndex: 0,
  stageCount: STAGES.length,
  kibbleCount: 0,
  cansCollected: 0,
  score: 0,
  distanceMeters: 0,
  progressRatio: 0,
  comboCount: 0,
  milestoneText: '',
  stats: {
    mode: 'stage',
    stageIndex: 0,
    kibbleCount: 0,
    cansCollected: 0,
    score: 0,
    distanceMeters: 0,
    elapsedSeconds: 0,
    starsEarned: 0,
  },
};

function StatsGrid({ stats, copy }) {
  const thirdLabel =
    stats.mode === 'endless' ? copy.statDistance : copy.statCans;
  const thirdValue =
    stats.mode === 'endless'
      ? `${stats.distanceMeters}m`
      : `× ${stats.cansCollected}`;

  return (
    <div className="stats-grid">
      <div className="stat-box">
        <span className="stat-label">{copy.statKibble}</span>
        <span className="stat-val">× {stats.kibbleCount}</span>
      </div>
      <div className="stat-box">
        <span className="stat-label">{copy.statScore}</span>
        <span className="stat-val">{stats.score}</span>
      </div>
      <div className="stat-box">
        <span className="stat-label">{thirdLabel}</span>
        <span className="stat-val">{thirdValue}</span>
      </div>
    </div>
  );
}

function LanguageSwitcher({ language, onChange }) {
  return (
    <div className="lang-switch" role="group" aria-label="Language selector">
      <button
        type="button"
        className={`lang-option${language === 'en' ? ' active' : ''}`}
        onClick={() => onChange('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-option${language === 'jp' ? ' active' : ''}`}
        onClick={() => onChange('jp')}
      >
        日本語
      </button>
    </div>
  );
}

export default function MuchinekoGame() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const soundRef = useRef(null);
  const lastFailIdxRef = useRef(-1);
  const languageRef = useRef('en');

  const [saveData, setSaveData] = useState(createDefaultSave);
  const [selectedStage, setSelectedStage] = useState(0);
  const [hud, setHud] = useState(INITIAL_HUD);
  const [endStats, setEndStats] = useState(INITIAL_HUD.stats);
  const [failText, setFailText] = useState(() => pickFailMessage('en', -1));

  // Leaderboard state
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lbTab, setLbTab] = useState('endless');
  const [leaderboard, setLeaderboard] = useState({ endless: [], stages: [] });
  const [nickname, setNickname] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const fetchLeaderboard = useCallback(async () => {
    try {
      const res = await fetch('/api/leaderboard', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data);
      }
    } catch {
      // Offline graceful fallback
    }
  }, []);

  useEffect(() => {
    const loaded = loadSaveData();
    languageRef.current = loaded.language;
    document.documentElement.lang = loaded.language === 'jp' ? 'ja' : 'en';
    setSaveData(loaded);
    setNickname(loaded.playerName || '');
    setSelectedStage(Math.min(loaded.unlockedStage, STAGES.length - 1));
    if (soundRef.current) {
      soundRef.current.setMuted(loaded.muted);
    }
    void fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    languageRef.current = saveData.language;
    document.documentElement.lang = saveData.language === 'jp' ? 'ja' : 'en';
  }, [saveData.language]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const sound = new SoundEngine();
    sound.setMuted(loadSaveData().muted);
    soundRef.current = sound;

    const engine = new GameEngine(canvas, sound, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onPhaseChange: (phase, stats) => {
        setEndStats(stats);
        setHud((prev) => ({ ...prev, phase, stats }));
        setSubmitMessage('');

        if (phase === 'stage_clear') {
          setSaveData((prev) => {
            const nextStars = Math.max(
              prev.stageStars[stats.stageIndex] ?? 0,
              stats.starsEarned,
            );
            const nextBest = Math.max(
              prev.stageBestScore[stats.stageIndex] ?? 0,
              stats.score,
            );
            const nextUnlocked =
              stats.stageIndex + 1 > prev.unlockedStage &&
              stats.stageIndex + 1 < STAGES.length
                ? stats.stageIndex + 1
                : prev.unlockedStage;

            const updated = {
              ...prev,
              unlockedStage: nextUnlocked,
              stageStars: { ...prev.stageStars, [stats.stageIndex]: nextStars },
              stageBestScore: {
                ...prev.stageBestScore,
                [stats.stageIndex]: nextBest,
              },
            };
            persistSaveData(updated);
            if (nextUnlocked !== prev.unlockedStage) {
              setSelectedStage(nextUnlocked);
            }
            return updated;
          });
        } else if (phase === 'game_over') {
          const pickedMsg = pickFailMessage(
            languageRef.current,
            lastFailIdxRef.current,
          );
          lastFailIdxRef.current = pickedMsg.index;
          setFailText(pickedMsg);

          if (stats.mode === 'endless') {
            setSaveData((prev) => {
              const updated = {
                ...prev,
                bestEndlessScore: Math.max(prev.bestEndlessScore, stats.score),
                bestEndlessKibble: Math.max(
                  prev.bestEndlessKibble,
                  stats.kibbleCount,
                ),
                bestEndlessDistance: Math.max(
                  prev.bestEndlessDistance ?? 0,
                  stats.distanceMeters,
                ),
              };
              persistSaveData(updated);
              return updated;
            });
          }
        }
      },
    });

    engineRef.current = engine;
    engine.startLoop();

    const handleResize = () => engine.resize();
    const handlePointerUp = () => engine.releaseJump();
    const handleKeyDown = (e) => {
      if (document.activeElement?.tagName === 'INPUT') return;

      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        const currentPhase = engine.getPhase();
        if (currentPhase === 'playing') {
          e.preventDefault();
          if (!e.repeat) {
            engine.pressJump();
          }
        } else if (currentPhase === 'game_over' && !e.repeat) {
          e.preventDefault();
          engine.restartRun();
        }
      } else if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        engine.togglePause();
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        engine.releaseJump();
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      engine.stopLoop();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const copy = getCopy(saveData.language);
  const showHud = hud.phase === 'playing' || hud.phase === 'paused';
  const currentStageInfo = STAGES[selectedStage] ?? STAGES[0];
  const totalStageScore = Object.values(saveData.stageBestScore).reduce(
    (sum, s) => sum + s,
    0,
  );

  const handleSetLanguage = (nextLang) => {
    setSaveData((prev) => {
      if (prev.language === nextLang) return prev;
      const updated = { ...prev, language: nextLang };
      persistSaveData(updated);
      return updated;
    });
  };

  const handleToggleMute = () => {
    setSaveData((prev) => {
      const nextMuted = !prev.muted;
      if (soundRef.current) {
        soundRef.current.setMuted(nextMuted);
      }
      const updated = { ...prev, muted: nextMuted };
      persistSaveData(updated);
      return updated;
    });
  };

  const handleStartStage = (index = selectedStage) => {
    setShowLeaderboard(false);
    engineRef.current?.startStage(index);
  };

  const handleStartEndless = () => {
    setShowLeaderboard(false);
    engineRef.current?.startEndless();
  };

  const handleNextStage = () => {
    const next = Math.min(STAGES.length - 1, selectedStage + 1);
    setSelectedStage(next);
    engineRef.current?.startStage(next);
  };

  const handleSubmitLeaderboard = async (e) => {
    e.preventDefault();
    if (submitting || submitMessage) return;

    const board = endStats.mode === 'endless' ? 'endless' : 'stages';
    const scoreToPost =
      board === 'endless'
        ? endStats.score
        : Math.max(endStats.score, totalStageScore);
    if (scoreToPost <= 0) return;

    setSubmitting(true);
    setSaveData((prev) => {
      const updated = { ...prev, playerName: nickname.trim() };
      persistSaveData(updated);
      return updated;
    });

    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          board,
          name: nickname.trim() || 'Mochi',
          score: scoreToPost,
          kibble: endStats.kibbleCount,
          distance: endStats.distanceMeters,
          stage: endStats.stageIndex + 1,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard);
        setLbTab(board);
        setSubmitMessage(
          data.rank
            ? copy.submittedRank.replace('{rank}', String(data.rank))
            : copy.submittedOk,
        );
      }
    } catch {
      // Ignore offline error
    } finally {
      setSubmitting(false);
    }
  };

  const openLeaderboardModal = (tab = 'endless') => {
    setLbTab(tab);
    setShowLeaderboard(true);
    void fetchLeaderboard();
  };

  return (
    <main className="app-shell">
      <canvas
        id="game-canvas"
        ref={canvasRef}
        aria-label="Muchineko Game Canvas"
        onPointerDown={(e) => {
          e.preventDefault();
          engineRef.current?.pressJump();
        }}
      />

      {showHud && (
        <header id="hud" className="hud">
          <div className="hud-left">
            <span className="hud-label">{copy.scoreLabel}</span>
            <div className="score-row">
              <div className="score-readout">{hud.score}</div>
              {hud.comboCount >= 6 && (
                <span className="combo-pill">{copy.comboLabel}</span>
              )}
            </div>
          </div>

          <div className="hud-center">
            <div className="mode-tag">
              {hud.mode === 'stage'
                ? `${copy.stagePrefix} ${hud.stageIndex + 1} / ${hud.stageCount}`
                : `${
                    hud.district
                      ? saveData.language === 'jp'
                        ? hud.district.nameJp
                        : hud.district.nameEn
                      : copy.endlessLabel
                  } · ${hud.distanceMeters}m`}
            </div>
            {hud.mode === 'stage' && (
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${Math.round(hud.progressRatio * 100)}%` }}
                />
              </div>
            )}
          </div>

          <div className="hud-right">
            <div className="kibble-counter" title={copy.statKibble}>
              <svg className="kibble-svg" viewBox="0 0 36 28" aria-hidden="true">
                <circle
                  cx="18"
                  cy="8"
                  r="5.5"
                  fill="#785A46"
                  stroke="#111111"
                  strokeWidth="2"
                />
                <circle
                  cx="11"
                  cy="19"
                  r="5.5"
                  fill="#785A46"
                  stroke="#111111"
                  strokeWidth="2"
                />
                <circle
                  cx="25"
                  cy="19"
                  r="5.5"
                  fill="#785A46"
                  stroke="#111111"
                  strokeWidth="2"
                />
              </svg>
              <span>× {hud.kibbleCount}</span>
            </div>

            <div className="kibble-counter" title={copy.statCans}>
              <svg className="can-svg" viewBox="0 0 28 28" aria-hidden="true">
                <rect
                  x="4"
                  y="6"
                  width="20"
                  height="17"
                  rx="3"
                  fill="#E6E1D7"
                  stroke="#111111"
                  strokeWidth="2"
                />
                <rect x="5" y="10" width="18" height="8" fill="#111111" />
                <ellipse
                  cx="14"
                  cy="6"
                  rx="10"
                  ry="2.5"
                  fill="#BEB8AD"
                  stroke="#111111"
                  strokeWidth="1.6"
                />
              </svg>
              <span>× {hud.cansCollected}</span>
            </div>

            <button
              id="btn-mute"
              className={`icon-btn${saveData.muted ? ' muted' : ''}`}
              type="button"
              aria-label="Toggle Sound"
              onClick={handleToggleMute}
            >
              ♪
            </button>
            <button
              id="btn-pause"
              className="icon-btn"
              type="button"
              aria-label="Pause Game"
              onClick={() => engineRef.current?.togglePause()}
            >
              <span className="pause-bars" aria-hidden="true" />
            </button>
          </div>
        </header>
      )}

      {showHud && hud.milestoneText && (
        <div className="milestone-banner" role="status">
          {hud.milestoneText}
        </div>
      )}

      {hud.phase === 'title' && (
        <section id="landing-page" className="landing-screen">
          <header className="landing-header">
            <div className="brand-lockup">
              <img
                src="/logo.png"
                alt="Muchineko logo"
                className="brand-logo"
              />
              <div className="brand-text">
                <span className="brand-name">{copy.title}</span>
                <span className="brand-sub">{copy.brandSub}</span>
              </div>
            </div>

            <div className="header-controls">
              <button
                id="btn-leaderboard"
                type="button"
                className="nav-pill-btn"
                onClick={() => openLeaderboardModal('endless')}
              >
                ★ {copy.leaderboardButton}
              </button>
              <LanguageSwitcher
                language={saveData.language}
                onChange={handleSetLanguage}
              />
              <button
                id="btn-title-mute"
                className={`icon-btn${saveData.muted ? ' muted' : ''}`}
                type="button"
                aria-label="Toggle Sound"
                onClick={handleToggleMute}
              >
                ♪
              </button>
            </div>
          </header>

          <div className="landing-main">
            <div className="hero-copy">
              <span className="eyebrow">{copy.subtitle}</span>
              <h1 className="title-main">{copy.title}</h1>
              <p className="tagline">{copy.tagline}</p>
              <p className="hero-blurb">{copy.heroBlurb}</p>

              <div className="spec-row">
                <div className="spec-box">
                  <div className="section-label">{copy.actionsTitle}</div>
                  <div className="cat-legend">
                    <span className="legend-pill">{copy.actionRun}</span>
                    <span className="legend-arrow">→</span>
                    <span className="legend-pill">{copy.actionJump}</span>
                    <span className="legend-arrow">→</span>
                    <span className="legend-pill">{copy.actionSnack}</span>
                  </div>
                </div>

                <div className="spec-box">
                  <div className="section-label">{copy.itemsTitle}</div>
                  <div className="items-list">
                    <div className="item-chip">
                      <span className="swatch kibble" />
                      <span>{copy.itemKibble}</span>
                    </div>
                    <div className="item-chip">
                      <span className="swatch can" />
                      <span>{copy.itemCan}</span>
                    </div>
                    <div className="item-chip">
                      <span className="swatch goal" />
                      <span>{copy.itemGoal}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="launcher-card">
              <div className="section-label">{copy.stagesHeading}</div>
              <div className="selected-stage-name">
                {copy.playStageLabel} {selectedStage + 1}:{' '}
                {saveData.language === 'jp'
                  ? currentStageInfo.nameJp
                  : currentStageInfo.nameEn}
              </div>

              <div className="stage-grid">
                {STAGES.map((stage, idx) => {
                  const unlocked = idx <= saveData.unlockedStage;
                  const stars = saveData.stageStars[idx] ?? 0;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      disabled={!unlocked}
                      className={`stage-chip${idx === selectedStage ? ' selected' : ''}`}
                      title={
                        saveData.language === 'jp' ? stage.nameJp : stage.nameEn
                      }
                      onClick={() => setSelectedStage(idx)}
                    >
                      <span className="stage-num">{idx + 1}</span>
                      <span className="stage-stars">
                        {unlocked
                          ? '★'.repeat(stars) + '☆'.repeat(3 - stars)
                          : '🔒'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="cta-stack">
                <button
                  id="btn-play-stage"
                  className="primary-btn large"
                  type="button"
                  onClick={() => handleStartStage(selectedStage)}
                >
                  {copy.playStage} ({copy.playStageLabel} {selectedStage + 1})
                </button>
                <button
                  id="btn-play-endless"
                  className="secondary-btn"
                  type="button"
                  onClick={handleStartEndless}
                >
                  {copy.playEndless}
                </button>
              </div>

              {saveData.bestEndlessScore > 0 && (
                <div className="best-badge">
                  {copy.bestEndless}: {saveData.bestEndlessScore} pts ·{' '}
                  {saveData.bestEndlessDistance ?? 0}m
                </div>
              )}
            </div>
          </div>

          <footer className="landing-footer">{copy.controlsHint}</footer>
        </section>
      )}

      {hud.phase === 'paused' && (
        <section id="overlay-pause" className="overlay">
          <div className="card modal-card">
            <img
              src="/logo.png"
              alt="Muchineko logo"
              className="modal-logo"
            />
            <h2 className="modal-title">{copy.pausedTitle}</h2>
            <div className="pause-lang-row">
              <span>{copy.languageLabel}</span>
              <LanguageSwitcher
                language={saveData.language}
                onChange={handleSetLanguage}
              />
            </div>
            <div className="modal-actions">
              <button
                id="btn-resume"
                className="primary-btn"
                type="button"
                onClick={() => engineRef.current?.togglePause()}
              >
                {copy.resume}
              </button>
              <button
                id="btn-pause-restart"
                className="secondary-btn"
                type="button"
                onClick={() => engineRef.current?.restartRun()}
              >
                {copy.restart}
              </button>
              <button
                id="btn-pause-title"
                className="ghost-btn"
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
              >
                {copy.backToTitle}
              </button>
            </div>
          </div>
        </section>
      )}

      {hud.phase === 'stage_clear' && (
        <section id="overlay-clear" className="overlay">
          <div className="card modal-card">
            <div className="stars-row" aria-label="Stars earned">
              {'★'.repeat(endStats.starsEarned) +
                '☆'.repeat(3 - endStats.starsEarned)}
            </div>
            <h2 className="modal-title">{copy.clearTitle}</h2>
            <p className="modal-sub">{copy.clearSub}</p>
            <StatsGrid stats={endStats} copy={copy} />

            {submitMessage ? (
              <div className="submit-feedback">{submitMessage}</div>
            ) : (
              <form
                className="submit-score-box"
                onSubmit={handleSubmitLeaderboard}
              >
                <input
                  type="text"
                  maxLength={16}
                  className="nickname-input"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder={copy.nicknamePlaceholder}
                  aria-label={copy.colPlayer}
                />
                <button
                  type="submit"
                  className="secondary-btn"
                  disabled={submitting}
                >
                  {submitting ? copy.submitting : copy.submitScore}
                </button>
              </form>
            )}

            <div className="modal-actions">
              {endStats.stageIndex + 1 < STAGES.length && (
                <button
                  id="btn-next-stage"
                  className="primary-btn"
                  type="button"
                  onClick={handleNextStage}
                >
                  {copy.nextStage}
                </button>
              )}
              <button
                id="btn-clear-lb"
                className="secondary-btn"
                type="button"
                onClick={() => openLeaderboardModal('stages')}
              >
                ★ {copy.leaderboardButton}
              </button>
              <button
                id="btn-clear-retry"
                className="ghost-btn"
                type="button"
                onClick={() => engineRef.current?.restartRun()}
              >
                {copy.restart}
              </button>
              <button
                id="btn-clear-title"
                className="ghost-btn"
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
              >
                {copy.backToTitle}
              </button>
            </div>
          </div>
        </section>
      )}

      {hud.phase === 'game_over' && (
        <section id="overlay-fall" className="overlay">
          <div className="card modal-card">
            <img
              src="/logo.png"
              alt="Muchineko logo"
              className="modal-logo"
            />
            <h2 className="modal-title">{failText.title}</h2>
            <p className="modal-sub">{failText.sub}</p>
            <StatsGrid stats={endStats} copy={copy} />

            {endStats.mode === 'endless' && endStats.score > 0 && (
              submitMessage ? (
                <div className="submit-feedback">{submitMessage}</div>
              ) : (
                <form
                  className="submit-score-box"
                  onSubmit={handleSubmitLeaderboard}
                >
                  <input
                    type="text"
                    maxLength={16}
                    className="nickname-input"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={copy.nicknamePlaceholder}
                    aria-label={copy.colPlayer}
                  />
                  <button
                    type="submit"
                    className="secondary-btn"
                    disabled={submitting}
                  >
                    {submitting ? copy.submitting : copy.submitScore}
                  </button>
                </form>
              )
            )}

            <div className="modal-actions">
              <button
                id="btn-retry"
                className="primary-btn"
                type="button"
                onClick={() => engineRef.current?.restartRun()}
              >
                {copy.tryAgain}
              </button>
              {endStats.mode === 'endless' && (
                <button
                  id="btn-fall-lb"
                  className="secondary-btn"
                  type="button"
                  onClick={() => openLeaderboardModal('endless')}
                >
                  ★ {copy.leaderboardButton}
                </button>
              )}
              <button
                id="btn-fall-title"
                className="ghost-btn"
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
              >
                {copy.backToTitle}
              </button>
            </div>
          </div>
        </section>
      )}

      {showLeaderboard && (
        <section id="overlay-leaderboard" className="overlay">
          <div className="card leaderboard-card">
            <div className="lb-header">
              <h2 className="modal-title" style={{ margin: 0 }}>
                {copy.leaderboardTitle}
              </h2>
              <button
                type="button"
                className="nav-pill-btn"
                onClick={() => setShowLeaderboard(false)}
              >
                {copy.closeBtn}
              </button>
            </div>

            <div className="lb-tabs">
              <button
                type="button"
                className={`lb-tab${lbTab === 'endless' ? ' active' : ''}`}
                onClick={() => setLbTab('endless')}
              >
                {copy.boardEndless}
              </button>
              <button
                type="button"
                className={`lb-tab${lbTab === 'stages' ? ' active' : ''}`}
                onClick={() => setLbTab('stages')}
              >
                {copy.boardStages}
              </button>
            </div>

            <div className="lb-table-wrap">
              <table className="lb-table">
                <thead>
                  <tr>
                    <th>{copy.colRank}</th>
                    <th>{copy.colPlayer}</th>
                    <th>{copy.colDetail}</th>
                    <th>{copy.colScore}</th>
                  </tr>
                </thead>
                <tbody>
                  {(leaderboard[lbTab] ?? []).slice(0, 10).map((entry, idx) => (
                    <tr key={entry.id}>
                      <td>
                        <span
                          className={`lb-rank-badge${idx < 3 ? ' top' : ''}`}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td>{entry.name}</td>
                      <td>
                        {lbTab === 'endless'
                          ? `${entry.distance ?? 0}m · ${entry.kibble}×`
                          : `${copy.playStageLabel} ${entry.stage ?? 1} · ${entry.kibble}×`}
                      </td>
                      <td>{entry.score.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="best-badge">
              {copy.personalBestLabel}:{' '}
              {lbTab === 'endless'
                ? `${saveData.bestEndlessScore.toLocaleString()} pts (${saveData.bestEndlessDistance ?? 0}m)`
                : `${totalStageScore.toLocaleString()} pts (${saveData.unlockedStage + 1}/${STAGES.length})`}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
