import { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-6 border-b border-border pb-5">
      <div className="space-y-1.5 max-w-2xl">
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{eyebrow}</div>
        )}
        <h1 className="font-display text-[40px] leading-[1.05] text-balance">{title}</h1>
        {description && (
          <p className="text-[14px] text-muted-foreground text-balance">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
