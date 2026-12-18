// Adapted from shadcn/ui (new-york-v4 badge). Only status variants are used.
import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

const badgeVariants = cva(
  "badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 whitespace-nowrap",
  { variants: { variant: { good: "good", bad: "bad", unknown: "unknown" } } },
);

export function Badge({ className, variant, ...props }:
  ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" data-variant={variant}
    className={twMerge(badgeVariants({ variant }), className)} {...props} />;
}
