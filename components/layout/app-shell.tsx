'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar';
import { MobileNav } from './mobile-nav';
import { Plus, Search } from 'lucide-react';
import { SyncStatusIndicator } from '@/components/ui/sync-status-indicator';
import { CommandPalette, openCommandPalette } from '@/components/ui/command-palette';

const emptySubscribe = () => () => {};

const ROUTE_LABELS: Record<string, { group: string; label: string }> = {
  '/': { group: 'Operasional', label: 'Ikhtisar portofolio' },
  '/activities': { group: 'Operasional', label: 'Aktivitas harian' },
  '/projects': { group: 'Operasional', label: 'Proyek & rekonsiliasi unit' },
  '/leads': { group: 'Operasional', label: 'Prospek & pemberkasan KPR' },
  '/plans': { group: 'Operasional', label: 'Rencana marketing' },
  '/evaluations': { group: 'Operasional', label: 'Evaluasi kinerja' },
  '/content': { group: 'Operasional', label: 'Kalender konten' },
  '/content/studio': { group: 'Branding & riset', label: 'Marketing studio' },
  '/campaigns': { group: 'Branding & riset', label: 'Kampanye promo' },
  '/research': { group: 'Branding & riset', label: 'Riset kompetitor' },
  '/brand-hub': { group: 'Branding & riset', label: 'Brand hub & aset' },
  '/channels': { group: 'Operasional', label: 'Kanal digital' },
  '/offline/events': { group: 'Marketing lapangan', label: 'Event & pameran' },
  '/offline/sales-support': { group: 'Marketing lapangan', label: 'Dukungan sales' },
  '/offline/sosialisasi': { group: 'Marketing lapangan', label: 'Sosialisasi' },
  '/offline/props': { group: 'Marketing lapangan', label: 'Materi & baliho' },
  '/import': { group: 'Sistem & laporan', label: 'Import data' },
  '/reports': { group: 'Sistem & laporan', label: 'Laporan PDF' },
  '/settings': { group: 'Sistem & laporan', label: 'Pengaturan & master data' },
};

function resolveRouteMeta(pathname: string) {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith('/projects/')) {
    return { group: 'Proyek & unit', label: 'Detail inventaris & kavling' };
  }
  if (pathname.startsWith('/channels/')) {
    return { group: 'Kanal digital', label: 'Performa kanal' };
  }
  return { group: 'Sedaya HQ', label: 'Workspace operasional' };
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const routeMeta = resolveRouteMeta(pathname);
  const todayFormatted = useSyncExternalStore(
    emptySubscribe,
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date()),
    () => 'Okt 2026'
  );

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-warm-canvas text-ink-black overflow-x-hidden">
      <a href="#main-content" className="skip-to-content">
        Lewati ke konten utama
      </a>

      <Sidebar />
      <MobileNav />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Quiet Top Bar (56px height on 4px grid) */}
        <header className="hidden md:flex items-center justify-between h-14 px-6 lg:px-8 border-b border-sand-border bg-paper-white sticky top-0 z-30">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs min-w-0">
            <span className="text-ash-gray truncate">{routeMeta.group}</span>
            <span aria-hidden="true" className="text-sand-hover">
              /
            </span>
            <span className="font-medium text-ink-black truncate">
              {routeMeta.label}
            </span>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openCommandPalette}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg text-xs font-medium text-stone-gray bg-warm-cream border border-sand-border hover:border-sand-hover hover:text-ink-black transition-colors"
              aria-label="Buka pencarian cepat (Cmd+K)"
            >
              <Search className="w-3.5 h-3.5 text-ash-gray" strokeWidth={1.5} />
              <span>Cari</span>
              <kbd className="metric-mono text-xs bg-paper-white border border-sand-border px-1.5 py-0.5 rounded text-ash-gray">
                ⌘K
              </kbd>
            </button>
            <SyncStatusIndicator />
            <span className="hidden lg:inline-flex items-center metric-mono text-xs text-stone-gray h-9 px-2.5 rounded-lg bg-warm-cream border border-sand-border">
              {todayFormatted}
            </span>
            <Link
              href="/activities"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium bg-terracotta text-paper-white hover:bg-terracotta-hover active:scale-[0.98] transition-[transform,background-color]"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Catat aktivitas</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="flex-1 flex flex-col min-w-0 pb-24 md:pb-12">
          <div className="w-full max-w-[1440px] mx-auto px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette />
    </div>
  );
}
