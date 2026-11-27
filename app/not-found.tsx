import Link from 'next/link';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-warm-canvas text-ink-black flex items-center justify-center p-6">
      <div className="max-w-md w-full card-clay p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-warm-cream border border-sand-border flex items-center justify-center p-1 text-ink-black">
            <SedayaLogo className="w-full h-full" />
          </div>
          <span className="metric-mono text-xs text-ash-gray">Galat 404</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-ink-black">
            Halaman tidak ditemukan
          </h1>
          <p className="text-sm text-stone-gray leading-relaxed">
            Alamat yang Anda buka tidak terdaftar atau sudah dipindahkan ke rute proyek terbaru di Sedaya HQ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <Link href="/" className="btn-pill-terracotta min-h-11">
            <Home className="w-4 h-4" strokeWidth={1.5} />
            <span>Kembali ke ikhtisar</span>
          </Link>
          <Link href="/projects" className="btn-pill-ghost min-h-11">
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
            <span>Lihat daftar proyek</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
