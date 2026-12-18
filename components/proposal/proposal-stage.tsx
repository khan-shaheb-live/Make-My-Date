"use client";

import { motion } from "framer-motion";
import { Heart, Sparkles, ArrowLeft } from "lucide-react";
import { AnimationStyle, BackgroundType } from "@/types";

interface ProposalStageProps {
  heading: string;
  message: string;
  question: string;
  finalMessage: string;
  ownerName?: string;
  partnerName?: string;
  backgroundType: BackgroundType;
  backgroundValue?: string | null;
  animationStyle: AnimationStyle;
  compact?: boolean;
  onBackToGallery?: () => void;
}

const BACKGROUND_CLASSES: Record<string, string> = {
  "romantic-gradient":
    "bg-gradient-to-br from-[#2B1228] via-[#6F2253] to-[#3B1B54]",
  "rose-theme":
    "bg-gradient-to-br from-[#421226] via-[#9D2653] to-[#FF8FB1]",
  "starry-night":
    "bg-gradient-to-b from-[#090B1A] via-[#1B173B] to-[#2C1A4D]",
  "dreamy-pastel":
    "bg-gradient-to-br from-[#FFF0F5] via-[#E8DCFF] to-[#FFE1D1]",
  "luxury-dark":
    "bg-gradient-to-br from-[#121016] via-[#241B2D] to-[#1A1412]",
};

export function ProposalStage({
  heading,
  message,
  question,
  finalMessage,
  ownerName,
  partnerName,
  backgroundType,
  backgroundValue,
  animationStyle,
  compact = false,
  onBackToGallery,
}: ProposalStageProps) {
  const isLightBg = backgroundType === "dreamy-pastel";
  const textColor = isLightBg ? "text-[#30233B]" : "text-white";
  const subTextColor = isLightBg ? "text-[#30233B]/80" : "text-white/85";

  const bgClass =
    BACKGROUND_CLASSES[backgroundType] || BACKGROUND_CLASSES["romantic-gradient"];

  const containerMotion = {
    "fade-in": {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 1.1 },
    },
    "floating-hearts": {
      initial: { opacity: 0, y: 24 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.9, ease: "easeOut" as const },
    },
    "cinematic-reveal": {
      initial: { opacity: 0, scale: 0.94, letterSpacing: "0.08em" },
      animate: { opacity: 1, scale: 1, letterSpacing: "0em" },
      transition: { duration: 1.25, ease: "easeOut" as const },
    },
    "romantic-zoom": {
      initial: { opacity: 0, scale: 1.08 },
      animate: { opacity: 1, scale: 1 },
      transition: { duration: 1.1, ease: "easeOut" as const },
    },
    "sparkle-reveal": {
      initial: { opacity: 0, y: 16, filter: "blur(6px)" },
      animate: { opacity: 1, y: 0, filter: "blur(0px)" },
      transition: { duration: 1.0 },
    },
  }[animationStyle];

  return (
    <div
      className={`relative w-full overflow-hidden flex flex-col items-center justify-center ${
        compact ? "min-h-[440px] rounded-3xl p-6 sm:p-10" : "min-h-screen p-6 sm:p-12"
      } ${bgClass} ${textColor}`}
    >
      {/* Custom Image Background */}
      {backgroundType === "custom-image" && backgroundValue && (
        <>
          <img
            src={backgroundValue}
            alt="Proposal backdrop"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
        </>
      )}

      {/* Custom Video Background */}
      {backgroundType === "custom-video" && backgroundValue && (
        <>
          <video
            src={backgroundValue}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/45" />
        </>
      )}

      {/* Starry Night Stars */}
      {backgroundType === "starry-night" && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-75"
          style={{
            backgroundImage:
              "radial-gradient(2px 2px at 20px 30px, #fff, transparent), radial-gradient(2px 2px at 90px 140px, #ffd9e8, transparent), radial-gradient(1.5px 1.5px at 210px 80px, #d7c7ff, transparent), radial-gradient(2px 2px at 340px 190px, #fff, transparent)",
            backgroundSize: "380px 260px",
          }}
        />
      )}

      {/* Floating Hearts Animation */}
      {(animationStyle === "floating-hearts" ||
        animationStyle === "sparkle-reveal") && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          {[12, 26, 44, 62, 78, 88].map((leftPct, i) => (
            <motion.div
              key={i}
              initial={{ y: "105%", opacity: 0 }}
              animate={{
                y: "-15%",
                opacity: [0, 0.75, 0],
                x: [0, i % 2 === 0 ? 18 : -18, 0],
              }}
              transition={{
                duration: 6 + i * 0.9,
                delay: i * 0.7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ left: `${leftPct}%` }}
              className="absolute bottom-0"
            >
              {animationStyle === "floating-hearts" ? (
                <Heart className="w-5 h-5 text-[#FF8FB1] fill-[#FF8FB1]/70" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#FFD98E]" />
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Back to Gallery Button */}
      {onBackToGallery && !compact && (
        <button
          onClick={onBackToGallery}
          className="absolute top-6 left-6 z-20 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-sm font-medium flex items-center gap-2 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Exhibition
        </button>
      )}

      {/* Main Proposal Content */}
      <motion.div
        key={`${animationStyle}-${heading}-${question}`}
        initial={containerMotion.initial}
        animate={containerMotion.animate}
        transition={containerMotion.transition}
        className="relative z-10 max-w-2xl w-full text-center space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs uppercase tracking-[0.2em]">
          <Heart className="w-3.5 h-3.5 text-[#FF8FB1] fill-[#FF8FB1]" />
          <span>{partnerName ? `For ${partnerName}` : "With Love"}</span>
        </div>

        <h2
          className={`font-serif font-semibold leading-tight ${
            compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-6xl"
          }`}
        >
          {heading || "Every moment with you is my favorite memory."}
        </h2>

        <p
          className={`leading-relaxed max-w-xl mx-auto ${subTextColor} ${
            compact ? "text-sm" : "text-base sm:text-lg"
          }`}
        >
          {message}
        </p>

        <div className="pt-2">
          <div className="inline-block px-8 py-5 rounded-3xl bg-white/14 backdrop-blur-xl border border-white/25 shadow-2xl">
            <p
              className={`font-serif italic font-semibold ${
                compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"
              } bg-gradient-to-r from-[#FFC6A8] via-[#FF8FB1] to-[#B69CFF] bg-clip-text text-transparent`}
            >
              {question || "Will you be mine forever?"}
            </p>
          </div>
        </div>

        {finalMessage && (
          <p className={`text-sm sm:text-base italic ${subTextColor}`}>
            {finalMessage}
          </p>
        )}

        {ownerName && (
          <p className="text-xs uppercase tracking-[0.22em] opacity-75 pt-2">
            Forever Yours, {ownerName}
          </p>
        )}
      </motion.div>
    </div>
  );
}
