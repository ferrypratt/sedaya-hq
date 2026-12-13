'use client';

import { useState, useEffect } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { ErrorState } from '@/components/ui/state-blocks';
import { getCurrentWeekRange } from '@/lib/utils/date-utils';
import {
  INITIAL_PROJECTS,
  INITIAL_UNIT_SNAPSHOTS,
  INITIAL_KOS_SNAPSHOTS,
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
import { usePersistentState, STORAGE_KEYS, appendAuditLog } from '@/lib/storage/persistence';
import {
  UnitSnapshot,
  KosSnapshot,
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
import { ReportDocument, ReportSections } from '@/components/modules/reports/report-document';
import { pdf } from '@react-pdf/renderer';
import {
  FileText,
  CheckSquare,
  Square,
  RefreshCw,
  Eye,
  History,
  FileDown,
  Table2,
  Copy,
  Check,
} from 'lucide-react';

interface ReportRunLog {
  id: string;
  report_type: 'weekly' | 'monthly';
  period_start: string;
  period_end: string;
  generated_by: string;
  created_at: string;
}

const SECTION_OPTIONS: { key: keyof ReportSections; label: string; desc: string }[] = [
  {
    key: 'executiveSummary',
    label: '01. Ringkasan Eksekutif Periode',
    desc: 'Narasi pencapaian utama & KPI sorotan',
  },
  {
    key: 'channelInsights',
    label: '02. Performa Kanal Digital',
    desc: 'Instagram, TikTok, YouTube, Website, Google Maps',
  },
  {
    key: 'siteplanInventory',
    label: '03. Status Siteplan & Stok Unit',
    desc: 'Update siteplan seluruh proyek aktif, CozyKOS & upcoming',
  },
  {
    key: 'nupTracker',
    label: '04. Progres Daftar NUP',
    desc: 'Rekap NUP Grand Sevilla Tahap II & Tahap III',
  },
  {
    key: 'leadsTracker',
    label: '05. Rekap Leads Kanal Digital',
    desc: 'Distribusi leads per sumber digital & pipeline follow up',
  },
  {
    key: 'contentDaily',
    label: '06. Riset, Ide & Konten Harian',
    desc: 'Bank ide, produksi, dan daftar konten tayang',
  },
  {
    key: 'offlineMarketing',
    label: '07. Offline Marketing',
    desc: 'Event, Alat Peraga, Open Booth, dan Sosialisasi',
  },
  {
    key: 'dailyActivities',
    label: '08. Rekap Daily Report Pekerjaan',
    desc: 'Log pekerjaan harian pada periode terpilih',
  },
];

export default function ReportsPage() {
  const [snapshots] = usePersistentState<Record<string, UnitSnapshot[]>>(
    STORAGE_KEYS.HOUSING_SNAPSHOTS,
    INITIAL_UNIT_SNAPSHOTS
  );
  const [kosSnapshots] = usePersistentState<Record<string, KosSnapshot[]>>(
    STORAGE_KEYS.KOS_SNAPSHOTS,
    INITIAL_KOS_SNAPSHOTS
  );
  const [siteplanMeta] = usePersistentState<Record<string, SiteplanMeta>>(
    STORAGE_KEYS.SITEPLAN_META,
    {}
  );
  const [insights] = usePersistentState<ChannelInsight[]>(
    STORAGE_KEYS.CHANNEL_INSIGHTS,
    INITIAL_CHANNEL_INSIGHTS
  );
  const [nupRecords] = usePersistentState<NupRecord[]>(STORAGE_KEYS.NUP_RECORDS, []);
  const [leads] = usePersistentState<LeadRecord[]>(STORAGE_KEYS.LEADS, []);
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
  const [reportRuns, setReportRuns] = usePersistentState<ReportRunLog[]>(
    STORAGE_KEYS.REPORT_RUNS,
    []
  );

  const [reportType, setReportType] = useState<'weekly' | 'monthly'>('weekly');
  const [periodStart, setPeriodStart] = useState('2026-10-12');
  const [periodEnd, setPeriodEnd] = useState('2026-10-18');
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  useEffect(() => {
    const { start, end } = getCurrentWeekRange();
    setPeriodStart(start);
    setPeriodEnd(end);
  }, []);

  const handleSetCurrentWeek = () => {
    setReportType('weekly');
    const { start, end } = getCurrentWeekRange();
    setPeriodStart(start);
    setPeriodEnd(end);
  };

  const handleSetCurrentMonth = () => {
    setReportType('monthly');
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(y, now.getMonth() + 1, 0).getDate();
    setPeriodStart(`${y}-${m}-01`);
    setPeriodEnd(`${y}-${m}-${String(lastDay).padStart(2, '0')}`);
  };

  const [sections, setSections] = useState<ReportSections>({
    executiveSummary: true,
    channelInsights: true,
    siteplanInventory: true,
    nupTracker: true,
    leadsTracker: true,
    contentDaily: true,
    offlineMarketing: true,
    dailyActivities: true,
  });

  const toggleSection = (key: keyof ReportSections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const periodActivities = activities.filter(
    (a) => a.activity_date >= periodStart && a.activity_date <= periodEnd
  );

  const handleGeneratePdf = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const doc = (
        <ReportDocument
          reportType={reportType}
          periodStart={periodStart}
          periodEnd={periodEnd}
          generatedBy="Ferry Pratama (Branding & Marketing)"
          sections={sections}
          projects={INITIAL_PROJECTS}
          snapshots={snapshots}
          kosSnapshots={kosSnapshots}
          siteplanMeta={siteplanMeta}
          channels={INITIAL_CHANNELS}
          insights={insights}
          nupRecords={nupRecords}
          leads={leads}
          contentItems={contentItems}
          contentIdeas={contentIdeas}
          offlineEvents={offlineEvents}
          openBooths={openBooths}
          marketingProps={marketingProps}
          sosialisasiList={sosialisasiList}
          activities={periodActivities}
        />
      );

      const blob = await pdf(doc).toBlob();
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl);
      const url = URL.createObjectURL(blob);
      setPdfBlobUrl(url);

      const newLog: ReportRunLog = {
        id: `run-${Date.now()}`,
        report_type: reportType,
        period_start: periodStart,
        period_end: periodEnd,
        generated_by: 'Ferry Pratama',
        created_at: new Date().toISOString(),
      };
      setReportRuns((prev) => [newLog, ...prev].slice(0, 20));
      appendAuditLog(
        'Ferry Pratama',
        'Weekly & Monthly Report',
        'Cetak PDF Agency',
        `${reportType.toUpperCase()} (${periodStart} s/d ${periodEnd})`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal merender dokumen PDF. Silakan coba muat ulang.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Kategori', 'Item', 'Detail', 'Tanggal/Periode', 'Status'],
      ...periodActivities.map((a) => [
        'Daily Report',
        a.title,
        a.category,
        a.activity_date,
        a.status,
      ]),
      ...nupRecords.map((n) => [
        'Daftar NUP',
        `${n.nup_number} - ${n.buyer_name}`,
        n.source_label,
        n.registration_date,
        n.status,
      ]),
      ...leads.map((l) => [
        'Leads Tracker',
        l.full_name,
        l.channel_label || l.source,
        l.created_date,
        l.stage,
      ]),
      ...openBooths.map((b) => [
        'Open Booth',
        b.location,
        `Pengunjung: ${b.visitors}, Leads: ${b.leads_count}, NUP/Book: ${b.nup_or_bookings}`,
        b.booth_date,
        b.status,
      ]),
    ];

    const csv = rows
      .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sedaya-${reportType}-report-${periodStart}-sd-${periodEnd}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyWaSummary = async () => {
    const digitalCount = leads.filter((l) =>
      ['instagram', 'tiktok', 'youtube', 'website', 'google_maps', 'whatsapp'].includes(l.source)
    ).length;
    const activeNupCount = nupRecords.filter((n) => n.status !== 'refund_batal').length;
    const publishedCount = contentItems.filter((c) => c.status === 'published').length;
    const doneAct = periodActivities.filter((a) => a.status === 'done').length;

    const text = [
      `*${reportType === 'weekly' ? 'WEEKLY' : 'MONTHLY'} REPORT BRANDING & MARKETING*`,
      `Periode: ${periodStart} s/d ${periodEnd}`,
      '',
      `• Kanal Digital Terpantau: ${INITIAL_CHANNELS.length} akun`,
      `• Leads Digital: ${digitalCount} (dari total ${leads.length} leads)`,
      `• NUP Aktif (Grand Sevilla Tahap II & III): ${activeNupCount}`,
      `• Konten Harian Tayang: ${publishedCount} (Bank Ide: ${contentIdeas.length})`,
      `• Offline Marketing: ${offlineEvents.length} Event, ${openBooths.length} Open Booth, ${marketingProps.length} Alat Peraga, ${sosialisasiList.length} Sosialisasi`,
      `• Realisasi Daily Report: ${doneAct}/${periodActivities.length} tugas selesai`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <AppShell>
      <div className="space-y-7 max-w-7xl mx-auto pb-12">
        <PageHeader
          eyebrow="Laporan Manajemen • Format Agency PDF (#a03033)"
          title="Weekly & Monthly Report"
          description="Bangun laporan mingguan dan bulanan bergaya agency dengan skema warna utama Sedaya (#a03033) serta font pairing National Park & Plus Jakarta Sans."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWaSummary}
                className="btn-pill-ghost text-xs"
              >
                {copiedWa ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWa ? 'Ringkasan Tersalin' : 'Salin Ringkasan WA'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn-pill-ghost text-xs"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>
            </div>
          }
        />

        {errorMsg && <ErrorState message={errorMsg} onRetry={handleGeneratePdf} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Configuration Column */}
          <section className="lg:col-span-5 space-y-5">
            <div className="card-clay p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-ink-black">1. Pilih Tipe & Periode Laporan</h2>
                <p className="text-xs text-stone-gray mt-0.5">
                  Otomatis menyesuaikan minggu berjalan atau bulan berjalan.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleSetCurrentWeek}
                  className={`min-h-10 rounded-xl text-xs font-bold border transition-colors ${
                    reportType === 'weekly'
                      ? 'bg-[#a03033] text-paper-white border-[#a03033]'
                      : 'bg-paper-white text-ink-black border-sand-border hover:border-ink-black'
                  }`}
                >
                  Weekly Report
                </button>
                <button
                  type="button"
                  onClick={handleSetCurrentMonth}
                  className={`min-h-10 rounded-xl text-xs font-bold border transition-colors ${
                    reportType === 'monthly'
                      ? 'bg-[#a03033] text-paper-white border-[#a03033]'
                      : 'bg-paper-white text-ink-black border-sand-border hover:border-ink-black'
                  }`}
                >
                  Monthly Report
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-gray uppercase mb-1">
                    Mulai
                  </label>
                  <input
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="input-clay text-xs metric-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-stone-gray uppercase mb-1">
                    Selesai
                  </label>
                  <input
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="input-clay text-xs metric-mono"
                  />
                </div>
              </div>
            </div>

            <div className="card-clay p-5 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-ink-black">2. Pilih Seksi Dokumen PDF (8 Blok)</h2>
                <p className="text-xs text-stone-gray mt-0.5">
                  Skema warna Sedaya <span className="metric-mono font-bold text-[#a03033]">#a03033</span> • Heading National Park • Body Plus Jakarta Sans.
                </p>
              </div>

              <div className="space-y-1.5">
                {SECTION_OPTIONS.map((opt) => {
                  const checked = sections[opt.key];
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => toggleSection(opt.key)}
                      className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                        checked
                          ? 'bg-warm-cream border-sand-hover'
                          : 'bg-paper-white border-sand-border opacity-70'
                      }`}
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#a03033] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-ash-gray shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-bold text-ink-black">{opt.label}</div>
                        <div className="text-[11px] text-stone-gray">{opt.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={isGenerating}
                className="w-full min-h-11 rounded-xl bg-[#a03033] text-paper-white text-xs font-bold inline-flex items-center justify-center gap-2 hover:opacity-95 transition-opacity disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Merender PDF Agency...</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    <span>Generate & Pratinjau PDF Agency</span>
                  </>
                )}
              </button>
            </div>

            {reportRuns.length > 0 && (
              <div className="card-clay p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-ink-black">
                  <History className="w-4 h-4 text-stone-gray" />
                  <span>Riwayat Cetak Terakhir</span>
                </div>
                <div className="space-y-2">
                  {reportRuns.slice(0, 5).map((run) => (
                    <div
                      key={run.id}
                      className="flex items-center justify-between text-xs py-1.5 border-b border-sand-border last:border-0"
                    >
                      <span className="font-semibold text-ink-black uppercase">
                        {run.report_type}
                      </span>
                      <span className="metric-mono text-stone-gray">
                        {run.period_start} s/d {run.period_end}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Right PDF Preview Column */}
          <section className="lg:col-span-7 card-clay overflow-hidden flex flex-col min-h-[680px]">
            <div className="px-5 py-3.5 bg-warm-cream border-b border-sand-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#a03033]" />
                <span className="text-xs font-bold text-ink-black">
                  Pratinjau Dokumen PDF A4 (Sedaya Agency Style)
                </span>
              </div>
              {pdfBlobUrl && (
                <a
                  href={pdfBlobUrl}
                  download={`Sedaya_${reportType}_Report_${periodStart}_sd_${periodEnd}.pdf`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#a03033] text-paper-white text-xs font-bold hover:opacity-95"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Unduh PDF</span>
                </a>
              )}
            </div>

            {pdfBlobUrl ? (
              <iframe
                src={pdfBlobUrl}
                title="Pratinjau Weekly & Monthly Report PDF"
                className="w-full flex-1 min-h-[640px] bg-warm-canvas"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#faf1f1] border border-[#e6c2c3] text-[#a03033] flex items-center justify-center">
                  <FileText className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-ink-black">
                  Siap Membuat Laporan Agency PDF
                </h3>
                <p className="text-xs text-stone-gray max-w-md leading-relaxed">
                  Klik tombol &quot;Generate &amp; Pratinjau PDF Agency&quot; di sisi kiri untuk merender laporan A4 berdesain editorial dengan identitas warna Sedaya <strong className="metric-mono text-[#a03033]">#a03033</strong>, heading <strong>National Park</strong>, dan body <strong>Plus Jakarta Sans</strong>.
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
