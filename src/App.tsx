import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RomanticScoreEngine } from './audio/romanticScore';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { LuxuryEnvelope } from './components/LuxuryEnvelope';
import { RomanticCardExperience } from './components/RomanticCardExperience';
import {
  ENVELOPE_OPEN_DURATION_MS,
  closeBackToEnvelope,
  finishEnvelopeOpening,
  goToSceneIndex,
  nextScene,
  parseInitialExperienceParams,
  prevScene,
  replayFromOpening,
  startEnvelopeOpening,
  tickExperience,
  type ExperienceState,
} from './film/experienceState';
import { DEFAULT_CAPTIONS, FILM_SCENES, PHOTO_ASSETS } from './film/scenes';

export default function App() {
  const initialState = useMemo(
    () =>
      parseInitialExperienceParams(
        typeof window !== 'undefined' ? window.location.search : ''
      ),
    []
  );

  const [experience, setExperience] = useState<ExperienceState>(initialState);
  const [isMuted, setIsMuted] = useState(false);

  const scoreRef = useRef<RomanticScoreEngine | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const openTimerRef = useRef<number | null>(null);

  // Initialize Romantic Piano & Violin Score Engine once
  useEffect(() => {
    const engine = new RomanticScoreEngine();
    scoreRef.current = engine;
    return () => {
      engine.dispose();
      scoreRef.current = null;
    };
  }, []);

  // Preload all three original photographs while the envelope is displayed
  useEffect(() => {
    PHOTO_ASSETS.forEach((asset) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = asset.src;
    });
  }, []);

  // Track subtle desktop pointer movement for ambient depth parallax
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // Clean up envelope animation timer on unmount
  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  // Smooth automatic progression timer across the 5 romantic chapters
  useEffect(() => {
    if (experience.stage !== 'opened' || !experience.autoPlay) return;
    let lastMs = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, (now - lastMs) / 1000);
      lastMs = now;
      setExperience((prev) => tickExperience(prev, dt).state);
    }, 100);
    return () => window.clearInterval(id);
  }, [experience.stage, experience.autoPlay]);

  const startMusicAt = useCallback(
    (offsetSec: number) => {
      const engine = scoreRef.current;
      if (!engine) return;
      engine.setMuted(isMuted);
      engine.setVolume(0.8);
      if (!isMuted) {
        void engine.playFrom(offsetSec);
      }
    },
    [isMuted]
  );

  const handleOpenEnvelope = useCallback(() => {
    setExperience((prev) => {
      if (prev.stage !== 'sealed') return prev;
      return startEnvelopeOpening(prev);
    });

    // Unlock and begin the gentle piano & violin soundtrack immediately upon her tap!
    startMusicAt(0);

    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
    }
    openTimerRef.current = window.setTimeout(() => {
      setExperience((prev) => finishEnvelopeOpening(prev));
      openTimerRef.current = null;
    }, ENVELOPE_OPEN_DURATION_MS);
  }, [startMusicAt]);

  const handleCloseEnvelope = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    scoreRef.current?.stop();
    setExperience((prev) => closeBackToEnvelope(prev));
  }, []);

  const handleGoToScene = useCallback(
    (index: number) => {
      setExperience((prev) => goToSceneIndex(prev, index));
      const target = FILM_SCENES[index];
      if (target && !isMuted) {
        startMusicAt(target.musicCueSec);
      }
    },
    [isMuted, startMusicAt]
  );

  const handleNext = useCallback(() => {
    setExperience((prev) => {
      const updated = nextScene(prev);
      const target = FILM_SCENES[updated.sceneIndex];
      if (updated.sceneIndex !== prev.sceneIndex && target && !isMuted) {
        if (!scoreRef.current?.getIsPlaying()) {
          startMusicAt(target.musicCueSec);
        }
      }
      return updated;
    });
  }, [isMuted, startMusicAt]);

  const handlePrev = useCallback(() => {
    setExperience((prev) => {
      const updated = prevScene(prev);
      const target = FILM_SCENES[updated.sceneIndex];
      if (updated.sceneIndex !== prev.sceneIndex && target && !isMuted) {
        startMusicAt(target.musicCueSec);
      }
      return updated;
    });
  }, [isMuted, startMusicAt]);

  const handleToggleAutoPlay = useCallback(() => {
    setExperience((prev) => {
      const nextAuto = !prev.autoPlay;
      if (nextAuto && !isMuted && !scoreRef.current?.getIsPlaying()) {
        const cue = FILM_SCENES[prev.sceneIndex]?.musicCueSec ?? 0;
        startMusicAt(cue);
      }
      return { ...prev, autoPlay: nextAuto };
    });
  }, [isMuted, startMusicAt]);

  const handleReplay = useCallback(() => {
    setExperience((prev) => replayFromOpening(prev));
    startMusicAt(0);
  }, [startMusicAt]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prevMuted) => {
      const nextMuted = !prevMuted;
      const engine = scoreRef.current;
      if (engine) {
        engine.setMuted(nextMuted);
        if (nextMuted) {
          engine.stop();
        } else if (experience.stage === 'opened') {
          const cue = FILM_SCENES[experience.sceneIndex]?.musicCueSec ?? 0;
          void engine.playFrom(cue);
        }
      }
      return nextMuted;
    });
  }, [experience.stage, experience.sceneIndex]);

  // Keyboard accessibility (RTL-aware arrows + Space + M + Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (experience.stage === 'sealed') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          handleOpenEnvelope();
        }
        return;
      }

      if (experience.stage !== 'opened') return;

      if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handlePrev();
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleToggleAutoPlay();
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleMute();
      } else if (e.code === 'Escape') {
        handleCloseEnvelope();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    experience.stage,
    handleOpenEnvelope,
    handleNext,
    handlePrev,
    handleToggleAutoPlay,
    handleToggleMute,
    handleCloseEnvelope,
  ]);

  const ambientWarmth =
    experience.stage === 'sealed'
      ? 0.35
      : experience.stage === 'opening'
        ? 0.65
        : 0.48 + (experience.sceneIndex / (FILM_SCENES.length - 1)) * 0.52;

  return (
    <div
      dir="rtl"
      data-stage={experience.stage}
      className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#0B0609] text-[#FAF2E6]"
    >
      <AmbientBackdrop warmth={ambientWarmth} pointerRef={pointerRef} />

      {experience.stage !== 'opened' ? (
        <LuxuryEnvelope
          stage={experience.stage}
          captions={DEFAULT_CAPTIONS}
          onOpen={handleOpenEnvelope}
        />
      ) : (
        <RomanticCardExperience
          state={experience}
          captions={DEFAULT_CAPTIONS}
          isMuted={isMuted}
          onNext={handleNext}
          onPrev={handlePrev}
          onGoToScene={handleGoToScene}
          onToggleAutoPlay={handleToggleAutoPlay}
          onReplay={handleReplay}
          onCloseEnvelope={handleCloseEnvelope}
          onToggleMute={handleToggleMute}
        />
      )}
    </div>
  );
}
