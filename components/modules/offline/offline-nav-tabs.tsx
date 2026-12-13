'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Store, Users, Megaphone } from 'lucide-react';

export function OfflineNavTabs() {
  const pathname = usePathname();

  const tabs = [
    {
      href: '/offline/events',
      label: 'Event',
      icon: Calendar,
      description: 'Agenda event & pameran',
    },
    {
      href: '/offline/props',
      label: 'Alat peraga marketing',
      icon: Megaphone,
      description: 'Banner, spanduk, flyer, baliho',
    },
    {
      href: '/offline/open-booth',
      label: 'Open booth',
      icon: Store,
      description: 'Jadwal booth & leads lapangan',
    },
    {
      href: '/offline/sosialisasi',
      label: 'Sosialisasi',
      icon: Users,
      description: 'Kunjungan instansi & komunitas',
    },
  ];

  return (
    <nav
      aria-label="Sub-modul offline marketing"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-warm-cream border border-sand-border rounded-xl mb-6"
    >
      {tabs.map((tab) => {
        const isActive = pathname.startsWith(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={`px-3 py-2.5 min-h-12 rounded-lg transition-colors text-left flex items-center gap-3 border ${
              isActive
                ? 'bg-paper-white border-sand-hover text-ink-black'
                : 'bg-transparent border-transparent text-stone-gray hover:text-ink-black hover:bg-paper-white/60'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border ${
                isActive
                  ? 'bg-terracotta-surface text-terracotta border-terracotta-border'
                  : 'bg-paper-white text-stone-gray border-sand-border'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <span className="text-xs font-medium block truncate text-ink-black">
                {tab.label}
              </span>
              <span className="text-xs text-ash-gray block truncate">
                {tab.description}
              </span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
