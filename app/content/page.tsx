'use client';

import { useState, useEffect, useMemo } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/state-blocks';
import { getClientTodayString, INDONESIAN_MONTHS } from '@/lib/utils/date-utils';
import { INITIAL_CONTENT_ITEMS, INITIAL_CONTENT_IDEAS } from '@/lib/data/seed-plans-content';
import { INITIAL_PROJECTS, INITIAL_PROFILES } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
} from '@/lib/storage/persistence';
import {
  ContentItem,
  ContentIdea,
  ContentIdeaStatus,
  ContentPillar,
  ContentFormat,
  ContentStatus,
} from '@/lib/types/database';
import {
  CalendarDays,
  Plus,
  Columns3,
  Lightbulb,
  ExternalLink,
  Building2,
  Copy,
  Check,
  ArrowRight,
  Trash2,
} from 'lucide-react';

const PILLAR_LABELS: Record<ContentPillar, string> = {
  product_info: 'Info Produk & Tipe',
  promo: 'Promo & Diskon',
  testimonial: 'Testimoni Konsumen',
  progress_update: 'Progres Pembangunan',
  edu_kpr: 'Edukasi KPR Subsidi',
  lifestyle_lokasi: 'Akses & Gaya Hidup',
  event: 'Liputan Event',
  brand: 'Brand Awareness',
  other: 'Lainnya',
};

const FORMAT_LABELS: Record<ContentFormat, string> = {
  reel: 'Reels IG',
  short: 'TikTok / Shorts',
  carousel: 'Carousel (Slide)',
  single_post: 'Single Post',
  story: 'Story',
  video: 'YouTube Video',
  article: 'Artikel Web',
};

const KANBAN_COLUMNS: { status: ContentStatus; label: string; dotClass: string }[] = [
  { status: 'idea', label: 'Ide & Brief', dotClass: 'bg-ash-gray' },
  { status: 'in_production', label: 'Produksi', dotClass: 'bg-ember-orange' },
  { status: 'review', label: 'Review', dotClass: 'bg-ink-black' },
  { status: 'scheduled', label: 'Terjadwal', dotClass: 'bg-terracotta' },
  { status: 'published', label: 'Tayang', dotClass: 'bg-forest' },
];

