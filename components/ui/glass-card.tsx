"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "subtle" | "dark";
  hoverable?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = "default", hoverable = false, children, ...props }, ref) => {
    const variantClasses = {
      default: "liquid-glass",
      subtle: "liquid-glass-subtle",
      dark: "liquid-glass-dark text-white",
    }[variant];

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-3xl transition-all duration-300",
          variantClasses,
          hoverable &&
            "hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(255,79,135,0.18)]",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = "GlassCard";
