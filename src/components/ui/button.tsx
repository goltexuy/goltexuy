import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-55 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary-container text-on-primary-container font-semibold hover:bg-primary",
        destructive:
          "bg-sale-badge-strong text-text-primary font-semibold hover:bg-sale-badge",
        outline:
          "border border-border-subtle bg-surface-container text-text-primary hover:border-primary-container hover:bg-surface-container-high",
        secondary:
          "bg-pitch-card border border-border-subtle text-text-primary hover:bg-pitch-card-hover hover:border-primary-container/50",
        ghost:
          "text-text-secondary hover:bg-surface-container hover:text-text-primary",
        link: "text-primary underline-offset-4 hover:underline hover:text-primary-container",
      },
      size: {
        default: "min-h-10 px-4 py-2",
        sm: "min-h-10 px-3 text-xs",
        lg: "min-h-12 px-6 py-3",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = "button", ...props }, ref) => {
    return (
      <button
        type={type}
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
