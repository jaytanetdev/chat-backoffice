"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "placeholder:text-muted-foreground/60 border-input flex h-10 w-full min-w-0 rounded-xl border-2 bg-white px-4 py-2 text-sm shadow-sm outline-none transition-all duration-200 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:opacity-50",
        "focus-visible:border-orange-400 focus-visible:ring-4 focus-visible:ring-orange-100",
        "hover:border-orange-200",
        "aria-invalid:border-red-400 aria-invalid:ring-4 aria-invalid:ring-red-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
