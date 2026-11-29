import React, { useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  FILM_SCENES,
  PHOTO_ASSETS,
  type FilmCaptions,
  type PhotoAssetSpec,
} from '../film/scenes';
import {
  getSceneProgressRatio,
  type ExperienceState,
} from '../film/experienceState';
import {
  CornerRoseFlourish,
  GoldFiligreeDivider,
  RubyHeartIcon,
} from './BotanicalOrnament';

interface RomanticCardExperienceProps {
  state: ExperienceState;
  captions: FilmCaptions;
  isMuted: boolean;
  onNext: () => void;
  onPrev: () => void;
  onGoToScene: (index: number) => void;
  onToggleAutoPlay: () => void;
  onReplay: () => void;
  onCloseEnvelope: () => void;
  onToggleMute: () => void;
}

function splitPersianHeart(text: string): { clean: string; hasHeart: boolean } {
  const hasHeart = /❤️|❤|♥️|♥/.test(text);
  const clean = text.replace(/\s*(?:❤️|❤|♥️|♥)\s*/g, '').trim();
  return { clean, hasHeart };
}

function HeirloomPhotoFrame({
  photo,
  variant = 'solo',
  tiltX = 0,
  tiltY = 0,
}: {
  photo: PhotoAssetSpec;
  variant?: 'solo' | 'triptych-side' | 'triptych-center';
  tiltX?: number;
  tiltY?: number;
}) {
  const aspectClass =
    photo.id === 'photo3'
      ? 'aspect-[4/5]'
      : photo.id === 'photo1'
        ? 'aspect-[11/12]'
        : 'aspect-square';

  const framePadding =
    variant === 'solo'
      ? 'p-2.5 sm:p-3 rounded-2xl'
      : variant === 'triptych-center'
        ? 'p-1.5 sm:p-2 rounded-xl'
        : 'p-1.5 rounded-xl';

  return (
    <figure
      style={{
        transform: `perspective(1200px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
      }}
      className={`relative bg-gradient-to-br from-[#FBF3E7] via-[#F2E4CE] to-[#E4D1B6] border border-[#D8B27A]/70 shadow-[0_24px_65px_rgba(0,0,0,0.68)] transition-transform duration-300 ease-out ${framePadding}`}
    >
      {/* Subtle golden outer aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 -z-10 rounded-3xl bg-radial from-[#E2AF72]/25 via-[#B54B65]/10 to-transparent blur-xl"
      />

      <div
        className={`relative overflow-hidden rounded-lg bg-[#1A1115] border border-[#B88F59]/45 ${aspectClass}`}
      >
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          style={{ objectPosition: photo.objectPosition }}
          className={`w-full h-full object-cover select-none ${
            variant === 'solo' ? 'animate-ken-burns' : ''
          }`}
        />

        {/* Delicate warm romantic edge grade (preserves natural skin tones at center) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, transparent 55%, rgba(28, 12, 18, 0.24) 100%)',
          }}
        />

        {/* Soft gliding glass reflection sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-[#FFF4E0]/12 to-transparent animate-gold-sweep" />
        </div>
      </div>
    </figure>
  );
}

export function RomanticCardExperience({
  state,
  captions,
  isMuted,
  onNext,
  onPrev,
  onGoToScene,
  onToggleAutoPlay,
  onReplay,
  onCloseEnvelope,
  onToggleMute,
}: RomanticCardExperienceProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const touchStartX = useRef<number | null>(null);

  const activeScene = FILM_SCENES[state.sceneIndex];
  const progressRatio = getSceneProgressRatio(state);
  const isFirst = state.sceneIndex === 0;
  const isLast = state.sceneIndex === FILM_SCENES.length - 1;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 6, y: nx * 7 });
  };

  const handlePointerLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (delta > 52) {
      onNext();
    } else if (delta < -52) {
      onPrev();
    }
  };

  const renderMessage = (raw: string, sizeClass: string) => {
    const { clean, hasHeart } = splitPersianHeart(raw);
    return (
      <p
        className={`${sizeClass} font-sans-fa text-[#FAF0E1] leading-relaxed [text-wrap:balance]`}
      >
        <span>{clean}</span>
        {hasHeart && (
          <RubyHeartIcon className="w-5 h-5 sm:w-6 sm:h-6 mr-2 -mt-0.5 drop-shadow-[0_0_10px_rgba(220,76,108,0.5)]" />
        )}
      </p>
    );
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      data-testid="romantic-card-stage"
      data-scene={activeScene.id}
      className="relative z-10 min-h-[100dvh] w-full flex flex-col justify-between px-4 sm:px-8 py-4 sm:py-6 animate-card-unfold"
    >
      {/* Minimal Floating Top Controls (100% Persian, Zero Clutter) */}
      <header className="w-full max-w-[680px] mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onCloseEnvelope}
          aria-label="بستن پاکت نامه"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#160C11]/75 backdrop-blur-md border border-[#D8B27A]/25 text-xs sm:text-sm text-[#EAD8BE] hover:bg-[#24131B] hover:border-[#D8B27A]/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B27A]"
        >
          <Mail className="w-4 h-4 text-[#D8B27A]" aria-hidden="true" />
          <span>بستن پاکت</span>
        </button>

        <span className="hidden sm:inline text-xs text-[#BFA99A] tracking-wide">
          {activeScene.title}
        </span>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'پخش موسیقی' : 'قطع موسیقی'}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#160C11]/75 backdrop-blur-md border border-[#D8B27A]/25 text-xs sm:text-sm text-[#EAD8BE] hover:bg-[#24131B] hover:border-[#D8B27A]/45 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B27A]"
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-[#D4657C]" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#D8B27A]" aria-hidden="true" />
          )}
          <span>{isMuted ? 'موسیقی قطع' : 'موسیقی فعال'}</span>
        </button>
      </header>

      {/* Center Luxury Vertical Keepsake Card Stage */}
      <main className="flex-1 flex items-center justify-center my-2.5 sm:my-3">
        <div
          className="relative w-full max-w-[460px] min-h-[540px] sm:min-h-[580px] rounded-[28px] border border-[#D8B27A]/45 shadow-[0_34px_100px_rgba(0,0,0,0.78)] overflow-hidden flex flex-col justify-center px-6 sm:px-8 py-6 sm:py-7"
          style={{
            background:
              'linear-gradient(165deg, rgba(36, 15, 24, 0.88) 0%, rgba(23, 10, 16, 0.92) 55%, rgba(15, 7, 11, 0.96) 100%)',
            backdropFilter: 'blur(18px)',
          }}
        >
          {/* Inner Antique Gold Hairline Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-[20px] border border-[#E6C58F]/25"
          />

          {/* Velvet Botanical Roses blooming on Opening & Final Keepsake Card */}
          {(activeScene.id === 'opening' || activeScene.id === 'finale') && (
            <>
              <CornerRoseFlourish position="top-left" />
              <CornerRoseFlourish position="top-right" />
              <CornerRoseFlourish position="bottom-left" />
              <CornerRoseFlourish position="bottom-right" />
            </>
          )}

          {/* Smooth 5-Scene Animated Content */}
          {activeScene.id === 'opening' && (
            <div
              key="scene-opening"
              className="relative z-10 flex flex-col items-center justify-center text-center py-12 px-2 animate-scene-enter"
            >
              <span className="text-xs sm:text-sm text-[#DFBC87] tracking-wide mb-4">
                {captions.envelopeEyebrow}
              </span>
              <GoldFiligreeDivider className="mb-7" />

              <h1 className="font-display text-5xl sm:text-[54px] font-bold text-[#FDF5E7] leading-snug drop-shadow-[0_4px_24px_rgba(216,162,92,0.3)] flex flex-wrap items-center justify-center gap-3">
                <span>{splitPersianHeart(captions.openingTitle).clean}</span>
                <RubyHeartIcon className="w-9 h-9 sm:w-10 sm:h-10" />
              </h1>

              <p className="mt-6 text-base sm:text-lg font-light text-[#E7D4BC] leading-relaxed max-w-xs [text-wrap:balance]">
                {captions.openingSubtitle}
              </p>

              <GoldFiligreeDivider className="mt-8" />

              <button
                type="button"
                onClick={onNext}
                className="mt-9 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D8B27A] text-[#190B0E] hover:bg-[#E7C693] text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5DFBA]"
              >
                <span>مشاهده خاطرات ما</span>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {activeScene.id === 'photo1' && (
            <div
              key="scene-photo1"
              className="relative z-10 flex flex-col items-center text-center animate-scene-enter"
            >
              <div className="w-full max-w-[330px]">
                <HeirloomPhotoFrame
                  photo={PHOTO_ASSETS[0]}
                  variant="solo"
                  tiltX={tilt.x}
                  tiltY={tilt.y}
                />
              </div>
              <GoldFiligreeDivider className="mt-7 mb-5" />
              <div className="max-w-[340px]">
                {renderMessage(
                  captions.photo1Message,
                  'text-lg sm:text-[21px] font-medium'
                )}
              </div>
            </div>
          )}

          {activeScene.id === 'photo2' && (
            <div
              key="scene-photo2"
              className="relative z-10 flex flex-col items-center text-center animate-scene-enter"
            >
              <div className="w-full max-w-[330px]">
                <HeirloomPhotoFrame
                  photo={PHOTO_ASSETS[1]}
                  variant="solo"
                  tiltX={tilt.x}
                  tiltY={tilt.y}
                />
              </div>
              <GoldFiligreeDivider className="mt-7 mb-5" />
              <div className="max-w-[340px]">
                {renderMessage(
                  captions.photo2Message,
                  'text-lg sm:text-[21px] font-medium'
                )}
              </div>
            </div>
          )}

          {activeScene.id === 'photo3' && (
            <div
              key="scene-photo3"
              className="relative z-10 flex flex-col items-center text-center animate-scene-enter"
            >
              <div className="w-full max-w-[300px]">
                <HeirloomPhotoFrame
                  photo={PHOTO_ASSETS[2]}
                  variant="solo"
                  tiltX={tilt.x}
                  tiltY={tilt.y}
                />
              </div>
              <GoldFiligreeDivider className="mt-6 mb-4" />
              <div className="max-w-[350px]">
                {renderMessage(
                  captions.photo3Message,
                  'text-[17px] sm:text-[19px] font-medium'
                )}
              </div>
            </div>
          )}

          {activeScene.id === 'finale' && (
            <div
              key="scene-finale"
              className="relative z-10 flex flex-col items-center text-center py-1 animate-scene-enter"
            >
              {/* Harmonious 3-Portrait Luxury Triptych Composition */}
              <div className="relative w-full max-w-[340px] pt-1">
                <div className="grid grid-cols-2 gap-3 px-2">
                  <div className="animate-triptych-left">
                    <HeirloomPhotoFrame photo={PHOTO_ASSETS[0]} variant="triptych-side" />
                  </div>
                  <div className="animate-triptych-right">
                    <HeirloomPhotoFrame photo={PHOTO_ASSETS[1]} variant="triptych-side" />
                  </div>
                </div>

                {/* Centerpiece Portrait: Photo 3 framed harmoniously below without covering faces */}
                <div className="relative z-20 w-[46%] mx-auto -mt-4 animate-triptych-center">
                  <HeirloomPhotoFrame
                    photo={PHOTO_ASSETS[2]}
                    variant="triptych-center"
                    tiltX={tilt.x * 0.5}
                    tiltY={tilt.y * 0.5}
                  />
                </div>
              </div>

              {/* Prominent Emotional Persian Finale Message */}
              <GoldFiligreeDivider className="mt-4 mb-3" />

              <h2 className="animate-rise-1 font-display text-3xl sm:text-[32px] font-bold text-[#FCEFD9] leading-snug flex items-center justify-center gap-2">
                <span>{splitPersianHeart(captions.finalTitle).clean}</span>
                <RubyHeartIcon className="w-6 h-6" />
              </h2>

              <p className="animate-rise-2 mt-2 text-sm sm:text-[15px] leading-7 text-[#EFE0CA] max-w-[350px] [text-wrap:balance]">
                {captions.finalBody}
              </p>

              <div className="animate-rise-3 mt-3 mb-1 flex items-center justify-center gap-2 font-display text-2xl sm:text-[26px] font-bold text-[#E9C68D]">
                <span>{splitPersianHeart(captions.finalSignature).clean}</span>
                <RubyHeartIcon className="w-5 h-5" />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Refined Floating Bottom Chapter Progress & Navigation Dock */}
      <footer className="w-full max-w-[540px] mx-auto">
        <div className="rounded-2xl bg-[#150B10]/80 backdrop-blur-md border border-[#D8B27A]/22 px-3.5 py-3 shadow-[0_14px_40px_rgba(0,0,0,0.55)]">
          {/* 5 Interactive Chapter Progress Bars */}
          <div
            role="tablist"
            aria-label="بخش‌های کارت عاشقانه"
            className="grid grid-cols-5 gap-2 mb-3"
          >
            {FILM_SCENES.map((scene, idx) => {
              const isActive = idx === state.sceneIndex;
              const isDone = idx < state.sceneIndex;
              const fillPct = isDone ? 100 : isActive ? progressRatio * 100 : 0;

              return (
                <button
                  key={scene.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`رفتن به بخش ${scene.shortTitle}`}
                  onClick={() => onGoToScene(idx)}
                  className="group flex flex-col gap-1.5 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B27A] rounded"
                >
                  <span className="w-full h-1 rounded-full bg-[#311E27] overflow-hidden block">
                    <span
                      className="block h-full bg-gradient-to-l from-[#F1D29E] to-[#C84B63] transition-all duration-150"
                      style={{ width: `${fillPct}%` }}
                    />
                  </span>
                  <span
                    className={`hidden sm:block text-[11px] text-center truncate transition-colors ${
                      isActive
                        ? 'text-[#F5E0BE] font-medium'
                        : 'text-[#95817C] group-hover:text-[#D5C1B5]'
                    }`}
                  >
                    {scene.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* RTL Navigation Controls Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={isFirst}
              aria-label="بخش قبلی"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm text-[#DFCEBC] hover:bg-[#24131B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B27A]"
            >
              <ChevronRight className="w-4 h-4 text-[#D8B27A]" aria-hidden="true" />
              <span>قبلی</span>
            </button>

            <button
              type="button"
              onClick={isLast && !state.autoPlay ? onReplay : onToggleAutoPlay}
              aria-label={
                isLast && !state.autoPlay
                  ? 'پخش مجدد'
                  : state.autoPlay
                    ? 'توقف پخش خودکار'
                    : 'ادامه پخش خودکار'
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#D8B27A] text-[#1A0B0F] hover:bg-[#E7C693] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5DFBA]"
            >
              {isLast && !state.autoPlay ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>پخش مجدد</span>
                </>
              ) : state.autoPlay ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>توقف</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>پخش</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={isLast}
              aria-label="بخش بعدی"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm text-[#DFCEBC] hover:bg-[#24131B] disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B27A]"
            >
              <span>بعدی</span>
              <ChevronLeft className="w-4 h-4 text-[#D8B27A]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
