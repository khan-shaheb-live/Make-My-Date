"use client";

import { useRef, useState } from "react";
import { ImageIcon, Sparkles, Upload, Video } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { AnimationStyle, BackgroundType } from "@/types";
import { GlassCard } from "@/components/ui/glass-card";
import {
  GlassInput,
  GlassLabel,
  GlassTextarea,
} from "@/components/ui/glass-input";
import { ProposalStage } from "@/components/proposal/proposal-stage";

const BACKGROUND_OPTIONS: { id: BackgroundType; label: string }[] = [
  { id: "romantic-gradient", label: "Romantic Gradient" },
  { id: "rose-theme", label: "Rose Theme" },
  { id: "starry-night", label: "Starry Night" },
  { id: "dreamy-pastel", label: "Dreamy Pastel" },
  { id: "luxury-dark", label: "Luxury Dark" },
  { id: "custom-image", label: "Custom Image" },
  { id: "custom-video", label: "Custom Video" },
];

const ANIMATION_OPTIONS: { id: AnimationStyle; label: string }[] = [
  { id: "fade-in", label: "Fade In" },
  { id: "floating-hearts", label: "Floating Hearts" },
  { id: "cinematic-reveal", label: "Cinematic Reveal" },
  { id: "romantic-zoom", label: "Romantic Zoom" },
  { id: "sparkle-reveal", label: "Sparkle Reveal" },
];

interface StepProposalEditorProps {
  userId: string;
  experienceId: string;
  ownerName: string;
  partnerName: string;
  proposalHeading: string;
  proposalMessage: string;
  proposalQuestion: string;
  finalMessage: string;
  backgroundType: BackgroundType;
  backgroundValue: string;
  animationStyle: AnimationStyle;
  onChange: (fields: {
    proposalHeading?: string;
    proposalMessage?: string;
    proposalQuestion?: string;
    finalMessage?: string;
    backgroundType?: BackgroundType;
    backgroundValue?: string;
    animationStyle?: AnimationStyle;
  }) => void;
}

