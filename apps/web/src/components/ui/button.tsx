import * as React from "react";
import { cn } from "@web/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md";
};

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default: "bg-wed-accent text-white hover:opacity-90",
  outline: "border border-wed-line bg-white text-wed-ink hover:bg-wed-paper",
  ghost: "text-wed-ink hover:bg-wed-paper",
  destructive: "bg-red-600 text-white hover:opacity-90",
};

export function Button({ className, variant = "default", size = "md", ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:cursor-wait disabled:opacity-60",
        size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2 text-sm",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
