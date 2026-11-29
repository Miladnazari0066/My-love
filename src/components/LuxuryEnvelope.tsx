import React from 'react';
import type { EnvelopeStage } from '../film/experienceState';
import type { FilmCaptions } from '../film/scenes';
import { GoldFiligreeDivider, RubyHeartIcon } from './BotanicalOrnament';

interface LuxuryEnvelopeProps {
  stage: EnvelopeStage;
  captions: FilmCaptions;
  onOpen: () => void;
}

export function LuxuryEnvelope({ stage, captions, onOpen }: LuxuryEnvelopeProps) {
  const isOpening = stage === 'opening';

  return (
    <section
      aria-label="پاکت نامه عاشقانه روز زن"
      className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 py-10 animate-scene-enter"
    >
      {/* Poetic Dedication Header above the Envelope */}
      <div
        className={`text-center mb-8 sm:mb-10 max-w-md transition-all duration-500 ease-out ${
          isOpening ? 'opacity-0 -translate-y-4' : 'opacity-100 translate-y-0'
        }`}
      >
        <p className="text-sm sm:text-base font-light tracking-wide text-[#DFBC87]">
          {captions.envelopeEyebrow}
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#FDF5E9] leading-tight [text-wrap:balance]">
          {captions.envelopeTitle}
        </h1>
        <GoldFiligreeDivider className="mt-4" />
      </div>

      {/* Interactive 3D Tactile Luxury Envelope */}
      <div className="perspective-envelope w-full max-w-[430px]">
        <button
          type="button"
          onClick={onOpen}
          disabled={isOpening}
          data-testid="luxury-envelope-button"
          aria-label="باز کردن پاکت نامه عاشقانه"
          className={`group relative block w-full aspect-[1.44/1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C188] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0E070B] rounded-2xl cursor-pointer transition-transform duration-500 ${
            isOpening ? 'scale-[1.03]' : 'hover:scale-[1.02]'
          }`}
        >
          {/* Ambient golden candle halo beneath envelope */}
          <div
            aria-hidden="true"
            className={`absolute -inset-6 rounded-full bg-radial from-[#D8A464]/25 via-[#A83854]/15 to-transparent blur-2xl transition-all duration-700 ${
              isOpening ? 'opacity-100 scale-110' : 'opacity-75 group-hover:opacity-100'
            }`}
          />

          {/* Envelope Outer Shadow Body */}
          <div
            className={`relative w-full h-full rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.78)] preserve-3d ${
              isOpening ? '' : 'animate-gentle-float'
            }`}
          >
            {/* 1. Envelope Back Wall (Deep Velvet Burgundy Interior) */}
            <div
              className="absolute inset-0 rounded-2xl border border-[#D8B27A]/35 overflow-hidden"
              style={{
                background:
                  'linear-gradient(145deg, #2C101B 0%, #1C0A12 52%, #13060C 100%)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-2.5 rounded-xl border border-[#D8B27A]/20"
              />
            </div>

            {/* 2. Inner Gilded Keepsake Letter Card (slides smoothly upward when opened!) */}
            <div
              aria-hidden="true"
              className="absolute inset-x-4 top-3 bottom-3 rounded-xl overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.55)] border border-[#E5C58E]/70 transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                zIndex: isOpening ? 25 : 10,
                transitionDelay: isOpening ? '320ms' : '0ms',
                transform: isOpening
                  ? 'translateY(-54%) scale(1.02)'
                  : 'translateY(4%) scale(0.96)',
                background:
                  'linear-gradient(160deg, #FBF3E6 0%, #F2E2CA 55%, #E7D0B0 100%)',
              }}
            >
              <div className="absolute inset-2 rounded-lg border border-[#C69B61]/45 flex flex-col items-center justify-center px-5 text-center">
                <span className="text-xs text-[#8D594A] mb-1">برای تو، با تمام عشق</span>
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#3D1422] flex items-center gap-2">
                  <span>روز زن مبارک</span>
                  <RubyHeartIcon className="w-5 h-5" />
                </span>
                <div className="mt-2.5 w-16 h-[1px] bg-[#C69B61]/60" />
              </div>
            </div>

            {/* 3. Front Envelope Pocket (Left, Right & Bottom Velvet Folds via crisp SVG) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 440 305"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none"
              style={{ zIndex: 20 }}
            >
              <defs>
                <linearGradient id="env-left" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#3B1524" />
                  <stop offset="100%" stopColor="#260D17" />
                </linearGradient>
                <linearGradient id="env-right" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#351320" />
                  <stop offset="100%" stopColor="#220B14" />
                </linearGradient>
                <linearGradient id="env-bottom" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#45192A" />
                  <stop offset="45%" stopColor="#31111E" />
                  <stop offset="100%" stopColor="#1F0A12" />
                </linearGradient>
                <linearGradient id="foil-line" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F5D9A6" stopOpacity="0.65" />
                  <stop offset="50%" stopColor="#C89B5E" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#F5D9A6" stopOpacity="0.65" />
                </linearGradient>
              </defs>

              <polygon points="0,0 220,162 0,305" fill="url(#env-left)" />
              <polygon points="440,0 220,162 440,305" fill="url(#env-right)" />
              <polygon points="0,305 220,145 440,305" fill="url(#env-bottom)" />

              <path
                d="M0 305 L220 145 L440 305"
                stroke="url(#foil-line)"
                strokeWidth="1.2"
                fill="none"
              />
              <rect
                x="1"
                y="1"
                width="438"
                height="303"
                rx="15"
                stroke="url(#foil-line)"
                strokeWidth="1.4"
                fill="none"
              />
            </svg>

            {/* Subtle shimmer sheen sweeping diagonally across envelope surface */}
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
              style={{ zIndex: 21 }}
            >
              <div className="w-1/3 h-full bg-gradient-to-r from-transparent via-[#F6DFB5]/10 to-transparent animate-gold-sweep" />
            </div>

            {/* 4. Animated 3D Top Flap (unfolds smoothly upward with gold foil underside!) */}
            <div
              aria-hidden="true"
              style={{
                transformOrigin: 'top center',
                transform: isOpening ? 'rotateX(-176deg)' : 'rotateX(0deg)',
                zIndex: isOpening ? 15 : 30,
              }}
              className="absolute inset-x-0 top-0 h-[58%] preserve-3d pointer-events-none transition-transform duration-[720ms] ease-[cubic-bezier(0.34,0.08,0.22,1)]"
            >
              {/* Front of Top Flap (Velvet Burgundy + Gold Trim) */}
              <svg
                viewBox="0 0 440 180"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full backface-hidden drop-shadow-[0_12px_20px_rgba(0,0,0,0.52)]"
              >
                <defs>
                  <linearGradient id="env-top-flap" x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0%" stopColor="#4A1B2D" />
                    <stop offset="68%" stopColor="#381322" />
                    <stop offset="100%" stopColor="#2A0E19" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,16 Q0,0 16,0 L424,0 Q440,0 440,16 L232,168 Q220,177 208,168 Z"
                  fill="url(#env-top-flap)"
                />
                <path
                  d="M8,10 L212,160 Q220,166 228,160 L432,10"
                  stroke="#E8C68D"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                  fill="none"
                />
              </svg>

              {/* Underside of Top Flap (Champagne Gold Foil Lining) */}
              <svg
                viewBox="0 0 440 180"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full backface-hidden"
                style={{ transform: 'rotateX(180deg)' }}
              >
                <defs>
                  <linearGradient id="env-foil-lining" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#D6B077" />
                    <stop offset="50%" stopColor="#F0D7A8" />
                    <stop offset="100%" stopColor="#B88B4E" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,16 Q0,0 16,0 L424,0 Q440,0 440,16 L232,168 Q220,177 208,168 Z"
                  fill="url(#env-foil-lining)"
                />
              </svg>
            </div>

            {/* 5. Sculpted Crimson-Gold Wax Seal (مُهر مومی قلبی) */}
            <div
              aria-hidden="true"
              style={{ zIndex: 40 }}
              className={`absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 transition-all duration-400 ease-out ${
                isOpening
                  ? 'opacity-0 scale-125 -translate-y-8'
                  : 'opacity-100 scale-100'
              }`}
            >
              <div className="relative w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full flex items-center justify-center animate-seal-pulse transition-transform duration-300 group-hover:scale-110">
                <div
                  className="absolute inset-0 rounded-full border border-[#F0C69A]/45"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #D94563 0%, #9E1F3B 54%, #610E22 100%)',
                  }}
                />
                <div className="relative w-12 h-12 sm:w-[54px] sm:h-[54px] rounded-full border border-[#F3CFA0]/55 bg-gradient-to-br from-[#B82848] to-[#741229] shadow-inner flex items-center justify-center">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-6 h-6 sm:w-7 sm:h-7 text-[#F9DFB2] drop-shadow-[0_1px_2px_rgba(40,4,14,0.8)]"
                    fill="currentColor"
                  >
                    <path d="M12 20.5C12 20.5 3.6 15.1 3.6 9C3.6 6 5.9 3.8 8.8 3.8C10.5 3.8 11.4 4.7 12 5.6C12.6 4.7 13.5 3.8 15.2 3.8C18.1 3.8 20.4 6 20.4 9C20.4 15.1 12 20.5 12 20.5Z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Clean Unboxed Invitation Prompt beneath the Envelope */}
      <div
        className={`mt-8 sm:mt-10 text-center transition-all duration-400 ${
          isOpening ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'
        }`}
      >
        <p className="text-sm sm:text-base font-medium text-[#EBD6B6]">
          {captions.envelopePrompt}
        </p>
        <p className="mt-1.5 text-xs text-[#9E8C88]">
          با صدای پیانو و ویولن تقدیم می‌شود
        </p>
      </div>
    </section>
  );
}
