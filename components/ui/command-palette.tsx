'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Plus,
  Building2,
  CalendarCheck,
  CalendarDays,
  Target,
  FileSpreadsheet,
  Share2,
  FileText,
  Settings,
  Tag,
  ExternalLink,
  PenTool,
  LayoutDashboard,
  UserCheck,
  Compass,
  Palette,
  BookOpen,
} from 'lucide-react';
import { INITIAL_PROJECTS, INITIAL_ACTIVITIES } from '@/lib/data/seed-data';
import { INITIAL_CONTENT_ITEMS } from '@/lib/data/seed-plans-content';
import { INITIAL_CAMPAIGNS } from '@/lib/data/seed-campaigns';
import { usePersistentState, STORAGE_KEYS } from '@/lib/storage/persistence';
import { DailyActivity, ContentItem, Campaign, LeadRecord } from '@/lib/types/database';

interface PaletteItem {
  id: string;
  category: 'Aksi cepat' | 'Navigasi' | 'Proyek' | 'Aktivitas live' | 'Kampanye & konten' | 'Prospek live';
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
  const [campaigns] = usePersistentState<Campaign[]>(
    STORAGE_KEYS.CAMPAIGNS,
    INITIAL_CAMPAIGNS
  );
  const [leads] = usePersistentState<LeadRecord[]>(STORAGE_KEYS.LEADS, []);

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
        id: 'act-new-activity',
        category: 'Aksi cepat',
        title: 'Catat aktivitas harian baru',
        subtitle: 'Buka formulir pencatatan tugas operasional',
        icon: Plus,
        href: '/activities',
      },
      {
        id: 'act-new-lead',
        category: 'Aksi cepat',
        title: 'Tambah prospek & pantau berkas KPR',
        subtitle: 'Catat lead masuk, jadwal survey, dan checklist bank FLPP',
        icon: UserCheck,
        href: '/leads',
      },
      {
        id: 'act-new-sale',
        category: 'Aksi cepat',
        title: 'Catat penjualan atau ubah status kavling',
        subtitle: 'Update booking, SP3K, akad, atau cash keras proyek',
        icon: Tag,
        href: '/projects',
      },
      {
        id: 'act-marketing-studio',
        category: 'Aksi cepat',
        title: 'Buka marketing studio',
        subtitle: 'Buat naskah Reels/TikTok, copy Carousel, dan teks iklan',
        icon: PenTool,
        href: '/content/studio',
      },
      {
        id: 'act-public-katalog',
        category: 'Aksi cepat',
        title: 'Buka E-Katalog properti publik',
        subtitle: 'Katalog rumah subsidi & kalkulator KPR siap kirim WA',
        icon: BookOpen,
        href: '/katalog',
      },
      {
        id: 'act-public-portal',
        category: 'Aksi cepat',
        title: 'Buka portal eksekutif publik',
        subtitle: 'Ringkasan stok & aktivitas tanpa login untuk direksi',
        icon: ExternalLink,
        href: '/public',
      },
      {
        id: 'act-reports-pdf',
        category: 'Aksi cepat',
        title: 'Cetak laporan PDF resmi A4',
        subtitle: 'Generator dokumen rekapitulasi operasional live',
        icon: FileText,
        href: '/reports',
      },

      // Navigasi
      {
        id: 'nav-dashboard',
        category: 'Navigasi',
        title: 'Ikhtisar operasional',
        subtitle: 'Pusat pantauan stok, aktivitas PIC, dan kanal',
        icon: LayoutDashboard,
        href: '/',
      },
      {
        id: 'nav-projects',
        category: 'Navigasi',
        title: 'Proyek & rekonsiliasi unit',
        subtitle: 'Status unit, matriks kavling, dan CozyKOS',
        icon: Building2,
        href: '/projects',
      },
      {
        id: 'nav-leads',
        category: 'Navigasi',
        title: 'Prospek & pemberkasan KPR',
        subtitle: 'Pipeline prospek CRO dan checklist dokumen bank',
        icon: UserCheck,
        href: '/leads',
      },
      {
        id: 'nav-research',
        category: 'Navigasi',
        title: 'Riset kompetitor & pasar',
        subtitle: 'Perbandingan harga, promo, dan spesifikasi kompetitor',
        icon: Compass,
        href: '/research',
      },
      {
        id: 'nav-campaigns',
        category: 'Navigasi',
        title: 'Kampanye promo & link WA tracking',
        subtitle: 'Anggaran promo, aset kreatif, dan pembuat UTM',
        icon: Tag,
        href: '/campaigns',
      },
      {
        id: 'nav-brand-hub',
        category: 'Navigasi',
        title: 'Brand hub & aset identitas',
        subtitle: 'Logo, palet warna AA, tipografi, dan USP proyek',
        icon: Palette,
        href: '/brand-hub',
      },
      {
        id: 'nav-activities',
        category: 'Navigasi',
        title: 'Aktivitas harian tim',
        subtitle: 'Daftar eksekusi harian Ferry & Ziyad',
        icon: CalendarCheck,
        href: '/activities',
      },
      {
        id: 'nav-content',
        category: 'Navigasi',
        title: 'Kalender konten',
        subtitle: 'Jadwal produksi dan publikasi media sosial',
        icon: CalendarDays,
        href: '/content',
      },
      {
        id: 'nav-plans',
        category: 'Navigasi',
        title: 'Rencana marketing & KPI',
        subtitle: 'Matriks program mingguan dan bulanan',
        icon: Target,
        href: '/plans',
      },
      {
        id: 'nav-evaluations',
        category: 'Navigasi',
        title: 'Evaluasi kinerja tim',
        subtitle: 'Retrospektif dan rasio penyelesaian live',
        icon: FileSpreadsheet,
        href: '/evaluations',
      },
      {
        id: 'nav-channels',
        category: 'Navigasi',
        title: 'Kanal digital',
        subtitle: 'Instagram, TikTok, Website, Google Maps, YouTube',
        icon: Share2,
        href: '/channels',
      },
      {
        id: 'nav-settings',
        category: 'Navigasi',
        title: 'Pengaturan & master data',
        subtitle: 'Kelola PIC, proyek, saluran, target, dan audit log',
        icon: Settings,
        href: '/settings',
      },
    ];

    // Real projects dynamically derived from INITIAL_PROJECTS (zero stale counts / zero 404 slugs)
    const projectItems: PaletteItem[] = INITIAL_PROJECTS.map((proj) => ({
      id: `proj-${proj.slug}`,
      category: 'Proyek',
      title: proj.name,
      subtitle: `${proj.total_units} ${proj.unit_label} • ${proj.location}`,
      icon: Building2,
      href: `/projects/${proj.slug}`,
    }));

    // Live cross-module items searchable when typing
    const liveActivityItems: PaletteItem[] = activities.slice(0, 12).map((act) => ({
      id: `live-act-${act.id}`,
      category: 'Aktivitas live',
      title: act.title,
      subtitle: `${act.activity_date} • ${act.pic?.full_name || 'PIC'} • ${act.status}`,
      icon: CalendarCheck,
      href: '/activities',
    }));

    const liveCampaignItems: PaletteItem[] = campaigns.slice(0, 8).map((camp) => ({
      id: `live-camp-${camp.id}`,
      category: 'Kampanye & konten',
      title: camp.title,
      subtitle: `Kampanye • ${camp.period_start} s/d ${camp.period_end}`,
      icon: Tag,
      href: '/campaigns',
    }));

    const liveContentItems: PaletteItem[] = contentItems.slice(0, 8).map((item) => ({
      id: `live-content-${item.id}`,
      category: 'Kampanye & konten',
      title: item.title,
      subtitle: `Konten ${item.format} • ${item.publish_date}`,
      icon: CalendarDays,
      href: '/content',
    }));

    const liveLeadItems: PaletteItem[] = leads.slice(0, 10).map((lead) => ({
      id: `live-lead-${lead.id}`,
      category: 'Prospek live',
      title: `${lead.full_name} (${lead.phone})`,
      subtitle: `Stage: ${lead.stage} • CRO: ${lead.cro_name}`,
      icon: UserCheck,
      href: '/leads',
    }));

    return [
      ...baseItems,
      ...projectItems,
      ...liveLeadItems,
      ...liveActivityItems,
      ...liveCampaignItems,
      ...liveContentItems,
    ];
  }, [activities, campaigns, contentItems, leads]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show concise default set (actions + nav + projects) without flooding with raw records
      return items.filter(
        (item) =>
          item.category === 'Aksi cepat' ||
          item.category === 'Navigasi' ||
          item.category === 'Proyek'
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
        {/* Search Input Bar */}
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
            placeholder="Cari menu, proyek, aktivitas, atau nama prospek"
            aria-label="Cari menu, proyek, aktivitas, atau nama prospek"
            className="w-full bg-transparent text-sm text-ink-black placeholder:text-ash-gray focus-visible:outline-2 focus-visible:outline-terracotta rounded"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded bg-paper-white border border-sand-border text-xs metric-mono text-ash-gray">
            ESC
          </kbd>
        </div>

        {/* Results List */}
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

        {/* Footer shortcuts */}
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
