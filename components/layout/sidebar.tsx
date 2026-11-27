'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarCheck,
  Building2,
  CalendarDays,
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
  PanelLeftClose,
  PanelLeftOpen,
  UserCheck,
  Compass,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { Profile } from '@/lib/types/database';
import { INITIAL_PROJECTS } from '@/lib/data/seed-data';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { usePersistentState } from '@/lib/storage/persistence';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  badge?: string;
}

const mainNav: NavItem[] = [
  { label: 'Ikhtisar', href: '/', icon: LayoutDashboard },
  {
    label: 'Proyek & unit',
    href: '/projects',
    icon: Building2,
    badge: String(INITIAL_PROJECTS.length),
  },
  { label: 'Prospek & KPR', href: '/leads', icon: UserCheck },
  { label: 'Aktivitas harian', href: '/activities', icon: CalendarCheck },
  { label: 'Kalender konten', href: '/content', icon: CalendarDays },
  { label: 'Kanal digital', href: '/channels', icon: Share2 },
  { label: 'Rencana marketing', href: '/plans', icon: Target },
  { label: 'Evaluasi kinerja', href: '/evaluations', icon: FileSpreadsheet },
];

const brandingNav: NavItem[] = [
  { label: 'Marketing studio', href: '/content/studio', icon: PenTool },
  { label: 'Kampanye promo', href: '/campaigns', icon: Tag },
  { label: 'Riset kompetitor', href: '/research', icon: Compass },
  { label: 'Brand hub & aset', href: '/brand-hub', icon: Palette },
  { label: 'E-Katalog publik', href: '/katalog', icon: BookOpen },
];

const offlineNav: NavItem[] = [
  { label: 'Event & pameran', href: '/offline/events', icon: CalendarClock },
  { label: 'Dukungan sales', href: '/offline/sales-support', icon: HelpCircle },
  { label: 'Sosialisasi', href: '/offline/sosialisasi', icon: Users },
  { label: 'Materi & baliho', href: '/offline/props', icon: Megaphone },
];

