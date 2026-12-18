"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassInput, GlassLabel } from "@/components/ui/glass-input";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { Navbar } from "@/components/navbar";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setError("Supabase is not configured yet.");
      return;
    }
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/profile`,
      }
    );

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  };

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <GlassCard className="w-full max-w-md p-8 sm:p-10 relative z-10">
          <h1 className="font-serif text-3xl font-semibold text-[#30233B] text-center">
            Reset Password
          </h1>
          <p className="text-sm text-[#30233B]/65 text-center mt-1.5 mb-7">
            Enter your email and we will send you a password reset link.
          </p>

          {sent ? (
            <div className="text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <p className="text-sm text-[#30233B]/75">
                Reset instructions sent to <strong>{email}</strong>.
              </p>
              <Link href="/login" className="inline-block">
                <GlassButton variant="secondary">Return to Login</GlassButton>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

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

              <GlassButton
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                Send Reset Link
              </GlassButton>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-[#30233B]/70 hover:text-[#FF4F87]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </GlassCard>
      </main>
    </div>
  );
}
