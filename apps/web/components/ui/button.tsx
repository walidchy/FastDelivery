import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

const variants = cva(
  "inline-flex items-center justify-center gap-2 rounded-xl font-bold text-sm transition-colors cursor-pointer disabled:cursor-wait disabled:opacity-70 focus-visible:outline-3 focus-visible:outline-offset-4",
  { variants: { variant: {
    default: "bg-[#1756dc] hover:bg-[#1045ba] text-white h-11 px-5",
    outline: "border border-[var(--line)] hover:bg-[var(--bg)] h-10 min-w-10 px-2.5",
  } }, defaultVariants: { variant: "default" } },
);

export function Button({ variant, className, ...props }: ComponentProps<"button"> & VariantProps<typeof variants>) {
  return <button type="button" className={twMerge(clsx(variants({ variant }), className))} {...props} />;
}
