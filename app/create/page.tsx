import { Navbar } from "@/components/navbar";
import { FloatingHearts } from "@/components/ui/floating-hearts";
import { ExperienceWizard } from "@/components/experience-builder/experience-wizard";

export default function CreateExperiencePage() {
  return (
    <div className="min-h-screen romantic-mesh-bg flex flex-col relative">
      <FloatingHearts />
      <Navbar />
      <main className="flex-1">
        <ExperienceWizard />
      </main>
    </div>
  );
}
