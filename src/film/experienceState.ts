import { FILM_SCENES, type SceneId } from './scenes';

export type EnvelopeStage = 'sealed' | 'opening' | 'opened';

export interface ExperienceState {
  stage: EnvelopeStage;
  sceneIndex: number;
  autoPlay: boolean;
  /** Elapsed seconds inside the active scene [0 .. activeScene.durationSec] */
  sceneElapsedSec: number;
}

export const ENVELOPE_OPEN_DURATION_MS = 1450;

export function createInitialExperienceState(options?: {
  stage?: EnvelopeStage;
  sceneIndex?: number;
  autoPlay?: boolean;
}): ExperienceState {
  const clampedIndex = Math.max(
    0,
    Math.min(FILM_SCENES.length - 1, options?.sceneIndex ?? 0)
  );
  return {
    stage: options?.stage ?? 'sealed',
    sceneIndex: clampedIndex,
    autoPlay: options?.autoPlay ?? true,
    sceneElapsedSec: 0,
  };
}

/**
 * Begins the tactile 3D envelope opening sequence.
 */
export function startEnvelopeOpening(state: ExperienceState): ExperienceState {
  if (state.stage !== 'sealed') return state;
  return {
    ...state,
    stage: 'opening',
    sceneIndex: 0,
    sceneElapsedSec: 0,
    autoPlay: true,
  };
}

/**
 * Completes envelope opening and reveals the full interactive greeting card journey.
 */
export function finishEnvelopeOpening(state: ExperienceState): ExperienceState {
  if (state.stage === 'opened') return state;
  return {
    ...state,
    stage: 'opened',
    sceneIndex: 0,
    sceneElapsedSec: 0,
  };
}

/**
 * Folds the romantic card gracefully back into the sealed envelope.
 */
export function closeBackToEnvelope(state: ExperienceState): ExperienceState {
  return {
    ...state,
    stage: 'sealed',
    sceneIndex: 0,
    sceneElapsedSec: 0,
    autoPlay: true,
  };
}

export function goToSceneIndex(
  state: ExperienceState,
  targetIndex: number
): ExperienceState {
  const clamped = Math.max(0, Math.min(FILM_SCENES.length - 1, targetIndex));
  return {
    ...state,
    stage: 'opened',
    sceneIndex: clamped,
    sceneElapsedSec: 0,
  };
}

export function nextScene(state: ExperienceState): ExperienceState {
  if (state.sceneIndex >= FILM_SCENES.length - 1) {
    return {
      ...state,
      autoPlay: false,
      sceneElapsedSec: FILM_SCENES[state.sceneIndex].durationSec,
    };
  }
  return {
    ...state,
    sceneIndex: state.sceneIndex + 1,
    sceneElapsedSec: 0,
  };
}

export function prevScene(state: ExperienceState): ExperienceState {
  if (state.sceneIndex <= 0) {
    return {
      ...state,
      sceneIndex: 0,
      sceneElapsedSec: 0,
    };
  }
  return {
    ...state,
    sceneIndex: state.sceneIndex - 1,
    sceneElapsedSec: 0,
  };
}

export function replayFromOpening(state: ExperienceState): ExperienceState {
  return {
    ...state,
    stage: 'opened',
    sceneIndex: 0,
    sceneElapsedSec: 0,
    autoPlay: true,
  };
}

/**
 * Pure timer tick for smooth automatic progression across all 5 romantic chapters.
 * Stops gently on the Final Keepsake Card so she can read & cherish it without rushing.
 */
export function tickExperience(
  state: ExperienceState,
  deltaSec: number
): { state: ExperienceState; sceneChanged: boolean } {
  if (state.stage !== 'opened' || !state.autoPlay || deltaSec <= 0) {
    return { state, sceneChanged: false };
  }

  const currentScene = FILM_SCENES[state.sceneIndex];
  const nextElapsed = state.sceneElapsedSec + deltaSec;

  if (nextElapsed >= currentScene.durationSec) {
    if (state.sceneIndex < FILM_SCENES.length - 1) {
      return {
        state: {
          ...state,
          sceneIndex: state.sceneIndex + 1,
          sceneElapsedSec: 0,
        },
        sceneChanged: true,
      };
    }
    // Rest peacefully on the Final Keepsake Card once complete
    return {
      state: {
        ...state,
        sceneElapsedSec: currentScene.durationSec,
        autoPlay: false,
      },
      sceneChanged: false,
    };
  }

  return {
    state: {
      ...state,
      sceneElapsedSec: nextElapsed,
    },
    sceneChanged: false,
  };
}

export function getSceneProgressRatio(state: ExperienceState): number {
  const dur = FILM_SCENES[state.sceneIndex]?.durationSec ?? 6;
  if (dur <= 0) return 0;
  return Math.max(0, Math.min(1, state.sceneElapsedSec / dur));
}

export function parseInitialExperienceParams(search: string): ExperienceState {
  const params = new URLSearchParams(search);
  const sceneParam = params.get('scene') as SceneId | null;
  const autostart = params.get('autostart') === '1';

  if (sceneParam) {
    const idx = FILM_SCENES.findIndex((s) => s.id === sceneParam);
    if (idx !== -1) {
      return createInitialExperienceState({
        stage: 'opened',
        sceneIndex: idx,
        autoPlay: autostart,
      });
    }
  }

  if (autostart) {
    return createInitialExperienceState({
      stage: 'opened',
      sceneIndex: 0,
      autoPlay: true,
    });
  }

  return createInitialExperienceState({
    stage: 'sealed',
    sceneIndex: 0,
    autoPlay: true,
  });
}
