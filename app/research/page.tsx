'use client';

import { useState, useEffect, useMemo } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/state-blocks';
import { INITIAL_COMPETITORS } from '@/lib/data/seed-research';
import { INITIAL_PROJECTS } from '@/lib/data/seed-data';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
} from '@/lib/storage/persistence';
import { CompetitorBenchmark, MarketResearchNote, MarketResearchCategory } from '@/lib/types/database';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  Compass,
  Plus,
  MapPin,
  Trash2,
  CheckCircle2,
  Search,
  BookOpen,
  ExternalLink,
} from 'lucide-react';

const REGIONS = ['Batang Kuis', 'Lubuk Pakam', 'Patumbak', 'Klumpang', 'Binjai', 'Medan'] as const;

const RESEARCH_CATEGORIES: Record<MarketResearchCategory, string> = {
  tren_pencarian: 'Tren Pencarian & Kata Kunci',
  perilaku_pembeli: 'Perilaku & Keberatan Pembeli',
  harga_kpr: 'Harga & Skema KPR/FLPP',
  potensi_kawasan: 'Potensi Kawasan & Infrastruktur',
  riset_konten_iklan: 'Riset Konten & Iklan',
};

export default function ResearchPage() {
  const [competitors, setCompetitors] = usePersistentState<CompetitorBenchmark[]>(
    STORAGE_KEYS.COMPETITORS,
    INITIAL_COMPETITORS
  );
  const [marketNotes, setMarketNotes] = usePersistentState<MarketResearchNote[]>(
    STORAGE_KEYS.MARKET_RESEARCH,
    []
  );

  const [activeTab, setActiveTab] = useState<'competitors' | 'insights'>('competitors');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MarketResearchCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CompetitorBenchmark | null>(null);
  const [deleteNoteTarget, setDeleteNoteTarget] = useState<MarketResearchNote | null>(null);

  const [noteForm, setNoteForm] = useState({
    research_date: '2026-10-15',
    title: '',
    category: 'perilaku_pembeli' as MarketResearchCategory,
    project_id: INITIAL_PROJECTS[0].id,
    source_name: '',
    source_url: '',
    key_finding: '',
    action_recommendation: '',
    pic_name: 'Ferry Pratama',
  });

  const [formData, setFormData] = useState({
    estate_name: '',
    developer_name: '',
    region: 'Batang Kuis' as CompetitorBenchmark['region'],
    nearest_sedaya_project_id: INITIAL_PROJECTS[0].id,
    price_idr: 166000000,
    dp_promo: '',
    specs_summary: '',
    wall_material: 'Batako' as CompetitorBenchmark['wall_material'],
    distance_highlight: '',
    active_channels: '',
    sedaya_advantage_note: '',
    last_verified_date: '2026-10-15',
  });

  useEffect(() => {
    const today = getClientTodayString();
    setFormData((prev) => ({ ...prev, last_verified_date: today }));
    setNoteForm((prev) => ({ ...prev, research_date: today }));
  }, []);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return marketNotes
      .filter((n) => {
        if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.key_finding.toLowerCase().includes(q) ||
          n.action_recommendation.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.research_date.localeCompare(a.research_date));
  }, [marketNotes, categoryFilter, searchQuery]);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title.trim() || !noteForm.key_finding.trim()) return;
    const entry: MarketResearchNote = {
      id: generateUUID(),
      research_date: noteForm.research_date || getClientTodayString(),
      title: noteForm.title.trim(),
      category: noteForm.category,
      project_id: noteForm.project_id || null,
      source_name: noteForm.source_name.trim() || 'Observasi Lapangan / Digital',
      source_url: noteForm.source_url.trim() || null,
      key_finding: noteForm.key_finding.trim(),
      action_recommendation: noteForm.action_recommendation.trim(),
      pic_name: noteForm.pic_name.trim() || 'Tim Branding',
      updated_at: new Date().toISOString(),
    };
    setMarketNotes((prev) => [entry, ...prev]);
    appendAuditLog(entry.pic_name, 'Riset Pasar', 'Tambah catatan riset', entry.title);
    setIsNoteModalOpen(false);
    setNoteForm((prev) => ({
      ...prev,
      title: '',
      source_name: '',
      source_url: '',
      key_finding: '',
      action_recommendation: '',
    }));
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return competitors.filter((c) => {
      if (regionFilter !== 'all' && c.region !== regionFilter) return false;
      if (!q) return true;
      return (
        c.estate_name.toLowerCase().includes(q) ||
        c.developer_name.toLowerCase().includes(q) ||
        c.dp_promo.toLowerCase().includes(q)
      );
    });
  }, [competitors, regionFilter, searchQuery]);

  const formatIdr = (val: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: CompetitorBenchmark = {
      id: generateUUID(),
      ...formData,
      price_idr: Number(formData.price_idr),
      updated_at: new Date().toISOString(),
    };
    setCompetitors((prev) => [entry, ...prev]);
    appendAuditLog('Ferry Pratama', 'Riset Kompetitor', 'Tambah benchmark', `${entry.estate_name} (${entry.region})`);
    setIsModalOpen(false);
    setFormData((prev) => ({
      ...prev,
      estate_name: '',
      developer_name: '',
      dp_promo: '',
      specs_summary: '',
      distance_highlight: '',
      active_channels: '',
      sedaya_advantage_note: '',
    }));
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setCompetitors((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    appendAuditLog('Ferry Pratama', 'Riset Kompetitor', 'Hapus benchmark', deleteTarget.estate_name);
    setDeleteTarget(null);
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <PageHeader
          section="Riset Pasar"
          meta={
            <span className="metric-mono text-xs">
              {competitors.length} kompetitor • {marketNotes.length} catatan riset
            </span>
          }
          title="Riset Pasar & Pemetaan Kompetitor"
          description="Pantau kompetitor kawasan sekaligus catat temuan riset pasar, tren pencarian, perilaku pembeli, dan rekomendasi aksi marketing."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(true)}
                className="btn-pill-ghost text-xs"
              >
                <BookOpen className="w-4 h-4 text-terracotta" strokeWidth={1.5} />
                <span>Tambah catatan riset</span>
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Catat kompetitor</span>
              </button>
            </div>
          }
        />

        {/* Mode Switcher */}
        <div className="inline-flex items-center p-1 bg-warm-cream border border-sand-border rounded-full">
          <button
            type="button"
            onClick={() => setActiveTab('competitors')}
            className={`inline-flex items-center gap-1.5 px-4 min-h-9 rounded-full text-xs font-bold transition-colors ${
              activeTab === 'competitors'
                ? 'bg-ink-black text-paper-white'
                : 'text-stone-gray hover:text-ink-black'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Pemetaan Kompetitor ({competitors.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('insights')}
            className={`inline-flex items-center gap-1.5 px-4 min-h-9 rounded-full text-xs font-bold transition-colors ${
              activeTab === 'insights'
                ? 'bg-ink-black text-paper-white'
                : 'text-stone-gray hover:text-ink-black'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Catatan Riset Pasar ({marketNotes.length})</span>
          </button>
        </div>

        {activeTab === 'insights' ? (
          <div className="space-y-6">
            <section className="card-cream p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`px-3 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
                    categoryFilter === 'all'
                      ? 'bg-ink-black text-paper-white border-ink-black'
                      : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
                  }`}
                >
                  Semua topik ({marketNotes.length})
                </button>
                {(Object.keys(RESEARCH_CATEGORIES) as MarketResearchCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
                      categoryFilter === cat
                        ? 'bg-ink-black text-paper-white border-ink-black'
                        : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
                    }`}
                  >
                    {RESEARCH_CATEGORIES[cat]}
                  </button>
                ))}
              </div>
            </section>

            {filteredNotes.length === 0 ? (
              <EmptyState
                icon={<BookOpen className="w-5 h-5" strokeWidth={1.5} />}
                title="Belum ada catatan riset pasar"
                description="Dokumentasikan temuan riset tren pencarian, keberatan calon pembeli, perubahan aturan KPR, atau riset konten & iklan."
                action={
                  <button
                    type="button"
                    onClick={() => setIsNoteModalOpen(true)}
                    className="btn-pill-terracotta text-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Catat riset pertama</span>
                  </button>
                }
              />
            ) : (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredNotes.map((note) => {
                  const proj = INITIAL_PROJECTS.find((p) => p.id === note.project_id);
                  return (
                    <article key={note.id} className="bento-card p-5 space-y-3 flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-terracotta-surface text-terracotta border border-terracotta-border">
                            {RESEARCH_CATEGORIES[note.category]}
                          </span>
                          <span className="text-xs metric-mono text-ash-gray">{note.research_date}</span>
                        </div>
                        <h3 className="text-base font-bold text-ink-black">{note.title}</h3>
                        <p className="text-xs text-stone-gray leading-relaxed">{note.key_finding}</p>
                        {note.action_recommendation && (
                          <div className="p-3 rounded-xl bg-warm-cream border border-sand-border text-xs text-ink-black">
                            <span className="font-bold text-forest block mb-0.5">Rekomendasi Aksi Marketing:</span>
                            {note.action_recommendation}
                          </div>
                        )}
                      </div>
                      <div className="pt-3 border-t border-sand-border flex items-center justify-between text-xs text-stone-gray">
                        <div className="flex flex-wrap items-center gap-2">
                          <span>Sumber: <strong className="text-ink-black">{note.source_name}</strong></span>
                          {proj && <span>• {proj.name}</span>}
                        </div>
                        <div className="flex items-center gap-1">
                          {note.source_url && (
                            <a
                              href={note.source_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg hover:bg-warm-cream text-stone-gray hover:text-ink-black"
                              aria-label="Buka sumber"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleteNoteTarget(note)}
                            className="p-1.5 rounded-lg hover:bg-ember-surface text-stone-gray hover:text-ember-orange"
                            aria-label="Hapus catatan"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </div>
        ) : (
        <>

        {/* Filter Bar */}
        <section className="card-cream p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRegionFilter('all')}
              className={`px-3 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
                regionFilter === 'all'
                  ? 'bg-ink-black text-paper-white border-ink-black'
                  : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
              }`}
            >
              Semua wilayah ({competitors.length})
            </button>
            {REGIONS.map((reg) => {
              const count = competitors.filter((c) => c.region === reg).length;
              if (count === 0) return null;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => setRegionFilter(reg)}
                  className={`px-3 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
                    regionFilter === reg
                      ? 'bg-ink-black text-paper-white border-ink-black'
                      : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
                  }`}
                >
                  {reg} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search
              className="w-4 h-4 text-ash-gray absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari perumahan atau promo"
              aria-label="Cari kompetitor"
              className="input-clay pl-9 text-xs min-h-10"
            />
          </div>
        </section>

        {/* Competitor Comparison Cards */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Compass className="w-5 h-5" strokeWidth={1.5} />}
            title="Belum ada data riset kompetitor"
            description="Tambahkan hasil survei lapangan kompetitor di sekitar proyek Sedaya agar tim marketing dan CRO memiliki argumen perbandingan yang akurat."
            action={
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="btn-pill-terracotta"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Catat kompetitor pertama</span>
              </button>
            }
          />
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((comp) => {
              const sedayaMatch = INITIAL_PROJECTS.find(
                (p) => p.id === comp.nearest_sedaya_project_id
              );
              return (
                <article key={comp.id} className="card-clay space-y-4">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-sand-border">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md bg-warm-cream border border-sand-border text-stone-gray">
                          <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                          {comp.region}
                        </span>
                        <span className="text-xs text-ash-gray metric-mono">
                          Diverifikasi {comp.last_verified_date}
                        </span>
                      </div>
                      <h2 className="text-base font-semibold text-ink-black">
                        {comp.estate_name}
                      </h2>
                      <p className="text-xs text-stone-gray">
                        Pengembang: {comp.developer_name} • Pembanding: {sedayaMatch?.name || 'Sedaya'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(comp)}
                      aria-label={`Hapus data ${comp.estate_name}`}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-sand-border text-stone-gray hover:text-ember-orange hover:border-ember-border transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-warm-cream border border-sand-border">
                      <span className="text-ash-gray block">Harga jual</span>
                      <span className="metric-mono text-sm font-medium text-ink-black mt-0.5 block">
                        {formatIdr(comp.price_idr)}
                      </span>
                    </div>
                    <div className="p-3 rounded-lg bg-warm-cream border border-sand-border">
                      <span className="text-ash-gray block">Material dinding</span>
                      <span className="text-sm font-medium text-ink-black mt-0.5 block">
                        {comp.wall_material}
                      </span>
                    </div>
                  </div>

                  <dl className="space-y-2 text-xs">
                    <div>
                      <dt className="text-ash-gray">Skema DP & promo</dt>
                      <dd className="text-ink-black font-medium mt-0.5">{comp.dp_promo}</dd>
                    </div>
                    <div>
                      <dt className="text-ash-gray">Spesifikasi & jarak utama</dt>
                      <dd className="text-stone-gray mt-0.5">
                        {comp.specs_summary} ({comp.distance_highlight})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ash-gray">Kanal promosi aktif</dt>
                      <dd className="text-stone-gray mt-0.5">{comp.active_channels}</dd>
                    </div>
                  </dl>

                  <div className="p-3.5 rounded-lg bg-forest-surface border border-forest-border flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <span className="font-semibold text-forest block">
                        Keunggulan Sedaya ({sedayaMatch?.name || 'Proyek terkait'})
                      </span>
                      <p className="text-ink-black mt-0.5 leading-relaxed">
                        {comp.sedaya_advantage_note}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Modal: Catat Kompetitor Baru */}
        <Modal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Catat benchmark kompetitor"
          subtitle="Dokumentasikan hasil observasi harga, promo, dan spesifikasi pesaing."
        >
          <form onSubmit={handleCreate} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Nama perumahan kompetitor
                </label>
                <input
                  type="text"
                  required
                  value={formData.estate_name}
                  onChange={(e) => setFormData({ ...formData, estate_name: e.target.value })}
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Nama pengembang
                </label>
                <input
                  type="text"
                  required
                  value={formData.developer_name}
                  onChange={(e) => setFormData({ ...formData, developer_name: e.target.value })}
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">Wilayah</label>
                <select
                  value={formData.region}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      region: e.target.value as CompetitorBenchmark['region'],
                    })
                  }
                  className="input-clay text-xs"
                >
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Proyek Sedaya pembanding
                </label>
                <select
                  value={formData.nearest_sedaya_project_id}
                  onChange={(e) =>
                    setFormData({ ...formData, nearest_sedaya_project_id: e.target.value })
                  }
                  className="input-clay text-xs"
                >
                  {INITIAL_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Material dinding
                </label>
                <select
                  value={formData.wall_material}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      wall_material: e.target.value as CompetitorBenchmark['wall_material'],
                    })
                  }
                  className="input-clay text-xs"
                >
                  <option value="Bata Merah">Bata Merah</option>
                  <option value="Batako">Batako</option>
                  <option value="Bata Ringan / Hebel">Bata Ringan / Hebel</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Harga jual (Rp)
                </label>
                <input
                  type="number"
                  step={1000000}
                  required
                  value={formData.price_idr}
                  onChange={(e) => setFormData({ ...formData, price_idr: Number(e.target.value) })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Jarak ke fasilitas utama
                </label>
                <input
                  type="text"
                  required
                  value={formData.distance_highlight}
                  onChange={(e) =>
                    setFormData({ ...formData, distance_highlight: e.target.value })
                  }
                  placeholder="Contoh: 15 menit ke Kualanamu"
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Skema DP & promo kompetitor
              </label>
              <input
                type="text"
                required
                value={formData.dp_promo}
                onChange={(e) => setFormData({ ...formData, dp_promo: e.target.value })}
                placeholder="Contoh: DP Rp 2 Juta, biaya akad ditanggung pembeli"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Ringkasan spesifikasi
                </label>
                <input
                  type="text"
                  required
                  value={formData.specs_summary}
                  onChange={(e) => setFormData({ ...formData, specs_summary: e.target.value })}
                  placeholder="Tipe 36/72, jalan 6m"
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Kanal promosi aktif
                </label>
                <input
                  type="text"
                  required
                  value={formData.active_channels}
                  onChange={(e) => setFormData({ ...formData, active_channels: e.target.value })}
                  placeholder="Meta Ads, spanduk, agen"
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Catatan keunggulan Sedaya untuk argumen sales
              </label>
              <textarea
                rows={2}
                required
                value={formData.sedaya_advantage_note}
                onChange={(e) =>
                  setFormData({ ...formData, sedaya_advantage_note: e.target.value })
                }
                placeholder="Poin pembeda konkret proyek Sedaya dibanding kompetitor ini"
                className="input-clay text-xs min-h-[72px]"
              />
            </div>

            <div className="pt-3 border-t border-sand-border flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn-pill-ghost"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta">
                Simpan riset
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={deleteTarget !== null}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
          title="Hapus data riset kompetitor"
          description={`Data pembanding untuk ${deleteTarget?.estate_name || ''} akan dihapus dari daftar riset.`}
          confirmLabel="Hapus data"
        />

        </>
        )}

        {/* Modal Tambah Catatan Riset Pasar */}
        <Modal
          open={isNoteModalOpen}
          onClose={() => setIsNoteModalOpen(false)}
          title="Tambah Catatan Riset Pasar"
          description="Simpan insight pasar, perilaku pembeli, atau temuan riset lapangan/digital."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleCreateNote} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">Judul Temuan Riset</label>
              <input
                type="text"
                required
                value={noteForm.title}
                onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                placeholder="Contoh: Lonjakan pencarian rumah subsidi dekat Bandara Kualanamu"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">Kategori Riset</label>
                <select
                  value={noteForm.category}
                  onChange={(e) =>
                    setNoteForm({ ...noteForm, category: e.target.value as MarketResearchCategory })
                  }
                  className="input-clay text-xs"
                >
                  {(Object.keys(RESEARCH_CATEGORIES) as MarketResearchCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {RESEARCH_CATEGORIES[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">Tanggal Riset</label>
                <input
                  type="date"
                  required
                  value={noteForm.research_date}
                  onChange={(e) => setNoteForm({ ...noteForm, research_date: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">Proyek Relevan</label>
                <select
                  value={noteForm.project_id}
                  onChange={(e) => setNoteForm({ ...noteForm, project_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  <option value="">Lintas Proyek / Umum</option>
                  {INITIAL_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">Sumber Data</label>
                <input
                  type="text"
                  value={noteForm.source_name}
                  onChange={(e) => setNoteForm({ ...noteForm, source_name: e.target.value })}
                  placeholder="Google Trends / Survei Lapangan / Meta Ads Library"
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">Ringkasan Temuan Utama</label>
              <textarea
                rows={3}
                required
                value={noteForm.key_finding}
                onChange={(e) => setNoteForm({ ...noteForm, key_finding: e.target.value })}
                placeholder="Uraikan data, pola perilaku, atau insight yang ditemukan"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">Rekomendasi Aksi Marketing</label>
              <textarea
                rows={2}
                value={noteForm.action_recommendation}
                onChange={(e) => setNoteForm({ ...noteForm, action_recommendation: e.target.value })}
                placeholder="Langkah konkret untuk konten, penawaran, atau targeting iklan"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">Tautan Referensi (opsional)</label>
              <input
                type="url"
                value={noteForm.source_url}
                onChange={(e) => setNoteForm({ ...noteForm, source_url: e.target.value })}
                placeholder="https://..."
                className="input-clay text-xs"
              />
            </div>

            <div className="pt-3 border-t border-sand-border flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsNoteModalOpen(false)}
                className="btn-pill-ghost"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta">
                Simpan catatan
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={deleteNoteTarget !== null}
          onClose={() => setDeleteNoteTarget(null)}
          onConfirm={() => {
            if (deleteNoteTarget) {
              setMarketNotes((prev) => prev.filter((n) => n.id !== deleteNoteTarget.id));
            }
          }}
          title="Hapus catatan riset pasar"
          description={`Catatan "${deleteNoteTarget?.title || ''}" akan dihapus permanen.`}
          confirmLabel="Hapus catatan"
        />
      </div>
    </AppShell>
  );
}
