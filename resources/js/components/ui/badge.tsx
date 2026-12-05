import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant = "success" | "info" | "neutral";

const base =
  "inline-flex items-center gap-1 rounded-full bg-[#e8ecf2] px-3 py-1.5 text-[10px] shadow-[3px_3px_6px_#c8cfd8,-3px_-3px_6px_#ffffff] transition-all";

const variants: Record<BadgeVariant, string> = {
  success: `${base} font-semibold text-[#059669]`,
  info: `${base} font-semibold text-[#2563eb]`,
  neutral: `${base} font-medium text-[#64748b]`,
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: BadgeVariant;
}

export function Badge({ children, variant = "neutral", className, ...props }: BadgeProps) {
  return <span className={`${variants[variant]} ${className ?? ""}`} {...props}>{children}</span>;
}
