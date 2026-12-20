import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost" | "secondary" | "danger";
  size?: "default" | "sm" | "lg" | "icon";
  asChild?: boolean;
};

export function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: Props) {
  const Component = asChild ? Slot : "button";
  return (
    <Component
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        {
          default: "bg-emerald-700 text-white shadow-[0_6px_18px_rgba(5,95,70,.15)] hover:bg-emerald-800",
          outline: "border border-slate-300 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50",
          ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
          secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
          danger: "bg-rose-50 text-rose-700 hover:bg-rose-100",
        }[variant],
        {
          default: "h-11 px-5",
          sm: "h-9 px-3 text-xs",
          lg: "h-14 px-7 text-base",
          icon: "h-10 w-10",
        }[size],
        className,
      )}
      {...props}
    />
  );
}
