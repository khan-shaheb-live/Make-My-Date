"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlassButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const GlassButton = React.forwardRef<
  HTMLButtonElement,
  GlassButtonProps
>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variants = {
      primary:
        "bg-gradient-to-r from-[#FF4F87] via-[#D965B8] to-[#8B5CF6] text-white shadow-[0_10px_28px_-6px_rgba(255,79,135,0.45)] hover:shadow-[0_14px_34px_-4px_rgba(139,92,246,0.5)] hover:brightness-105 border border-white/30",
      secondary:
        "liquid-glass text-[#30233B] hover:bg-white/85 hover:shadow-[0_12px_30px_-8px_rgba(48,35,59,0.14)]",
      ghost:
        "bg-transparent text-[#30233B]/80 hover:bg-white/50 hover:text-[#30233B]",
      danger:
        "bg-rose-500/90 text-white hover:bg-rose-600 shadow-sm border border-white/25",
    }[variant];

    const sizes = {
      sm: "h-9 px-4 text-xs rounded-full",
      md: "h-11 px-6 text-sm rounded-full",
      lg: "h-13 px-8 text-base rounded-full",
    }[size];

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer active:scale-[0.98] disabled:opacity-55 disabled:cursor-not-allowed disabled:active:scale-100",
          variants,
          sizes,
          className
        )}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

GlassButton.displayName = "GlassButton";
