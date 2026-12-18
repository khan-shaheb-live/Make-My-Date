"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { GlassCard } from "@/components/ui/glass-card";
import { GlassButton } from "@/components/ui/glass-button";
import { GlassInput, GlassLabel } from "@/components/ui/glass-input";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { Navbar } from "@/components/navbar";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push(redirect);
    router.refresh();
  };

  return (
    <GlassCard className="w-full max-w-md p-8 sm:p-10 relative z-10">
      <div className="text-center mb-8">
        <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#FF4F87] to-[#8B5CF6] flex items-center justify-center shadow-lg">
          <Heart className="w-6 h-6 text-white fill-white" />
        </div>
        <h1 className="font-serif text-3xl font-semibold text-[#30233B]">
          Welcome Back
        </h1>
        <p className="text-sm text-[#30233B]/65 mt-1.5">
          Sign in to continue crafting your romantic exhibition
        </p>
      </div>

      {!configured && (
        <div className="mb-5 p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>
            Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            in <code className="font-mono">.env.local</code> to enable live
            authentication. You can still explore the{" "}
            <Link href="/demo" className="underline font-semibold">
              3D Gallery Demo
            </Link>
            .
          </span>
        </div>
      )}

      {error && (
        <div className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
          <div className="flex items-center justify-between mb-1.5">
            <GlassLabel htmlFor="password" className="mb-0">
              Password
            </GlassLabel>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-[#FF4F87] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#30233B]/40 absolute left-3.5 top-3.5" />
            <GlassInput
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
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
          <span>Sign In</span>
          <ArrowRight className="w-4 h-4" />
        </GlassButton>
      </form>

      <p className="text-center text-sm text-[#30233B]/65 mt-6">
        New to Make My Date?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#FF4F87] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </GlassCard>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<div className="text-sm">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  );
}
