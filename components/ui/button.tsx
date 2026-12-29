import type { ComponentProps } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-control px-4.5 text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-b from-[#0d8f56] to-primary text-white shadow-[0_8px_20px_-10px_rgba(10,125,75,0.65)] hover:from-[#0f9d5f] hover:to-primary-hover hover:shadow-[0_12px_26px_-8px_rgba(10,125,75,0.75)]",
        electric:
          "bg-gradient-to-r from-electric via-[#45f0a0] to-cyan-glow text-navy font-bold btn-glow hover:brightness-105",
        secondary:
          "border border-line bg-white text-ink shadow-[0_2px_6px_-2px_rgba(7,19,33,0.06)] hover:border-primary/35 hover:bg-primary-soft/45 hover:text-navy",
        glass:
          "border border-white/15 bg-white/10 text-white backdrop-blur-md hover:border-electric/50 hover:bg-white/16",
        danger:
          "bg-gradient-to-b from-[#c92a20] to-danger text-white shadow-[0_8px_18px_-10px_rgba(180,35,24,0.6)] hover:brightness-105",
        ghost:
          "text-current hover:bg-white/10 data-[dark=true]:hover:bg-black/5",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, asChild, ...props }: Props) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant }), className)} {...props} />;
}
