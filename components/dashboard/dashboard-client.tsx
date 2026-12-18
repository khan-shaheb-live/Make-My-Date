"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  Edit3,
  Eye,
  Heart,
  Image as ImageIcon,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { GALLERY_THEMES } from "@/lib/gallery-themes";
import { getShareUrl } from "@/lib/utils";
import { ExperienceWithPhotos } from "@/types";
import { Navbar } from "@/components/navbar";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { ExperiencePlayer } from "@/components/public-experience/experience-player";

type FilterTab = "all" | "draft" | "published";

export function DashboardClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Creator");
  const [experiences, setExperiences] = useState<ExperienceWithPhotos[]>([]);
  const [tab, setTab] = useState<FilterTab>("all");
  const [previewExp, setPreviewExp] = useState<ExperienceWithPhotos | null>(
    null
  );
  const [shareExp, setShareExp] = useState<ExperienceWithPhotos | null>(null);
  const [copied, setCopied] = useState(false);

  const loadDashboard = async () => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login?redirect=/dashboard");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", user.id)
      .single();

    setUserName(
      profile?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Creator"
    );

    const { data: expRows } = await supabase
      .from("experiences")
      .select("*, photos:experience_photos(*)")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    setExperiences((expRows as ExperienceWithPhotos[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this romantic experience? This cannot be undone.")) {
      return;
    }
    const supabase = createClient();
    await supabase.from("experiences").delete().eq("id", id);
    setExperiences((prev) => prev.filter((e) => e.id !== id));
  };

  const filtered = experiences.filter((e) =>
    tab === "all" ? true : e.status === tab
  );

  const draftsCount = experiences.filter((e) => e.status === "draft").length;
  const publishedCount = experiences.filter(
    (e) => e.status === "published"
  ).length;

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8 relative z-10">
        {/* Welcome Header */}
        <GlassCard className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FF4F87]">
              <Sparkles className="w-3.5 h-3.5" />
              Your Romantic Studio
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#30233B] mt-1">
              Welcome back, {userName}
            </h1>
            <p className="text-sm text-[#30233B]/65 mt-1">
              Manage your 3D romantic exhibitions, continue drafts, or share
              published surprises.
            </p>
          </div>

          <Link href="/create">
            <GlassButton size="lg">
              <Plus className="w-4 h-4" />
              <span>Create New Experience</span>
            </GlassButton>
          </Link>
        </GlassCard>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: `My Experiences (${experiences.length})` },
            { id: "draft", label: `Draft Experiences (${draftsCount})` },
            {
              id: "published",
              label: `Published Experiences (${publishedCount})`,
            },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as FilterTab)}
              className={`px-5 py-2.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                tab === item.id
                  ? "bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white shadow"
                  : "liquid-glass-subtle text-[#30233B]/80 hover:bg-white/80"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Experiences Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#30233B]/60">
            Loading your exhibitions...
          </div>
        ) : filtered.length === 0 ? (
          <GlassCard className="p-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-[#FF8FB1]/30 to-[#B69CFF]/30 flex items-center justify-center text-[#FF4F87]">
              <Heart className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-2xl font-semibold">
              No exhibitions here yet
            </h2>
            <p className="text-sm text-[#30233B]/65 max-w-md mx-auto">
              Start crafting a walkable 3D museum filled with your favorite
              relationship photographs and a personalized animated proposal.
            </p>
            <Link href="/create" className="inline-block pt-2">
              <GlassButton>
                <Plus className="w-4 h-4" />
                Create Your First Experience
              </GlassButton>
            </Link>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((exp) => {
              const coverUrl = exp.photos?.[0]?.image_url;
              const theme = GALLERY_THEMES[exp.gallery_theme];
              const isPublished = exp.status === "published";

              return (
                <GlassCard
                  key={exp.id}
                  hoverable
                  className="overflow-hidden flex flex-col"
                >
                  {/* Cover */}
                  <div className="relative h-48 bg-gradient-to-br from-[#FF8FB1]/35 via-[#B69CFF]/35 to-[#FFC6A8]/40">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={exp.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#30233B]/35">
                        <ImageIcon className="w-10 h-10" />
                      </div>
                    )}
                    <span
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider shadow ${
                        isPublished
                          ? "bg-emerald-500 text-white"
                          : "bg-white/90 text-[#30233B]"
                      }`}
                    >
                      {exp.status}
                    </span>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-2xl font-semibold text-[#30233B] truncate">
                        {exp.title}
                      </h3>
                      <p className="text-xs text-[#30233B]/65 mt-1">
                        {theme?.name || exp.gallery_theme} •{" "}
                        {exp.photos?.length || 0} / {exp.photo_limit} Photos
                      </p>
                      <p className="text-xs text-[#FF4F87] font-medium mt-1">
                        For {exp.partner_name}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/60">
                      <Link href={`/experiences/${exp.id}/edit`}>
                        <GlassButton variant="secondary" size="sm">
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </GlassButton>
                      </Link>

                      <GlassButton
                        variant="secondary"
                        size="sm"
                        onClick={() => setPreviewExp(exp)}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </GlassButton>

                      <GlassButton
                        variant={isPublished ? "primary" : "ghost"}
                        size="sm"
                        disabled={!isPublished}
                        onClick={() => setShareExp(exp)}
                        title={
                          isPublished
                            ? "Share experience"
                            : "Publish first to share"
                        }
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        Share
                      </GlassButton>

                      <button
                        onClick={() => handleDelete(exp.id)}
                        className="ml-auto p-2 rounded-full text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete experience"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </main>

      {/* Fullscreen Preview Modal */}
      {previewExp && (
        <div className="fixed inset-0 z-50 bg-black">
          <button
            onClick={() => setPreviewExp(null)}
            className="fixed top-4 right-4 z-[60] px-4 py-2 rounded-full bg-black/70 text-white text-xs font-semibold flex items-center gap-1.5 border border-white/20 backdrop-blur-md cursor-pointer"
          >
            <X className="w-4 h-4" />
            Close Preview
          </button>
          <ExperiencePlayer
            experience={previewExp}
            onExitDemo={() => setPreviewExp(null)}
          />
        </div>
      )}

      {/* Share Modal */}
      {shareExp && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShareExp(null)}
        >
          <GlassCard
            className="max-w-md w-full p-7 space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShareExp(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/60 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="font-serif text-2xl font-semibold">
              Share &ldquo;{shareExp.title}&rdquo;
            </h3>
            <p className="text-sm text-[#30233B]/70">
              Send this private exhibition link or QR code to{" "}
              <strong>{shareExp.partner_name}</strong>.
            </p>

            <div className="flex justify-center py-2">
              <div className="p-4 rounded-3xl bg-white shadow">
                <QRCodeSVG
                  value={getShareUrl(shareExp.slug)}
                  size={160}
                  fgColor="#30233B"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                readOnly
                value={getShareUrl(shareExp.slug)}
                className="flex-1 h-10 px-3 rounded-xl bg-white/80 border border-[#30233B]/10 text-xs font-mono"
              />
              <GlassButton
                size="sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(
                    getShareUrl(shareExp.slug)
                  );
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? "Copied" : "Copy"}
              </GlassButton>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
