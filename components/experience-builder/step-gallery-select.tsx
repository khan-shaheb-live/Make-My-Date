"use client";

import { useState } from "react";
import { Check, Eye, Sparkles, X } from "lucide-react";
import { GALLERY_THEME_LIST } from "@/lib/gallery-themes";
import { DEMO_PHOTO_URLS } from "@/lib/demo-data";
import { GalleryThemeId } from "@/types";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import {
  DynamicExhibitionCanvas,
  DynamicGalleryPreview3D,
} from "@/components/gallery-3d/dynamic-gallery";

interface StepGallerySelectProps {
  selectedTheme: GalleryThemeId;
  onSelect: (theme: GalleryThemeId) => void;
}

export function StepGallerySelect({
  selectedTheme,
  onSelect,
}: StepGallerySelectProps) {
  const [demoTheme, setDemoTheme] = useState<GalleryThemeId | null>(null);

  return (
    <div className="space-y-6">
      <GlassCard className="p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
          <Sparkles className="w-3.5 h-3.5" />
          Step 2 — Select 3D Art Exhibition
        </span>
        <h2 className="font-serif text-3xl font-semibold text-[#30233B] mt-1">
          Choose Your Architectural Museum
        </h2>
        <p className="text-sm text-[#30233B]/65 mt-1">
          Each environment is a real-time 3D exhibition. Preview any gallery or
          walk inside a live 3D demo before selecting.
        </p>
      </GlassCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {GALLERY_THEME_LIST.map((theme) => {
          const isSelected = selectedTheme === theme.id;
          return (
            <GlassCard
              key={theme.id}
              className={`overflow-hidden flex flex-col transition-all ${
                isSelected
                  ? "ring-2 ring-[#FF4F87] shadow-[0_20px_50px_-10px_rgba(255,79,135,0.28)]"
                  : ""
              }`}
            >
              {/* Actual Live 3D Gallery Preview */}
              <div className="relative h-64 w-full bg-[#191422]">
                <DynamicGalleryPreview3D
                  themeId={theme.id}
                  autoGlide={true}
                  className="w-full h-full"
                />
                <div className="absolute top-3 left-3 z-10">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold text-white bg-gradient-to-r ${theme.badgeGradient} shadow`}
                  >
                    {theme.atmosphere}
                  </span>
                </div>
                {isSelected && (
                  <div className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-white text-[#FF4F87] text-xs font-bold flex items-center gap-1 shadow-md">
                    <Check className="w-3.5 h-3.5" />
                    Selected
                  </div>
                )}
              </div>

              {/* Details & Actions */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#30233B]">
                    {theme.name}
                  </h3>
                  <p className="text-sm text-[#30233B]/70 mt-1.5 leading-relaxed">
                    {theme.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-2">
                  <GlassButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setDemoTheme(theme.id)}
                  >
                    <Eye className="w-4 h-4" />
                    Enter Demo 3D Gallery
                  </GlassButton>

                  <GlassButton
                    type="button"
                    variant={isSelected ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => onSelect(theme.id)}
                    className={
                      isSelected
                        ? ""
                        : "border border-[#FF4F87]/35 text-[#FF4F87]"
                    }
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-4 h-4" />
                        Selected Gallery
                      </>
                    ) : (
                      "Select This Gallery"
                    )}
                  </GlassButton>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Fullscreen Walkable Demo 3D Gallery Modal */}
      {demoTheme && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none hidden md:block">
            <span className="px-4 py-1.5 rounded-full bg-black/60 text-white/90 text-xs backdrop-blur-md border border-white/15">
              Interactive 3D Demo — Walk with WASD / Arrows
            </span>
          </div>
          <button
            onClick={() => setDemoTheme(null)}
            aria-label="Close demo"
            className="hidden"
          >
            <X />
          </button>
          <DynamicExhibitionCanvas
            themeId={demoTheme}
            photoUrls={DEMO_PHOTO_URLS.slice(0, 5)}
            title={`Demo: ${
              GALLERY_THEME_LIST.find((t) => t.id === demoTheme)?.name || ""
            }`}
            onExit={() => setDemoTheme(null)}
          />
        </div>
      )}
    </div>
  );
}
