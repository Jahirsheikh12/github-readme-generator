import type React from "react";

type SectionLabelProps = {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
};

export function SectionLabel({ icon: Icon, children }: SectionLabelProps) {
  return (
    <div className="mb-3 flex items-center gap-2">
      <div className="flex size-6 items-center justify-center rounded-md border border-primary/15 bg-primary/8">
        <Icon className="size-3 text-primary" />
      </div>
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {children}
      </span>
    </div>
  );
}
