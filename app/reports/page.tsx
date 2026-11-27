'use client';

import { useState, useEffect } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { ErrorState } from '@/components/ui/state-blocks';
import { getCurrentWeekRange } from '@/lib/utils/date-utils';
import {
  INITIAL_PROJECTS,
  INITIAL_UNIT_SNAPSHOTS,
  INITIAL_ACTIVITIES,
} from '@/lib/data/seed-data';
import {
  INITIAL_MARKETING_PLANS,
  INITIAL_CONTENT_ITEMS,
} from '@/lib/data/seed-plans-content';
import { INITIAL_CHANNEL_INSIGHTS } from '@/lib/data/seed-channels';
import { usePersistentState, STORAGE_KEYS, appendAuditLog } from '@/lib/storage/persistence';
import {
  UnitSnapshot,
  DailyActivity,
  MarketingPlan,
  PlanItem,
  ContentItem,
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

export default function ReportsPage() {
  const [snapshots] = usePersistentState<Record<string, UnitSnapshot[]>>(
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
    inventoryFunnel: true,
    dailyActivities: true,
    marketingPlan: true,
    contentEditorial: true,
    channelInsights: true,
    offlineMarketing: true,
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
      const activePlan =
        plans.find((p) => p.period_type === reportType && p.status === 'active') ||
        plans[0] ||
        INITIAL_MARKETING_PLANS[0];

      const doc = (
        <ReportDocument
          reportType={reportType}
          periodStart={periodStart}
          periodEnd={periodEnd}
          generatedBy="Ferry Pratama (Leader)"
          sections={sections}
          projects={INITIAL_PROJECTS}
          snapshots={snapshots}
          activities={periodActivities.length > 0 ? periodActivities : activities}
          plan={activePlan}
          contentItems={contentItems}
          insights={INITIAL_CHANNEL_INSIGHTS}
        />
      );

      const blob = await pdf(doc).toBlob();
      const url = URL.createObjectURL(blob);
      setPdfBlobUrl(url);

      const newRun: ReportRunLog = {
        id: `rep-log-${Date.now()}`,
        report_type: reportType,
        period_start: periodStart,
        period_end: periodEnd,
        generated_by: 'Ferry Pratama',
        created_at: new Date().toISOString().replace('T', ' ').substring(0, 19),
      };
      setReportRuns((prev) => [newRun, ...prev]);
      appendAuditLog(
        'Ferry Pratama',
        'Laporan PDF',
        'Generate PDF',
        `Laporan ${reportType} periode ${periodStart} s/d ${periodEnd}`
      );
    } catch (err) {
      setErrorMsg(
        `Gagal menyusun dokumen PDF: ${err instanceof Error ? err.message : String(err)}`
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCsv = () => {
    const activeProjects = INITIAL_PROJECTS.filter((p) => p.kind === 'active_project');
    const headers = [
      'Proyek',
      'Lokasi',
      'Total Unit',
      'Belum Terjual',
      'Booking',
      'SP3K',
      'Akad Kredit',
      'Cash Keras',
      'Hold Manajemen',
      'Unallocated',
      'Tanggal Snapshot',
    ];
    const rows = activeProjects.map((p) => {
      const latest = (snapshots[p.id] || [])[0];
      const alloc = latest
        ? latest.belum_terjual +
          latest.booking +
          latest.sp3k +
          latest.akad_kredit +
          latest.cash_keras +
          latest.hold_manajemen
        : 0;
      const unalloc = p.total_units - alloc;
      return [
        `"${p.name}"`,
        `"${p.location}"`,
        p.total_units,
        latest?.belum_terjual ?? 0,
        latest?.booking ?? 0,
        latest?.sp3k ?? 0,
        latest?.akad_kredit ?? 0,
        latest?.cash_keras ?? 0,
        latest?.hold_manajemen ?? 0,
        unalloc,
        latest?.snapshot_date ?? '-',
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Stok_Sedaya_${periodStart}_sd_${periodEnd}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyWaSummary = () => {
    const activeProjects = INITIAL_PROJECTS.filter((p) => p.kind === 'active_project');
    const stockLines = activeProjects.map((p) => {
      const s = (snapshots[p.id] || [])[0];
      const sold = (s?.akad_kredit ?? 0) + (s?.cash_keras ?? 0);
      const pipe = (s?.booking ?? 0) + (s?.sp3k ?? 0);
      return `- ${p.name}: Terjual ${sold}, Proses KPR ${pipe}, Sisa ${s?.belum_terjual ?? 0} (dari ${p.total_units})`;
    });
    const text = [
      `*LAPORAN ${reportType === 'weekly' ? 'MINGGUAN' : 'BULANAN'} SEDAYA HQ*`,
      `Periode: ${periodStart} s/d ${periodEnd}`,
      ``,
      `*Rekap Inventaris Live:*`,
      ...stockLines,
      ``,
      `*Aktivitas Tim pada Periode:* ${periodActivities.length} catatan`,
      `*Item Konten Terdaftar:* ${contentItems.length} item`,
    ].join('\n');

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    }
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <PageHeader
          section="Sistem & laporan"
          meta={<span className="metric-mono text-xs">Data live tersinkron</span>}
          title="Laporan operasional & ekspor data"
          description="Hasilkan dokumen PDF A4, ekspor CSV inventaris untuk finance, atau salin ringkasan untuk WhatsApp grup Daily Report langsung dari data terbaru."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWaSummary}
                className="btn-pill-ghost"
              >
                {copiedWa ? (
                  <>
                    <Check className="w-4 h-4 text-forest" strokeWidth={1.5} />
                    <span>Ringkasan WA disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                    <span>Salin ringkasan WA</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                className="btn-pill-ghost"
              >
                <Table2 className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                <span>Ekspor CSV stok</span>
              </button>
              {pdfBlobUrl && (
                <a
                  href={pdfBlobUrl}
                  download={`Laporan_${reportType}_Sedaya_${periodStart}_sd_${periodEnd}.pdf`}
                  className="btn-pill-terracotta"
                >
                  <FileDown className="w-4 h-4" strokeWidth={1.5} />
                  <span>Unduh PDF</span>
                </a>
              )}
            </div>
          }
        />

        {errorMsg && (
          <ErrorState
            title="Gagal membuat dokumen PDF"
            message={errorMsg}
            onRetry={handleGeneratePdf}
          />
        )}

        {/* Configuration Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Settings Card */}
          <div className="lg:col-span-4 card-clay space-y-5">
            <div>
              <h2 className="text-sm font-semibold text-ink-black mb-3">
                1. Tipe & periode laporan
              </h2>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button
                  type="button"
                  onClick={() => setReportType('weekly')}
                  className={`min-h-11 text-xs font-medium rounded-lg border transition-colors ${
                    reportType === 'weekly'
                      ? 'bg-ink-black text-paper-white border-ink-black'
                      : 'bg-warm-cream text-stone-gray hover:text-ink-black border-sand-border'
                  }`}
                >
                  Mingguan
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('monthly')}
                  className={`min-h-11 text-xs font-medium rounded-lg border transition-colors ${
                    reportType === 'monthly'
                      ? 'bg-ink-black text-paper-white border-ink-black'
                      : 'bg-warm-cream text-stone-gray hover:text-ink-black border-sand-border'
                  }`}
                >
                  Bulanan
                </button>
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs text-ash-gray">Pintas:</span>
                <button
                  type="button"
                  onClick={handleSetCurrentWeek}
                  className="px-2.5 min-h-8 text-xs font-medium rounded-md border border-sand-border bg-paper-white text-ink-black hover:bg-warm-cream transition-colors"
                >
                  Minggu ini
                </button>
                <button
                  type="button"
                  onClick={handleSetCurrentMonth}
                  className="px-2.5 min-h-8 text-xs font-medium rounded-md border border-sand-border bg-paper-white text-ink-black hover:bg-warm-cream transition-colors"
                >
                  Bulan ini
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="report-start" className="block text-xs font-medium text-stone-gray mb-1">
                    Tanggal mulai
                  </label>
                  <input
                    id="report-start"
                    type="date"
                    value={periodStart}
                    onChange={(e) => setPeriodStart(e.target.value)}
                    className="input-clay text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="report-end" className="block text-xs font-medium text-stone-gray mb-1">
                    Tanggal selesai
                  </label>
                  <input
                    id="report-end"
                    type="date"
                    value={periodEnd}
                    onChange={(e) => setPeriodEnd(e.target.value)}
                    className="input-clay text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Section Toggles */}
            <div>
              <h2 className="text-sm font-semibold text-ink-black mb-3">
                2. Bagian dokumen
              </h2>
              <div className="space-y-1.5">
                {[
                  { key: 'executiveSummary', label: 'Ringkasan eksekutif pemasaran' },
                  { key: 'inventoryFunnel', label: 'Posisi stok & funnel unit proyek' },
                  { key: 'dailyActivities', label: 'Log realisasi aktivitas tim' },
                  { key: 'marketingPlan', label: 'Rencana kerja & evaluasi target' },
                  { key: 'contentEditorial', label: 'Jadwal konten media sosial' },
                  { key: 'channelInsights', label: 'Metrik saluran digital' },
                  { key: 'offlineMarketing', label: 'Pemasaran lapangan & reklame' },
                ].map((sec) => {
                  const isChecked = sections[sec.key as keyof ReportSections];
                  return (
                    <button
                      key={sec.key}
                      type="button"
                      onClick={() => toggleSection(sec.key as keyof ReportSections)}
                      className="w-full flex items-center justify-between px-3 min-h-11 rounded-lg bg-warm-cream border border-sand-border text-left hover:border-sand-hover transition-colors"
                    >
                      <span className="text-xs font-medium text-ink-black">{sec.label}</span>
                      {isChecked ? (
                        <CheckSquare className="w-4 h-4 text-terracotta shrink-0" strokeWidth={1.5} />
                      ) : (
                        <Square className="w-4 h-4 text-ash-gray shrink-0" strokeWidth={1.5} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={isGenerating}
                className="w-full btn-pill-terracotta min-h-11 justify-center"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" strokeWidth={1.5} />
                    <span>Menyusun dokumen PDF</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" strokeWidth={1.5} />
                    <span>Buat pratinjau PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* PDF Preview Area */}
          <div className="lg:col-span-8 card-clay flex flex-col justify-between min-h-[520px]">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-sand-border">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                <h2 className="text-sm font-semibold text-ink-black">
                  Pratinjau dokumen (A4 portrait)
                </h2>
              </div>
              {pdfBlobUrl && (
                <span className="text-xs font-medium text-forest bg-forest-surface px-2.5 py-0.5 rounded-md border border-forest-border">
                  Siap diunduh
                </span>
              )}
            </div>

            {pdfBlobUrl ? (
              <div className="flex-1 w-full border border-sand-border rounded-lg overflow-hidden min-h-[480px]">
                <iframe
                  src={pdfBlobUrl}
                  title="Pratinjau laporan PDF"
                  className="w-full h-full min-h-[480px] bg-warm-cream"
                />
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-stone-gray bg-warm-cream rounded-lg border border-dashed border-sand-border">
                <FileText className="w-8 h-8 text-ash-gray mb-3" strokeWidth={1.5} />
                <p className="text-sm font-medium text-ink-black">Belum ada pratinjau PDF</p>
                <p className="text-xs text-stone-gray mt-1 max-w-sm leading-relaxed">
                  Pilih rentang periode dan bagian laporan di sebelah kiri, lalu klik Buat pratinjau PDF. Dokumen otomatis menarik data live terbaru.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Persisted History of Report Runs */}
        <section className="card-clay space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
              <h2 className="text-sm font-semibold text-ink-black">
                Riwayat pembuatan laporan
              </h2>
            </div>
            <span className="text-xs metric-mono text-ash-gray">
              {reportRuns.length} arsip
            </span>
          </div>

          {reportRuns.length === 0 ? (
            <div className="p-6 rounded-lg bg-warm-cream border border-sand-border text-center text-xs text-stone-gray">
              Belum ada riwayat pembuatan dokumen PDF tersimpan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border text-stone-gray bg-warm-cream font-medium">
                    <th className="py-2.5 px-3">Waktu pembuatan</th>
                    <th className="py-2.5 px-3">Tipe</th>
                    <th className="py-2.5 px-3">Rentang periode</th>
                    <th className="py-2.5 px-3">Dibuat oleh</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {reportRuns.map((run) => (
                    <tr key={run.id} className="hover:bg-warm-cream/50 transition-colors">
                      <td className="py-2.5 px-3 metric-mono text-stone-gray">{run.created_at}</td>
                      <td className="py-2.5 px-3 font-medium text-ink-black">
                        {run.report_type === 'weekly' ? 'Mingguan' : 'Bulanan'}
                      </td>
                      <td className="py-2.5 px-3 text-ink-black metric-mono">
                        {run.period_start} s/d {run.period_end}
                      </td>
                      <td className="py-2.5 px-3 text-ink-black">{run.generated_by}</td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-forest-surface text-forest border border-forest-border">
                          Tersusun
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