const systemNav: NavItem[] = [
  { label: 'Import data', href: '/import', icon: UploadCloud },
  { label: 'Laporan PDF', href: '/reports', icon: FileText },
  { label: 'Pengaturan', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isCollapsed, setIsCollapsed] = usePersistentState<boolean>(
    'sedaya_sidebar_collapsed',
    false
  );
  const supabase = createClient();

  useEffect(() => {
    async function fetchUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (data) {
          setProfile(data as Profile);
        } else {
          setProfile({
            id: user.id,
            full_name:
              user.user_metadata?.full_name ||
              user.email?.split('@')[0] ||
              'Petugas Operasional',
            role: 'leader',
            position: 'Marketing Operations',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      }
    }
    fetchUser();
  }, [supabase]);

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

  const renderSection = (title: string, items: NavItem[], isFirst = false) => {
    if (isCollapsed) {
      return (
        <div className={isFirst ? '' : 'pt-2 mt-2 border-t border-sand-border'}>
          <nav className="space-y-1" aria-label={title}>
            {items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative flex items-center justify-center w-11 h-11 mx-auto rounded-lg transition-colors border ${
                    active
                      ? 'bg-paper-white text-ink-black border-sand-hover font-medium'
                      : 'bg-transparent text-stone-gray border-transparent hover:text-ink-black hover:bg-paper-white/70'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-terracotta' : 'text-stone-gray group-hover:text-ink-black'
                    }`}
                    strokeWidth={1.5}
                  />
                  <span className="sr-only">{item.label}</span>
                  <span
                    role="tooltip"
                    className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity absolute left-13 z-50 whitespace-nowrap rounded-md bg-ink-black text-paper-white px-2.5 py-1 text-xs font-medium"
                  >
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      );
    }

    return (
      <div className={isFirst ? '' : 'pt-6'}>
        <div className="px-3 mb-2 text-xs font-medium text-ash-gray">
          {title}
        </div>
        <nav className="space-y-0.5" aria-label={title}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group flex items-center justify-between px-3 h-9 rounded-lg text-[13px] transition-colors border ${
                  active
                    ? 'bg-paper-white text-ink-black border-sand-border font-medium'
                    : 'bg-transparent text-stone-gray border-transparent hover:text-ink-black hover:bg-paper-white/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-4 h-4 flex items-center justify-center shrink-0">
                    <Icon
                      className={`w-4 h-4 ${
                        active
                          ? 'text-terracotta'
                          : 'text-ash-gray group-hover:text-ink-black'
                      }`}
                      strokeWidth={1.5}
                    />
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="metric-mono text-xs text-ash-gray">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    );
  };

  return (
    <aside
      className={`shrink-0 bg-warm-cream border-r border-sand-border h-dvh sticky top-0 hidden md:flex flex-col justify-between select-none ${
        isCollapsed ? 'w-[68px]' : 'w-64'
      }`}
    >
      <div className="flex flex-col flex-1 overflow-y-auto overscroll-contain">
        {/* Brand Identity Header & Collapse Toggle */}
        <div
          className={`h-14 border-b border-sand-border flex items-center shrink-0 bg-warm-cream ${
            isCollapsed ? 'px-2 justify-center' : 'px-4 justify-between'
          }`}
        >
          {isCollapsed ? (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              aria-expanded={false}
              aria-label="Perluas menu navigasi"
              className="w-11 h-11 rounded-lg bg-paper-white border border-sand-border flex items-center justify-center p-1.5 text-ink-black hover:border-sand-hover transition-colors"
            >
              <SedayaLogo className="w-5 h-5" />
            </button>
          ) : (
            <>
              <Link href="/" className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-paper-white border border-sand-border flex items-center justify-center p-1 text-ink-black shrink-0">
                  <SedayaLogo className="w-full h-full" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-sm tracking-tight block text-ink-black leading-none truncate">
                    Sedaya HQ
                  </span>
                  <span className="text-xs text-ash-gray block mt-1 leading-none truncate">
                    Marketing & Riset
                  </span>
                </div>
              </Link>
              <button
                type="button"
                onClick={() => setIsCollapsed(true)}
                aria-expanded={true}
                aria-label="Ciutkan menu navigasi"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-stone-gray hover:text-ink-black hover:bg-paper-white transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>

        {/* Navigation Groups */}
        <div className={`py-4 ${isCollapsed ? 'px-2' : 'px-3'}`}>
          {renderSection('Operasional utama', mainNav, true)}
          {renderSection('Branding & riset', brandingNav)}
          {renderSection('Marketing lapangan', offlineNav)}
          {renderSection('Sistem & laporan', systemNav)}
        </div>
      </div>

      {/* User Footer Profile */}
      <div
        className={`border-t border-sand-border bg-warm-cream shrink-0 ${
          isCollapsed ? 'p-2' : 'p-3'
        }`}
      >
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              aria-expanded={false}
              aria-label="Buka rail menu"
              className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-stone-gray hover:text-ink-black hover:bg-paper-white transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar akun"
              className="w-11 h-11 inline-flex items-center justify-center rounded-lg text-stone-gray hover:text-ember-orange hover:bg-ember-surface transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <div className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-md bg-warm-cream border border-sand-border text-ink-black font-semibold text-xs flex items-center justify-center shrink-0">
                {profile?.full_name ? profile.full_name[0].toUpperCase() : 'S'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink-black truncate">
                  {profile?.full_name || 'Tim Sedaya'}
                </p>
                <p className="text-xs text-ash-gray truncate">
                  {profile?.position ||
                    (profile?.role === 'leader' ? 'Leader / SPV' : 'Officer')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar akun"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-stone-gray hover:text-ember-orange hover:bg-ember-surface transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
