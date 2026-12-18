import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateSlug(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 36);
  const suffix = Math.random().toString(36).substring(2, 8);
  return `${base || "our-story"}-${suffix}`;
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getShareUrl(slug: string): string {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/date/${slug}`;
  }
  return `https://makemydate.com/date/${slug}`;
}
