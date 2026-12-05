import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

export const variants: Record<ButtonVariant, string> = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#3b82f6] to-[#2563eb] px-5 py-3 text-sm font-bold text-white shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:brightness-105 active:scale-[0.98] active:shadow-[inset_4px_4px_8px_#1d4ed8]",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-2xl bg-[#e8ecf2] px-5 py-3 text-sm font-semibold text-[#0f172a] shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:text-[#2563eb] active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-2xl bg-transparent px-5 py-3 text-sm font-bold text-[#475569] transition-colors hover:text-[#2563eb] active:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff]",
  destructive:
    "inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-[5px_5px_10px_#c8cfd8,-5px_-5px_10px_#ffffff] transition-all hover:bg-rose-700 active:scale-[0.98] active:shadow-[inset_4px_4px_8px_#be123c]",
};

export const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-2 text-xs",
  md: "px-5 py-3 text-sm",
  lg: "px-6 py-3.5 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconPosition?: "left" | "right";
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  iconPosition = "left",
  className,
  ...props
}: ButtonProps) {
  const content = (
    <>
      {iconPosition === "left" && icon}
      {children}
      {iconPosition === "right" && icon}
    </>
  );
  return (
    <button
      className={`${variants[variant]} ${sizes[size]} ${className ?? ""}`}
      {...props}
    >
      {content}
    </button>
  );
}
