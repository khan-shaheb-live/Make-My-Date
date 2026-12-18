"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { ExperienceWithPhotos } from "@/types";
import { Navbar } from "@/components/navbar";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { ExperienceWizard } from "@/components/experience-builder/experience-wizard";

export default function EditExperiencePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [experience, setExperience] = useState<ExperienceWithPhotos | null>(
    null
  );
  const [loading, setLoading] = useState(true);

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

      const { data: exp } = await supabase
        .from("experiences")
        .select("*, photos:experience_photos(*)")
        .eq("id", params.id)
        .eq("user_id", data.user.id)
        .single();

      if (!exp) {
        router.push("/dashboard");
        return;
      }

      setExperience(exp as ExperienceWithPhotos);
      setLoading(false);
    });
  }, [params.id, router]);

  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1">
        {loading ? (
          <div className="py-20 text-center text-sm text-[#30233B]/60">
            Loading exhibition editor...
          </div>
        ) : (
          <ExperienceWizard initialExperience={experience} />
        )}
      </main>
    </div>
  );
}
