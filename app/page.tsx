"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Heart,
  ImagePlus,
  Landmark,
  Share2,
  Sparkles,
} from "lucide-react";
import { GALLERY_THEME_LIST } from "@/lib/gallery-themes";
import { GalleryThemeId } from "@/types";
import { Navbar } from "@/components/navbar";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { DynamicGalleryPreview3D } from "@/components/gallery-3d/dynamic-gallery";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Choose Your Gallery",
    desc: "Pick from four architectural 3D museums — Romantic Rose, Modern Minimal, Dreamy Lavender, or Luxury Royal.",
    icon: Landmark,
  },
  {
    step: "02",
    title: "Upload Your Memories",
    desc: "Upload 5, 10, 15, 20, or 25 photographs. Our 3D engine frames, spaces, and illuminates them automatically.",
    icon: ImagePlus,
  },
  {
    step: "03",
    title: "Create Your Proposal",
    desc: "Customize your romantic message, proposal question, backdrop, and cinematic animation with a live preview.",
    icon: Heart,
  },
  {
    step: "04",
    title: "Share Your Surprise",
    desc: "Publish and send a private link or QR code so your partner can walk through your love story from anywhere.",
    icon: Share2,
  },
];

export default function HomePage() {
  const [heroTheme, setHeroTheme] = useState<GalleryThemeId>("romantic-rose");

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />

      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full liquid-glass-subtle text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>3D Virtual Romantic Art Exhibition</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#30233B] leading-[1.08] tracking-tight">
                Turn Your Love Story Into a{" "}
                <span className="bg-gradient-to-r from-[#FF4F87] via-[#D965B8] to-[#8B5CF6] bg-clip-text text-transparent">
                  Real Art Exhibition.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#30233B]/75 leading-relaxed max-w-xl">
                Transform your favorite memories into an immersive virtual art
                gallery and surprise someone special with a personalized
                proposal.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/create">
                  <GlassButton size="lg">
                    <span>Create Your Experience</span>
                    <ArrowRight className="w-4 h-4" />
                  </GlassButton>
                </Link>

                <Link href="/demo">
                  <GlassButton variant="secondary" size="lg">
                    <Compass className="w-4 h-4 text-[#8B5CF6]" />
                    <span>Explore the Experience</span>
                  </GlassButton>
                </Link>
              </div>
            </div>

            {/* Right Interactive 3D Exhibition Visual */}
            <div className="lg:col-span-6">
              <GlassCard className="p-3 sm:p-4 overflow-hidden">
                <div className="relative h-[380px] sm:h-[440px] rounded-2xl overflow-hidden bg-[#181320]">
                  <DynamicGalleryPreview3D
                    themeId={heroTheme}
                    autoGlide={true}
                    className="w-full h-full"
                  />

                  {/* Subtle floating theme switcher */}
                  <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
                    <div className="flex flex-wrap gap-1.5 bg-black/45 backdrop-blur-md p-1.5 rounded-full border border-white/15">
                      {GALLERY_THEME_LIST.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setHeroTheme(t.id)}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                            heroTheme === t.id
                              ? "bg-white text-[#30233B] shadow"
                              : "text-white/80 hover:text-white"
                          }`}
                        >
                          {t.shortName}
                        </button>
                      ))}
                    </div>

                    <Link
                      href={`/demo?theme=${heroTheme}`}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white text-xs font-semibold shadow-lg hover:brightness-110 transition"
                    >
                      Walk Inside →
                    </Link>
                  </div>
                </div>
              </GlassCard>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20 sm:pb-28">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8B5CF6]">
              Simple & Effortless
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#30233B]">
              How It Works
            </h2>
            <p className="text-sm sm:text-base text-[#30233B]/65">
              Create an unforgettable museum-grade romantic surprise in minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <GlassCard
                  key={item.step}
                  hoverable
                  className="p-6 sm:p-7 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF8FB1]/30 to-[#B69CFF]/30 flex items-center justify-center text-[#FF4F87]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-serif text-2xl font-semibold text-[#30233B]/25">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-semibold text-[#30233B]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#30233B]/70 leading-relaxed">
                    {item.desc}
                  </p>
                </GlassCard>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/60 bg-white/35 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#30233B]/60">
          <div className="flex items-center gap-2">
            <Heart className="w-3.5 h-3.5 text-[#FF4F87] fill-[#FF4F87]" />
            <span className="font-semibold text-[#30233B]">Make My Date</span>
            <span>— Virtual Romantic Art Exhibition & Proposal Platform</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/demo" className="hover:text-[#FF4F87]">
              Live 3D Demo
            </Link>
            <Link href="/create" className="hover:text-[#FF4F87]">
              Create Experience
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
