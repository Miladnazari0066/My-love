export interface PhotoAssetSpec {
  id: 'photo1' | 'photo2' | 'photo3';
  src: string;
  label: string;
  alt: string;
  naturalWidth: number;
  naturalHeight: number;
  /** Target heirloom frame aspect ratio (width / height) matching natural proportions */
  frameAspect: number;
  /** Verified facial / subject anchor point in normalized [0..1] image coordinates */
  focusX: number;
  focusY: number;
  /** CSS object-position string aligned to verified facial focal point */
  objectPosition: string;
}

export interface FilmCaptions {
  envelopeEyebrow: string;
  envelopeTitle: string;
  envelopePrompt: string;
  openingTitle: string;
  openingSubtitle: string;
  photo1Message: string;
  photo2Message: string;
  photo3Message: string;
  finalTitle: string;
  finalBody: string;
  finalSignature: string;
}

export type SceneId = 'opening' | 'photo1' | 'photo2' | 'photo3' | 'finale';

export interface FilmSceneDefinition {
  id: SceneId;
  index: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  startSec: number;
  endSec: number;
  /** Duration in seconds for automatic chapter progression */
  durationSec: number;
  /** Ideal preview jump time where this scene is in full bloom */
  anchorSec: number;
  /** Audio score offset in seconds for emotional music synchronization */
  musicCueSec: number;
}

export const FILM_DURATION_SEC = 34.0;

export const PHOTO_ASSETS: readonly PhotoAssetSpec[] = [
  {
    id: 'photo1',
    src: './assets/aistudio/IMG_3146_6667165d.jpeg',
    label: 'لحظه‌های ساده',
    alt: 'پرتره عاشقانه در نور طلایی غروب زیر درخت',
    naturalWidth: 1633,
    naturalHeight: 1731,
    frameAspect: 0.92,
    focusX: 0.58,
    focusY: 0.44,
    objectPosition: '58% 44%',
  },
  {
    id: 'photo2',
    src: './assets/aistudio/IMG_3148_46635909.jpeg',
    label: 'لبخندِ تو',
    alt: 'پرتره با لبخند گرم در نور آفتاب طلایی',
    naturalWidth: 640,
    naturalHeight: 640,
    frameAspect: 0.96,
    focusX: 0.52,
    focusY: 0.34,
    objectPosition: '52% 34%',
  },
  {
    id: 'photo3',
    src: './assets/aistudio/IMG_3147_236cac19.jpeg',
    label: 'هر روز با تو',
    alt: 'پرتره دو نفره عاشقانه در آغوش گرم هم',
    naturalWidth: 928,
    naturalHeight: 1152,
    frameAspect: 0.81,
    focusX: 0.5,
    focusY: 0.38,
    objectPosition: '50% 38%',
  },
] as const;

export const DEFAULT_CAPTIONS: FilmCaptions = {
  envelopeEyebrow: 'برای عزیزترینم',
  envelopeTitle: 'روز زن مبارک، عشقِ من',
  envelopePrompt: 'برای باز کردن نامه لمس کن',
  openingTitle: 'روز زن مبارک ❤️',
  openingSubtitle: 'تقدیم به تو که زیباترین فصلِ زندگیِ منی',
  photo1Message: 'تو حتی ساده‌ترین لحظه‌های زندگی را هم زیبا می‌کنی ❤️',
  photo2Message: 'لبخندِ تو، زیباترین و دوست‌داشتنی‌ترین جای این دنیا برای من است.',
  photo3Message: 'هر روزِ با تو بودن، بهانه‌ای برای شکرگزاری است. روز زن مبارک، عشقِ من ❤️',
  finalTitle: 'روز زن مبارک، عشقِ من ❤️',
  finalBody:
    'تو فقط بخشِ زیبایی از زندگیِ من نیستی؛ تو یکی از زیباترین دلایلی هستی که عاشقِ زندگی کردنم.',
  finalSignature: 'تا ابد از آنِ تو ❤️',
};

export const FILM_SCENES: readonly FilmSceneDefinition[] = [
  {
    id: 'opening',
    index: 0,
    shortTitle: 'آغاز',
    title: 'آغازِ نامه',
    subtitle: 'روز زن مبارک',
    startSec: 0.0,
    endSec: 6.2,
    durationSec: 5.5,
    anchorSec: 2.6,
    musicCueSec: 0.0,
  },
  {
    id: 'photo1',
    index: 1,
    shortTitle: 'لحظه‌های ساده',
    title: 'قابِ اول',
    subtitle: 'زیبایی در ساده‌ترین لحظه‌ها',
    startSec: 6.2,
    endSec: 13.0,
    durationSec: 6.8,
    anchorSec: 9.4,
    musicCueSec: 6.5,
  },
  {
    id: 'photo2',
    index: 2,
    shortTitle: 'لبخند تو',
    title: 'قابِ دوم',
    subtitle: 'لبخندی که دنیای من است',
    startSec: 13.0,
    endSec: 19.6,
    durationSec: 6.8,
    anchorSec: 16.2,
    musicCueSec: 13.2,
  },
  {
    id: 'photo3',
    index: 3,
    shortTitle: 'هر روز با تو',
    title: 'قابِ سوم',
    subtitle: 'شکرگزاری برای هر روزِ با تو',
    startSec: 19.6,
    endSec: 26.2,
    durationSec: 7.0,
    anchorSec: 22.8,
    musicCueSec: 19.6,
  },
  {
    id: 'finale',
    index: 4,
    shortTitle: 'کارت یادگاری',
    title: 'تا ابد از آنِ تو',
    subtitle: 'هر سه قاب در یک کارتِ عاشقانه',
    startSec: 26.2,
    endSec: FILM_DURATION_SEC,
    durationSec: 9.0,
    anchorSec: 31.4,
    musicCueSec: 26.0,
  },
] as const;

export function getSceneAtTime(timeSec: number): FilmSceneDefinition {
  const clamped = Math.max(0, Math.min(FILM_DURATION_SEC, timeSec));
  for (let i = FILM_SCENES.length - 1; i >= 0; i--) {
    if (clamped >= FILM_SCENES[i].startSec) {
      return FILM_SCENES[i];
    }
  }
  return FILM_SCENES[0];
}
