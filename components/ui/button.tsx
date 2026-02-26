import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-transparent bg-clip-padding text-xs font-medium tracking-wide shadow-sm outline-none transition-all duration-300 ease-out select-none cursor-pointer group/button [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0 disabled:pointer-events-none disabled:opacity-40 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_0_20px_-6px_oklch(0.82_0.12_75_/_0.4)] hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_0_30px_-6px_oklch(0.82_0.12_75_/_0.55)] active:translate-y-0",
        outline:
          "border-border/60 bg-card/40 text-foreground backdrop-blur-sm hover:-translate-y-0.5 hover:bg-card/70 hover:border-primary/30 hover:shadow-[0_0_20px_-8px_oklch(0.82_0.12_75_/_0.2)] active:translate-y-0",
        secondary:
          "bg-secondary text-secondary-foreground hover:-translate-y-0.5 hover:bg-secondary/80 active:translate-y-0",
        ghost:
          "border-transparent bg-transparent shadow-none hover:bg-muted/50 hover:text-foreground",
        destructive:
          "bg-destructive/15 text-destructive border-destructive/20 hover:-translate-y-0.5 hover:bg-destructive/25 active:translate-y-0",
        link: "text-primary underline-offset-4 shadow-none hover:underline",
      },
      size: {
        default: "h-8 gap-1.5 px-3",
        xs: "h-6 rounded-md gap-1 px-2 text-[0.64rem]",
        sm: "h-7 gap-1.5 px-2.5",
        lg: "h-10 gap-2 px-5 text-sm",
        icon: "size-8",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-2.5",
        "icon-sm": "size-7",
        "icon-lg": "size-10 [&_svg:not([class*='size-'])]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
