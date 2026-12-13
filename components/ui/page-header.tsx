import React from 'react';

interface PageHeaderProps {
  section?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  actions,
  meta,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-sand-border">
      <div className="min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display text-2xl sm:text-[30px] font-bold text-ink-black tracking-tight leading-[1.15]">
            {title}
          </h1>
          {meta && (
            <span className="text-xs text-stone-gray font-medium">
              {meta}
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm text-stone-gray max-w-[68ch] leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </header>
  );
}
