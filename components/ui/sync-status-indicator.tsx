'use client';

import { useSyncStatus } from '@/lib/storage/persistence';
import { RefreshCw, AlertCircle } from 'lucide-react';

export function SyncStatusIndicator({ compact = false }: { compact?: boolean }) {
  const { status } = useSyncStatus();

  if (compact) {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-warm-cream border border-sand-border text-xs font-medium text-stone-gray"
        title="Status sinkronisasi penyimpanan cloud"
      >
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            status === 'synced'
              ? 'bg-forest'
              : status === 'syncing'
              ? 'bg-ember-orange'
              : 'bg-ash-gray'
          }`}
        />
        <span className="hidden sm:inline">
          {status === 'synced'
            ? 'Tersinkron'
            : status === 'syncing'
            ? 'Menyinkronkan'
            : 'Lokal'}
        </span>
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-warm-cream border border-sand-border text-xs font-medium text-stone-gray select-none"
      title="Data tersimpan otomatis di perangkat dan disinkronkan ke cloud Supabase"
    >
      {status === 'synced' && (
        <>
          <span className="w-1.5 h-1.5 rounded-full bg-forest shrink-0" />
          <span className="text-ink-black">Tersinkron</span>
        </>
      )}

      {status === 'syncing' && (
        <>
          <RefreshCw className="w-3.5 h-3.5 animate-spin text-ember-orange shrink-0" strokeWidth={1.5} />
          <span className="text-ember-orange">Menyinkronkan</span>
        </>
      )}

      {(status === 'offline' || status === 'local') && (
        <>
          <AlertCircle className="w-3.5 h-3.5 text-stone-gray shrink-0" strokeWidth={1.5} />
          <span>Tersimpan lokal</span>
        </>
      )}
    </div>
  );
}
