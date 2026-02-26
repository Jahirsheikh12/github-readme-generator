import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex min-h-16 w-full field-sizing-content resize-none rounded-lg border border-border/50 bg-muted/40 px-3 py-2 text-xs text-foreground shadow-sm backdrop-blur-sm transition-all duration-200 outline-none placeholder:text-muted-foreground/60 disabled:cursor-not-allowed disabled:opacity-40 md:text-xs/relaxed focus-visible:border-primary/50 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:bg-muted/60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
