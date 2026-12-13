'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  Building2,
  CalendarCheck,
  CalendarDays,
  Share2,
  FileText,
  Settings,
  LayoutDashboard,
  UserCheck,
  Compass,
  ClipboardList,
  Store,
  Megaphone,
  CalendarClock,
  Users,
} from 'lucide-react';
import { INITIAL_PROJECTS, INITIAL_ACTIVITIES } from '@/lib/data/seed-data';
import { INITIAL_CONTENT_ITEMS } from '@/lib/data/seed-plans-content';
import { usePersistentState, STORAGE_KEYS } from '@/lib/storage/persistence';
import { DailyActivity, ContentItem, LeadRecord, NupRecord } from '@/lib/types/database';

interface PaletteItem {
  id: string;
  category:
    | 'Aksi cepat'
    | 'Navigasi'
    | 'Siteplan proyek'
    | 'Daily report'
    | 'Konten harian'
    | 'Leads live'
    | 'NUP live';
  title: string;
  subtitle?: string;
  icon: typeof Search;
  href?: string;
  onSelect?: () => void;
}

export function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [activities] = usePersistentState<DailyActivity[]>(
    STORAGE_KEYS.ACTIVITIES,
    INITIAL_ACTIVITIES
  );
  const [contentItems] = usePersistentState<ContentItem[]>(
    STORAGE_KEYS.CONTENT_ITEMS,
    INITIAL_CONTENT_ITEMS
  );
  const [leads] = usePersistentState<LeadRecord[]>(STORAGE_KEYS.LEADS, []);
  const [nupRecords] = usePersistentState<NupRecord[]>(STORAGE_KEYS.NUP_RECORDS, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    const handleCustomOpen = () => {
      setIsOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('sedaya_open_command_palette', handleCustomOpen);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('sedaya_open_command_palette', handleCustomOpen);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  const items = useMemo<PaletteItem[]>(() => {
    const baseItems: PaletteItem[] = [
      // Aksi cepat
      {
        id: 'act-daily-report',
        category: 'Aksi cepat',
        title: 'Catat Daily Report pekerjaan',
        subtitle: 'Input tugas harian & salin format ke WhatsApp grup Daily Report',
        icon: Plus,
        href: '/activities',
      },
      {
        id: 'act-nup',
        category: 'Aksi cepat',
        title: 'Tambah pendaftar NUP (Grand Sevilla Tahap II & III)',
        subtitle: 'Catat nomor urut pemesanan & status verifikasi',
        icon: ClipboardList,
        href: '/nup',
      },
      {
        id: 'act-new-lead',
        category: 'Aksi cepat',
        title: 'Catat leads baru dari kanal digital',
        subtitle: 'Atribusi spesifik akun IG, TikTok, Website, GMB, atau YouTube',
        icon: UserCheck,
        href: '/leads',
      },
      {
        id: 'act-siteplan',
        category: 'Aksi cepat',
        title: 'Update siteplan & status kavling',
        subtitle: 'Perbarui ketersediaan unit semua proyek & CozyKOS',
        icon: Building2,
        href: '/projects',
      },
      {
        id: 'act-reports-pdf',
        category: 'Aksi cepat',
        title: 'Cetak Weekly & Monthly Report PDF',
        subtitle: 'Laporan resmi bergaya agency (#a03033) siap kirim manajemen',
        icon: FileText,
        href: '/reports',
      },

      // Navigasi
      {
        id: 'nav-dashboard',
        category: 'Navigasi',
        title: 'Ikhtisar harian',
        subtitle: 'Ringkasan 9 workflow Branding & Marketing',
        icon: LayoutDashboard,
        href: '/',
      },
      {
        id: 'nav-channels',
        category: 'Navigasi',
        title: 'Performa kanal digital',
        subtitle: 'Instagram, TikTok, YouTube, Google Maps, Website',
        icon: Share2,
        href: '/channels',
      },
      {
        id: 'nav-content',
        category: 'Navigasi',
        title: 'Konten harian (Riset, Ide & Eksekusi)',
        subtitle: 'Bank ide, produksi konten, dan kalender tayang seluruh proyek',
        icon: CalendarDays,
        href: '/content',
      },
      {
        id: 'nav-leads',
        category: 'Navigasi',
        title: 'Leads tracker',
        subtitle: 'Pantauan leads digital & pipeline follow up',
        icon: UserCheck,
        href: '/leads',
      },
      {
        id: 'nav-research',
        category: 'Navigasi',
        title: 'Riset pasar',
        subtitle: 'Pemetaan kompetitor & catatan insight pasar',
        icon: Compass,
        href: '/research',
      },
      {
        id: 'nav-projects',
        category: 'Navigasi',
        title: 'Siteplan proyek',
        subtitle: 'Update siteplan & matriks kavling seluruh proyek',
        icon: Building2,
        href: '/projects',
      },
      {
        id: 'nav-nup',
        category: 'Navigasi',
        title: 'Daftar NUP upcoming',
        subtitle: 'Grand Sevilla Tahap II & Tahap III',
        icon: ClipboardList,
        href: '/nup',
      },
      {
        id: 'nav-offline-events',
        category: 'Navigasi',
        title: 'Offline: Event',
        subtitle: 'Agenda event & pameran proyek',
        icon: CalendarClock,
        href: '/offline/events',
      },
      {
        id: 'nav-offline-props',
        category: 'Navigasi',
        title: 'Offline: Alat peraga marketing',
        subtitle: 'Banner, spanduk, flyer, brosur, dan baliho',
        icon: Megaphone,
        href: '/offline/props',
      },
      {
        id: 'nav-offline-booth',
        category: 'Navigasi',
        title: 'Offline: Open booth',
        subtitle: 'Jadwal jaga booth, pengunjung, dan leads lapangan',
        icon: Store,
        href: '/offline/open-booth',
      },
      {
        id: 'nav-offline-sosialisasi',
        category: 'Navigasi',
        title: 'Offline: Sosialisasi',
        subtitle: 'Kunjungan instansi, pabrik, dan komunitas',
        icon: Users,
        href: '/offline/sosialisasi',
      },
      {
        id: 'nav-activities',
        category: 'Navigasi',
        title: 'Daily report pekerjaan',
        subtitle: 'Log harian & salin ringkasan WhatsApp grup Daily Report',
        icon: CalendarCheck,
        href: '/activities',
      },
      {
        id: 'nav-settings',
        category: 'Navigasi',
        title: 'Pengaturan',
        subtitle: 'Kelola daftar PIC, proyek, kanal, dan audit log',
        icon: Settings,
        href: '/settings',
      },
    ];

    const projectItems: PaletteItem[] = INITIAL_PROJECTS.map((proj) => ({
      id: `proj-${proj.slug}`,
      category: 'Siteplan proyek',
      title: proj.name,
      subtitle: `${proj.total_units > 0 ? `${proj.total_units} ${proj.unit_label}` : 'Upcoming'} • ${proj.location}`,
      icon: Building2,
      href: `/projects/${proj.slug}`,
    }));

    const liveActivityItems: PaletteItem[] = activities.slice(0, 10).map((act) => ({
      id: `live-act-${act.id}`,
      category: 'Daily report',
      title: act.title,
      subtitle: `${act.activity_date} • ${act.pic?.full_name || 'PIC'} • ${act.status}`,
      icon: CalendarCheck,
      href: '/activities',
    }));

    const liveContentItems: PaletteItem[] = contentItems.slice(0, 8).map((item) => ({
      id: `live-content-${item.id}`,
      category: 'Konten harian',
      title: item.title,
      subtitle: `Konten ${item.format} • ${item.publish_date}`,
      icon: CalendarDays,
      href: '/content',
    }));

    const liveLeadItems: PaletteItem[] = leads.slice(0, 10).map((lead) => ({
      id: `live-lead-${lead.id}`,
      category: 'Leads live',
      title: `${lead.full_name} (${lead.phone})`,
      subtitle: `Stage: ${lead.stage} • ${lead.channel_label || lead.source}`,
      icon: UserCheck,
      href: '/leads',
    }));

    const liveNupItems: PaletteItem[] = nupRecords.slice(0, 10).map((nup) => ({
      id: `live-nup-${nup.id}`,
      category: 'NUP live',
      title: `${nup.nup_number} - ${nup.buyer_name}`,
      subtitle: `${nup.phone} • Status: ${nup.status}`,
      icon: ClipboardList,
      href: '/nup',
    }));

    return [
      ...baseItems,
      ...projectItems,
      ...liveNupItems,
      ...liveLeadItems,
      ...liveActivityItems,
      ...liveContentItems,
    ];
  }, [activities, contentItems, leads, nupRecords]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items.filter(
        (item) =>
          item.category === 'Aksi cepat' ||
          item.category === 'Navigasi' ||
          item.category === 'Siteplan proyek'
      );
    }
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  const handleSelect = (item: PaletteItem) => {
    setIsOpen(false);
    if (item.onSelect) {
      item.onSelect();
    } else if (item.href) {
      router.push(item.href);
    }
  };

  const handleKeyDownList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev === 0 ? Math.max(0, filteredItems.length - 1) : prev - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        handleSelect(filteredItems[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat dan navigasi"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-20 px-4 bg-ink-black/45"
      onClick={() => setIsOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-paper-white rounded-2xl border border-sand-border shadow-[0_12px_32px_rgba(24,23,21,0.14)] overflow-hidden flex flex-col max-h-[75dvh]"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDownList}
      >
        <div className="flex items-center gap-3 px-4 h-14 border-b border-sand-border bg-warm-cream">
          <Search className="w-4 h-4 text-ash-gray shrink-0" strokeWidth={1.5} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Cari menu, proyek, NUP, konten, atau nama lead"
            aria-label="Cari menu, proyek, NUP, konten, atau nama lead"
            className="w-full bg-transparent text-sm text-ink-black placeholder:text-ash-gray focus-visible:outline-2 focus-visible:outline-terracotta rounded"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-paper-white border border-sand-border text-xs metric-mono text-ash-gray">
            ESC
          </kbd>
        </div>

        <div className="overflow-y-auto p-2 space-y-0.5">
          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-sm text-stone-gray">
              Tidak ada hasil yang cocok dengan &quot;{query}&quot;
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 min-h-11 rounded-lg text-left transition-colors ${
                    isSelected
                      ? 'bg-warm-cream text-ink-black'
                      : 'text-ink-black hover:bg-warm-cream/60'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-md border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? 'border-terracotta-border bg-terracotta-surface text-terracotta'
                          : 'border-sand-border bg-warm-cream text-stone-gray'
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={1.5} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-medium block truncate">
                        {item.title}
                      </span>
                      {item.subtitle && (
                        <span className="text-xs text-stone-gray block truncate">
                          {item.subtitle}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 ml-3 text-xs text-ash-gray px-2 py-0.5 rounded bg-paper-white border border-sand-border">
                    {item.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-warm-cream border-t border-sand-border flex items-center justify-between text-xs text-ash-gray">
          <span>Gunakan panah atas/bawah dan Enter untuk memilih</span>
          <span className="hidden sm:inline metric-mono">⌘K / Ctrl+K</span>
        </div>
      </div>
    </div>
  );
}

export function openCommandPalette() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sedaya_open_command_palette'));
  }
}
