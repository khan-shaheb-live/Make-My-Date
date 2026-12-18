"use client";

import { Heart, Sparkles, User } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import {
  GlassInput,
  GlassLabel,
  GlassTextarea,
} from "@/components/ui/glass-input";

interface StepBasicInfoProps {
  title: string;
  ownerName: string;
  partnerName: string;
  introduction: string;
  onChange: (fields: {
    title?: string;
    ownerName?: string;
    partnerName?: string;
    introduction?: string;
  }) => void;
}

export function StepBasicInfo({
  title,
  ownerName,
  partnerName,
  introduction,
  onChange,
}: StepBasicInfoProps) {
  return (
    <GlassCard className="p-6 sm:p-10 space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
          <Sparkles className="w-3.5 h-3.5" />
          Step 1 — Basic Information
        </span>
        <h2 className="font-serif text-3xl font-semibold text-[#30233B] mt-1">
          Tell Us About Your Story
        </h2>
        <p className="text-sm text-[#30233B]/65 mt-1">
          Personalize the welcome entrance your partner sees before stepping
          into the 3D museum.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <GlassLabel htmlFor="exp-title">Experience Title *</GlassLabel>
          <GlassInput
            id="exp-title"
            value={title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="e.g., Our Little World, Three Years of Us"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <GlassLabel htmlFor="owner-name">Your Name *</GlassLabel>
            <div className="relative">
              <User className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
              <GlassInput
                id="owner-name"
                value={ownerName}
                onChange={(e) => onChange({ ownerName: e.target.value })}
                placeholder="Your name"
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <GlassLabel htmlFor="partner-name">Partner&apos;s Name *</GlassLabel>
            <div className="relative">
              <Heart className="w-4 h-4 text-[#FF4F87]/70 absolute left-3.5 top-3.5" />
              <GlassInput
                id="partner-name"
                value={partnerName}
                onChange={(e) => onChange({ partnerName: e.target.value })}
                placeholder="Partner's name"
                className="pl-10"
              />
            </div>
          </div>
        </div>

        <div>
          <GlassLabel htmlFor="intro">
            Optional Romantic Introduction
          </GlassLabel>
          <GlassTextarea
            id="intro"
            rows={4}
            value={introduction}
            onChange={(e) => onChange({ introduction: e.target.value })}
            placeholder="Every picture tells a story. Every moment is a memory..."
          />
        </div>
      </div>
    </GlassCard>
  );
}
