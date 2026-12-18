"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Cloud,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { generateSlug } from "@/lib/utils";
import {
  AnimationStyle,
  BackgroundType,
  ExperienceStatus,
  ExperienceWithPhotos,
  GalleryThemeId,
  PhotoLimit,
} from "@/types";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { StepBasicInfo } from "@/components/experience-builder/step-basic-info";
import { StepGallerySelect } from "@/components/experience-builder/step-gallery-select";
import {
  StepPhotoUpload,
  UploadedPhotoItem,
} from "@/components/experience-builder/step-photo-upload";
import { StepProposalEditor } from "@/components/experience-builder/step-proposal-editor";
import { StepPreviewPublish } from "@/components/experience-builder/step-preview-publish";

const STEPS = [
  { id: 1, title: "Basic Info" },
  { id: 2, title: "3D Gallery" },
  { id: 3, title: "Memories" },
  { id: 4, title: "Proposal" },
  { id: 5, title: "Publish" },
];

interface ExperienceWizardProps {
  initialExperience?: ExperienceWithPhotos | null;
}

export function ExperienceWizard({ initialExperience }: ExperienceWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string>("");
  const [loadingUser, setLoadingUser] = useState(true);

  const [experienceId, setExperienceId] = useState<string>(
    () => initialExperience?.id || crypto.randomUUID()
  );
  const [slug, setSlug] = useState<string>(
    () => initialExperience?.slug || generateSlug("our-love-story")
  );
  const [status, setStatus] = useState<ExperienceStatus>(
    initialExperience?.status || "draft"
  );

  // Form state
  const [title, setTitle] = useState(initialExperience?.title || "");
  const [ownerName, setOwnerName] = useState(
    initialExperience?.owner_name || ""
  );
  const [partnerName, setPartnerName] = useState(
    initialExperience?.partner_name || ""
  );
  const [introduction, setIntroduction] = useState(
    initialExperience?.introduction || ""
  );
  const [galleryTheme, setGalleryTheme] = useState<GalleryThemeId>(
    initialExperience?.gallery_theme || "romantic-rose"
  );
  const [photoLimit, setPhotoLimit] = useState<PhotoLimit>(
    initialExperience?.photo_limit || 5
  );
  const [photos, setPhotos] = useState<UploadedPhotoItem[]>(
    () =>
      initialExperience?.photos
        ?.slice()
        .sort((a, b) => a.display_order - b.display_order)
        .map((p) => ({
          id: p.id,
          image_url: p.image_url,
          display_order: p.display_order,
        })) || []
  );

  const [proposalHeading, setProposalHeading] = useState(
    initialExperience?.proposal_heading ||
      "Every moment with you is my favorite memory."
  );
  const [proposalMessage, setProposalMessage] = useState(
    initialExperience?.proposal_message ||
      "From our very first laugh to every quiet evening together, you have turned my ordinary days into a timeless exhibition of love."
  );
  const [proposalQuestion, setProposalQuestion] = useState(
    initialExperience?.proposal_question || "Will you be mine forever?"
  );
  const [finalMessage, setFinalMessage] = useState(
    initialExperience?.final_message ||
      "I cannot wait to create a lifetime of new memories with you."
  );
  const [backgroundType, setBackgroundType] = useState<BackgroundType>(
    initialExperience?.background_type || "romantic-gradient"
  );
  const [backgroundValue, setBackgroundValue] = useState(
    initialExperience?.background_value || ""
  );
  const [animationStyle, setAnimationStyle] = useState<AnimationStyle>(
    initialExperience?.animation_style || "floating-hearts"
  );

  const [saving, setSaving] = useState(false);
  const [lastSavedText, setLastSavedText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasCreatedRecord, setHasCreatedRecord] = useState(
    Boolean(initialExperience?.id)
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoadingUser(false);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login?redirect=/create");
        return;
      }
      setUserId(data.user.id);
      if (!ownerName && data.user.user_metadata?.full_name) {
        setOwnerName(data.user.user_metadata.full_name);
      }
      setLoadingUser(false);
    });
  }, [router, ownerName]);

  const persistExperience = useCallback(
    async (targetStatus: ExperienceStatus = status) => {
      if (!userId || !isSupabaseConfigured()) return;
      if (!title.trim() || !ownerName.trim() || !partnerName.trim()) return;

      setSaving(true);
      setError(null);

      try {
        const supabase = createClient();
        const computedSlug = hasCreatedRecord ? slug : generateSlug(title);
        if (!hasCreatedRecord) setSlug(computedSlug);

        const payload = {
          id: experienceId,
          user_id: userId,
          title: title.trim(),
          owner_name: ownerName.trim(),
          partner_name: partnerName.trim(),
          introduction: introduction.trim() || null,
          gallery_theme: galleryTheme,
          photo_limit: photoLimit,
          proposal_heading: proposalHeading.trim(),
          proposal_message: proposalMessage.trim(),
          proposal_question: proposalQuestion.trim(),
          final_message: finalMessage.trim(),
          background_type: backgroundType,
          background_value: backgroundValue || null,
          animation_style: animationStyle,
          slug: computedSlug,
          status: targetStatus,
          published_at:
            targetStatus === "published"
              ? initialExperience?.published_at || new Date().toISOString()
              : null,
        };

        const { error: upsertErr } = await supabase
          .from("experiences")
          .upsert(payload, { onConflict: "id" });

        if (upsertErr) throw new Error(upsertErr.message);

        setHasCreatedRecord(true);
        setStatus(targetStatus);

        // Sync photos
        await supabase
          .from("experience_photos")
          .delete()
          .eq("experience_id", experienceId);

        if (photos.length > 0) {
          const photoRows = photos.map((p, idx) => ({
            experience_id: experienceId,
            image_url: p.image_url,
            display_order: idx,
          }));
          const { error: photoErr } = await supabase
            .from("experience_photos")
            .insert(photoRows);
          if (photoErr) throw new Error(photoErr.message);
        }

        setLastSavedText(
          `Saved at ${new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}`
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to save experience."
        );
      } finally {
        setSaving(false);
      }
    },
    [
      userId,
      status,
      title,
      ownerName,
      partnerName,
      introduction,
      galleryTheme,
      photoLimit,
      proposalHeading,
      proposalMessage,
      proposalQuestion,
      finalMessage,
      backgroundType,
      backgroundValue,
      animationStyle,
      experienceId,
      slug,
      hasCreatedRecord,
      photos,
      initialExperience?.published_at,
    ]
  );

  // Subtle auto-save draft when editing after Step 1
  useEffect(() => {
    if (!hasCreatedRecord || !userId) return;
    const timer = setTimeout(() => {
      persistExperience(status);
    }, 2500);
    return () => clearTimeout(timer);
  }, [
    title,
    ownerName,
    partnerName,
    introduction,
    galleryTheme,
    photoLimit,
    photos,
    proposalHeading,
    proposalMessage,
    proposalQuestion,
    finalMessage,
    backgroundType,
    backgroundValue,
    animationStyle,
    hasCreatedRecord,
    userId,
    status,
    persistExperience,
  ]);

  const validateCurrentStep = (): boolean => {
    setError(null);
    if (step === 1) {
      if (!title.trim() || !ownerName.trim() || !partnerName.trim()) {
        setError(
          "Please fill in the Experience Title, Your Name, and Partner's Name."
        );
        return false;
      }
    }
    if (step === 3) {
      if (photos.length !== photoLimit) {
        setError(
          `Please upload exactly ${photoLimit} photographs (${photos.length}/${photoLimit} uploaded) before continuing.`
        );
        return false;
      }
    }
    return true;
  };

  const handleNext = async () => {
    if (!validateCurrentStep()) return;
    await persistExperience(status);
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const assembledExperience: ExperienceWithPhotos = {
    id: experienceId,
    user_id: userId,
    title: title || "Our Little World",
    owner_name: ownerName || "Me",
    partner_name: partnerName || "You",
    introduction: introduction || null,
    gallery_theme: galleryTheme,
    photo_limit: photoLimit,
    proposal_heading: proposalHeading,
    proposal_message: proposalMessage,
    proposal_question: proposalQuestion,
    final_message: finalMessage,
    background_type: backgroundType,
    background_value: backgroundValue || null,
    animation_style: animationStyle,
    slug,
    status,
    created_at: initialExperience?.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
    published_at: initialExperience?.published_at || null,
    photos: photos.map((p, idx) => ({
      id: p.id,
      experience_id: experienceId,
      image_url: p.image_url,
      display_order: idx,
      created_at: new Date().toISOString(),
    })),
  };

  if (loadingUser) {
    return (
      <div className="py-20 text-center text-sm text-[#30233B]/60">
        Loading your studio...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10 space-y-6 relative z-10">
      {/* Progress Stepper */}
      <GlassCard className="p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id < step) setStep(s.id);
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? "bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white shadow"
                    : done
                    ? "bg-white text-[#30233B] cursor-pointer hover:bg-white/90"
                    : "bg-white/45 text-[#30233B]/50 cursor-default"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                    active
                      ? "bg-white/25 text-white"
                      : done
                      ? "bg-emerald-500 text-white"
                      : "bg-[#30233B]/10"
                  }`}
                >
                  {done ? <Check className="w-3 h-3" /> : s.id}
                </span>
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-[#30233B]/60 shrink-0">
          <Cloud className="w-4 h-4 text-[#8B5CF6]" />
          <span>{saving ? "Saving draft..." : lastSavedText || "Auto-save ready"}</span>
        </div>
      </GlassCard>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Step Content */}
      {step === 1 && (
        <StepBasicInfo
          title={title}
          ownerName={ownerName}
          partnerName={partnerName}
          introduction={introduction}
          onChange={(f) => {
            if (f.title !== undefined) setTitle(f.title);
            if (f.ownerName !== undefined) setOwnerName(f.ownerName);
            if (f.partnerName !== undefined) setPartnerName(f.partnerName);
            if (f.introduction !== undefined) setIntroduction(f.introduction);
          }}
        />
      )}

      {step === 2 && (
        <StepGallerySelect
          selectedTheme={galleryTheme}
          onSelect={setGalleryTheme}
        />
      )}

      {step === 3 && (
        <StepPhotoUpload
          userId={userId}
          experienceId={experienceId}
          photoLimit={photoLimit}
          photos={photos}
          onChangeLimit={setPhotoLimit}
          onChangePhotos={setPhotos}
        />
      )}

      {step === 4 && (
        <StepProposalEditor
          userId={userId}
          experienceId={experienceId}
          ownerName={ownerName}
          partnerName={partnerName}
          proposalHeading={proposalHeading}
          proposalMessage={proposalMessage}
          proposalQuestion={proposalQuestion}
          finalMessage={finalMessage}
          backgroundType={backgroundType}
          backgroundValue={backgroundValue}
          animationStyle={animationStyle}
          onChange={(f) => {
            if (f.proposalHeading !== undefined)
              setProposalHeading(f.proposalHeading);
            if (f.proposalMessage !== undefined)
              setProposalMessage(f.proposalMessage);
            if (f.proposalQuestion !== undefined)
              setProposalQuestion(f.proposalQuestion);
            if (f.finalMessage !== undefined) setFinalMessage(f.finalMessage);
            if (f.backgroundType !== undefined)
              setBackgroundType(f.backgroundType);
            if (f.backgroundValue !== undefined)
              setBackgroundValue(f.backgroundValue);
            if (f.animationStyle !== undefined)
              setAnimationStyle(f.animationStyle);
          }}
        />
      )}

      {step === 5 && (
        <StepPreviewPublish
          experience={assembledExperience}
          saving={saving}
          onSaveDraft={() => persistExperience("draft")}
          onPublish={() => persistExperience("published")}
        />
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <GlassButton
          type="button"
          variant="secondary"
          size="lg"
          onClick={handleBack}
          disabled={step === 1}
        >
          <ArrowLeft className="w-4 h-4" />
          Previous Step
        </GlassButton>

        {step < 5 && (
          <GlassButton
            type="button"
            variant="primary"
            size="lg"
            onClick={handleNext}
            loading={saving}
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </GlassButton>
        )}
      </div>
    </div>
  );
}
