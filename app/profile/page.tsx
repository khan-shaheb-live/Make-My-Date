"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, Mail, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { Navbar } from "@/components/navbar";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassInput, GlassLabel } from "@/components/ui/glass-input";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [userId, setUserId] = useState<string>("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      setUserId(data.user.id);
      setEmail(data.user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (profile) {
        setFullName(profile.full_name || "");
        setAvatarUrl(profile.avatar_url || "");
      } else {
        setFullName(data.user.user_metadata?.full_name || "");
      }
      setLoading(false);
    });
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setSaved(false);
    setError(null);

    const supabase = createClient();
    const { error: upsertErr } = await supabase.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      email,
      avatar_url: avatarUrl || null,
    });

    if (upsertErr) {
      setError(upsertErr.message);
    } else {
      setSaved(true);
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 relative z-10">
        <GlassCard className="p-8 sm:p-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF8FB1] to-[#8B5CF6] flex items-center justify-center text-white overflow-hidden shadow-md">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-7 h-7" />
              )}
            </div>
            <div>
              <h1 className="font-serif text-3xl font-semibold">Your Profile</h1>
              <p className="text-sm text-[#30233B]/65">
                Manage your personal details for Make My Date
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-[#30233B]/60">
              Loading profile...
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}
              {saved && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile updated successfully.
                </div>
              )}

              <div>
                <GlassLabel htmlFor="fullName">Full Name</GlassLabel>
                <div className="relative">
                  <User className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
                  <GlassInput
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <GlassLabel htmlFor="email">Email Address</GlassLabel>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
                  <GlassInput
                    id="email"
                    value={email}
                    disabled
                    className="pl-10 opacity-70 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <GlassLabel htmlFor="avatarUrl">
                  Optional Profile Picture URL
                </GlassLabel>
                <div className="relative">
                  <Camera className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
                  <GlassInput
                    id="avatarUrl"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="pt-2">
                <GlassButton type="submit" loading={saving} size="lg">
                  Save Changes
                </GlassButton>
              </div>
            </form>
          )}
        </GlassCard>
      </main>
    </div>
  );
}
