export type GalleryThemeId =
  | "romantic-rose"
  | "modern-minimal"
  | "dreamy-lavender"
  | "luxury-royal";

export type PhotoLimit = 5 | 10 | 15 | 20 | 25;

export type BackgroundType =
  | "romantic-gradient"
  | "rose-theme"
  | "starry-night"
  | "dreamy-pastel"
  | "luxury-dark"
  | "custom-image"
  | "custom-video";

export type AnimationStyle =
  | "fade-in"
  | "floating-hearts"
  | "cinematic-reveal"
  | "romantic-zoom"
  | "sparkle-reveal";

export type ExperienceStatus = "draft" | "published";

export type QualityLevel = "performance" | "balanced" | "high";

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface ExperiencePhoto {
  id: string;
  experience_id: string;
  image_url: string;
  display_order: number;
  created_at: string;
}

export interface Experience {
  id: string;
  user_id: string;
  title: string;
  owner_name: string;
  partner_name: string;
  introduction: string | null;
  gallery_theme: GalleryThemeId;
  photo_limit: PhotoLimit;
  proposal_heading: string;
  proposal_message: string;
  proposal_question: string;
  final_message: string;
  background_type: BackgroundType;
  background_value: string | null;
  animation_style: AnimationStyle;
  slug: string;
  status: ExperienceStatus;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface ExperienceWithPhotos extends Experience {
  photos: ExperiencePhoto[];
}

export interface GalleryThemeConfig {
  id: GalleryThemeId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  atmosphere: string;
  wallColor: string;
  trimColor: string;
  floorColor: string;
  floorRoughness: number;
  floorMetalness: number;
  ceilingColor: string;
  frameColor: string;
  frameMetalness: number;
  frameRoughness: number;
  matColor: string;
  ambientColor: string;
  ambientIntensity: number;
  spotlightColor: string;
  spotlightIntensity: number;
  accentColor: string;
  fogColor: string;
  hasParticles?: boolean;
  hasFlorals?: boolean;
  hasGoldColumns?: boolean;
  badgeGradient: string;
}