const IDEA_STATUS_META: Record<ContentIdeaStatus, { label: string; className: string }> = {
  ide: { label: 'Ide Baru', className: 'bg-warm-cream text-ink-black border-sand-border' },
  disetujui: {
    label: 'Siap Produksi',
    className: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  diproduksi: {
    label: 'Masuk Eksekusi',
    className: 'bg-forest-surface text-forest border-forest-border',
  },
  arsip: { label: 'Arsip', className: 'bg-warm-cream text-ash-gray border-sand-border' },
};

const CONTENT_CHANNELS = INITIAL_CHANNELS.filter((c) => c.platform !== 'google_maps');

export default function ContentDailyPage() {
  const [items, setItems] = usePersistentState<ContentItem[]>(
    STORAGE_KEYS.CONTENT_ITEMS,
    INITIAL_CONTENT_ITEMS
  );
  const [ideas, setIdeas] = usePersistentState<ContentIdea[]>(
    STORAGE_KEYS.CONTENT_IDEAS,
    INITIAL_CONTENT_IDEAS
  );

  const [viewMode, setViewMode] = useState<'ideas' | 'kanban' | 'calendar'>('kanban');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteContentTarget, setDeleteContentTarget] = useState<ContentItem | null>(null);
  const [deleteIdeaTarget, setDeleteIdeaTarget] = useState<ContentIdea | null>(null);

  const [isContentModalOpen, setIsContentModalOpen] = useState(false);
  const [isIdeaModalOpen, setIsIdeaModalOpen] = useState(false);

  const [contentForm, setContentForm] = useState({
    title: '',
    pillar: 'product_info' as ContentPillar,
    format: 'reel' as ContentFormat,
    publish_date: '2026-10-15',
    publish_time: '12:00',
    channel_id: CONTENT_CHANNELS[0]?.id || '',
    project_id: INITIAL_PROJECTS[0].id,
    pic_id: INITIAL_PROFILES[0].id,
    status: 'in_production' as ContentStatus,
    brief: '',
    caption: '',
    post_url: '',
    assets_url: '',
  });

  const [ideaForm, setIdeaForm] = useState({
    title: '',
    project_id: INITIAL_PROJECTS[0].id,
    channel_id: CONTENT_CHANNELS[0]?.id || '',
    pillar: 'edu_kpr' as ContentPillar,
    format: 'reel' as ContentFormat,
    hook: '',
    angle: '',
    reference_url: '',
    pic_id: INITIAL_PROFILES[0].id,
    status: 'ide' as ContentIdeaStatus,
  });

  const [calendarInfo, setCalendarInfo] = useState({
    year: 2026,
    monthNum: 12,
    monthName: 'Desember',
    daysInMonth: 31,
    todayStr: '2026-12-13',
  });

  useEffect(() => {
    const today = getClientTodayString();
    setContentForm((prev) => ({ ...prev, publish_date: today }));
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    setCalendarInfo({
      year: y,
      monthNum: m,
      monthName: INDONESIAN_MONTHS[m - 1] || 'Bulan Ini',
      daysInMonth: new Date(y, m, 0).getDate(),
      todayStr: today,
    });
  }, []);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (projectFilter !== 'all' && item.project_id !== projectFilter) return false;
        if (channelFilter !== 'all' && item.channel_id !== channelFilter) return false;
        return true;
      }),
    [items, projectFilter, channelFilter]
  );

  const filteredIdeas = useMemo(
    () =>
      ideas.filter((idea) => {
        if (projectFilter !== 'all' && idea.project_id !== projectFilter) return false;
        if (channelFilter !== 'all' && idea.channel_id !== channelFilter) return false;
        return true;
      }),
    [ideas, projectFilter, channelFilter]
  );

  const handleCopyCaption = (id: string, captionText: string) => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(captionText);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleCreateContent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contentForm.title.trim()) return;
    const picObj =
      INITIAL_PROFILES.find((p) => p.id === contentForm.pic_id) || INITIAL_PROFILES[0];
    const projObj = INITIAL_PROJECTS.find((p) => p.id === contentForm.project_id);
    const chObj = CONTENT_CHANNELS.find((c) => c.id === contentForm.channel_id);

    const newItem: ContentItem = {
      id: generateUUID(),
      title: contentForm.title.trim(),
      pillar: contentForm.pillar,
      format: contentForm.format,
      publish_date: contentForm.publish_date,
      publish_time: contentForm.publish_time,
      channel_id: contentForm.channel_id,
      project_id: contentForm.project_id || null,
      pic_id: contentForm.pic_id,
      status: contentForm.status,
      brief: contentForm.brief.trim() || null,
      caption: contentForm.caption.trim() || null,
      post_url: contentForm.post_url.trim() || null,
      assets_url: contentForm.assets_url.trim() || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pic: picObj,
      project: projObj,
      channel: chObj,
    };

    setItems((prev) => [newItem, ...prev]);
    appendAuditLog(picObj.full_name, 'Konten Harian', 'Tambah jadwal konten', newItem.title);
    setIsContentModalOpen(false);
    setContentForm((prev) => ({
      ...prev,
      title: '',
      brief: '',
      caption: '',
      post_url: '',
      assets_url: '',
      publish_date: getClientTodayString(),
    }));
  };

  const handleCreateIdea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaForm.title.trim()) return;
    const newIdea: ContentIdea = {
      id: generateUUID(),
      created_date: getClientTodayString(),
      title: ideaForm.title.trim(),
      project_id: ideaForm.project_id || null,
      channel_id: ideaForm.channel_id,
      pillar: ideaForm.pillar,
      format: ideaForm.format,
      hook: ideaForm.hook.trim(),
      angle: ideaForm.angle.trim() || null,
      reference_url: ideaForm.reference_url.trim() || null,
      status: ideaForm.status,
      pic_id: ideaForm.pic_id,
      updated_at: new Date().toISOString(),
    };
    setIdeas((prev) => [newIdea, ...prev]);
    appendAuditLog('Tim Branding', 'Riset & Ide Konten', 'Tambah ide konten', newIdea.title);
    setIsIdeaModalOpen(false);
    setIdeaForm((prev) => ({
      ...prev,
      title: '',
      hook: '',
      angle: '',
      reference_url: '',
    }));
  };

  const handlePromoteIdeaToProduction = (idea: ContentIdea) => {
    const picObj = INITIAL_PROFILES.find((p) => p.id === idea.pic_id) || INITIAL_PROFILES[0];
    const projObj = INITIAL_PROJECTS.find((p) => p.id === idea.project_id);
    const chObj = CONTENT_CHANNELS.find((c) => c.id === idea.channel_id);

    const newItem: ContentItem = {
      id: generateUUID(),
      title: idea.title,
      pillar: idea.pillar,
      format: idea.format,
      publish_date: getClientTodayString(),
      publish_time: '12:00',
      channel_id: idea.channel_id,
      project_id: idea.project_id || null,
      pic_id: idea.pic_id,
      status: 'in_production',
      brief: [idea.hook ? `Hook: ${idea.hook}` : '', idea.angle ? `Angle: ${idea.angle}` : '']
        .filter(Boolean)
        .join('\n'),
      caption: null,
      post_url: null,
      assets_url: idea.reference_url || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      pic: picObj,
      project: projObj,
      channel: chObj,
    };

    setItems((prev) => [newItem, ...prev]);
    setIdeas((prev) =>
      prev.map((i) =>
        i.id === idea.id ? { ...i, status: 'diproduksi', updated_at: new Date().toISOString() } : i
      )
    );
    setViewMode('kanban');
  };

  const handleUpdateContentStatus = (id: string, status: ContentStatus) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status, updated_at: new Date().toISOString() } : i))
    );
  };

  const totalPublished = items.filter((i) => i.status === 'published').length;
  const totalScheduled = items.filter((i) => i.status === 'scheduled').length;
  const totalInProgress = items.filter((i) => i.status === 'in_production').length;

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <PageHeader
          eyebrow="Konten Harian • Seluruh Proyek Sedaya"
          meta={
            <span className="metric-mono">
              {ideas.length} Ide • {items.length} Eksekusi
            </span>
          }
          title="Riset, Ide & Eksekusi Konten Harian"
          description="Catat hasil riset tren dan bank ide konten harian, lalu gerakkan ke antrian produksi hingga tayang untuk seluruh akun proyek Sedaya."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsIdeaModalOpen(true)}
                className="btn-pill-ghost text-xs"
              >
                <Lightbulb className="w-4 h-4 text-terracotta" />
                <span>Catat Ide / Riset</span>
              </button>
              <button
                type="button"
                onClick={() => setIsContentModalOpen(true)}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Konten Harian</span>
              </button>
            </div>
          }
        />

        {/* Compact Summary + Mode Switcher */}
        <section className="card-cream p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-5">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-ash-gray block">
                Bank Ide
              </span>
              <span className="metric-mono text-xl font-bold text-ink-black">{ideas.length}</span>
            </div>
            <div className="h-8 w-px bg-sand-border hidden sm:block" />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-ember-orange block">
                Produksi
              </span>
              <span className="metric-mono text-xl font-bold text-ember-orange">
                {totalInProgress}
              </span>
            </div>
            <div className="h-8 w-px bg-sand-border hidden sm:block" />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-terracotta block">
                Terjadwal
              </span>
              <span className="metric-mono text-xl font-bold text-terracotta">
                {totalScheduled}
              </span>
            </div>
            <div className="h-8 w-px bg-sand-border hidden sm:block" />
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-forest block">
                Tayang
              </span>
              <span className="metric-mono text-xl font-bold text-forest">{totalPublished}</span>
            </div>
          </div>

          <div className="inline-flex items-center p-1 bg-paper-white border border-sand-border rounded-lg self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('ideas')}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-9 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'ideas'
                  ? 'bg-ink-black text-paper-white'
                  : 'text-stone-gray hover:text-ink-black'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Bank Ide ({filteredIdeas.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-9 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-ink-black text-paper-white'
                  : 'text-stone-gray hover:text-ink-black'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Eksekusi ({filteredItems.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-9 rounded-md text-xs font-semibold transition-colors ${
                viewMode === 'calendar'
                  ? 'bg-ink-black text-paper-white'
                  : 'text-stone-gray hover:text-ink-black'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Kalender</span>
            </button>
          </div>
        </section>

        {/* Project & Channel Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            aria-label="Filter proyek"
            className="min-h-10 px-3 rounded-lg bg-paper-white border border-sand-border text-xs font-medium text-ink-black"
          >
            <option value="all">Semua Proyek</option>
            {INITIAL_PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
            aria-label="Filter kanal"
            className="min-h-10 px-3 rounded-lg bg-paper-white border border-sand-border text-xs font-medium text-ink-black"
          >
            <option value="all">Semua Akun Kanal</option>
            {CONTENT_CHANNELS.map((ch) => (
              <option key={ch.id} value={ch.id}>
                {ch.name} ({ch.handle || ch.platform})
              </option>
            ))}
          </select>
        </div>

        {/* VIEW 1: BANK IDE & RISET KONTEN */}
        {viewMode === 'ideas' && (
          <section className="space-y-4">
            {filteredIdeas.length === 0 ? (
              <EmptyState
                icon={<Lightbulb className="w-5 h-5" strokeWidth={1.5} />}
                title="Bank ide & riset konten masih kosong"
                description="Catat hasil riset hook, referensi video trending, atau sudut pandang konten harian untuk tiap proyek Sedaya agar selalu siap dieksekusi."
                action={
                  <button
                    type="button"
                    onClick={() => setIsIdeaModalOpen(true)}
                    className="btn-pill-terracotta text-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Catat Ide Pertama</span>
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredIdeas.map((idea) => {
                  const proj = INITIAL_PROJECTS.find((p) => p.id === idea.project_id);
                  const ch = CONTENT_CHANNELS.find((c) => c.id === idea.channel_id);
                  return (
                    <article
                      key={idea.id}
                      className="bento-card p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${IDEA_STATUS_META[idea.status].className}`}
                          >
                            {IDEA_STATUS_META[idea.status].label}
                          </span>
                          <span className="text-[11px] font-semibold text-stone-gray">
                            {FORMAT_LABELS[idea.format]}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-ink-black leading-snug">
                          {idea.title}
                        </h3>
                        {idea.hook && (
                          <p className="text-xs text-ink-black bg-warm-cream p-2.5 rounded-lg border border-sand-border">
                            <span className="font-bold text-terracotta">Hook:</span> {idea.hook}
                          </p>
                        )}
                        {idea.angle && (
                          <p className="text-xs text-stone-gray leading-relaxed">{idea.angle}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-gray pt-1">
                          {proj && (
                            <span className="inline-flex items-center gap-1 bg-warm-cream px-2 py-0.5 rounded border border-sand-border">
                              <Building2 className="w-3 h-3" />
                              {proj.name}
                            </span>
                          )}
                          {ch && (
                            <span className="metric-mono bg-paper-white px-2 py-0.5 rounded border border-sand-border">
                              {ch.handle || ch.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-sand-border flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          {idea.reference_url && (
                            <a
                              href={idea.reference_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-bold text-stone-gray hover:text-ink-black px-2 py-1"
                            >
                              <span>Referensi</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteIdeaTarget(idea)}
                            aria-label="Hapus ide"
                            className="p-1.5 rounded-lg text-stone-gray hover:text-ember-orange hover:bg-ember-surface"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {idea.status !== 'diproduksi' && (
                          <button
                            type="button"
                            onClick={() => handlePromoteIdeaToProduction(idea)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-ink-black text-paper-white hover:bg-terracotta transition-colors"
                          >
                            <span>Jadikan Produksi</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* VIEW 2: PAPAN EKSEKUSI HARIAN (KANBAN) */}
        {viewMode === 'kanban' && (
          <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
            {KANBAN_COLUMNS.map((col) => {
              const colItems = filteredItems.filter((i) => i.status === col.status);
              return (
                <div
                  key={col.status}
                  className="bg-warm-cream border border-sand-border rounded-2xl p-3 space-y-3"
                >
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${col.dotClass}`} />
                      <h2 className="text-xs font-bold text-ink-black">{col.label}</h2>
                    </div>
                    <span className="metric-mono text-xs font-bold text-stone-gray">
                      {colItems.length}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {colItems.length === 0 ? (
                      <div className="p-4 text-center text-[11px] text-ash-gray border border-dashed border-sand-border rounded-xl">
                        Kosong
                      </div>
                    ) : (
                      colItems.map((item) => {
                        const ch = CONTENT_CHANNELS.find((c) => c.id === item.channel_id);
                        const proj = INITIAL_PROJECTS.find((p) => p.id === item.project_id);
                        return (
                          <article
                            key={item.id}
                            className="bg-paper-white border border-sand-border rounded-xl p-3 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                              <span className="px-2 py-0.5 rounded bg-warm-cream border border-sand-border text-ink-black">
                                {FORMAT_LABELS[item.format]}
                              </span>
                              <span className="metric-mono text-ash-gray">{item.publish_date}</span>
                            </div>

                            <h3 className="text-xs font-bold text-ink-black leading-snug">
                              {item.title}
                            </h3>

                            <div className="text-[11px] text-stone-gray space-y-0.5">
                              {proj && <div className="truncate">{proj.name}</div>}
                              {ch && (
                                <div className="metric-mono text-ash-gray truncate">
                                  {ch.handle || ch.name}
                                </div>
                              )}
                            </div>

                            <div className="pt-2 border-t border-sand-border flex items-center justify-between gap-1">
                              <select
                                value={item.status}
                                onChange={(e) =>
                                  handleUpdateContentStatus(
                                    item.id,
                                    e.target.value as ContentStatus
                                  )
                                }
                                aria-label={`Status ${item.title}`}
                                className="text-[11px] font-semibold bg-warm-cream border border-sand-border rounded-md px-1.5 py-1 text-ink-black max-w-[120px]"
                              >
                                {KANBAN_COLUMNS.map((c) => (
                                  <option key={c.status} value={c.status}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>

                              <div className="flex items-center gap-0.5">
                                {item.caption && (
                                  <button
                                    type="button"
                                    onClick={() => handleCopyCaption(item.id, item.caption || '')}
                                    aria-label="Salin caption"
                                    className="p-1.5 rounded text-stone-gray hover:text-ink-black hover:bg-warm-cream"
                                  >
                                    {copiedId === item.id ? (
                                      <Check className="w-3.5 h-3.5 text-forest" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                )}
                                {item.post_url && (
                                  <a
                                    href={item.post_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Buka tautan konten"
                                    className="p-1.5 rounded text-stone-gray hover:text-ink-black hover:bg-warm-cream"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setDeleteContentTarget(item)}
                                  aria-label="Hapus konten"
                                  className="p-1.5 rounded text-stone-gray hover:text-ember-orange hover:bg-ember-surface"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* VIEW 3: KALENDER TAYANG BULANAN */}
        {viewMode === 'calendar' && (
          <section className="card-clay p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink-black">
                Kalender Tayang {calendarInfo.monthName} {calendarInfo.year}
              </h2>
              <span className="text-xs metric-mono text-stone-gray">
                Hari ini: {calendarInfo.todayStr}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {Array.from({ length: calendarInfo.daysInMonth }, (_, i) => i + 1).map((day) => {
                const dateStr = `${calendarInfo.year}-${String(calendarInfo.monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayItems = filteredItems.filter((it) => it.publish_date === dateStr);
                const isToday = dateStr === calendarInfo.todayStr;
                return (
                  <div
                    key={dateStr}
                    className={`min-h-24 p-2 rounded-xl border ${
                      isToday
                        ? 'bg-terracotta-surface border-terracotta-border'
                        : 'bg-paper-white border-sand-border'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`text-xs metric-mono font-bold ${
                          isToday ? 'text-terracotta' : 'text-ink-black'
                        }`}
                      >
                        {day}
                      </span>
                      {dayItems.length > 0 && (
                        <span className="text-[10px] metric-mono font-bold text-stone-gray">
                          {dayItems.length}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      {dayItems.map((it) => (
                        <div
                          key={it.id}
                          className="text-[10px] font-semibold px-1.5 py-1 rounded bg-warm-cream border border-sand-border text-ink-black truncate"
                          title={it.title}
                        >
                          {it.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Modal Tambah Ide / Riset */}
        <Modal
          open={isIdeaModalOpen}
          onClose={() => setIsIdeaModalOpen(false)}
          title="Catat Ide & Riset Konten Harian"
          description="Simpan hasil riset konten, hook menarik, dan tautan referensi untuk dieksekusi."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleCreateIdea} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Judul Ide Konten</label>
              <input
                type="text"
                required
                value={ideaForm.title}
                onChange={(e) => setIdeaForm({ ...ideaForm, title: e.target.value })}
                placeholder="Contoh: Tour Rumah Subsidi Rasa Komersil di Grand Sevilla"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Proyek</label>
                <select
                  value={ideaForm.project_id}
                  onChange={(e) => setIdeaForm({ ...ideaForm, project_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  <option value="">Korporat / Umum</option>
                  {INITIAL_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Target Akun Kanal</label>
                <select
                  value={ideaForm.channel_id}
                  onChange={(e) => setIdeaForm({ ...ideaForm, channel_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  {CONTENT_CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.handle || c.platform})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Format</label>
                <select
                  value={ideaForm.format}
                  onChange={(e) => setIdeaForm({ ...ideaForm, format: e.target.value as ContentFormat })}
                  className="input-clay text-xs"
                >
                  {(Object.keys(FORMAT_LABELS) as ContentFormat[]).map((f) => (
                    <option key={f} value={f}>
                      {FORMAT_LABELS[f]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Pilar Konten</label>
                <select
                  value={ideaForm.pillar}
                  onChange={(e) => setIdeaForm({ ...ideaForm, pillar: e.target.value as ContentPillar })}
                  className="input-clay text-xs"
                >
                  {(Object.keys(PILLAR_LABELS) as ContentPillar[]).map((p) => (
                    <option key={p} value={p}>
                      {PILLAR_LABELS[p]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Hook Pembuka (3 Detik Pertama)</label>
              <input
                type="text"
                value={ideaForm.hook}
                onChange={(e) => setIdeaForm({ ...ideaForm, hook: e.target.value })}
                placeholder="Contoh: Gaji UMR masih ngontrak? Cek cicilan 1 jutaan ini..."
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Angle / Poin Utama</label>
              <textarea
                rows={2}
                value={ideaForm.angle}
                onChange={(e) => setIdeaForm({ ...ideaForm, angle: e.target.value })}
                placeholder="Ringkasan alur cerita, shot list, atau CTA"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Link Referensi (IG / TikTok / YouTube)</label>
              <input
                type="url"
                value={ideaForm.reference_url}
                onChange={(e) => setIdeaForm({ ...ideaForm, reference_url: e.target.value })}
                placeholder="https://..."
                className="input-clay text-xs"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsIdeaModalOpen(false)}
                className="btn-pill-ghost text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta text-xs">
                Simpan ke Bank Ide
              </button>
            </div>
          </form>
        </Modal>

        {/* Modal Tambah Eksekusi Konten */}
        <Modal
          open={isContentModalOpen}
          onClose={() => setIsContentModalOpen(false)}
          title="Tambah Eksekusi Konten Harian"
          description="Jadwalkan produksi dan tayang konten untuk akun proyek Sedaya."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleCreateContent} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Judul Konten</label>
              <input
                type="text"
                required
                value={contentForm.title}
                onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                placeholder="Judul konten harian"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Proyek</label>
                <select
                  value={contentForm.project_id}
                  onChange={(e) => setContentForm({ ...contentForm, project_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  <option value="">Korporat / Lintas Proyek</option>
                  {INITIAL_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Akun Kanal</label>
                <select
                  value={contentForm.channel_id}
                  onChange={(e) => setContentForm({ ...contentForm, channel_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  {CONTENT_CHANNELS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.handle || c.platform})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Tanggal Tayang</label>
                <input
                  type="date"
                  required
                  value={contentForm.publish_date}
                  onChange={(e) => setContentForm({ ...contentForm, publish_date: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Format</label>
                <select
                  value={contentForm.format}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, format: e.target.value as ContentFormat })
                  }
                  className="input-clay text-xs"
                >
                  {(Object.keys(FORMAT_LABELS) as ContentFormat[]).map((f) => (
                    <option key={f} value={f}>
                      {FORMAT_LABELS[f]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Status</label>
                <select
                  value={contentForm.status}
                  onChange={(e) =>
                    setContentForm({ ...contentForm, status: e.target.value as ContentStatus })
                  }
                  className="input-clay text-xs"
                >
                  {KANBAN_COLUMNS.map((c) => (
                    <option key={c.status} value={c.status}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Brief / Catatan Produksi</label>
              <textarea
                rows={2}
                value={contentForm.brief}
                onChange={(e) => setContentForm({ ...contentForm, brief: e.target.value })}
                placeholder="Poin shot list, pesan utama, atau promo"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Draft Caption</label>
              <textarea
                rows={2}
                value={contentForm.caption}
                onChange={(e) => setContentForm({ ...contentForm, caption: e.target.value })}
                placeholder="Draft caption & hashtag"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Link Posting / Folder Aset</label>
              <input
                type="url"
                value={contentForm.post_url}
                onChange={(e) => setContentForm({ ...contentForm, post_url: e.target.value })}
                placeholder="https://..."
                className="input-clay text-xs"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsContentModalOpen(false)}
                className="btn-pill-ghost text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta text-xs">
                Simpan Konten
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteContentTarget)}
          onClose={() => setDeleteContentTarget(null)}
          onConfirm={() => {
            if (deleteContentTarget) {
              setItems((prev) => prev.filter((i) => i.id !== deleteContentTarget.id));
            }
          }}
          title="Hapus Konten Harian"
          description={
            deleteContentTarget ? `Hapus konten "${deleteContentTarget.title}" dari antrian?` : ''
          }
          confirmLabel="Ya, Hapus"
          tone="danger"
        />

        <ConfirmDialog
          open={Boolean(deleteIdeaTarget)}
          onClose={() => setDeleteIdeaTarget(null)}
          onConfirm={() => {
            if (deleteIdeaTarget) {
              setIdeas((prev) => prev.filter((i) => i.id !== deleteIdeaTarget.id));
            }
          }}
          title="Hapus Ide Konten"
          description={deleteIdeaTarget ? `Hapus ide "${deleteIdeaTarget.title}" dari bank ide?` : ''}
          confirmLabel="Ya, Hapus"
          tone="danger"
        />
      </div>
    </AppShell>
  );
}
