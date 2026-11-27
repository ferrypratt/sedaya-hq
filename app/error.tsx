'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Sedaya HQ runtime error:', error);
  }, [error]);

  return (
    <div className="min-h-dvh bg-warm-canvas text-ink-black flex items-center justify-center p-6">
      <div className="max-w-md w-full card-clay p-8 space-y-5">
        <div className="w-10 h-10 rounded-lg bg-ember-surface border border-ember-border flex items-center justify-center text-ember-orange">
          <AlertCircle className="w-5 h-5" strokeWidth={1.5} />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold text-ink-black">
            Terjadi gangguan saat memuat halaman
          </h1>
          <p className="text-sm text-stone-gray leading-relaxed">
            {error.message || 'Komponen gagal dirender. Data lokal Anda tetap aman dan tersimpan.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={reset}
            className="btn-pill-terracotta min-h-11"
          >
            <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
            <span>Muat ulang tampilan</span>
          </button>
          <Link href="/" className="btn-pill-ghost min-h-11">
            <Home className="w-4 h-4" strokeWidth={1.5} />
            <span>Kembali ke ikhtisar</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
