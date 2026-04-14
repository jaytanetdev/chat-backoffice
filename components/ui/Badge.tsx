"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 w-fit whitespace-nowrap shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-0 bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-sm",
        secondary:
          "border-orange-100 bg-orange-50 text-orange-700",
        destructive:
          "border-0 bg-gradient-to-r from-red-500 to-red-600 text-white shadow-sm",
        outline:
          "border-orange-200 text-orange-700",
        success:
          "border-0 bg-gradient-to-r from-emerald-400 to-emerald-500 text-white shadow-sm",
        warning:
          "border-0 bg-gradient-to-r from-amber-400 to-amber-500 text-white shadow-sm",
        blue:
          "border-0 bg-gradient-to-r from-blue-400 to-blue-500 text-white shadow-sm",
        purple:
          "border-0 bg-gradient-to-r from-purple-400 to-purple-500 text-white shadow-sm",
        pink:
          "border-0 bg-gradient-to-r from-pink-400 to-pink-500 text-white shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
