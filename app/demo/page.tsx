"use client";

import { Suspense, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createDemoExperience } from "@/lib/demo-data";
import { GalleryThemeId } from "@/types";
import { ExperiencePlayer } from "@/components/public-experience/experience-player";

function DemoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const themeParam = searchParams.get("theme") as GalleryThemeId | null;

  const validThemes: GalleryThemeId[] = [
    "romantic-rose",
    "modern-minimal",
    "dreamy-lavender",
    "luxury-royal",
  ];

  const theme: GalleryThemeId =
    themeParam && validThemes.includes(themeParam)
      ? themeParam
      : "romantic-rose";

  const demoExperience = useMemo(() => createDemoExperience(theme), [theme]);

  return (
    <ExperiencePlayer
      experience={demoExperience}
      onExitDemo={() => router.push("/")}
    />
  );
}

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FFF5F8] text-[#30233B]">
          Loading 3D Exhibition Demo...
        </div>
      }
    >
      <DemoContent />
    </Suspense>
  );
}
