import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button"> & {
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md" | "lg" | "icon";
    fullWidth?: boolean;
  }
>(({ className, variant = "primary", size = "md", fullWidth, ...props }, ref) => {
  const baseClasses = "inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";

  const variants = {
    primary:
      "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] active:bg-[var(--color-accent-hover)] shadow-sm",
    secondary:
      "bg-[var(--color-bg-elevated)] text-[var(--color-foreground)] border border-[var(--color-border)] hover:bg-[var(--color-bg-muted)] active:bg-[var(--color-bg-muted)]",
    ghost:
      "bg-transparent text-[var(--color-foreground)] hover:bg-[var(--color-bg-muted)] active:bg-[var(--color-bg-muted)]",
    danger:
      "bg-[var(--color-error)] text-white hover:bg-[#a03e3c] active:bg-[#a03e3c] shadow-sm",
  };

  const sizes = {
    sm: "min-h-[40px] min-w-[40px] px-3 text-[16px]",
    md: "min-h-[56px] min-w-[56px] px-4 text-[18px]",
    lg: "min-h-[64px] min-w-[64px] px-6 text-[20px]",
    icon: "min-h-[44px] min-w-[44px] p-2",
  };

  return (
    <button
      ref={ref}
      className={cn(baseClasses, variants[variant], sizes[size], fullWidth && "w-full min-w-0", className)}
      {...props}
    />
  );
});
Button.displayName = "Button";

/* ────────────────────────────────────────────────────────────────────────── */
/* IconLabel — enforces "icon always paired with text" rule.                */
/* Use this everywhere instead of raw icons in student-facing UI.           */
/* ────────────────────────────────────────────────────────────────────────── */

export interface IconLabelProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  className?: string;
  iconClassName?: string;
}

export function IconLabel({ icon, label, description, className, iconClassName }: IconLabelProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      <span className={cn("flex-shrink-0", iconClassName)} aria-hidden="true">
        {icon}
      </span>
      <div>
        <div className="font-medium text-[var(--color-foreground)]">{label}</div>
        {description && (
          <div className="mt-1 text-[16px] text-[var(--color-foreground-muted)] leading-relaxed">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* ProgressRing — XP / level progress, always with numeric label.           */
/* ────────────────────────────────────────────────────────────────────────── */

export interface ProgressRingProps {
  value: number;        // current
  max: number;          // total
  size?: number;        // diameter in px
  strokeWidth?: number;
  label?: string;       // e.g. "Level 8"
  showValue?: boolean;  // show "2450 / 3000"
  className?: string;
}

export function ProgressRing({
  value,
  max,
  size = 64,
  strokeWidth = 6,
  label,
  showValue = true,
  className,
}: ProgressRingProps) {
  const pct = Math.min(1, Math.max(0, value / max));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - pct);

  return (
    <div className={cn("relative inline-flex flex-col items-center", className)}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-bg-muted)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-[var(--motion-normal)] ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && (
          <span className="text-[14px] font-medium text-[var(--color-foreground-muted)]">
            {label}
          </span>
        )}
        {showValue && (
          <span className="text-[var(--color-foreground)] font-semibold text-[15px]">
            {value.toLocaleString()}
            {max > 0 && ` / ${max.toLocaleString()}`}
          </span>
        )}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* ProgressBar — linear variant with numeric label.                          */
/* ────────────────────────────────────────────────────────────────────────── */

export interface ProgressBarProps {
  value: number;
  max: number;
  label?: string;
  showValue?: boolean;
  variant?: "accent" | "success" | "warning" | "error" | "streak";
  height?: number;
  className?: string;
}

export function ProgressBar({
  value,
  max,
  label,
  showValue = true,
  variant = "accent",
  height = 10,
  className,
}: ProgressBarProps) {
  const pct = Math.min(1, Math.max(0, value / max));

  const variants = {
    accent: "bg-[var(--color-accent)]",
    success: "bg-[var(--color-success)]",
    warning: "bg-[var(--color-warning)]",
    error: "bg-[var(--color-error)]",
    streak: "bg-[var(--color-streak)]",
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between mb-1">
        {label && (
          <span className="text-[15px] font-medium text-[var(--color-foreground-muted)]">
            {label}
          </span>
        )}
        {showValue && (
          <span className="text-[14px] font-medium text-[var(--color-foreground-muted)]">
            {value.toLocaleString()}
            {max > 0 && ` / ${max.toLocaleString()}`}
          </span>
        )}
      </div>
      <div
        className="w-full rounded-full bg-[var(--color-bg-muted)] overflow-hidden"
        style={{ height: `${height}px` }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `${value} of ${max}`}
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-[var(--motion-normal)] ease-out", variants[variant])}
          style={{ width: `${pct * 100}%` }}
        />
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Card — lesson node, achievement, quest card base.                         */
/* ────────────────────────────────────────────────────────────────────────── */

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
}

export function Card({ children, className, onClick, interactive = false }: CardProps) {
  const base =
    "block w-full min-w-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg-elevated)] shadow-sm";

  if (!interactive) {
    return (
      <div className={cn(base, className)}>
        {children}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        base,
        "cursor-pointer text-left transition-[box-shadow,border-color] hover:border-[var(--color-border-strong)] hover:shadow-md active:shadow-sm",
        className,
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* Modal / Dialog — Radix-based, large-target focus, calm-mode aware.       */
/* ────────────────────────────────────────────────────────────────────────── */

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  closeOnOverlayClick?: boolean;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
  closeOnOverlayClick = true,
}: ModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <DialogPrimitive.Content
          className={cn(
            "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-5 border border-[var(--color-border)] bg-[var(--color-bg-elevated)] p-6 shadow-lg rounded-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]",
            className
          )}
        >
          <div className="flex flex-col gap-2 text-center sm:text-left">
            {title && (
              <DialogPrimitive.Title className="text-xl font-semibold leading-none tracking-tight text-[var(--color-foreground)]">
                {title}
              </DialogPrimitive.Title>
            )}
            <div className="text-[16px] text-[var(--color-foreground-muted)]">
              {children}
            </div>
          </div>
          <DialogPrimitive.Close className="absolute right-4 top-4 rounded-lg p-2 text-[var(--color-foreground-muted)] hover:text-[var(--color-foreground)] hover:bg-[var(--color-bg-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:ring-offset-2 disabled:pointer-events-none">
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
