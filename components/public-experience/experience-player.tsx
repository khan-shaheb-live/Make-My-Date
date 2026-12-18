"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Heart, Sparkles } from "lucide-react";
import { ExperienceWithPhotos } from "@/types";
import { DynamicExhibitionCanvas } from "@/components/gallery-3d/dynamic-gallery";
import { ProposalStage } from "@/components/proposal/proposal-stage";
import { GALLERY_THEMES } from "@/lib/gallery-themes";

type Scene = "welcome" | "gallery" | "proposal";

interface ExperiencePlayerProps {
  experience: ExperienceWithPhotos;
  onExitDemo?: () => void;
}

export function ExperiencePlayer({
  experience,
  onExitDemo,
}: ExperiencePlayerProps) {
  const [scene, setScene] = useState<Scene>("welcome");
  const theme = GALLERY_THEMES[experience.gallery_theme];
  const photoUrls = experience.photos
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((p) => p.image_url);

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      <AnimatePresence mode="wait">
        {scene === "welcome" && (
          <motion.section
            key="welcome"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="min-h-screen romantic-mesh-bg flex flex-col items-center justify-center px-6 py-16 text-center relative"
          >
            <div className="max-w-2xl w-full liquid-glass rounded-[2.2rem] p-8 sm:p-14 space-y-6 relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 border border-white text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{theme?.name || "Virtual Romantic Exhibition"}</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#30233B] leading-tight">
                Welcome to Our Little World,{" "}
                <span className="bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] bg-clip-text text-transparent">
                  {experience.partner_name}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#30233B]/75 leading-relaxed">
                {experience.introduction ||
                  "Every picture tells a story. Every moment is a memory."}
              </p>

              <p className="text-xs uppercase tracking-[0.2em] text-[#30233B]/50">
                Curated with love by {experience.owner_name} •{" "}
                {photoUrls.length} Memories
              </p>

              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setScene("gallery")}
                  className="px-8 py-4 rounded-full bg-gradient-to-r from-[#FF4F87] via-[#D965B8] to-[#8B5CF6] text-white font-semibold text-base shadow-[0_14px_34px_-6px_rgba(255,79,135,0.5)] hover:brightness-105 transition flex items-center gap-2.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>Enter Our Exhibition</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.section>
        )}

        {scene === "gallery" && (
          <motion.section
            key="gallery"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="h-screen w-full"
          >
            <DynamicExhibitionCanvas
              themeId={experience.gallery_theme}
              photoUrls={photoUrls}
              title={experience.title}
              partnerName={experience.partner_name}
              onExit={() => {
                if (onExitDemo) {
                  onExitDemo();
                } else {
                  setScene("welcome");
                }
              }}
              onEnterProposal={() => setScene("proposal")}
            />
          </motion.section>
        )}

        {scene === "proposal" && (
          <motion.section
            key="proposal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="min-h-screen w-full"
          >
            <ProposalStage
              heading={experience.proposal_heading}
              message={experience.proposal_message}
              question={experience.proposal_question}
              finalMessage={experience.final_message}
              ownerName={experience.owner_name}
              partnerName={experience.partner_name}
              backgroundType={experience.background_type}
              backgroundValue={experience.background_value}
              animationStyle={experience.animation_style}
              onBackToGallery={() => setScene("gallery")}
            />
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
