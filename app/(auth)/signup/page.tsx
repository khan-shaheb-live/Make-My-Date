"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassInput, GlassLabel } from "@/components/ui/glass-input";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { Navbar } from "@/components/navbar";

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const configured = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configured) {
      setError(
        "Supabase is not configured yet. Please add NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <GlassCard className="w-full max-w-md p-8 sm:p-10 relative z-10">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#FF4F87] to-[#8B5CF6] flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-[#30233B]">
              Create Your Account
            </h1>
            <p className="text-sm text-[#30233B]/65 mt-1.5">
              Start building your personalized 3D romantic exhibition
            </p>
          </div>

          {success ? (
            <div className="text-center space-y-4 py-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h2 className="font-serif text-2xl font-semibold">
                Check Your Email
              </h2>
              <p className="text-sm text-[#30233B]/70">
                We sent a confirmation link to <strong>{email}</strong>. Click
                it to activate your account and enter your studio.
              </p>
              <Link href="/login" className="inline-block mt-2">
                <GlassButton variant="secondary">Back to Sign In</GlassButton>
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <GlassLabel htmlFor="fullName">Full Name</GlassLabel>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
                    <GlassInput
                      id="fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Alex Rivera"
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
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <GlassLabel htmlFor="password">Password</GlassLabel>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
                    <GlassInput
                      id="password"
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="pl-10"
                    />
                  </div>
                </div>

                <GlassButton
                  type="submit"
                  loading={loading}
                  className="w-full mt-2"
                  size="lg"
                >
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </GlassButton>
              </form>

              <p className="text-center text-sm text-[#30233B]/65 mt-6">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#FF4F87] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </GlassCard>
      </main>
    </div>
  );
}
