"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const GlassLabel = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      "block text-sm font-semibold text-[#30233B]/85 mb-1.5",
      className
    )}
    {...props}
  />
));
GlassLabel.displayName = "GlassLabel";

export const GlassInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full h-11 px-4 rounded-2xl bg-white/75 backdrop-blur-md border border-[#30233B]/10 text-[#30233B] placeholder:text-[#30233B]/40 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#FF4F87]/40 focus:border-[#FF4F87]/50 focus:bg-white/95 shadow-[inset_0_1px_2px_rgba(48,35,59,0.03)]",
      className
    )}
    {...props}
  />
));
GlassInput.displayName = "GlassInput";

export const GlassTextarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-[#30233B]/10 text-[#30233B] placeholder:text-[#30233B]/40 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#FF4F87]/40 focus:border-[#FF4F87]/50 focus:bg-white/95 shadow-[inset_0_1px_2px_rgba(48,35,59,0.03)] resize-y",
      className
    )}
    {...props}
  />
));
GlassTextarea.displayName = "GlassTextarea";
