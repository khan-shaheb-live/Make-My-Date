import Link from "next/link";
import { Heart } from "lucide-react";
import { createClient, isSupabaseServerConfigured } from "@/lib/supabase/server";
import { ExperienceWithPhotos } from "@/types";
import { ExperiencePlayer } from "@/components/public-experience/experience-player";

interface PublicDatePageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicDatePage({ params }: PublicDatePageProps) {
  const { slug } = await params;

  if (!isSupabaseServerConfigured()) {
    return (
      <div className="min-h-screen romantic-mesh-bg flex items-center justify-center p-6 text-center">
        <div className="liquid-glass rounded-3xl p-8 max-w-md space-y-4">
          <Heart className="w-10 h-10 text-[#FF4F87] mx-auto" />
          <h1 className="font-serif text-3xl font-semibold">
            Exhibition Unavailable
          </h1>
          <p className="text-sm text-[#30233B]/70">
            This exhibition could not be loaded right now.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white text-sm font-semibold"
          >
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: experience } = await supabase
    .from("experiences")
    .select("*, photos:experience_photos(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!experience) {
    return (
      <div className="min-h-screen romantic-mesh-bg flex items-center justify-center p-6 text-center">
        <div className="liquid-glass rounded-3xl p-8 sm:p-10 max-w-md space-y-4">
          <Heart className="w-10 h-10 text-[#FF4F87] mx-auto" />
          <h1 className="font-serif text-3xl font-semibold text-[#30233B]">
            Exhibition Not Found
          </h1>
          <p className="text-sm text-[#30233B]/70 leading-relaxed">
            This romantic exhibition is either private, still a draft, or the
            link has changed.
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF4F87] to-[#8B5CF6] text-white text-sm font-semibold"
          >
            Explore Make My Date
          </Link>
        </div>
      </div>
    );
  }

  return <ExperiencePlayer experience={experience as ExperienceWithPhotos} />;
}
