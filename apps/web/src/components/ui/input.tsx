import * as React from "react";
import { cn } from "@web/lib/utils";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-md border border-wed-line bg-white px-3 py-2 text-sm text-wed-ink outline-none focus:border-wed-accent",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("flex flex-col gap-1 text-sm text-wed-muted", className)} {...props} />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-lg border border-wed-line bg-white p-4 shadow-sm", className)}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-md border border-wed-line bg-white px-3 py-2 text-sm text-wed-ink outline-none focus:border-wed-accent",
        className,
      )}
      {...props}
    />
  );
}
