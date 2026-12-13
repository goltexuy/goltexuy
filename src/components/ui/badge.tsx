import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  {
    variants: {
      variant: {
        default:
          "border-primary-container/30 bg-primary-container/15 text-primary",
        secondary:
          "border-border-subtle bg-surface-container text-text-secondary",
        gold:
          "border-gold-edition/30 bg-gold-edition/15 text-gold-edition",
        destructive:
          "border-sale-badge/30 bg-sale-badge/15 text-sale-badge",
        valid:
          "border-status-valid/30 bg-status-valid/15 text-status-valid",
        outline: "border-border-subtle text-text-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
