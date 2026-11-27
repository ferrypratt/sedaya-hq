'use client';

import { useState, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import {
  INITIAL_PROJECTS,
  INITIAL_UNIT_SNAPSHOTS,
  INITIAL_ACTIVITIES,
} from '@/lib/data/seed-data';
import {
  INITIAL_MARKETING_PLANS,
  INITIAL_CONTENT_ITEMS,
} from '@/lib/data/seed-plans-content';
import { INITIAL_CHANNEL_INSIGHTS, INITIAL_CHANNELS } from '@/lib/data/seed-channels';
import { usePersistentState, STORAGE_KEYS } from '@/lib/storage/persistence';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  UnitSnapshot,
  DailyActivity,
  MarketingPlan,
  PlanItem,
  ContentItem,
  LeadRecord,
} from '@/lib/types/database';
import { InstagramIcon, TikTokIcon } from '@/components/shared/icons';
import { QuickUnitSaleModal } from '@/components/modules/projects/quick-unit-sale-modal';
import {
  Building2,
  CalendarCheck,
  Target,
  AlertTriangle,
  CheckCircle2,
  Globe,
  MapPin,
  FileText,
  Plus,
  Tag,
  Copy,
  UserCheck,
  CalendarClock,
  HelpCircle,
  Megaphone,
  ChevronRight,
} from 'lucide-react';

