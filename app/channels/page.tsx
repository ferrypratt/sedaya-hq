'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { INITIAL_CHANNELS, INITIAL_CHANNEL_INSIGHTS } from '@/lib/data/seed-channels';
import { ChannelPlatform, ChannelKind, Channel, ChannelInsight } from '@/lib/types/database';
import { getPlatformMetrics } from '@/lib/config/metrics';
import { getCurrentWeekRange } from '@/lib/utils/date-utils';
import { usePersistentState, STORAGE_KEYS, generateUUID, appendAuditLog } from '@/lib/storage/persistence';
import { InstagramIcon, YouTubeIcon, TikTokIcon } from '@/components/shared/icons';
import {
  Globe,
  MapPin,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Radio,
  Building2,
  CheckCircle2,
  LayoutGrid,
  Table2,
  PlusCircle,
} from 'lucide-react';

export default function ChannelsPage() {
  const [platformFilter, setPlatformFilter] = useState<'all' | ChannelPlatform>('all');
  const [kindFilter, setKindFilter] = useState<'all' | ChannelKind>('all');
  const [viewMode, setViewMode] = useState<'grouped' | 'table'>('grouped');
  const [insights, setInsights] = usePersistentState<ChannelInsight[]>(
    STORAGE_KEYS.CHANNEL_INSIGHTS,
    INITIAL_CHANNEL_INSIGHTS
  );

  // Quick update modal state
  const [isQuickModalOpen, setIsQuickModalOpen] = useState(false);
  const [quickChannelId, setQuickChannelId] = useState<string>(INITIAL_CHANNELS[0].id);
  const [quickPeriodType, setQuickPeriodType] = useState<'7d' | '30d'>('7d');
  const [quickPeriodStart, setQuickPeriodStart] = useState('2026-10-12');
  const [quickPeriodEnd, setQuickPeriodEnd] = useState('2026-10-18');
  const [quickValues, setQuickValues] = useState<Record<string, string>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    const { start, end } = getCurrentWeekRange();
    setQuickPeriodStart(start);
    setQuickPeriodEnd(end);
  }, []);

  const channels = INITIAL_CHANNELS;
  const selectedQuickChannel = channels.find((c) => c.id === quickChannelId) || channels[0];
  const quickPlatformMetrics = getPlatformMetrics(selectedQuickChannel.platform);

  const openQuickUpdate = (channelId?: string) => {
    const targetId = channelId || INITIAL_CHANNELS[0].id;
    setQuickChannelId(targetId);
    setQuickValues({});
    setIsQuickModalOpen(true);
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nowIso = new Date().toISOString();
    const newEntries: ChannelInsight[] = [];

    quickPlatformMetrics.forEach((metric) => {
      const raw = quickValues[metric.key];
      if (raw !== undefined && raw.trim() !== '') {
        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed)) {
          newEntries.push({
            id: generateUUID(),
            channel_id: quickChannelId,
            period_type: quickPeriodType,
            period_start: quickPeriodStart,
            period_end: quickPeriodEnd,
            metric_key: metric.key,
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
            item.channel_id === quickChannelId &&
            item.period_type === quickPeriodType &&
            item.period_start === quickPeriodStart &&
            newEntries.some((ne) => ne.metric_key === item.metric_key)
          )
      );
      return [...newEntries, ...filtered];
    });

    appendAuditLog(
      'Tim Branding',
      'Performa Kanal Digital',
      'Update metrik',
      `${selectedQuickChannel.name} (${selectedQuickChannel.handle || ''}): ${newEntries.length} metrik (${quickPeriodType})`
    );
    setToastMsg(`Performa ${selectedQuickChannel.name} berhasil diperbarui (${newEntries.length} metrik).`);
    setTimeout(() => setToastMsg(null), 4000);
    setIsQuickModalOpen(false);
    setQuickValues({});
  };

  const filteredChannels = channels.filter((c) => {
    if (platformFilter !== 'all' && c.platform !== platformFilter) return false;
    if (kindFilter !== 'all' && c.kind !== kindFilter) return false;
    return true;
  });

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

  const getKindBadge = (kind: ChannelKind) => {
    switch (kind) {
      case 'corporate':
        return { label: 'Korporat', color: 'bg-ink-black text-paper-white border-ink-black' };
      case 'project':
        return { label: 'Proyek', color: 'bg-warm-cream text-ink-black border-sand-border' };
      case 'business_unit':
        return { label: 'Unit Bisnis', color: 'bg-forest-surface text-forest-emerald border-forest-emerald/30' };
      case 'office':
        return { label: 'Kantor', color: 'bg-warm-cream text-stone-gray border-sand-border' };
      case 'gallery':
        return { label: 'Galeri', color: 'bg-warm-cream text-stone-gray border-sand-border' };
      default:
        return { label: kind, color: 'bg-warm-cream text-stone-gray border-sand-border' };
    }
  };

  const getChannelQuickMetric = (channelId: string, platform: ChannelPlatform) => {
    const matching = insights
      .filter((ci) => ci.channel_id === channelId)
      .sort((a, b) => b.period_end.localeCompare(a.period_end));

    if (matching.length === 0) return null;
    const latestEnd = matching[0].period_end;
    const latestPeriod = matching.filter((ci) => ci.period_end === latestEnd);
    const periodLabel = latestPeriod[0]?.period_type === '30d' ? '30h' : '7h';

    if (platform === 'instagram') {
      const reach = latestPeriod.find((ci) => ci.metric_key === 'reach');
      const followers = latestPeriod.find((ci) => ci.metric_key === 'followers');
      if (reach) return { label: `Reach ${periodLabel}`, value: reach.value.toLocaleString('id-ID'), updated: latestEnd };
      if (followers) return { label: 'Followers', value: followers.value.toLocaleString('id-ID'), updated: latestEnd };
    } else if (platform === 'website') {
      const sessions = latestPeriod.find((ci) => ci.metric_key === 'sessions');
      if (sessions) return { label: `Sesi ${periodLabel}`, value: sessions.value.toLocaleString('id-ID'), updated: latestEnd };
    } else if (platform === 'google_maps') {
      const views = latestPeriod.find((ci) => ci.metric_key === 'profile_views');
      if (views) return { label: `Views ${periodLabel}`, value: views.value.toLocaleString('id-ID'), updated: latestEnd };
    } else if (platform === 'tiktok') {
      const views = latestPeriod.find((ci) => ci.metric_key === 'video_views');
      if (views) return { label: `Views ${periodLabel}`, value: views.value.toLocaleString('id-ID'), updated: latestEnd };
    } else if (platform === 'youtube') {
      const views = latestPeriod.find((ci) => ci.metric_key === 'views');
      if (views) return { label: `Views ${periodLabel}`, value: views.value.toLocaleString('id-ID'), updated: latestEnd };
    }
    const fallback = latestPeriod[0];
    return fallback
      ? { label: `${fallback.metric_key} ${periodLabel}`, value: fallback.value.toLocaleString('id-ID'), updated: latestEnd }
      : null;
  };

  const countsByPlatform: Record<ChannelPlatform, number> = {
    instagram: channels.filter((c) => c.platform === 'instagram').length,
    tiktok: channels.filter((c) => c.platform === 'tiktok').length,
    youtube: channels.filter((c) => c.platform === 'youtube').length,
    website: channels.filter((c) => c.platform === 'website').length,
    google_maps: channels.filter((c) => c.platform === 'google_maps').length,
  };

  const channelGroups: {
    id: string;
    title: string;
    subtitle: string;
    items: (Channel & { projectName?: string })[];
  }[] = [
    {
      id: 'instagram-all',
      title: 'Instagram Corporate & Seluruh Proyek',
      subtitle: 'Sedaya Property (@property_sedaya), 6 akun perumahan, dan CozyKOS by Sedaya (@cozykos_sedaya).',
      items: filteredChannels.filter((c) => c.platform === 'instagram'),
    },
    {
      id: 'tiktok-yt-web',
      title: 'TikTok, YouTube & Website Resmi',
      subtitle: '@sedayaproperty, @cozykosbysedaya, YouTube @property_sedaya, sedayagroup.id, dan cozykos.sedayagroup.id.',
      items: filteredChannels.filter(
        (c) => c.platform === 'tiktok' || c.platform === 'youtube' || c.platform === 'website'
      ),
    },
    {
      id: 'maps-presence',
      title: 'Google My Business / Google Maps (All Project)',
      subtitle: 'Kantor pusat, marketing gallery, serta seluruh pin lokasi proyek perumahan dan CozyKOS.',
      items: filteredChannels.filter((c) => c.platform === 'google_maps'),
    },
  ].filter((g) => g.items.length > 0);

  return (
    <AppShell>
      <div className="space-y-8 max-w-7xl mx-auto pb-12">
        {toastMsg && (
          <aside
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-forest-surface border border-forest-border text-xs font-semibold text-ink-black flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-forest shrink-0" />
            <span>{toastMsg}</span>
          </aside>
        )}

        <PageHeader
          eyebrow={`Monitoring Kanal Digital • ${channels.length} Akun & Properti Aktif`}
          title="Performa Kanal Digital Sedaya"
          description="Pantau dan perbarui performa harian atau mingguan Instagram, TikTok, YouTube, Website, dan Google Maps seluruh proyek Sedaya Property."
          actions={
            <>
              <div className="inline-flex items-center p-1 bg-warm-cream border border-sand-border rounded-lg">
                <button
                  type="button"
                  onClick={() => setViewMode('grouped')}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-9 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === 'grouped'
                      ? 'bg-ink-black text-paper-white'
                      : 'text-stone-gray hover:text-ink-black'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grup Kanal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 px-3 min-h-9 rounded-md text-xs font-semibold transition-colors ${
                    viewMode === 'table'
                      ? 'bg-ink-black text-paper-white'
                      : 'text-stone-gray hover:text-ink-black'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>Tabel Semua ({filteredChannels.length})</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => openQuickUpdate()}
                className="btn-pill-terracotta text-xs"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Update Performa</span>
              </button>
            </>
          }
        />

        {/* Platform Filter Bar */}
        <div className="card-cream p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlatformFilter('all')}
              className={`inline-flex items-center gap-2 px-3.5 min-h-10 rounded-lg text-xs font-semibold transition-colors border ${
                platformFilter === 'all'
                  ? 'bg-ink-black text-paper-white border-ink-black'
                  : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
              }`}
            >
              <span>Semua Platform</span>
              <span className="metric-mono text-[11px] opacity-80">({channels.length})</span>
            </button>

            {(['instagram', 'tiktok', 'youtube', 'website', 'google_maps'] as ChannelPlatform[]).map((plt) => {
              const isSelected = platformFilter === plt;
              return (
                <button
                  key={plt}
                  type="button"
                  onClick={() => setPlatformFilter(isSelected ? 'all' : plt)}
                  className={`inline-flex items-center gap-2 px-3.5 min-h-10 rounded-lg text-xs font-semibold transition-colors border ${
                    isSelected
                      ? 'bg-ink-black text-paper-white border-ink-black'
                      : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
                  }`}
                >
                  {getPlatformIcon(plt, 'w-3.5 h-3.5')}
                  <span>{getPlatformLabel(plt)}</span>
                  <span className="metric-mono text-[11px] opacity-80">({countsByPlatform[plt]})</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="channel-kind-select" className="text-xs font-medium text-stone-gray">
              Kategori:
            </label>
            <select
              id="channel-kind-select"
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as 'all' | ChannelKind)}
              className="text-xs font-medium bg-paper-white border border-sand-border rounded-lg px-3 min-h-11 text-ink-black focus-visible:outline-2 focus-visible:outline-terracotta"
            >
              <option value="all">Semua Kategori</option>
              <option value="corporate">Korporat</option>
              <option value="project">Proyek Perumahan</option>
              <option value="business_unit">Unit Bisnis (CozyKOS)</option>
              <option value="office">Kantor Operasional</option>
              <option value="gallery">Marketing Gallery</option>
            </select>
          </div>
        </div>

        {/* Grouped Cards View */}
        {viewMode === 'grouped' ? (
          <div className="space-y-8">
            {channelGroups.map((group) => (
              <section key={group.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-sand-border pb-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-ink-black tracking-tight">{group.title}</h2>
                    <p className="text-xs text-stone-gray mt-0.5">{group.subtitle}</p>
                  </div>
                  <span className="text-xs font-bold metric-mono text-stone-gray">
                    {group.items.length} kanal aktif
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.items.map((channel) => {
                    const kindBadge = getKindBadge(channel.kind);
                    const quickMetric = getChannelQuickMetric(channel.id, channel.platform);

                    return (
                      <div
                        key={channel.id}
                        className="card-clay p-5 hover:border-ink-black transition-colors flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-xl bg-warm-cream border border-sand-border text-ink-black flex items-center justify-center shrink-0">
                                {getPlatformIcon(channel.platform, 'w-5 h-5')}
                              </div>
                              <div className="min-w-0">
                                <span className="text-[11px] font-bold text-stone-gray uppercase tracking-wider block">
                                  {getPlatformLabel(channel.platform)}
                                </span>
                                <span
                                  className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border mt-0.5 ${kindBadge.color}`}
                                >
                                  {kindBadge.label}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => openQuickUpdate(channel.id)}
                              className="text-[11px] font-semibold text-terracotta bg-terracotta-surface px-2.5 py-1 rounded-lg border border-terracotta-border hover:bg-terracotta hover:text-paper-white transition-colors shrink-0"
                            >
                              + Update
                            </button>
                          </div>

                          <div className="mb-3">
                            <h3 className="font-extrabold text-base text-ink-black line-clamp-1">
                              {channel.name}
                            </h3>
                            <p className="text-xs text-stone-gray metric-mono mt-0.5 truncate">
                              {channel.handle || channel.url}
                            </p>
                          </div>

                          {channel.projectName && (
                            <div className="flex items-center gap-1.5 text-xs text-stone-gray bg-warm-cream px-2.5 py-1.5 rounded-xl border border-sand-border mb-3">
                              <Building2 className="w-3.5 h-3.5 text-stone-gray shrink-0" />
                              <span className="truncate font-medium text-ink-black">{channel.projectName}</span>
                            </div>
                          )}

                          {quickMetric ? (
                            <div className="mb-3 p-2.5 rounded-xl bg-warm-cream border border-sand-border flex items-center justify-between">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <TrendingUp className="w-3.5 h-3.5 text-terracotta" />
                                  <span className="text-xs text-stone-gray font-semibold">{quickMetric.label}</span>
                                </div>
                                <span className="text-[10px] text-ash-gray metric-mono block mt-0.5">
                                  Update: {quickMetric.updated}
                                </span>
                              </div>
                              <span className="text-sm font-black text-ink-black metric-mono">
                                {quickMetric.value}
                              </span>
                            </div>
                          ) : (
                            <div className="mb-3 p-2.5 rounded-xl bg-warm-cream/60 border border-dashed border-sand-border flex items-center justify-between text-xs text-ash-gray">
                              <span>Belum ada catatan angka</span>
                              <button
                                type="button"
                                onClick={() => openQuickUpdate(channel.id)}
                                className="font-bold text-ink-black hover:text-terracotta"
                              >
                                Isi sekarang
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-sand-border flex items-center justify-between gap-2 mt-2">
                          {channel.url ? (
                            <a
                              href={channel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-bold text-stone-gray hover:text-ink-black inline-flex items-center gap-1 px-3 min-h-9 rounded-full hover:bg-warm-cream transition-colors"
                            >
                              <span>Buka Akun</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <div />
                          )}

                          <Link
                            href={`/channels/${channel.id}`}
                            className="inline-flex items-center gap-1 px-3.5 min-h-9 text-xs font-semibold text-paper-white bg-ink-black rounded-lg hover:bg-slate-gray transition-colors"
                          >
                            <span>Detail Metrik</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="card-clay p-0 overflow-hidden">
            <div className="p-5 border-b border-sand-border flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-ink-black tracking-tight">
                  Tabel Master Kanal Digital ({filteredChannels.length} Kanal)
                </h2>
                <p className="text-xs text-stone-gray mt-0.5">
                  Daftar lengkap seluruh akun resmi korporat, proyek perumahan, CozyKOS, website, dan Google Maps.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border bg-warm-cream text-stone-gray">
                    <th className="py-3 px-4 font-semibold">Nama kanal</th>
                    <th className="py-3 px-4 font-semibold">Platform</th>
                    <th className="py-3 px-4 font-semibold">Kategori</th>
                    <th className="py-3 px-4 font-semibold">Handle / Domain</th>
                    <th className="py-3 px-4 font-semibold text-right">Metrik terkini</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border/70">
                  {filteredChannels.map((channel) => {
                    const kindBadge = getKindBadge(channel.kind);
                    const quickMetric = getChannelQuickMetric(channel.id, channel.platform);
                    return (
                      <tr key={channel.id} className="hover:bg-warm-cream/40 transition-colors">
                        <td className="py-3 px-4 font-extrabold text-ink-black">
                          <div>{channel.name}</div>
                          {channel.projectName && (
                            <div className="text-[11px] font-medium text-stone-gray mt-0.5">
                              {channel.projectName}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5 font-bold text-ink-black">
                            {getPlatformIcon(channel.platform, 'w-3.5 h-3.5')}
                            <span>{getPlatformLabel(channel.platform)}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${kindBadge.color}`}>
                            {kindBadge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 metric-mono text-stone-gray">
                          {channel.handle || channel.url}
                        </td>
                        <td className="py-3 px-4 text-right metric-mono font-bold text-ink-black">
                          {quickMetric ? `${quickMetric.value} (${quickMetric.label})` : 'Belum diisi'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => openQuickUpdate(channel.id)}
                            className="inline-flex items-center gap-1 px-2.5 min-h-8 text-xs font-bold text-terracotta bg-terracotta-surface border border-terracotta-border rounded-full hover:bg-terracotta hover:text-paper-white transition-colors"
                          >
                            Update
                          </button>
                          <Link
                            href={`/channels/${channel.id}`}
                            className="inline-flex items-center gap-1 px-3 min-h-8 text-xs font-bold text-ink-black bg-warm-cream border border-sand-border rounded-full hover:border-ink-black transition-colors"
                          >
                            <span>Detail</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Quick Batch Metric Update Modal */}
        <Modal
          open={isQuickModalOpen}
          onClose={() => setIsQuickModalOpen(false)}
          title="Update Performa Kanal Digital"
          description="Isi metrik yang ingin diperbarui untuk periode berjalan. Kolom kosong akan dilewati."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleQuickSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink-black uppercase tracking-wider mb-1.5">
                Pilih Kanal
              </label>
              <select
                value={quickChannelId}
                onChange={(e) => {
                  setQuickChannelId(e.target.value);
                  setQuickValues({});
                }}
                className="input-clay text-xs"
              >
                {channels.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    [{getPlatformLabel(ch.platform)}] {ch.name} ({ch.handle || ch.url})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-stone-gray uppercase tracking-wider mb-1">
                  Periode
                </label>
                <select
                  value={quickPeriodType}
                  onChange={(e) => setQuickPeriodType(e.target.value as '7d' | '30d')}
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
                  value={quickPeriodStart}
                  onChange={(e) => setQuickPeriodStart(e.target.value)}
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
                  value={quickPeriodEnd}
                  onChange={(e) => setQuickPeriodEnd(e.target.value)}
                  required
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div className="border-t border-sand-border pt-3 space-y-2.5 max-h-64 overflow-y-auto pr-1">
              <p className="text-xs font-bold text-ink-black">
                Metrik {getPlatformLabel(selectedQuickChannel.platform)}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {quickPlatformMetrics.map((m) => (
                  <div key={m.key}>
                    <label className="block text-[11px] font-semibold text-stone-gray mb-1">
                      {m.shortLabel || m.label}
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={quickValues[m.key] || ''}
                      onChange={(e) =>
                        setQuickValues((prev) => ({ ...prev, [m.key]: e.target.value }))
                      }
                      placeholder="0"
                      className="input-clay text-xs metric-mono"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsQuickModalOpen(false)}
                className="btn-pill-ghost text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta text-xs">
                Simpan Performa
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
