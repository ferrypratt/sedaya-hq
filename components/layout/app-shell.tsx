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
  '/': { group: 'Ringkasan', label: 'Ikhtisar harian' },
  '/channels': { group: 'Digital & konten', label: 'Performa kanal digital' },
  '/content': { group: 'Digital & konten', label: 'Riset, ide & konten harian' },
  '/leads': { group: 'Digital & konten', label: 'Leads tracker digital' },
  '/research': { group: 'Digital & konten', label: 'Riset pasar & kompetitor' },
  '/projects': { group: 'Proyek & NUP', label: 'Siteplan semua proyek' },
  '/nup': { group: 'Proyek & NUP', label: 'Daftar NUP upcoming' },
  '/offline/events': { group: 'Offline marketing', label: 'Event' },
  '/offline/props': { group: 'Offline marketing', label: 'Alat peraga marketing' },
  '/offline/open-booth': { group: 'Offline marketing', label: 'Open booth' },
  '/offline/sosialisasi': { group: 'Offline marketing', label: 'Sosialisasi' },
  '/activities': { group: 'Laporan', label: 'Daily report pekerjaan' },
  '/reports': { group: 'Laporan', label: 'Weekly & monthly report' },
  '/settings': { group: 'Sistem', label: 'Pengaturan master data' },
};

function resolveRouteMeta(pathname: string) {
  if (ROUTE_LABELS[pathname]) return ROUTE_LABELS[pathname];
  if (pathname.startsWith('/projects/')) {
    return { group: 'Siteplan proyek', label: 'Update siteplan & kavling' };
  }
  if (pathname.startsWith('/channels/')) {
    return { group: 'Performa kanal digital', label: 'Detail metrik kanal' };
  }
  return { group: 'Sedaya HQ', label: 'Branding & Marketing' };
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
    () => ''
  );

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-warm-canvas text-ink-black overflow-x-hidden">
      <a href="#main-content" className="skip-to-content">
        Lewati ke konten utama
      </a>

      <Sidebar />
      <MobileNav />

      <div className="flex-1 flex flex-col min-w-0">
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
            {todayFormatted && (
              <span className="hidden lg:inline-flex items-center metric-mono text-xs text-stone-gray h-9 px-2.5 rounded-lg bg-warm-cream border border-sand-border">
                {todayFormatted}
              </span>
            )}
            <Link
              href="/activities"
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg text-xs font-medium bg-terracotta text-paper-white hover:bg-terracotta-hover active:scale-[0.98] transition-[transform,background-color]"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Daily report</span>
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