export default function DashboardPage() {
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedProjectFilter, setSelectedProjectFilter] = useState<string>('all');
  const [todayStr, setTodayStr] = useState<string>('');

  useEffect(() => {
    setTodayStr(getClientTodayString());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const [allHousingSnapshots] = usePersistentState<Record<string, UnitSnapshot[]>>(
    STORAGE_KEYS.HOUSING_SNAPSHOTS,
    INITIAL_UNIT_SNAPSHOTS
  );
  const [activities] = usePersistentState<DailyActivity[]>(
    STORAGE_KEYS.ACTIVITIES,
    INITIAL_ACTIVITIES
  );
  const [plans] = usePersistentState<(MarketingPlan & { items: PlanItem[] })[]>(
    STORAGE_KEYS.MARKETING_PLANS,
    INITIAL_MARKETING_PLANS
  );
  const [contentItems] = usePersistentState<ContentItem[]>(
    STORAGE_KEYS.CONTENT_ITEMS,
    INITIAL_CONTENT_ITEMS
  );
  const [leads] = usePersistentState<LeadRecord[]>(STORAGE_KEYS.LEADS, []);

  const activeHousingProjects = INITIAL_PROJECTS.filter(
    (p) => p.kind === 'active_project'
  );

  // Portfolio inventory aggregation
  const projectRows = activeHousingProjects.map((project) => {
    const snapshots = allHousingSnapshots[project.id] || [];
    const latest = snapshots[0];
    const belumTerjual = latest?.belum_terjual ?? 0;
    const booking = latest?.booking ?? 0;
    const sp3k = latest?.sp3k ?? 0;
    const akad = latest?.akad_kredit ?? 0;
    const cash = latest?.cash_keras ?? 0;
    const hold = latest?.hold_manajemen ?? 0;

    const totalAllocated = belumTerjual + booking + sp3k + akad + cash + hold;
    const unallocated = project.total_units - totalAllocated;
    const soldTotal = akad + cash;
    const pipelineTotal = booking + sp3k;

    return {
      project,
      belumTerjual,
      booking,
      sp3k,
      akad,
      cash,
      hold,
      totalAllocated,
      unallocated,
      soldTotal,
      pipelineTotal,
      snapshotDate: latest?.snapshot_date || '-',
    };
  });

  const portfolioTotals = projectRows.reduce(
    (acc, row) => {
      acc.totalUnits += row.project.total_units;
      acc.sold += row.soldTotal;
      acc.pipeline += row.pipelineTotal;
      acc.available += row.belumTerjual;
      acc.hold += row.hold;
      acc.unallocated += row.unallocated;
      return acc;
    },
    { totalUnits: 0, sold: 0, pipeline: 0, available: 0, hold: 0, unallocated: 0 }
  );

  const activeDisplay = (() => {
    if (selectedProjectFilter === 'all') {
      const total = portfolioTotals.totalUnits;
      return {
        title: `Seluruh portofolio (${activeHousingProjects.length} perumahan aktif)`,
        subtitle: 'Medan, Deli Serdang, dan Binjai',
        totalUnits: total,
        sold: portfolioTotals.sold,
        soldPct: total > 0 ? Math.round((portfolioTotals.sold / total) * 100) : 0,
        pipeline: portfolioTotals.pipeline,
        pipelinePct: total > 0 ? Math.round((portfolioTotals.pipeline / total) * 100) : 0,
        available: portfolioTotals.available,
        availablePct: total > 0 ? Math.round((portfolioTotals.available / total) * 100) : 0,
        hold: portfolioTotals.hold,
        unallocated: portfolioTotals.unallocated,
      };
    }

    const row = projectRows.find((r) => r.project.slug === selectedProjectFilter);
    if (!row) {
      return {
        title: 'Proyek terpilih',
        subtitle: '',
        totalUnits: 0,
        sold: 0,
        soldPct: 0,
        pipeline: 0,
        pipelinePct: 0,
        available: 0,
        availablePct: 0,
        hold: 0,
        unallocated: 0,
      };
    }

    const total = row.project.total_units;
    return {
      title: row.project.name,
      subtitle: `${row.project.location} • Snapshot ${row.snapshotDate}`,
      totalUnits: total,
      sold: row.soldTotal,
      soldPct: total > 0 ? Math.round((row.soldTotal / total) * 100) : 0,
      pipeline: row.pipelineTotal,
      pipelinePct: total > 0 ? Math.round((row.pipelineTotal / total) * 100) : 0,
      available: row.belumTerjual,
      availablePct: total > 0 ? Math.round((row.belumTerjual / total) * 100) : 0,
      hold: row.hold,
      unallocated: row.unallocated,
    };
  })();

  // Active weekly plan
  const activePlan =
    plans.find((p) => p.period_type === 'weekly' && p.status === 'active') || plans[0];

  const planItems = activePlan?.items || [];
  const completedPlanItems = planItems.filter((i) => i.status === 'done').length;
  const planProgressPct =
    planItems.length > 0 ? Math.round((completedPlanItems / planItems.length) * 100) : 0;

  // Real today filter (fixes historical leak bug)
  const todayActivities = todayStr
    ? activities.filter((a) => a.activity_date === todayStr)
    : [];
  const activitiesByFerry = todayActivities.filter((a) =>
    a.pic?.full_name.includes('Ferry')
  );
  const activitiesByZiyad = todayActivities.filter((a) =>
    a.pic?.full_name.includes('Ziyad')
  );

  // Live leads stats
  const activeLeadsCount = leads.filter(
    (l) => l.stage !== 'akad' && l.stage !== 'batal'
  ).length;
  const bookedLeadsCount = leads.filter(
    (l) => l.stage === 'booking_fee' || l.stage === 'berkas_bank' || l.stage === 'sp3k'
  ).length;

  // Upcoming content items
  const upcomingContent = contentItems.slice(0, 4);

  // Latest 7d metric per channel (dynamically selects most recent snapshot)
  const getLatest7dMetric = (channelId: string, metricKey: string) => {
    const matches = INITIAL_CHANNEL_INSIGHTS.filter(
      (ci) =>
        ci.channel_id === channelId &&
        ci.period_type === '7d' &&
        ci.metric_key === metricKey
    ).sort((a, b) => b.period_start.localeCompare(a.period_start));
    return matches[0]?.value ?? 0;
  };

  const sevillaReach = getLatest7dMetric('22222222-2222-2222-2222-222222222202', 'reach');
  const webSessions = getLatest7dMetric('22222222-2222-2222-2222-222222222209', 'sessions');
  const mapsViews = getLatest7dMetric('22222222-2222-2222-2222-222222222213', 'profile_views');
  const tiktokViews = getLatest7dMetric('22222222-2222-2222-2222-222222222212', 'video_views');

  const todayFormatted = useSyncExternalStore(
    () => () => {},
    () =>
      new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    () => 'Oktober 2026'
  );

  const attentionRow = projectRows.find((r) => r.unallocated !== 0);

  const handleCopyWhatsAppReport = () => {
    const text = `*SEDAYA HQ: LAPORAN HARIAN OPERASIONAL*\nTanggal: ${todayFormatted}\n\n*Posisi Stok Portofolio (${activeHousingProjects.length} Perumahan Aktif):*\n- Total unit terdaftar: ${portfolioTotals.totalUnits} unit\n- Terjual (Akad + Cash): ${portfolioTotals.sold} unit (${Math.round((portfolioTotals.sold / Math.max(1, portfolioTotals.totalUnits)) * 100)}%)\n- Proses KPR (Booking + SP3K): ${portfolioTotals.pipeline} unit\n- Stok siap jual: ${portfolioTotals.available} unit\n- Hold manajemen: ${portfolioTotals.hold} unit\n- Selisih unallocated: ${portfolioTotals.unallocated} unit\n\n*Aktivitas Tim Hari Ini (${todayActivities.length} log):*\n- Ferry Pratama: ${activitiesByFerry.length} aktivitas\n- Ziyad: ${activitiesByZiyad.length} aktivitas\n\n*Prospek & Rencana Mingguan:*\n- Prospek aktif: ${activeLeadsCount} orang (${bookedLeadsCount} dalam proses KPR)\n- Progres rencana mingguan: ${planProgressPct}% (${completedPlanItems}/${planItems.length} selesai)`;

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      showToast('Ringkasan disalin untuk WhatsApp grup Daily Report');
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        {toastMessage && (
          <aside
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-forest-surface border border-forest-border text-xs font-medium text-ink-black flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-forest shrink-0" strokeWidth={1.5} />
            <span>{toastMessage}</span>
          </aside>
        )}

        <PageHeader
          section="Operasional"
          meta={<span className="metric-mono text-xs">{todayFormatted}</span>}
          title="Ikhtisar portofolio & eksekusi harian"
          description="Rekonsiliasi stok unit rumah subsidi FLPP, progres prospek KPR, dan pencatatan kerja harian tim PT Sedaya Property."
          actions={
            <>
              <button
                type="button"
                onClick={() => setIsUnitModalOpen(true)}
                className="btn-pill-ghost"
              >
                <Tag className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                <span>Catat penjualan unit</span>
              </button>
              <Link href="/reports" className="btn-pill-ghost">
                <FileText className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                <span>Cetak PDF</span>
              </Link>
              <Link href="/activities" className="btn-pill-terracotta">
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Catat aktivitas</span>
              </Link>
            </>
          }
        />

        {/* Alert Strip: Unallocated Reconciliation Priority */}
        {attentionRow && (
          <section
            aria-label="Peringatan rekonsiliasi stok"
            className="p-4 rounded-xl bg-ember-surface border border-ember-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-ember-orange shrink-0 mt-0.5" strokeWidth={1.5} />
              <div className="text-sm text-ink-black leading-relaxed">
                <span className="font-semibold text-ember-orange">
                  Rekonsiliasi {attentionRow.project.name}:{' '}
                </span>
                <span>
                  Terdapat <span className="metric-mono font-semibold">{attentionRow.unallocated} unit unallocated</span> dari kapasitas master{' '}
                  <span className="metric-mono font-medium">{attentionRow.project.total_units}</span> unit (teralokasi{' '}
                  <span className="metric-mono font-medium">{attentionRow.totalAllocated}</span> unit). Verifikasi nomor kavling bersama tim KPR/Legal.
                </span>
              </div>
            </div>
            <Link
              href={`/projects/${attentionRow.project.slug}`}
              className="btn-pill-primary shrink-0 self-start sm:self-center"
            >
              <span>Buka matriks kavling</span>
            </Link>
          </section>
        )}

        {/* Section 1: Compact Stat Strip (Numbers Only, Equal Height, No Decorative Sparklines) */}
        <section
          aria-label="Ringkasan angka kunci"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <div className="card-clay flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-stone-gray">
              Terjual (akad & cash)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-ink-black leading-none">
                {activeDisplay.sold}
              </span>
              <span className="metric-mono text-xs text-forest">
                {activeDisplay.soldPct}% dari {activeDisplay.totalUnits}
              </span>
            </div>
          </div>

          <div className="card-clay flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-stone-gray">
              Proses KPR (booking & SP3K)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-terracotta leading-none">
                {activeDisplay.pipeline}
              </span>
              <span className="metric-mono text-xs text-stone-gray">
                {activeDisplay.pipelinePct}% portofolio
              </span>
            </div>
          </div>

          <div className="card-clay flex flex-col justify-between gap-2">
            <span className="text-xs font-medium text-stone-gray">
              Stok siap jual
            </span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-ink-black leading-none">
                {activeDisplay.available}
              </span>
              <span className="metric-mono text-xs text-stone-gray">
                +{activeDisplay.hold} hold
              </span>
            </div>
          </div>

          <Link
            href="/leads"
            className="card-clay hover:border-sand-hover flex flex-col justify-between gap-2"
          >
            <span className="text-xs font-medium text-stone-gray">
              Prospek aktif & berkas KPR
            </span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-ink-black leading-none">
                {activeLeadsCount}
              </span>
              <span className="metric-mono text-xs text-stone-gray">
                {bookedLeadsCount} tahap bank
              </span>
            </div>
          </Link>
        </section>

        {/* Section 2: Primary Moment: Architectural Inventory Funnel & Reconciliation Ledger */}
        <section className="card-clay p-0 overflow-hidden">
          <div className="p-6 border-b border-sand-border space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink-black">
                  {activeDisplay.title}
                </h2>
                <p className="text-xs text-stone-gray mt-1">
                  {activeDisplay.subtitle}
                </p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline"
              >
                <span>Kelola semua proyek ({INITIAL_PROJECTS.length} entitas)</span>
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            </div>

            {/* Project Filter Strip (8px radius controls) */}
            <div
              role="tablist"
              aria-label="Filter proyek portofolio"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedProjectFilter === 'all'}
                onClick={() => setSelectedProjectFilter('all')}
                className={`text-xs px-3 min-h-9 rounded-lg font-medium transition-colors shrink-0 border ${
                  selectedProjectFilter === 'all'
                    ? 'bg-ink-black text-paper-white border-ink-black'
                    : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black hover:border-sand-hover'
                }`}
              >
                Semua ({portfolioTotals.totalUnits})
              </button>
              {activeHousingProjects.map((p) => {
                const isSelected = selectedProjectFilter === p.slug;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedProjectFilter(p.slug)}
                    className={`text-xs px-3 min-h-9 rounded-lg font-medium transition-colors shrink-0 border ${
                      isSelected
                        ? 'bg-ink-black text-paper-white border-ink-black'
                        : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black hover:border-sand-hover'
                    }`}
                  >
                    {p.name} ({p.total_units})
                  </button>
                );
              })}
            </div>

            {/* Proportion Bar (Quiet neutral base, Obsidian sold, Fired Brick pipeline) */}
            <div className="space-y-2">
              <div className="h-3 w-full rounded-md bg-warm-cream border border-sand-border overflow-hidden flex">
                <div
                  style={{ width: `${activeDisplay.soldPct}%` }}
                  className="bg-ink-black h-full"
                  title={`Terjual (Akad + Cash): ${activeDisplay.sold} unit`}
                />
                <div
                  style={{ width: `${activeDisplay.pipelinePct}%` }}
                  className="bg-terracotta h-full"
                  title={`Proses KPR (Booking + SP3K): ${activeDisplay.pipeline} unit`}
                />
                <div
                  style={{ width: `${activeDisplay.availablePct}%` }}
                  className="bg-sand-hover h-full"
                  title={`Stok tersedia: ${activeDisplay.available} unit`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-gray">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-ink-black" />
                  <span>Terjual ({activeDisplay.sold})</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-terracotta" />
                  <span>Booking & SP3K ({activeDisplay.pipeline})</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sand-hover" />
                  <span>Tersedia ({activeDisplay.available})</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-warm-cream border border-sand-border" />
                  <span>Hold manajemen ({activeDisplay.hold})</span>
                </span>
              </div>
            </div>
          </div>

          {/* Dense Reconciliation Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-sand-border bg-warm-cream text-xs font-medium text-stone-gray">
                  <th className="py-3 px-6">Proyek & lokasi</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Tersedia</th>
                  <th className="py-3 px-4 text-right">Booking + SP3K</th>
                  <th className="py-3 px-4 text-right">Akad + Cash</th>
                  <th className="py-3 px-4 text-right">Hold</th>
                  <th className="py-3 px-4 text-right">Rekonsiliasi</th>
                  <th className="py-3 px-6 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border text-sm">
                {projectRows.map((row) => (
                  <tr
                    key={row.project.id}
                    className="hover:bg-warm-cream/60 transition-colors"
                  >
                    <td className="py-3.5 px-6">
                      <Link
                        href={`/projects/${row.project.slug}`}
                        className="font-medium text-ink-black hover:text-terracotta block transition-colors"
                      >
                        {row.project.name}
                      </Link>
                      <span className="text-xs text-ash-gray">
                        {row.project.location}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right metric-mono font-medium text-ink-black">
                      {row.project.total_units}
                    </td>
                    <td className="py-3.5 px-4 text-right metric-mono text-stone-gray">
                      {row.belumTerjual}
                    </td>
                    <td className="py-3.5 px-4 text-right metric-mono font-medium text-terracotta">
                      {row.pipelineTotal}
                    </td>
                    <td className="py-3.5 px-4 text-right metric-mono font-medium text-forest">
                      {row.soldTotal}
                    </td>
                    <td className="py-3.5 px-4 text-right metric-mono text-stone-gray">
                      {row.hold}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {row.unallocated !== 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-ember-surface text-ember-orange border border-ember-border metric-mono">
                          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{row.unallocated} selisih</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-forest-surface text-forest border border-forest-border">
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Seimbang</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <Link
                        href={`/projects/${row.project.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-ink-black hover:text-terracotta transition-colors"
                      >
                        <span>Buka</span>
                        <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 3: Operational Workbench (7:5 Asymmetric Split) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Daily PIC Execution & Weekly Plan */}
          <div className="lg:col-span-7 space-y-6">
            <div className="card-clay space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-sand-border">
                <div className="flex items-center gap-2">
                  <CalendarCheck className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <h2 className="text-base font-semibold text-ink-black">
                    Eksekusi PIC hari ini
                  </h2>
                </div>
                <span className="metric-mono text-xs text-ash-gray">
                  {todayActivities.length} log hari ini ({activities.length} total arsip)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Ferry Pratama */}
                <div className="p-4 rounded-lg bg-warm-cream border border-sand-border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        Ferry Pratama
                      </span>
                      <span className="text-xs text-ash-gray block">
                        Supervisor / Leader
                      </span>
                    </div>
                    <span className="metric-mono text-xs font-medium text-ink-black px-2 py-0.5 rounded bg-paper-white border border-sand-border">
                      {activitiesByFerry.length} log
                    </span>
                  </div>
                  {activitiesByFerry.length === 0 ? (
                    <p className="text-xs text-stone-gray">
                      Belum ada aktivitas dicatat untuk tanggal hari ini.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {activitiesByFerry.slice(0, 3).map((act) => (
                        <li
                          key={act.id}
                          className="text-xs text-ink-black flex items-center justify-between gap-2 bg-paper-white px-2.5 py-2 rounded-md border border-sand-border"
                        >
                          <span className="truncate">{act.title}</span>
                          <span className="metric-mono text-xs text-ash-gray shrink-0">
                            {act.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Ziyad */}
                <div className="p-4 rounded-lg bg-warm-cream border border-sand-border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        Ziyad
                      </span>
                      <span className="text-xs text-ash-gray block">
                        Sr. Branding Officer
                      </span>
                    </div>
                    <span className="metric-mono text-xs font-medium text-ink-black px-2 py-0.5 rounded bg-paper-white border border-sand-border">
                      {activitiesByZiyad.length} log
                    </span>
                  </div>
                  {activitiesByZiyad.length === 0 ? (
                    <p className="text-xs text-stone-gray">
                      Belum ada aktivitas dicatat untuk tanggal hari ini.
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {activitiesByZiyad.slice(0, 3).map((act) => (
                        <li
                          key={act.id}
                          className="text-xs text-ink-black flex items-center justify-between gap-2 bg-paper-white px-2.5 py-2 rounded-md border border-sand-border"
                        >
                          <span className="truncate">{act.title}</span>
                          <span className="metric-mono text-xs text-ash-gray shrink-0">
                            {act.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-sand-border flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCopyWhatsAppReport}
                  className="btn-pill-primary"
                >
                  <Copy className="w-4 h-4" strokeWidth={1.5} />
                  <span>Salin untuk WhatsApp grup Daily Report</span>
                </button>
                <Link
                  href="/activities"
                  className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:underline"
                >
                  <span>Buka log aktivitas</span>
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
              </div>
            </div>

            {/* Active Weekly Plan Card */}
            <div className="card-clay space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand-border">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <h2 className="text-base font-semibold text-ink-black">
                    Rencana marketing aktif
                  </h2>
                </div>
                <span className="metric-mono text-xs font-medium text-ink-black">
                  {completedPlanItems}/{planItems.length} selesai ({planProgressPct}%)
                </span>
              </div>

              {activePlan ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-medium text-ink-black">
                      {activePlan.title}
                    </h3>
                    {activePlan.objective && (
                      <p className="text-xs text-stone-gray mt-1 leading-relaxed">
                        {activePlan.objective}
                      </p>
                    )}
                  </div>
                  <div className="h-2 w-full bg-warm-cream rounded-sm overflow-hidden border border-sand-border">
                    <div
                      className="h-full bg-terracotta"
                      style={{ width: `${planProgressPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-ash-gray metric-mono">
                      {activePlan.period_start} s/d {activePlan.period_end}
                    </span>
                    <Link
                      href="/plans"
                      className="font-medium text-terracotta hover:underline"
                    >
                      Kelola rencana
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-stone-gray">
                  Belum ada rencana mingguan aktif. Buat target di modul Rencana marketing.
                </p>
              )}
            </div>
          </div>

          {/* Right 5 Cols: Channel Snapshot, Content Queue & Quick Field Links */}
          <div className="lg:col-span-5 space-y-6">
            {/* Digital Channels 7d Snapshot */}
            <div className="card-clay space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand-border">
                <div>
                  <h2 className="text-base font-semibold text-ink-black">
                    Performa kanal (7 hari)
                  </h2>
                  <p className="text-xs text-ash-gray mt-0.5">
                    Dari {INITIAL_CHANNELS.length} kanal digital terdaftar
                  </p>
                </div>
                <Link
                  href="/channels"
                  className="text-xs font-medium text-terracotta hover:underline"
                >
                  Semua kanal
                </Link>
              </div>

              <div className="divide-y divide-sand-border">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <InstagramIcon className="w-4 h-4 text-stone-gray shrink-0" />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        IG Grand Sevilla
                      </span>
                      <span className="text-xs text-ash-gray block">Jangkauan akun</span>
                    </div>
                  </div>
                  <span className="metric-mono text-sm font-medium text-ink-black">
                    {sevillaReach.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <TikTokIcon className="w-4 h-4 text-stone-gray shrink-0" />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        TikTok Grand Sevilla
                      </span>
                      <span className="text-xs text-ash-gray block">Tayangan video</span>
                    </div>
                  </div>
                  <span className="metric-mono text-sm font-medium text-ink-black">
                    {tiktokViews.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Globe className="w-4 h-4 text-stone-gray shrink-0" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        Website Sedaya Group
                      </span>
                      <span className="text-xs text-ash-gray block">Sesi kunjungan</span>
                    </div>
                  </div>
                  <span className="metric-mono text-sm font-medium text-ink-black">
                    {webSessions.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className="w-4 h-4 text-stone-gray shrink-0" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-ink-black block truncate">
                        Google Maps Kantor
                      </span>
                      <span className="text-xs text-ash-gray block">Tayangan profil</span>
                    </div>
                  </div>
                  <span className="metric-mono text-sm font-medium text-ink-black">
                    {mapsViews.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {/* Content Queue */}
            <div className="card-clay space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-sand-border">
                <h2 className="text-base font-semibold text-ink-black">
                  Antrian konten terbaru
                </h2>
                <div className="flex items-center gap-3 text-xs">
                  <Link href="/content/studio" className="text-stone-gray hover:text-ink-black">
                    Studio
                  </Link>
                  <Link href="/content" className="font-medium text-terracotta hover:underline">
                    Kalender
                  </Link>
                </div>
              </div>

              {upcomingContent.length === 0 ? (
                <p className="text-xs text-stone-gray">
                  Antrian konten masih kosong. Tambah jadwal di Kalender konten.
                </p>
              ) : (
                <ul className="space-y-2">
                  {upcomingContent.map((content) => (
                    <li
                      key={content.id}
                      className="p-3 rounded-lg bg-warm-cream border border-sand-border"
                    >
                      <div className="flex items-center justify-between text-xs text-ash-gray mb-1">
                        <span className="font-medium text-terracotta">{content.format}</span>
                        <span className="metric-mono">{content.publish_date}</span>
                      </div>
                      <p className="text-sm font-medium text-ink-black truncate">
                        {content.title}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Field & Research Shortcuts */}
            <div className="card-cream space-y-2">
              <h2 className="text-xs font-medium text-stone-gray px-1 pb-1">
                Akses cepat lapangan & riset
              </h2>
              <Link
                href="/leads"
                className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between hover:border-sand-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-ink-black">Prospek & berkas KPR</span>
                </div>
                <ChevronRight className="w-4 h-4 text-ash-gray" strokeWidth={1.5} />
              </Link>
              <Link
                href="/research"
                className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between hover:border-sand-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-ink-black">Riset kompetitor pasar</span>
                </div>
                <ChevronRight className="w-4 h-4 text-ash-gray" strokeWidth={1.5} />
              </Link>
              <Link
                href="/offline/events"
                className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between hover:border-sand-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <CalendarClock className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-ink-black">Event & pameran</span>
                </div>
                <ChevronRight className="w-4 h-4 text-ash-gray" strokeWidth={1.5} />
              </Link>
              <Link
                href="/offline/sales-support"
                className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between hover:border-sand-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <HelpCircle className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-ink-black">Dukungan sales & CRO</span>
                </div>
                <ChevronRight className="w-4 h-4 text-ash-gray" strokeWidth={1.5} />
              </Link>
              <Link
                href="/offline/props"
                className="p-2.5 rounded-lg bg-paper-white border border-sand-border flex items-center justify-between hover:border-sand-hover transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Megaphone className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-ink-black">Materi & baliho</span>
                </div>
                <ChevronRight className="w-4 h-4 text-ash-gray" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>

        <QuickUnitSaleModal
          isOpen={isUnitModalOpen}
          onClose={() => setIsUnitModalOpen(false)}
          onSuccess={showToast}
        />
      </div>
    </AppShell>
  );
}