export function StepProposalEditor({
  userId,
  experienceId,
  ownerName,
  partnerName,
  proposalHeading,
  proposalMessage,
  proposalQuestion,
  finalMessage,
  backgroundType,
  backgroundValue,
  animationStyle,
  onChange,
}: StepProposalEditorProps) {
  const mediaInputRef = useRef<HTMLInputElement>(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const handleMediaUpload = async (file: File | undefined) => {
    if (!file) return;
    setMediaError(null);

    const isVideo = file.type === "video/mp4" || file.type === "video/webm";
    const isImage =
      file.type === "image/jpeg" ||
      file.type === "image/png" ||
      file.type === "image/webp";

    if (!isVideo && !isImage) {
      setMediaError("Supported formats: JPG, PNG, WEBP, MP4, WEBM.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setMediaError("Supabase is not configured for media uploads.");
      return;
    }

    setUploadingMedia(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${experienceId}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadErr } = await supabase.storage
        .from("proposal-backgrounds")
        .upload(path, file, { upsert: false });

      if (uploadErr) throw new Error(uploadErr.message);

      const { data } = supabase.storage
        .from("proposal-backgrounds")
        .getPublicUrl(path);

      onChange({
        backgroundType: isVideo ? "custom-video" : "custom-image",
        backgroundValue: data.publicUrl,
      });
    } catch (err) {
      setMediaError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploadingMedia(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Editor Controls */}
      <GlassCard className="xl:col-span-5 p-6 sm:p-8 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
            <Sparkles className="w-3.5 h-3.5" />
            Step 4 — Proposal Customization
          </span>
          <h2 className="font-serif text-3xl font-semibold text-[#30233B] mt-1">
            Craft the Finale
          </h2>
          <p className="text-sm text-[#30233B]/65 mt-1">
            Every change updates the live animated proposal screen on the right.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <GlassLabel>Main Heading</GlassLabel>
            <GlassInput
              value={proposalHeading}
              onChange={(e) => onChange({ proposalHeading: e.target.value })}
              placeholder="Every moment with you is my favorite memory."
            />
          </div>

          <div>
            <GlassLabel>Romantic Message</GlassLabel>
            <GlassTextarea
              rows={3}
              value={proposalMessage}
              onChange={(e) => onChange({ proposalMessage: e.target.value })}
              placeholder="Share a heartfelt note..."
            />
          </div>

          <div>
            <GlassLabel>Proposal Question</GlassLabel>
            <GlassInput
              value={proposalQuestion}
              onChange={(e) => onChange({ proposalQuestion: e.target.value })}
              placeholder="Will you be mine forever?"
            />
          </div>

          <div>
            <GlassLabel>Final Message</GlassLabel>
            <GlassInput
              value={finalMessage}
              onChange={(e) => onChange({ finalMessage: e.target.value })}
              placeholder="Here is to every chapter still waiting for us."
            />
          </div>

          <div>
            <GlassLabel>Background Style</GlassLabel>
            <div className="flex flex-wrap gap-2">
              {BACKGROUND_OPTIONS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  onClick={() => onChange({ backgroundType: bg.id })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    backgroundType === bg.id
                      ? "bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white shadow"
                      : "bg-white/75 text-[#30233B]/80 hover:bg-white border border-white"
                  }`}
                >
                  {bg.label}
                </button>
              ))}
            </div>
          </div>

          {(backgroundType === "custom-image" ||
            backgroundType === "custom-video") && (
            <div className="p-4 rounded-2xl bg-white/60 border border-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#30233B] flex items-center gap-1.5">
                  {backgroundType === "custom-video" ? (
                    <Video className="w-4 h-4 text-[#8B5CF6]" />
                  ) : (
                    <ImageIcon className="w-4 h-4 text-[#FF4F87]" />
                  )}
                  Upload{" "}
                  {backgroundType === "custom-video"
                    ? "Video (MP4, WEBM)"
                    : "Image (JPG, PNG, WEBP)"}
                </span>
                <button
                  type="button"
                  onClick={() => mediaInputRef.current?.click()}
                  disabled={uploadingMedia}
                  className="px-3.5 py-1.5 rounded-full bg-[#30233B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingMedia ? "Uploading..." : "Upload File"}
                </button>
              </div>
              <input
                ref={mediaInputRef}
                type="file"
                accept={
                  backgroundType === "custom-video"
                    ? ".mp4,.webm,video/mp4,video/webm"
                    : ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                }
                className="hidden"
                onChange={(e) => {
                  handleMediaUpload(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {mediaError && (
                <p className="text-xs text-rose-600">{mediaError}</p>
              )}
              {backgroundValue && (
                <p className="text-[11px] text-emerald-700 truncate">
                  Media ready: {backgroundValue}
                </p>
              )}
            </div>
          )}

          <div>
            <GlassLabel>Animation Style</GlassLabel>
            <div className="flex flex-wrap gap-2">
              {ANIMATION_OPTIONS.map((anim) => (
                <button
                  key={anim.id}
                  type="button"
                  onClick={() => onChange({ animationStyle: anim.id })}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    animationStyle === anim.id
                      ? "bg-[#30233B] text-white shadow"
                      : "bg-white/75 text-[#30233B]/80 hover:bg-white border border-white"
                  }`}
                >
                  {anim.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Right: Real-Time Live Preview */}
      <div className="xl:col-span-7 sticky top-24">
        <GlassCard className="p-3 sm:p-4">
          <div className="flex items-center justify-between px-2 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#30233B]/60">
              Live Proposal Preview
            </span>
            <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/80 text-[#FF4F87] font-medium">
              Real-Time
            </span>
          </div>
          <ProposalStage
            heading={proposalHeading}
            message={proposalMessage}
            question={proposalQuestion}
            finalMessage={finalMessage}
            ownerName={ownerName}
            partnerName={partnerName}
            backgroundType={backgroundType}
            backgroundValue={backgroundValue}
            animationStyle={animationStyle}
            compact
          />
        </GlassCard>
      </div>
    </div>
  );
}
