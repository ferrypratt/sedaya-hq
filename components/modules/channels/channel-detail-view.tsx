'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Modal } from '@/components/ui/modal';
import { getCurrentWeekRange } from '@/lib/utils/date-utils';
import { Channel, ChannelInsight, ChannelPlatform } from '@/lib/types/database';
import {
  getPlatformMetrics,
  formatMetricValue,
  MetricDefinition,
} from '@/lib/config/metrics';
import { INITIAL_CHANNEL_INSIGHTS, CHANNEL_TREND_SERIES } from '@/lib/data/seed-channels';
import { usePersistentState, STORAGE_KEYS, generateUUID, appendAuditLog } from '@/lib/storage/persistence';
import { InstagramIcon, YouTubeIcon, TikTokIcon } from '@/components/shared/icons';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowLeft,
  ExternalLink,
  PlusCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Globe,
  MapPin,
  Radio,
  Building2,
  CheckCircle2,
  Database,
} from 'lucide-react';

interface ChannelDetailViewProps {
  channel: Channel & { projectName?: string };
}

export function ChannelDetailView({ channel }: ChannelDetailViewProps) {
  const [periodType, setPeriodType] = useState<'7d' | '30d'>('7d');
  const [insights, setInsights] = usePersistentState<ChannelInsight[]>(
    STORAGE_KEYS.CHANNEL_INSIGHTS,
    INITIAL_CHANNEL_INSIGHTS
  );
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);

  const platformMetrics = getPlatformMetrics(channel.platform);
  const [periodStart, setPeriodStart] = useState('2026-10-12');
  const [periodEnd, setPeriodEnd] = useState('2026-10-18');
  const [batchValues, setBatchValues] = useState<Record<string, string>>({});

  useEffect(() => {
    const { start, end } = getCurrentWeekRange();
    setPeriodStart(start);
    setPeriodEnd(end);
  }, []);

  const getPlatformIcon = (platform: ChannelPlatform, className = 'w-5 h-5') => {
    switch (platform) {
      case 'instagram':
        return <InstagramIcon className={className} />;
      case 'website':
        return <Globe className={className} />;
      case 'google_maps':
        return <MapPin className={className} />;
      case 'youtube':
        return <YouTubeIcon className={className} />;
      case 'tiktok':
        return <TikTokIcon className={className} />;
      default:
        return <Radio className={className} />;
    }
  };

  const getPlatformLabel = (platform: ChannelPlatform) => {
    switch (platform) {
      case 'instagram':
        return 'Instagram';
      case 'website':
        return 'Website';
      case 'google_maps':
        return 'Google Maps';
      case 'youtube':
        return 'YouTube';
      case 'tiktok':
        return 'TikTok';
      default:
        return platform;
    }
  };

  const channelInsights = useMemo(
    () =>
      insights
        .filter((ci) => ci.channel_id === channel.id && ci.period_type === periodType)
        .sort((a, b) => b.period_end.localeCompare(a.period_end)),
    [insights, channel.id, periodType]
  );

  // Dynamically determine the two most recent periods
  const distinctPeriods = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const ci of channelInsights) {
      if (!seen.has(ci.period_start)) {
        seen.add(ci.period_start);
        list.push(ci.period_start);
      }
    }
    return list;
  }, [channelInsights]);

  const latestStart = distinctPeriods[0] || null;
  const prevStart = distinctPeriods[1] || null;

  const currentInsights = latestStart
    ? channelInsights.filter((ci) => ci.period_start === latestStart)
    : [];
  const prevInsights = prevStart
    ? channelInsights.filter((ci) => ci.period_start === prevStart)
    : [];

  // Build trend chart from stored periods or fallback series
  const trendData = useMemo(() => {
    if (distinctPeriods.length >= 2) {
      const chronological = [...distinctPeriods].reverse();
      return chronological.map((ps) => {
        const row: { date: string; [key: string]: number | string } = { date: ps };
        channelInsights
          .filter((ci) => ci.period_start === ps)
          .forEach((ci) => {
            row[ci.metric_key] = ci.value;
          });
        return row;
      });
    }
    return (
      CHANNEL_TREND_SERIES[channel.id] || [
        { date: 'Mgg 1', [platformMetrics[0]?.key || 'val']: 0 },
        { date: 'Mgg 2', [platformMetrics[0]?.key || 'val']: 0 },
      ]
    );
  }, [distinctPeriods, channelInsights, channel.id, platformMetrics]);

  const availableChartKeys = Object.keys(trendData[0] || {}).filter((k) => k !== 'date');
  const [selectedChartMetric, setSelectedChartMetric] = useState<string>(
    availableChartKeys[0] || platformMetrics[0]?.key || ''
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nowIso = new Date().toISOString();
    const newEntries: ChannelInsight[] = [];

    platformMetrics.forEach((m) => {
      const raw = batchValues[m.key];
      if (raw !== undefined && raw.trim() !== '') {
        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed)) {
          newEntries.push({
            id: generateUUID(),
            channel_id: channel.id,
            period_type: periodType,
            period_start: periodStart,
            period_end: periodEnd,
            metric_key: m.key,
            value: parsed,
            source: 'manual',
            created_at: nowIso,
            updated_at: nowIso,
          });
        }
      }
    });

    if (newEntries.length === 0) return;

    setInsights((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.channel_id === channel.id &&
            item.period_type === periodType &&
            item.period_start === periodStart &&
            newEntries.some((ne) => ne.metric_key === item.metric_key)
          )
      );
      return [...newEntries, ...filtered];
    });

    appendAuditLog(
      'Tim Branding',
      'Performa Kanal Digital',
      'Input metrik manual',
      `${channel.name}: ${newEntries.length} metrik (${periodStart} s/d ${periodEnd})`
    );

    setIsManualModalOpen(false);
    setBatchValues({});
  };

  return (
    <AppShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        <div className="flex items-center gap-2 text-xs font-bold text-stone-gray">
          <Link href="/channels" className="hover:text-ink-black inline-flex items-center gap-1 min-h-9">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Performa Kanal Digital</span>
          </Link>
          <span>/</span>
          <span className="text-ink-black uppercase tracking-wider">{getPlatformLabel(channel.platform)}</span>
          <span>/</span>
          <span className="text-ink-black truncate">{channel.name}</span>
        </div>

        <div className="card-clay p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3.5 rounded-2xl bg-warm-cream border border-sand-border text-ink-black shrink-0">
                {getPlatformIcon(channel.platform, 'w-7 h-7')}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <h1 className="text-xl sm:text-2xl font-black text-ink-black tracking-tight">
                    {channel.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-emerald bg-forest-surface px-2.5 py-0.5 rounded-full border border-forest-emerald/30">
                    <CheckCircle2 className="w-3 h-3" />
                    Aktif
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-stone-gray">
                  {channel.handle && (
                    <span className="metric-mono bg-warm-cream px-2.5 py-0.5 rounded-md border border-sand-border text-ink-black font-bold">
                      {channel.handle}
                    </span>
                  )}
                  {channel.projectName && (
                    <span className="inline-flex items-center gap-1 bg-warm-cream px-2.5 py-0.5 rounded-md border border-sand-border text-ink-black font-semibold">
                      <Building2 className="w-3.5 h-3.5 text-stone-gray" />
                      {channel.projectName}
                    </span>
                  )}
                  {channel.url && (
                    <a
                      href={channel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-terracotta hover:underline font-bold"
                    >
                      <span>Buka Akun / Tautan</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
              <div className="flex items-center p-1 bg-warm-cream border border-sand-border rounded-full">
                <button
                  type="button"
                  onClick={() => setPeriodType('7d')}
                  className={`px-3.5 min-h-9 text-xs font-bold rounded-full transition-colors ${
                    periodType === '7d'
                      ? 'bg-ink-black text-paper-white'
                      : 'text-stone-gray hover:text-ink-black'
                  }`}
                >
                  Mingguan (7d)
                </button>
                <button
                  type="button"
                  onClick={() => setPeriodType('30d')}
                  className={`px-3.5 min-h-9 text-xs font-bold rounded-full transition-colors ${
                    periodType === '30d'
                      ? 'bg-ink-black text-paper-white'
                      : 'text-stone-gray hover:text-ink-black'
                  }`}
                >
                  Bulanan (30d)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIsManualModalOpen(true)}
                className="btn-pill-terracotta text-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Update Performa</span>
              </button>
            </div>
          </div>
        </div>

        {/* KPI Cards Grid */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-extrabold text-ink-black tracking-tight">
              Ringkasan Metrik {getPlatformLabel(channel.platform)} ({periodType === '7d' ? 'Mingguan 7h' : 'Bulanan 30h'})
            </h2>
            <span className="text-xs text-stone-gray font-medium metric-mono">
              {latestStart ? `Periode terbaru: ${latestStart}` : 'Belum ada data tercatat'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {platformMetrics.map((def: MetricDefinition) => {
              const currentItem = currentInsights.find((ci) => ci.metric_key === def.key);
              const prevItem = prevInsights.find((ci) => ci.metric_key === def.key);

              const currVal = currentItem?.value ?? 0;
              const prevVal = prevItem?.value ?? null;

              let deltaPct: number | null = null;
              if (prevVal !== null && prevVal !== 0) {
                deltaPct = ((currVal - prevVal) / prevVal) * 100;
              } else if (prevVal === 0 && currVal > 0) {
                deltaPct = 100;
              }

              return (
                <div key={def.key} className="card-clay p-4 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-xs font-bold text-stone-gray uppercase tracking-wider truncate">
                        {def.shortLabel || def.label}
                      </span>
                      {currentItem?.source && (
                        <span className="text-[10px] metric-mono px-1.5 py-0.5 rounded-md bg-warm-cream border border-sand-border text-stone-gray">
                          {currentItem.source}
                        </span>
                      )}
                    </div>
                    <div className="text-xl sm:text-2xl font-black text-ink-black metric-mono">
                      {formatMetricValue(currVal, def)}
                    </div>
                    <p className="text-[11px] text-stone-gray line-clamp-1 mt-0.5">
                      {def.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-sand-border/70 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-stone-gray">
                      Lalu:{' '}
                      <span className="metric-mono font-bold text-ink-black">
                        {prevVal !== null ? formatMetricValue(prevVal, def) : '-'}
                      </span>
                    </span>

                    {deltaPct !== null ? (
                      <div
                        className={`inline-flex items-center gap-0.5 font-bold text-[11px] px-2 py-0.5 rounded-full border metric-mono ${
                          deltaPct > 0
                            ? 'text-forest-emerald bg-forest-surface border-forest-emerald/30'
                            : deltaPct < 0
                            ? 'text-ember-orange bg-ember-surface border-ember-orange/30'
                            : 'text-stone-gray bg-warm-cream border-sand-border'
                        }`}
                      >
                        {deltaPct > 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : deltaPct < 0 ? (
                          <TrendingDown className="w-3 h-3" />
                        ) : (
                          <Minus className="w-3 h-3" />
                        )}
                        <span>
                          {deltaPct > 0 ? '+' : ''}
                          {deltaPct.toFixed(1)}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-stone-gray">Periode awal</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Trend Line Chart */}
        <div className="card-clay p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-base font-extrabold text-ink-black tracking-tight">
                Tren Performa Historis
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                Perkembangan performa per periode pencatatan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {availableChartKeys.map((metricKey) => {
                const def = platformMetrics.find((m) => m.key === metricKey);
                const isSelected = selectedChartMetric === metricKey;
                return (
                  <button
                    key={metricKey}
                    type="button"
                    onClick={() => setSelectedChartMetric(metricKey)}
                    className={`px-3 min-h-9 text-xs font-bold rounded-full transition-colors ${
                      isSelected
                        ? 'bg-ink-black text-paper-white'
                        : 'bg-warm-cream text-stone-gray hover:text-ink-black border border-sand-border'
                    }`}
                  >
                    {def?.shortLabel || metricKey}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#dad4c8" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#52504c' }}
                  axisLine={{ stroke: '#dad4c8' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#52504c' }}
                  axisLine={{ stroke: '#dad4c8' }}
                  tickLine={false}
                  tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val)}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const dataPoint = payload[0];
                      const def = platformMetrics.find((m) => m.key === selectedChartMetric);
                      return (
                        <div className="bg-paper-white p-3 border border-ink-black rounded-xl">
                          <p className="text-xs font-bold text-ink-black mb-1">Periode: {label}</p>
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-terracotta" />
                            <span className="text-xs text-stone-gray">
                              {def?.label || selectedChartMetric}:
                            </span>
                            <span className="text-xs font-bold text-ink-black metric-mono">
                              {Number(dataPoint.value).toLocaleString('id-ID')}
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey={selectedChartMetric}
                  stroke="#a03033"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#a03033', stroke: '#ffffff', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#181715', stroke: '#a03033', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Historical Insights Table */}
        <div className="card-clay p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-ink-black tracking-tight flex items-center gap-2">
                <Database className="w-4 h-4 text-terracotta" />
                <span>Riwayat Catatan Metrik</span>
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                Log pencatatan performa saluran {channel.name}.
              </p>
            </div>
            <span className="text-xs font-bold metric-mono px-2.5 py-1 rounded-full bg-warm-cream border border-sand-border text-ink-black">
              {channelInsights.length} Entri
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sand-border text-stone-gray uppercase tracking-wider bg-warm-cream">
                  <th className="py-2.5 px-3 font-bold">Rentang Periode</th>
                  <th className="py-2.5 px-3 font-bold">Tipe</th>
                  <th className="py-2.5 px-3 font-bold">Metrik</th>
                  <th className="py-2.5 px-3 font-bold text-right">Nilai Tercatat</th>
                  <th className="py-2.5 px-3 font-bold text-center">Sumber</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-border/70">
                {channelInsights.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-gray">
                      Belum ada riwayat metrik pada periode {periodType}. Klik &quot;Update Performa&quot; untuk menambahkan.
                    </td>
                  </tr>
                ) : (
                  channelInsights.map((item) => {
                    const def = platformMetrics.find((m) => m.key === item.metric_key);
                    return (
                      <tr key={item.id} className="hover:bg-warm-cream/40 transition-colors">
                        <td className="py-2.5 px-3 font-medium text-ink-black whitespace-nowrap metric-mono">
                          {item.period_start} s/d {item.period_end}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold metric-mono bg-warm-cream border border-sand-border text-ink-black">
                            {item.period_type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-ink-black">
                          {def?.label || item.metric_key}
                        </td>
                        <td className="py-2.5 px-3 text-right font-extrabold text-ink-black metric-mono">
                          {formatMetricValue(item.value, def)}
                        </td>
                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              item.source === 'import'
                                ? 'bg-warm-cream text-ink-black border-sand-border'
                                : 'bg-ink-black text-paper-white border-ink-black'
                            }`}
                          >
                            {item.source}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Batch Metric Update Modal */}
        <Modal
          open={isManualModalOpen}
          onClose={() => setIsManualModalOpen(false)}
          title={`Update Performa: ${channel.name}`}
          description="Isi seluruh metrik yang ingin dicatat sekaligus. Kolom kosong akan dilewati."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-stone-gray uppercase tracking-wider mb-1">
                  Periode
                </label>
                <select
                  value={periodType}
                  onChange={(e) => setPeriodType(e.target.value as '7d' | '30d')}
                  className="input-clay text-xs"
                >
                  <option value="7d">Mingguan (7d)</option>
                  <option value="30d">Bulanan (30d)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-gray uppercase tracking-wider mb-1">
                  Mulai
                </label>
                <input
                  type="date"
                  value={periodStart}
                  onChange={(e) => setPeriodStart(e.target.value)}
                  required
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-gray uppercase tracking-wider mb-1">
                  Selesai
                </label>
                <input
                  type="date"
                  value={periodEnd}
                  onChange={(e) => setPeriodEnd(e.target.value)}
                  required
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-sand-border">
              {platformMetrics.map((m) => (
                <div key={m.key}>
                  <label className="block text-[11px] font-bold text-ink-black mb-1">
                    {m.shortLabel || m.label}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={batchValues[m.key] || ''}
                    onChange={(e) =>
                      setBatchValues((prev) => ({ ...prev, [m.key]: e.target.value }))
                    }
                    placeholder="Kosongkan jika tetap"
                    className="input-clay text-xs metric-mono"
                  />
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                className="btn-pill-ghost text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta text-xs">
                Simpan Semua Metrik
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
