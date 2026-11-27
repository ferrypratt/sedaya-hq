'use client';

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="card-clay p-10 text-center space-y-3">
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-warm-cream border border-sand-border flex items-center justify-center mx-auto text-stone-gray">
          {icon}
        </div>
      )}
      <h2 className="text-base font-semibold text-ink-black">{title}</h2>
      <p className="text-sm text-stone-gray max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {action && <div className="pt-2 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}

interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = 'Memuat data operasional' }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="card-clay p-8 space-y-4"
    >
      <div className="flex items-center gap-2 text-xs font-medium text-stone-gray">
        <RefreshCw className="w-4 h-4 animate-spin text-ash-gray" strokeWidth={1.5} />
        <span>{label}</span>
      </div>
      <div className="space-y-2.5">
        <div className="h-4 w-1/3 rounded bg-warm-cream" />
        <div className="h-10 w-full rounded-lg bg-warm-cream" />
        <div className="h-10 w-5/6 rounded-lg bg-warm-cream" />
      </div>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Gagal memuat data',
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="p-5 rounded-xl bg-ember-surface border border-ember-border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-ember-orange shrink-0 mt-0.5" strokeWidth={1.5} />
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-ink-black">{title}</h3>
          <p className="text-xs text-stone-gray leading-relaxed">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn-pill-ghost min-h-11 shrink-0 self-start sm:self-center"
        >
          Coba lagi
        </button>
      )}
    </div>
  );
}
