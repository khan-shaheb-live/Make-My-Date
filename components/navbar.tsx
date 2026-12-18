"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, LayoutDashboard, LogOut, Sparkles, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { GlassButton } from "@/components/ui/glass-button";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoadingAuth(false);
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setLoadingAuth(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3">
      <nav className="max-w-7xl mx-auto liquid-glass rounded-full px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF4F87] via-[#B69CFF] to-[#8B5CF6] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Heart className="w-4 h-4 text-white fill-white" />
          </span>
          <span className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-[#30233B]">
            Make My Date
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1 text-sm font-medium">
          <Link
            href="/demo"
            className={`px-4 py-2 rounded-full transition-colors ${
              pathname === "/demo"
                ? "bg-white/80 text-[#FF4F87]"
                : "text-[#30233B]/75 hover:text-[#30233B] hover:bg-white/50"
            }`}
          >
            Explore 3D Demo
          </Link>
          {userEmail && (
            <>
              <Link
                href="/dashboard"
                className={`px-4 py-2 rounded-full transition-colors ${
                  pathname?.startsWith("/dashboard")
                    ? "bg-white/80 text-[#FF4F87]"
                    : "text-[#30233B]/75 hover:text-[#30233B] hover:bg-white/50"
                }`}
              >
                Dashboard
              </Link>
              <Link
                href="/create"
                className={`px-4 py-2 rounded-full transition-colors ${
                  pathname?.startsWith("/create")
                    ? "bg-white/80 text-[#FF4F87]"
                    : "text-[#30233B]/75 hover:text-[#30233B] hover:bg-white/50"
                }`}
              >
                Create Experience
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!loadingAuth && userEmail ? (
            <>
              <Link href="/dashboard" className="md:hidden">
                <GlassButton variant="secondary" size="sm">
                  <LayoutDashboard className="w-4 h-4" />
                </GlassButton>
              </Link>
              <Link href="/profile">
                <GlassButton variant="secondary" size="sm" className="px-3">
                  <User className="w-4 h-4 text-[#8B5CF6]" />
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    Profile
                  </span>
                </GlassButton>
              </Link>
              <GlassButton
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                title="Sign out"
                className="px-3"
              >
                <LogOut className="w-4 h-4" />
              </GlassButton>
            </>
          ) : (
            <>
              <Link href="/login">
                <GlassButton variant="ghost" size="sm">
                  Sign In
                </GlassButton>
              </Link>
              <Link href="/signup">
                <GlassButton variant="primary" size="sm">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Get Started</span>
                </GlassButton>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
