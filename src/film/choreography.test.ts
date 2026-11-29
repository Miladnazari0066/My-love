import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CAPTIONS,
  FILM_DURATION_SEC,
  FILM_SCENES,
  PHOTO_ASSETS,
  getSceneAtTime,
} from './scenes';
import { computeFocalCropRect, evaluateFilmState } from './choreography';
import {
  closeBackToEnvelope,
  createInitialExperienceState,
  finishEnvelopeOpening,
  getSceneProgressRatio,
  goToSceneIndex,
  nextScene,
  parseInitialExperienceParams,
  prevScene,
  replayFromOpening,
  startEnvelopeOpening,
  tickExperience,
} from './experienceState';

test('all default romantic captions are written in Persian with zero English words', () => {
  const persianRegex = /[\u0600-\u06FF]/;
  const englishWordRegex = /[A-Za-z]{2,}/;

  for (const [key, value] of Object.entries(DEFAULT_CAPTIONS)) {
    assert.ok(persianRegex.test(value), `Caption "${key}" must contain Persian text`);
    assert.ok(
      !englishWordRegex.test(value),
      `Caption "${key}" must not contain English words: ${value}`
    );
  }
});

test('all five scenes have Persian titles and cover the timeline without gaps', () => {
  assert.equal(FILM_SCENES.length, 5);
  assert.equal(FILM_SCENES[0].startSec, 0);
  for (let i = 0; i < FILM_SCENES.length; i++) {
    assert.ok(/[\u0600-\u06FF]/.test(FILM_SCENES[i].shortTitle));
    assert.ok(/[\u0600-\u06FF]/.test(FILM_SCENES[i].title));
    assert.ok(FILM_SCENES[i].durationSec > 0);
    if (i > 0) {
      assert.equal(FILM_SCENES[i].startSec, FILM_SCENES[i - 1].endSec);
    }
  }
  assert.equal(FILM_SCENES[FILM_SCENES.length - 1].endSec, FILM_DURATION_SEC);
});

test('envelope lifecycle transitions cleanly from sealed -> opening -> opened -> sealed', () => {
  let state = createInitialExperienceState();
  assert.equal(state.stage, 'sealed');
  assert.equal(state.sceneIndex, 0);

  state = startEnvelopeOpening(state);
  assert.equal(state.stage, 'opening');

  // Calling startEnvelopeOpening twice is idempotent
  assert.deepEqual(startEnvelopeOpening(state), state);

  state = finishEnvelopeOpening(state);
  assert.equal(state.stage, 'opened');
  assert.equal(state.sceneIndex, 0);

  state = goToSceneIndex(state, 4);
  assert.equal(state.sceneIndex, 4);

  state = closeBackToEnvelope(state);
  assert.equal(state.stage, 'sealed');
  assert.equal(state.sceneIndex, 0);
});

test('automatic chapter progression advances smoothly through all 5 scenes and rests at finale', () => {
  let state = createInitialExperienceState({ stage: 'opened', sceneIndex: 0, autoPlay: true });

  // Advance through scenes 0 -> 1 -> 2 -> 3 -> 4
  for (let expected = 0; expected < 4; expected++) {
    assert.equal(state.sceneIndex, expected);
    const dur = FILM_SCENES[expected].durationSec;
    const mid = tickExperience(state, dur * 0.5);
    assert.equal(mid.sceneChanged, false);
    assert.ok(Math.abs(getSceneProgressRatio(mid.state) - 0.5) < 0.01);

    const advance = tickExperience(mid.state, dur * 0.55);
    assert.equal(advance.sceneChanged, true);
    assert.equal(advance.state.sceneIndex, expected + 1);
    assert.equal(advance.state.sceneElapsedSec, 0);
    state = advance.state;
  }

  // On final scene (index 4), reaching the end rests gently with autoPlay = false
  const finaleEnd = tickExperience(state, FILM_SCENES[4].durationSec + 1);
  assert.equal(finaleEnd.sceneChanged, false);
  assert.equal(finaleEnd.state.sceneIndex, 4);
  assert.equal(finaleEnd.state.autoPlay, false);
});

test('manual next, prev, and replay navigation clamp cleanly at boundaries', () => {
  let state = createInitialExperienceState({ stage: 'opened', sceneIndex: 0 });
  assert.equal(prevScene(state).sceneIndex, 0);

  state = nextScene(state);
  assert.equal(state.sceneIndex, 1);

  state = goToSceneIndex(state, 99);
  assert.equal(state.sceneIndex, 4);

  state = nextScene(state);
  assert.equal(state.sceneIndex, 4);
  assert.equal(state.autoPlay, false);

  state = replayFromOpening(state);
  assert.equal(state.sceneIndex, 0);
  assert.equal(state.autoPlay, true);
});

test('query parameters resolve sealed default, autostart, and deep-linked scene cleanly', () => {
  assert.equal(parseInitialExperienceParams('').stage, 'sealed');
  assert.equal(parseInitialExperienceParams('?autostart=1').stage, 'opened');
  assert.equal(parseInitialExperienceParams('?autostart=1').sceneIndex, 0);

  const finale = parseInitialExperienceParams('?scene=finale');
  assert.equal(finale.stage, 'opened');
  assert.equal(finale.sceneIndex, 4);
  assert.equal(finale.autoPlay, false);
});

test('computeFocalCropRect preserves exact aspect ratio and keeps all three verified faces inside crop', () => {
  for (const photo of PHOTO_ASSETS) {
    const frameW = 800;
    const frameH = frameW / photo.frameAspect;
    const rect = computeFocalCropRect(
      photo.naturalWidth,
      photo.naturalHeight,
      frameW,
      frameH,
      1.06,
      photo.focusX,
      photo.focusY
    );

    assert.ok(Math.abs(rect.sw / rect.sh - frameW / frameH) < 0.002);
    assert.ok(rect.sx >= 0 && rect.sy >= 0);
    assert.ok(rect.sx + rect.sw <= photo.naturalWidth + 0.01);
    assert.ok(rect.sy + rect.sh <= photo.naturalHeight + 0.01);

    const faceX = photo.focusX * photo.naturalWidth;
    const faceY = photo.focusY * photo.naturalHeight;
    assert.ok(faceX >= rect.sx && faceX <= rect.sx + rect.sw);
    assert.ok(faceY >= rect.sy && faceY <= rect.sy + rect.sh);
  }
});

test('all photo asset paths are relative so GitHub Pages subpaths resolve images cleanly', () => {
  for (const photo of PHOTO_ASSETS) {
    assert.ok(
      photo.src.startsWith('./assets/'),
      `Photo "${photo.id}" must use relative ./assets/ path, got: ${photo.src}`
    );
  }
});

test('choreography finale reveals all three photos simultaneously and getSceneAtTime clamps safely', () => {
  const finale = evaluateFilmState(31.4);
  assert.ok(finale.photos.every((p) => p.opacity > 0.99));
  assert.equal(getSceneAtTime(-1).id, 'opening');
  assert.equal(getSceneAtTime(100).id, 'finale');
});
