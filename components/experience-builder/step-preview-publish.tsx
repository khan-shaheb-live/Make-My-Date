"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Eye,
  Globe,
  Heart,
  Save,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import { GALLERY_THEMES } from "@/lib/gallery-themes";
import { getShareUrl } from "@/lib/utils";
import { ExperienceStatus, ExperienceWithPhotos } from "@/types";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { ExperiencePlayer } from "@/components/public-experience/experience-player";

interface StepPreviewPublishProps {
  experience: ExperienceWithPhotos;
  saving: boolean;
  onSaveDraft: () => Promise<void>;
  onPublish: () => Promise<void>;
}

export function StepPreviewPublish({
  experience,
  saving,
  onSaveDraft,
  onPublish,
}: StepPreviewPublishProps) {
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = getShareUrl(experience.slug);
  const theme = GALLERY_THEMES[experience.gallery_theme];
  const isPublished: boolean =
    (experience.status as ExperienceStatus) === "published";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: experience.title,
          text: `A special virtual romantic exhibition made for ${experience.partner_name}`,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    } else {
      handleCopy();
    }
  };

  return (
    <div className="space-y-6">
      <GlassCard className="p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
              <Sparkles className="w-3.5 h-3.5" />
              Step 5 — Preview & Publish
            </span>
            <h2 className="font-serif text-3xl font-semibold text-[#30233B] mt-1">
              Your Exhibition Is Ready
            </h2>
            <p className="text-sm text-[#30233B]/65 mt-1">
              Walk through your complete experience before publishing and sharing
              it with {experience.partner_name || "your partner"}.
            </p>
          </div>

          <span
            className={`px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider ${
              isPublished
                ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                : "bg-amber-100 text-amber-800 border border-amber-200"
            }`}
          >
            {isPublished ? "Published" : "Draft"}
          </span>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white/65 border border-white">
            <p className="text-xs text-[#30233B]/55 uppercase tracking-wider">
              Exhibition
            </p>
            <p className="font-serif text-xl font-semibold mt-1">
              {experience.title}
            </p>
            <p className="text-xs text-[#30233B]/65 mt-0.5">
              For {experience.partner_name} • By {experience.owner_name}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/65 border border-white">
            <p className="text-xs text-[#30233B]/55 uppercase tracking-wider">
              3D Museum Theme
            </p>
            <p className="font-serif text-xl font-semibold mt-1">
              {theme?.name}
            </p>
            <p className="text-xs text-[#30233B]/65 mt-0.5">
              {experience.photos.length} Framed Photographs
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white/65 border border-white">
            <p className="text-xs text-[#30233B]/55 uppercase tracking-wider">
              Proposal Finale
            </p>
            <p className="font-serif text-xl font-semibold mt-1 truncate">
              {experience.proposal_question}
            </p>
            <p className="text-xs text-[#30233B]/65 mt-0.5 capitalize">
              {experience.animation_style.replace("-", " ")}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <GlassButton
            type="button"
            variant="secondary"
            size="lg"
            onClick={() => setShowFullPreview(true)}
          >
            <Eye className="w-4 h-4" />
            Preview Complete Experience
          </GlassButton>

          <GlassButton
            type="button"
            variant="secondary"
            size="lg"
            loading={saving}
            onClick={onSaveDraft}
          >
            <Save className="w-4 h-4" />
            Save as Draft
          </GlassButton>

          <GlassButton
            type="button"
            variant="primary"
            size="lg"
            loading={saving}
            onClick={onPublish}
          >
            <Globe className="w-4 h-4" />
            {isPublished ? "Update Published Experience" : "Publish Experience"}
          </GlassButton>
        </div>
      </GlassCard>

      {/* Shareable URL & QR Code (Visible once published) */}
      {isPublished && (
        <GlassCard className="p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 flex-1 w-full">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <Heart className="w-4 h-4 fill-[#FF4F87] text-[#FF4F87]" />
              <span>Your Romantic Exhibition Is Live!</span>
            </div>

            <p className="text-sm text-[#30233B]/70">
              Share this private link or QR code with{" "}
              <strong>{experience.partner_name}</strong>. No login is required
              for them to enter.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 h-11 px-4 rounded-2xl bg-white/85 border border-[#30233B]/10 text-sm text-[#30233B] font-mono"
              />
              <GlassButton
                type="button"
                variant="secondary"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy URL
                  </>
                )}
              </GlassButton>
              <GlassButton
                type="button"
                variant="primary"
                onClick={handleNativeShare}
              >
                <Share2 className="w-4 h-4" />
                Share
              </GlassButton>
            </div>
          </div>

          <div className="p-4 rounded-3xl bg-white shadow-md flex flex-col items-center gap-2 shrink-0">
            <QRCodeSVG
              value={shareUrl}
              size={136}
              bgColor="#FFFFFF"
              fgColor="#30233B"
              level="M"
            />
            <span className="text-[11px] font-medium text-[#30233B]/60">
              Scan to Open
            </span>
          </div>
        </GlassCard>
      )}

      {/* Fullscreen Complete Experience Preview Modal */}
      {showFullPreview && (
        <div className="fixed inset-0 z-50 bg-black">
          <button
            onClick={() => setShowFullPreview(false)}
            className="fixed top-4 right-4 z-[60] px-4 py-2 rounded-full bg-black/70 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/20 backdrop-blur-md cursor-pointer"
          >
            <X className="w-4 h-4" />
            Close Preview
          </button>
          <ExperiencePlayer
            experience={experience}
            onExitDemo={() => setShowFullPreview(false)}
          />
        </div>
      )}
    </div>
  );
}
