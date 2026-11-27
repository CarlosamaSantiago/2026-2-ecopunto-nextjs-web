import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

const variants = {
  primary: "bg-brand-700 text-white hover:bg-brand-800 disabled:bg-brand-700/60",
  secondary: "border border-brand-700 bg-white text-brand-700 hover:bg-brand-50",
  ghost: "text-brand-700 hover:bg-brand-50",
  danger: "bg-danger text-white hover:bg-danger/90",
  light: "bg-white text-brand-700 hover:bg-cream",
} as const;

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-[15px]",
  lg: "h-14 px-6 text-base",
} as const;

interface BaseProps {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  fullWidth?: boolean;
  icon?: ReactNode;
}

const classes = ({ variant = "primary", size = "md", fullWidth }: BaseProps, className?: string) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed",
    variants[variant],
    sizes[size],
    fullWidth && "w-full",
    className,
  );

export function Button({
  variant,
  size,
  fullWidth,
  icon,
  loading,
  className,
  children,
  disabled,
  ...props
}: BaseProps & ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      className={classes({ variant, size, fullWidth }, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

/** Mismo estilo que Button pero navega (usa next/link). */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  icon,
  className,
  children,
  ...props
}: BaseProps & ComponentProps<typeof Link>) {
  return (
    <Link className={classes({ variant, size, fullWidth }, className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}
