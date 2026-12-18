import { ExperienceWithPhotos, GalleryThemeId } from "@/types";

export const DEMO_PHOTO_URLS = [
  "/demo/memory-1.svg",
  "/demo/memory-2.svg",
  "/demo/memory-3.svg",
  "/demo/memory-4.svg",
  "/demo/memory-5.svg",
  "/demo/memory-6.svg",
  "/demo/memory-7.svg",
  "/demo/memory-8.svg",
  "/demo/memory-9.svg",
  "/demo/memory-10.svg",
];

export function createDemoExperience(
  theme: GalleryThemeId = "romantic-rose"
): ExperienceWithPhotos {
  return {
    id: "demo-experience",
    user_id: "demo-user",
    title: "Our Little World",
    owner_name: "Julian",
    partner_name: "Elena",
    introduction:
      "Every picture tells a story. Every moment is a memory. Walk through our favorite chapters before a special question awaits you at the end.",
    gallery_theme: theme,
    photo_limit: 10,
    proposal_heading: "Every moment with you is my favorite memory.",
    proposal_message:
      "From late-night walks under city lights to quiet Sunday mornings, you have turned every ordinary day into a work of art.",
    proposal_question: "Will you be mine forever?",
    final_message: "Here is to every chapter still waiting for us.",
    background_type: "romantic-gradient",
    background_value: null,
    animation_style: "floating-hearts",
    slug: "demo-our-little-world",
    status: "published",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    published_at: new Date().toISOString(),
    photos: DEMO_PHOTO_URLS.map((url, idx) => ({
      id: `demo-photo-${idx + 1}`,
      experience_id: "demo-experience",
      image_url: url,
      display_order: idx,
      created_at: new Date().toISOString(),
    })),
  };
}
