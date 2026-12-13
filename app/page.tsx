'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import {
  INITIAL_PROJECTS,
  INITIAL_UNIT_SNAPSHOTS,
  INITIAL_ACTIVITIES,
} from '@/lib/data/seed-data';
import { INITIAL_CONTENT_ITEMS, INITIAL_CONTENT_IDEAS } from '@/lib/data/seed-plans-content';
import { INITIAL_CHANNELS, INITIAL_CHANNEL_INSIGHTS } from '@/lib/data/seed-channels';
import {
  INITIAL_OFFLINE_EVENTS,
  INITIAL_OPEN_BOOTH,
  INITIAL_MARKETING_PROPS,
  INITIAL_SOSIALISASI,
} from '@/lib/data/seed-offline';
import { usePersistentState, STORAGE_KEYS } from '@/lib/storage/persistence';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  UnitSnapshot,
  DailyActivity,
  ContentItem,
  ContentIdea,
  ChannelInsight,
  LeadRecord,
  NupRecord,
  OfflineEvent,
  OpenBoothRecord,
  MarketingProp,
  SosialisasiAssist,
  SiteplanMeta,
} from '@/lib/types/database';
import { QuickUnitSaleModal } from '@/components/modules/projects/quick-unit-sale-modal';
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  Megaphone,
  Plus,
  Share2,
  Store,
  UserCheck,
  Users,
  CalendarClock,
  ChevronRight,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';

const DIGITAL_SOURCES = ['instagram', 'tiktok', 'youtube', 'website', 'google_maps', 'whatsapp'];

