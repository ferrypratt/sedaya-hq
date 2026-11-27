'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarCheck,
  Building2,
  CalendarDays,
  Menu,
  X,
  Target,
  FileSpreadsheet,
  Share2,
  CalendarClock,
  HelpCircle,
  Users,
  Megaphone,
  UploadCloud,
  FileText,
  Settings,
  LogOut,
  PenTool,
  Palette,
  Tag,
  BookOpen,
  UserCheck,
  Compass,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { SyncStatusIndicator } from '@/components/ui/sync-status-indicator';

export function MobileNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleLogout = async () => {
    document.cookie = 'sedaya_demo=; path=/; max-age=0; SameSite=Lax';
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/content' && pathname.startsWith('/content/studio')) return false;
    return pathname.startsWith(href);
  };

  const navItems = [
    { label: 'Ikhtisar', href: '/', icon: LayoutDashboard },
    { label: 'Proyek & unit', href: '/projects', icon: Building2 },
    { label: 'Prospek & KPR', href: '/leads', icon: UserCheck },
    { label: 'Aktivitas harian', href: '/activities', icon: CalendarCheck },
    { label: 'Kalender konten', href: '/content', icon: CalendarDays },
    { label: 'Marketing studio', href: '/content/studio', icon: PenTool },
    { label: 'Kampanye promo', href: '/campaigns', icon: Tag },
    { label: 'Riset kompetitor', href: '/research', icon: Compass },
    { label: 'Brand hub & aset', href: '/brand-hub', icon: Palette },
    { label: 'E-Katalog publik', href: '/katalog', icon: BookOpen },
    { label: 'Kanal digital', href: '/channels', icon: Share2 },
    { label: 'Rencana marketing', href: '/plans', icon: Target },
    { label: 'Evaluasi kinerja', href: '/evaluations', icon: FileSpreadsheet },
    { label: 'Event & pameran', href: '/offline/events', icon: CalendarClock },
    { label: 'Dukungan sales', href: '/offline/sales-support', icon: HelpCircle },
    { label: 'Sosialisasi', href: '/offline/sosialisasi', icon: Users },
    { label: 'Materi & baliho', href: '/offline/props', icon: Megaphone },
    { label: 'Import data', href: '/import', icon: UploadCloud },
    { label: 'Laporan PDF', href: '/reports', icon: FileText },
    { label: 'Pengaturan', href: '/settings', icon: Settings },
  ];

  return (
    <div className="md:hidden">
      {/* Top Mobile Bar (56px height) */}
      <header className="sticky top-0 z-40 bg-paper-white border-b border-sand-border px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 min-h-11">
          <div className="w-8 h-8 rounded-lg bg-warm-cream border border-sand-border flex items-center justify-center p-1 text-ink-black shrink-0">
            <SedayaLogo className="w-full h-full" />
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight text-ink-black block leading-none">
              Sedaya HQ
            </span>
            <span className="text-xs text-ash-gray block mt-0.5 leading-none">
              Marketing & Riset
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <SyncStatusIndicator compact />
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="min-h-11 px-3 inline-flex items-center gap-1.5 rounded-lg border border-sand-border text-xs font-medium text-ink-black bg-warm-cream hover:border-sand-hover transition-colors"
          >
            {isOpen ? (
              <X className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            )}
            <span>{isOpen ? 'Tutup' : 'Menu'}</span>
          </button>
        </div>
      </header>

      {/* Slide-out Full Menu Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi lengkap"
          className="fixed inset-0 top-14 z-50 bg-paper-white flex flex-col justify-between overflow-y-auto overscroll-contain p-4 pb-28"
        >
          <div className="space-y-1">
            <p className="px-3 py-2 text-xs font-medium text-ash-gray">
              Semua modul operasional
            </p>
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3 min-h-11 rounded-lg text-sm transition-colors border ${
                    active
                      ? 'bg-warm-cream text-ink-black border-sand-border font-medium'
                      : 'text-stone-gray border-transparent hover:text-ink-black hover:bg-warm-cream'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${active ? 'text-terracotta' : 'text-ash-gray'}`}
                    strokeWidth={1.5}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-6 border-t border-sand-border mt-6">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                handleLogout();
              }}
              className="w-full min-h-11 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-ember-border bg-ember-surface text-ember-orange font-medium text-sm hover:opacity-90 transition-opacity"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
              <span>Keluar akun</span>
            </button>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Dock (5 primary destinations, 48px+ touch target, safe area) */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed bottom-0 left-0 right-0 z-40 bg-paper-white border-t border-sand-border grid grid-cols-5 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
      >
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 min-h-12 rounded-lg text-xs transition-colors ${
            pathname === '/'
              ? 'text-terracotta font-medium bg-terracotta-surface'
              : 'text-stone-gray'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" strokeWidth={1.5} />
          <span>Ikhtisar</span>
        </Link>
        <Link
          href="/projects"
          onClick={() => setIsOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 min-h-12 rounded-lg text-xs transition-colors ${
            isActive('/projects')
              ? 'text-terracotta font-medium bg-terracotta-surface'
              : 'text-stone-gray'
          }`}
        >
          <Building2 className="w-4 h-4" strokeWidth={1.5} />
          <span>Proyek</span>
        </Link>
        <Link
          href="/leads"
          onClick={() => setIsOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 min-h-12 rounded-lg text-xs transition-colors ${
            isActive('/leads')
              ? 'text-terracotta font-medium bg-terracotta-surface'
              : 'text-stone-gray'
          }`}
        >
          <UserCheck className="w-4 h-4" strokeWidth={1.5} />
          <span>Prospek</span>
        </Link>
        <Link
          href="/activities"
          onClick={() => setIsOpen(false)}
          className={`flex flex-col items-center justify-center gap-1 min-h-12 rounded-lg text-xs transition-colors ${
            isActive('/activities')
              ? 'text-terracotta font-medium bg-terracotta-surface'
              : 'text-stone-gray'
          }`}
        >
          <CalendarCheck className="w-4 h-4" strokeWidth={1.5} />
          <span>Aktivitas</span>
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className={`flex flex-col items-center justify-center gap-1 min-h-12 rounded-lg text-xs transition-colors ${
            isOpen
              ? 'text-terracotta font-medium bg-terracotta-surface'
              : 'text-stone-gray'
          }`}
        >
          <Menu className="w-4 h-4" strokeWidth={1.5} />
          <span>Menu</span>
        </button>
      </nav>
    </div>
  );
}
