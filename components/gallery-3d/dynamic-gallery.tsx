"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export const DynamicExhibitionCanvas = dynamic(
  () =>
    import("@/components/gallery-3d/exhibition-canvas").then(
      (mod) => mod.ExhibitionCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] flex flex-col items-center justify-center bg-[#181320] text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF8FB1]" />
        <p className="font-serif text-xl">Preparing Your 3D Exhibition...</p>
      </div>
    ),
  }
);

export const DynamicGalleryPreview3D = dynamic(
  () =>
    import("@/components/gallery-3d/gallery-preview-3d").then(
      (mod) => mod.GalleryPreview3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#211A2B] text-white/70 text-xs gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#FF8FB1]" />
        <span>Loading 3D Gallery...</span>
      </div>
    ),
  }
);