export default function DashboardPage() {
  const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [todayStr, setTodayStr] = useState<string>('');
  const [copiedWa, setCopiedWa] = useState(false);

  useEffect(() => {
    setTodayStr(getClientTodayString());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const [allHousingSnapshots] = usePersistentState<Record<string, UnitSnapshot[]>>(
    STORAGE_KEYS.HOUSING_SNAPSHOTS,
    INITIAL_UNIT_SNAPSHOTS
  );
  const [siteplanMeta] = usePersistentState<Record<string, SiteplanMeta>>(
    STORAGE_KEYS.SITEPLAN_META,
    {}
  );
  const [activities] = usePersistentState<DailyActivity[]>(
    STORAGE_KEYS.ACTIVITIES,
    INITIAL_ACTIVITIES
  );
  const [contentItems] = usePersistentState<ContentItem[]>(
    STORAGE_KEYS.CONTENT_ITEMS,
    INITIAL_CONTENT_ITEMS
  );
  const [contentIdeas] = usePersistentState<ContentIdea[]>(
    STORAGE_KEYS.CONTENT_IDEAS,
    INITIAL_CONTENT_IDEAS
  );
  const [channelInsights] = usePersistentState<ChannelInsight[]>(
    STORAGE_KEYS.CHANNEL_INSIGHTS,
    INITIAL_CHANNEL_INSIGHTS
  );
  const [leads] = usePersistentState<LeadRecord[]>(STORAGE_KEYS.LEADS, []);
  const [nupRecords] = usePersistentState<NupRecord[]>(STORAGE_KEYS.NUP_RECORDS, []);
  const [offlineEvents] = usePersistentState<OfflineEvent[]>(
    STORAGE_KEYS.OFFLINE_EVENTS,
    INITIAL_OFFLINE_EVENTS
  );
  const [openBooths] = usePersistentState<OpenBoothRecord[]>(
    STORAGE_KEYS.OPEN_BOOTH,
    INITIAL_OPEN_BOOTH
  );
  const [marketingProps] = usePersistentState<MarketingProp[]>(
    STORAGE_KEYS.MARKETING_PROPS,
    INITIAL_MARKETING_PROPS
  );
  const [sosialisasiList] = usePersistentState<SosialisasiAssist[]>(
    STORAGE_KEYS.SOSIALISASI,
    INITIAL_SOSIALISASI
  );

  // KPI calculations
  const digitalLeadsCount = useMemo(
    () => leads.filter((l) => DIGITAL_SOURCES.includes(l.source)).length,
    [leads]
  );

  const activeNups = useMemo(
    () => nupRecords.filter((n) => n.status !== 'refund_batal'),
    [nupRecords]
  );
  const nupTahap2 = activeNups.filter(
    (n) => n.project_id === '11111111-1111-1111-1111-111111111107'
  ).length;
  const nupTahap3 = activeNups.filter(
    (n) => n.project_id === '11111111-1111-1111-1111-111111111109'
  ).length;

  const todayActivities = useMemo(
    () => (todayStr ? activities.filter((a) => a.activity_date === todayStr) : []),
    [activities, todayStr]
  );
  const todayDoneCount = todayActivities.filter((a) => a.status === 'done').length;

  const publishedContentCount = contentItems.filter((c) => c.status === 'published').length;
  const inProgressContentCount = contentItems.filter(
    (c) => c.status === 'in_production' || c.status === 'scheduled'
  ).length;

  const activeHousingProjects = INITIAL_PROJECTS.filter((p) => p.kind === 'active_project');

  const portfolioRows = activeHousingProjects.map((project) => {
    const latest = (allHousingSnapshots[project.id] || [])[0];
    const available = latest?.belum_terjual ?? 0;
    const pipeline = (latest?.booking ?? 0) + (latest?.sp3k ?? 0);
    const sold = (latest?.akad_kredit ?? 0) + (latest?.cash_keras ?? 0);
    const allocated =
      available + pipeline + sold + (latest?.hold_manajemen ?? 0);
    const unallocated = project.total_units - allocated;
    return {
      project,
      available,
      pipeline,
      sold,
      unallocated,
      siteplanUpdated: siteplanMeta[project.id]?.last_updated_date || latest?.snapshot_date || '-',
    };
  });

  const channelStats = useMemo(() => {
    const count = (platform: string) =>
      INITIAL_CHANNELS.filter((c) => c.platform === platform).length;
    const latestInsightDate = [...channelInsights].sort((a, b) =>
      b.period_end.localeCompare(a.period_end)
    )[0]?.period_end;
    return {
      instagram: count('instagram'),
      tiktok: count('tiktok'),
      website: count('website'),
      youtube: count('youtube'),
      google_maps: count('google_maps'),
      total: INITIAL_CHANNELS.length,
      latestInsightDate: latestInsightDate || '-',
    };
  }, [channelInsights]);

  const handleCopyDailyWa = async () => {
    const dateLabel = todayStr || getClientTodayString();
    const lines = [
      `*DAILY REPORT BRANDING & MARKETING (${dateLabel})*`,
      '',
      ...(todayActivities.length > 0
        ? todayActivities.map(
            (a, i) => `${i + 1}. [${a.status.toUpperCase()}] ${a.title}`
          )
        : ['Belum ada pekerjaan dicatat untuk hari ini.']),
      '',
      `Ringkasan cepat: ${digitalLeadsCount} leads digital | ${activeNups.length} NUP aktif (GS II: ${nupTahap2}, GS III: ${nupTahap3}) | ${publishedContentCount} konten tayang.`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <AppShell>
      <div className="space-y-7">
        {toastMessage && (
          <aside
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-forest-surface border border-forest-border text-xs font-semibold text-ink-black flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
            <span>{toastMessage}</span>
          </aside>
        )}

        <PageHeader
          section="Divisi Branding & Marketing"
          meta={<span className="metric-mono text-xs">{todayStr || 'Hari ini'}</span>}
          title="Ikhtisar Kerja Harian Sedaya Property"
          description="Pusat kendali 9 alur kerja harian: performa kanal digital, update siteplan, konten harian, riset pasar, offline marketing, daftar NUP, leads tracker, dan laporan."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyDailyWa}
                className="btn-pill-ghost text-xs"
              >
                {copiedWa ? (
                  <Check className="w-3.5 h-3.5 text-forest" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedWa ? 'Tersalin untuk WA' : 'Salin Daily Report WA'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsUnitModalOpen(true)}
                className="btn-pill-ghost text-xs"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Update Siteplan</span>
              </button>
              <Link href="/activities" className="btn-pill-terracotta text-xs">
                <Plus className="w-4 h-4" />
                <span>Input Daily Report</span>
              </Link>
            </div>
          }
        />

        {/* Row 1: 4 Primary Daily KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/leads" className="bento-card p-5 hover:border-ink-black transition-colors">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Leads Kanal Digital</span>
              <UserCheck className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {digitalLeadsCount}
            </div>
            <p className="text-xs text-stone-gray mt-1">
              Dari total <strong className="metric-mono text-ink-black">{leads.length}</strong> leads tercatat
            </p>
          </Link>

          <Link href="/nup" className="bento-card p-5 hover:border-ink-black transition-colors">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Daftar NUP Aktif</span>
              <ClipboardList className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {activeNups.length}
            </div>
            <p className="text-xs text-stone-gray mt-1 metric-mono">
              GS Tahap II: {nupTahap2} • GS Tahap III: {nupTahap3}
            </p>
          </Link>

          <Link href="/content" className="bento-card p-5 hover:border-ink-black transition-colors">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Konten Harian</span>
              <CalendarDays className="w-4 h-4 text-ink-black" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {publishedContentCount}
              <span className="text-sm font-normal text-stone-gray"> tayang</span>
            </div>
            <p className="text-xs text-stone-gray mt-1 metric-mono">
              {inProgressContentCount} antrian • {contentIdeas.length} bank ide
            </p>
          </Link>

          <Link href="/activities" className="bento-card p-5 hover:border-ink-black transition-colors">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Daily Report Hari Ini</span>
              <CalendarCheck className="w-4 h-4 text-forest" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {todayDoneCount} / {todayActivities.length}
            </div>
            <p className="text-xs text-stone-gray mt-1">
              Siap kirim ke WhatsApp grup Daily Report
            </p>
          </Link>
        </section>

        {/* Row 2: Digital Channels Summary & Siteplan Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Digital Channels Monitoring */}
          <div className="lg:col-span-5 bento-card p-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-stone-gray block">
                    Monitoring kanal resmi
                  </span>
                  <h2 className="text-base font-bold text-ink-black mt-0.5">
                    {channelStats.total} Kanal Digital Sedaya
                  </h2>
                </div>
                <Link
                  href="/channels"
                  className="text-xs font-bold text-terracotta hover:underline inline-flex items-center gap-1"
                >
                  <span>Kelola</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-warm-cream border border-sand-border">
                  <span className="text-[11px] text-stone-gray font-semibold block">Instagram</span>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {channelStats.instagram} akun
                  </span>
                  <span className="text-[10px] text-ash-gray block mt-0.5">
                    1 korporat + 7 proyek
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-warm-cream border border-sand-border">
                  <span className="text-[11px] text-stone-gray font-semibold block">TikTok</span>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {channelStats.tiktok} akun
                  </span>
                  <span className="text-[10px] text-ash-gray block mt-0.5 truncate">
                    @sedayaproperty, @cozykosbysedaya
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-warm-cream border border-sand-border">
                  <span className="text-[11px] text-stone-gray font-semibold block">Website & YouTube</span>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {channelStats.website + channelStats.youtube} properti
                  </span>
                  <span className="text-[10px] text-ash-gray block mt-0.5 truncate">
                    sedayagroup.id, cozykos, YT
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-warm-cream border border-sand-border">
                  <span className="text-[11px] text-stone-gray font-semibold block">Google Maps</span>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {channelStats.google_maps} lokasi
                  </span>
                  <span className="text-[10px] text-ash-gray block mt-0.5">
                    All Project + Office & Gallery
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-sand-border flex items-center justify-between text-xs text-stone-gray">
              <span className="metric-mono">Update terakhir: {channelStats.latestInsightDate}</span>
              <Link
                href="/channels"
                className="inline-flex items-center gap-1 font-bold text-ink-black hover:text-terracotta"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Input Performa</span>
              </Link>
            </div>
          </div>

          {/* Right: Siteplan & Stock All Projects */}
          <div className="lg:col-span-7 bento-card overflow-hidden flex flex-col">
            <div className="px-5 py-4 bg-warm-cream border-b border-sand-border flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink-black">
                  Update Siteplan & Stok Semua Proyek
                </h2>
                <p className="text-xs text-stone-gray">
                  {INITIAL_PROJECTS.length} entitas (5 perumahan aktif, CozyKOS, 3 proyek upcoming)
                </p>
              </div>
              <Link
                href="/projects"
                className="text-xs font-bold text-terracotta hover:underline inline-flex items-center gap-1"
              >
                <span>Semua Siteplan</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border bg-paper-white text-stone-gray">
                    <th className="py-3 px-4 font-semibold">Proyek</th>
                    <th className="py-3 px-3 text-right font-semibold">Tersedia</th>
                    <th className="py-3 px-3 text-right font-semibold">Booking / SP3K</th>
                    <th className="py-3 px-3 text-right font-semibold">Realisasi terjual</th>
                    <th className="py-3 px-4 text-right font-semibold">Update</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {portfolioRows.map((row) => {
                    const soldPct =
                      row.project.total_units > 0
                        ? Math.min(100, Math.round((row.sold / row.project.total_units) * 100))
                        : 0;
                    return (
                      <tr key={row.project.id} className="hover:bg-warm-cream/60 transition-colors">
                        <td className="py-3 px-4 font-semibold text-ink-black">
                          <Link
                            href={`/projects/${row.project.slug}`}
                            className="hover:text-terracotta inline-flex items-center gap-1.5"
                          >
                            <span>{row.project.name}</span>
                            {row.unallocated !== 0 && (
                              <AlertTriangle
                                className="w-3.5 h-3.5 text-ember-orange shrink-0"
                                aria-label={`${row.unallocated} unallocated`}
                              />
                            )}
                          </Link>
                        </td>
                        <td className="py-3 px-3 text-right metric-mono text-stone-gray">
                          {row.available}
                        </td>
                        <td className="py-3 px-3 text-right metric-mono text-ink-black">
                          {row.pipeline}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex flex-col items-end gap-1 min-w-[84px]">
                            <span className="metric-mono font-semibold text-forest">
                              {row.sold} / {row.project.total_units}
                            </span>
                            <div className="w-20 h-1.5 rounded-full bg-warm-cream overflow-hidden">
                              <div
                                className="h-full bg-forest rounded-full"
                                style={{ width: `${soldPct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right metric-mono text-ash-gray">
                          {row.siteplanUpdated}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Row 3: Daily Report Today + Offline Marketing & Reports Quick Panel */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Today's Daily Report */}
          <div className="lg:col-span-7 bento-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ink-black">Daily Report Hari Ini</h2>
                <p className="text-xs text-stone-gray">
                  Daftar pekerjaan yang tercatat pada {todayStr || 'hari ini'}.
                </p>
              </div>
              <Link
                href="/activities"
                className="text-xs font-bold text-terracotta hover:underline inline-flex items-center gap-1"
              >
                <span>Buka Daily Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {todayActivities.length === 0 ? (
              <div className="p-6 rounded-xl bg-warm-cream border border-dashed border-sand-border text-center space-y-2">
                <p className="text-xs font-semibold text-ink-black">
                  Belum ada catatan pekerjaan hari ini
                </p>
                <p className="text-xs text-stone-gray">
                  Tambahkan pekerjaan harian Anda agar langsung siap dikirim ke WhatsApp grup Daily Report.
                </p>
                <Link href="/activities" className="btn-pill-terracotta text-xs inline-flex mt-1">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Catat Pekerjaan</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {todayActivities.slice(0, 6).map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl bg-warm-cream border border-sand-border flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink-black truncate">{act.title}</p>
                      <p className="text-[11px] text-stone-gray mt-0.5">
                        {act.category.replace(/_/g, ' ')} • {act.pic?.full_name || 'PIC'}
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                        act.status === 'done'
                          ? 'bg-forest-surface text-forest border-forest-border'
                          : 'bg-paper-white text-ink-black border-sand-border'
                      }`}
                    >
                      {act.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offline Marketing & Research / Reports Shortcuts */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bento-card p-5 space-y-3">
              <h2 className="text-base font-bold text-ink-black">Offline Marketing (4 Sub-Modul)</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/offline/events"
                  className="p-3 rounded-xl bg-warm-cream border border-sand-border hover:border-ink-black transition-colors"
                >
                  <div className="flex items-center justify-between text-stone-gray mb-1">
                    <span className="text-xs font-semibold">Event</span>
                    <CalendarClock className="w-3.5 h-3.5" />
                  </div>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {offlineEvents.length}
                  </span>
                </Link>
                <Link
                  href="/offline/props"
                  className="p-3 rounded-xl bg-warm-cream border border-sand-border hover:border-ink-black transition-colors"
                >
                  <div className="flex items-center justify-between text-stone-gray mb-1">
                    <span className="text-xs font-semibold">Alat Peraga</span>
                    <Megaphone className="w-3.5 h-3.5" />
                  </div>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {marketingProps.length}
                  </span>
                </Link>
                <Link
                  href="/offline/open-booth"
                  className="p-3 rounded-xl bg-warm-cream border border-sand-border hover:border-ink-black transition-colors"
                >
                  <div className="flex items-center justify-between text-stone-gray mb-1">
                    <span className="text-xs font-semibold">Open Booth</span>
                    <Store className="w-3.5 h-3.5" />
                  </div>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {openBooths.length}
                  </span>
                </Link>
                <Link
                  href="/offline/sosialisasi"
                  className="p-3 rounded-xl bg-warm-cream border border-sand-border hover:border-ink-black transition-colors"
                >
                  <div className="flex items-center justify-between text-stone-gray mb-1">
                    <span className="text-xs font-semibold">Sosialisasi</span>
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <span className="metric-mono text-lg font-bold text-ink-black">
                    {sosialisasiList.length}
                  </span>
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/research"
                className="bento-card p-4 hover:border-ink-black transition-colors flex flex-col justify-between gap-2"
              >
                <Compass className="w-4 h-4 text-terracotta" />
                <div>
                  <span className="text-xs font-bold text-ink-black block">Riset Pasar</span>
                  <span className="text-[11px] text-stone-gray">Kompetitor & insight</span>
                </div>
              </Link>
              <Link
                href="/reports"
                className="bento-card p-4 hover:border-terracotta transition-colors flex flex-col justify-between gap-2 bg-terracotta-surface border-terracotta-border"
              >
                <FileText className="w-4 h-4 text-terracotta" />
                <div>
                  <span className="text-xs font-bold text-terracotta block">
                    Weekly & Monthly PDF
                  </span>
                  <span className="text-[11px] text-stone-gray">Format agency Sedaya</span>
                </div>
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
