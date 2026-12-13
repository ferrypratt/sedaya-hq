'use client';

import { useState, useEffect, useMemo } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/state-blocks';
import { INITIAL_LEADS } from '@/lib/data/seed-leads';
import { INITIAL_PROJECTS, SEDAYA_CRO_SALES } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
} from '@/lib/storage/persistence';
import {
  LeadRecord,
  LeadStage,
  LeadSource,
  KprDocumentChecklist,
} from '@/lib/types/database';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  UserCheck,
  Plus,
  Phone,
  Search,
  CheckSquare,
  Square,
  Clock,
  Trash2,
  Building2,
  FileCheck2,
} from 'lucide-react';

const STAGE_CONFIG: Record<LeadStage, { label: string; badgeClass: string }> = {
  lead_masuk: {
    label: 'Lead masuk',
    badgeClass: 'bg-warm-cream text-stone-gray border-sand-border',
  },
  respon_awal: {
    label: 'Respon awal',
    badgeClass: 'bg-warm-cream text-ink-black border-sand-border',
  },
  jadwal_survey: {
    label: 'Jadwal survey',
    badgeClass: 'bg-warm-surface text-ink-black border-sand-hover',
  },
  sudah_survey: {
    label: 'Sudah survey',
    badgeClass: 'bg-warm-surface text-ink-black border-sand-hover',
  },
  booking_fee: {
    label: 'Booking fee',
    badgeClass: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  berkas_bank: {
    label: 'Berkas bank',
    badgeClass: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  sp3k: {
    label: 'SP3K terbit',
    badgeClass: 'bg-forest-surface text-forest border-forest-border',
  },
  akad: {
    label: 'Akad selesai',
    badgeClass: 'bg-ink-black text-paper-white border-ink-black',
  },
  batal: {
    label: 'Batal / gugur',
    badgeClass: 'bg-ember-surface text-ember-orange border-ember-border',
  },
};

const SOURCE_LABELS: Record<LeadSource, string> = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  website: 'Website',
  google_maps: 'Google Maps',
  whatsapp: 'WhatsApp',
  open_booth: 'Open Booth',
  pameran: 'Event / Pameran',
  sosialisasi: 'Sosialisasi',
  referral: 'Referral',
  baliho: 'Alat Peraga / Baliho',
};

const DIGITAL_SOURCES: LeadSource[] = ['instagram', 'tiktok', 'youtube', 'website', 'google_maps', 'whatsapp'];

const KPR_DOC_ITEMS: { key: keyof Omit<KprDocumentChecklist, 'jadwal_akad'>; label: string }[] = [
  { key: 'ktp_kk', label: 'KTP & Kartu Keluarga' },
  { key: 'npwp', label: 'NPWP & SPT Tahunan' },
  { key: 'slip_gaji', label: 'Slip gaji 3 bulan terakhir' },
  { key: 'rekening_koran', label: 'Rekening koran 3 bulan' },
  { key: 'slik_ojk_clean', label: 'Verifikasi SLIK OJK / BI Checking lancar' },
  { key: 'wawancara_bank', label: 'Wawancara bank (BTN / BSI / Sumut)' },
  { key: 'sp3k_terbit', label: 'SP3K disetujui bank' },
];

export default function LeadsPage() {
  const [leads, setLeads] = usePersistentState<LeadRecord[]>(
    STORAGE_KEYS.LEADS,
    INITIAL_LEADS
  );

  const [todayStr, setTodayStr] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | LeadStage>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<'all' | LeadSource>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<LeadRecord | null>(null);

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    project_id: INITIAL_PROJECTS[0].id,
    kavling_code: '',
    source: 'instagram' as LeadSource,
    channel_id: INITIAL_CHANNELS[0]?.id || '',
    stage: 'lead_masuk' as LeadStage,
    cro_name: SEDAYA_CRO_SALES[0],
    bank_target: 'BTN' as 'BTN' | 'BSI' | 'Bank Sumut' | 'Mandiri' | 'Cash',
    estimated_income_idr: 4500000,
    next_followup_date: '',
    notes: '',
  });

  useEffect(() => {
    const today = getClientTodayString();
    setTodayStr(today);
    setFormData((prev) => ({ ...prev, next_followup_date: today }));
  }, []);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (stageFilter !== 'all' && lead.stage !== stageFilter) return false;
      if (projectFilter !== 'all' && lead.project_id !== projectFilter) return false;
      if (sourceFilter !== 'all' && lead.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        lead.full_name.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.cro_name.toLowerCase().includes(q) ||
        (lead.kavling_code || '').toLowerCase().includes(q)
      );
    });
  }, [leads, stageFilter, projectFilter, sourceFilter, searchQuery]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || filteredLeads[0] || null,
    [leads, selectedLeadId, filteredLeads]
  );

  // Funnel KPI Calculations
  const totalLeads = leads.length;
  const overdueFollowup = todayStr
    ? leads.filter(
        (l) =>
          l.stage !== 'akad' &&
          l.stage !== 'batal' &&
          l.next_followup_date &&
          l.next_followup_date < todayStr
      ).length
    : 0;
  const surveyedOrBeyond = leads.filter((l) =>
    ['sudah_survey', 'booking_fee', 'berkas_bank', 'sp3k', 'akad'].includes(l.stage)
  ).length;
  const bookedOrBeyond = leads.filter((l) =>
    ['booking_fee', 'berkas_bank', 'sp3k', 'akad'].includes(l.stage)
  ).length;
  const surveyToBookingPct =
    surveyedOrBeyond > 0 ? Math.round((bookedOrBeyond / surveyedOrBeyond) * 100) : 0;

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const today = todayStr || getClientTodayString();
    const selectedCh = INITIAL_CHANNELS.find((c) => c.id === formData.channel_id);
    const newLead: LeadRecord = {
      id: generateUUID(),
      full_name: formData.full_name.trim(),
      phone: formData.phone.trim(),
      project_id: formData.project_id,
      kavling_code: formData.kavling_code.trim() || null,
      source: formData.source,
      channel_id: selectedCh ? selectedCh.id : null,
      channel_label: selectedCh
        ? `${selectedCh.name} (${selectedCh.handle || selectedCh.platform})`
        : SOURCE_LABELS[formData.source],
      stage: formData.stage,
      cro_name: formData.cro_name.trim(),
      bank_target: formData.bank_target,
      estimated_income_idr: Number(formData.estimated_income_idr) || null,
      created_date: today,
      last_followup_date: today,
      next_followup_date: formData.next_followup_date || today,
      notes: formData.notes.trim() || null,
      kpr_docs: {
        ktp_kk: false,
        npwp: false,
        slip_gaji: false,
        rekening_koran: false,
        slik_ojk_clean: false,
        wawancara_bank: false,
        sp3k_terbit: false,
        jadwal_akad: null,
      },
      updated_at: new Date().toISOString(),
    };

    setLeads((prev) => [newLead, ...prev]);
    setSelectedLeadId(newLead.id);
    setIsAddOpen(false);
    appendAuditLog('Ferry Pratama', 'Prospek & KPR', 'Tambah prospek', `${newLead.full_name} (${SOURCE_LABELS[newLead.source]})`);
    setFormData((prev) => ({
      ...prev,
      full_name: '',
      phone: '',
      kavling_code: '',
      notes: '',
    }));
  };

  const handleStageChange = (leadId: string, nextStage: LeadStage) => {
    const today = todayStr || getClientTodayString();
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              stage: nextStage,
              last_followup_date: today,
              updated_at: new Date().toISOString(),
            }
          : l
      )
    );
    const target = leads.find((l) => l.id === leadId);
    appendAuditLog('Ferry Pratama', 'Prospek & KPR', 'Ubah tahap prospek', `${target?.full_name || leadId} -> ${STAGE_CONFIG[nextStage].label}`);
  };

  const handleToggleKprDoc = (
    leadId: string,
    docKey: keyof Omit<KprDocumentChecklist, 'jadwal_akad'>
  ) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              kpr_docs: {
                ...l.kpr_docs,
                [docKey]: !l.kpr_docs[docKey],
              },
              updated_at: new Date().toISOString(),
            }
          : l
      )
    );
  };

  const handleUpdateAkadDate = (leadId: string, dateVal: string) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              kpr_docs: {
                ...l.kpr_docs,
                jadwal_akad: dateVal || null,
              },
              updated_at: new Date().toISOString(),
            }
          : l
      )
    );
  };

  const confirmDeleteLead = () => {
    if (!deleteTarget) return;
    setLeads((prev) => prev.filter((l) => l.id !== deleteTarget.id));
    appendAuditLog('Ferry Pratama', 'Prospek & KPR', 'Hapus prospek', deleteTarget.full_name);
    if (selectedLeadId === deleteTarget.id) setSelectedLeadId(null);
    setDeleteTarget(null);
  };

  const getDocCompletion = (docs: KprDocumentChecklist) => {
    const done = KPR_DOC_ITEMS.filter((item) => docs[item.key]).length;
    return { done, total: KPR_DOC_ITEMS.length };
  };

  const getWhatsAppFollowupUrl = (lead: LeadRecord) => {
    const projName =
      INITIAL_PROJECTS.find((p) => p.id === lead.project_id)?.name || 'Sedaya Property';
    const msg = `Halo Bapak/Ibu ${lead.full_name}, saya ${lead.cro_name} dari PT Sedaya Property terkait minat unit di ${projName}. Apakah ada waktu yang nyaman hari ini untuk diskusi kelanjutan ${STAGE_CONFIG[lead.stage].label.toLowerCase()}?`;
    return `https://wa.me/${lead.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <AppShell>
      <div className="space-y-8">
        <PageHeader
          section="Digital & Konten"
          meta={
            <span className="metric-mono text-xs">
              {totalLeads} leads • {leads.filter((l) => DIGITAL_SOURCES.includes(l.source)).length} dari kanal digital
            </span>
          }
          title="Leads Tracker (Kanal Digital & Lapangan)"
          description="Catat dan lacak asal leads dari akun Instagram, TikTok, Website, Google Maps, dan YouTube Sedaya hingga konversi survey, NUP, dan booking."
          actions={
            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="btn-pill-terracotta"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Tambah lead baru</span>
            </button>
          }
        />

        {/* Digital Channel Attribution Strip */}
        <section className="card-cream p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold text-ink-black">
              Distribusi Leads per Sumber Kanal Digital
            </span>
            <span className="text-xs metric-mono text-stone-gray">
              Digital: {leads.filter((l) => DIGITAL_SOURCES.includes(l.source)).length} / {totalLeads} leads
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {(['instagram', 'tiktok', 'website', 'google_maps', 'youtube', 'open_booth'] as LeadSource[]).map(
              (src) => {
                const count = leads.filter((l) => l.source === src).length;
                const active = sourceFilter === src;
                return (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setSourceFilter(active ? 'all' : src)}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-ink-black text-paper-white border-ink-black'
                        : 'bg-paper-white text-ink-black border-sand-border hover:border-ink-black'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold block truncate ${
                        active ? 'text-paper-white/80' : 'text-stone-gray'
                      }`}
                    >
                      {SOURCE_LABELS[src]}
                    </span>
                    <span className="metric-mono text-lg font-bold block mt-0.5">{count}</span>
                  </button>
                );
              }
            )}
          </div>
        </section>

        {/* Compact Funnel Stat Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-clay space-y-1.5">
            <span className="text-xs font-medium text-stone-gray">Total prospek</span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-ink-black leading-none">
                {totalLeads}
              </span>
              <span className="text-xs text-ash-gray">semua sumber</span>
            </div>
          </div>
          <div className="card-clay space-y-1.5">
            <span className="text-xs font-medium text-stone-gray">Perlu follow-up (SLA)</span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-ember-orange leading-none">
                {overdueFollowup}
              </span>
              <span className="text-xs text-ash-gray">lewat jadwal</span>
            </div>
          </div>
          <div className="card-clay space-y-1.5">
            <span className="text-xs font-medium text-stone-gray">Tahap booking & bank</span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-terracotta leading-none">
                {bookedOrBeyond}
              </span>
              <span className="text-xs text-ash-gray">unit diproses</span>
            </div>
          </div>
          <div className="card-clay space-y-1.5">
            <span className="text-xs font-medium text-stone-gray">Konversi survey ke booking</span>
            <div className="flex items-baseline gap-2">
              <span className="metric-mono text-[28px] font-medium text-forest leading-none">
                {surveyToBookingPct}%
              </span>
              <span className="text-xs text-ash-gray">{bookedOrBeyond}/{surveyedOrBeyond} survey</span>
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="card-cream p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-ash-gray absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, telepon, CRO, kavling"
              aria-label="Cari prospek"
              className="input-clay pl-9 text-xs"
            />
          </div>

          <select
            aria-label="Filter tahap prospek"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as 'all' | LeadStage)}
            className="input-clay text-xs"
          >
            <option value="all">Semua tahap pipeline</option>
            {(Object.keys(STAGE_CONFIG) as LeadStage[]).map((st) => (
              <option key={st} value={st}>
                {STAGE_CONFIG[st].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter proyek"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="input-clay text-xs"
          >
            <option value="all">Semua proyek</option>
            {INITIAL_PROJECTS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter sumber kanal"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'all' | LeadSource)}
            className="input-clay text-xs"
          >
            <option value="all">Semua sumber kanal</option>
            {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((src) => (
              <option key={src} value={src}>
                {SOURCE_LABELS[src]}
              </option>
            ))}
          </select>
        </section>

        {/* Split Workbench: Lead List (7 cols) + KPR FLPP Document Checklist Panel (5 cols) */}
        {filteredLeads.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="w-5 h-5" strokeWidth={1.5} />}
            title="Belum ada prospek yang sesuai filter"
            description="Tambahkan prospek baru dari Instagram, TikTok, WhatsApp, atau pameran untuk mulai melacak konversi hingga akad kredit."
            action={
              <button
                type="button"
                onClick={() => setIsAddOpen(true)}
                className="btn-pill-terracotta"
              >
                <Plus className="w-4 h-4" strokeWidth={1.5} />
                <span>Tambah prospek pertama</span>
              </button>
            }
          />
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Lead List */}
            <div className="lg:col-span-7 space-y-3">
              {filteredLeads.map((lead) => {
                const project = INITIAL_PROJECTS.find((p) => p.id === lead.project_id);
                const docStat = getDocCompletion(lead.kpr_docs);
                const isOverdue =
                  todayStr &&
                  lead.stage !== 'akad' &&
                  lead.stage !== 'batal' &&
                  lead.next_followup_date &&
                  lead.next_followup_date < todayStr;
                const isSelected = selectedLead?.id === lead.id;

                return (
                  <article
                    key={lead.id}
                    className={`card-clay p-4 space-y-3 cursor-pointer ${
                      isSelected ? 'border-terracotta' : 'hover:border-sand-hover'
                    }`}
                    onClick={() => setSelectedLeadId(lead.id)}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-sm font-semibold text-ink-black">
                            {lead.full_name}
                          </h2>
                          <span
                            className={`px-2 py-0.5 rounded-md text-xs font-medium border ${STAGE_CONFIG[lead.stage].badgeClass}`}
                          >
                            {STAGE_CONFIG[lead.stage].label}
                          </span>
                          {lead.kavling_code && (
                            <span className="metric-mono text-xs px-2 py-0.5 rounded-md bg-warm-cream border border-sand-border text-ink-black">
                              Blok {lead.kavling_code}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-gray">
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-ash-gray" strokeWidth={1.5} />
                            {project?.name || 'Umum'}
                          </span>
                          <span aria-hidden="true">•</span>
                          <span>Sumber: {SOURCE_LABELS[lead.source]}</span>
                          <span aria-hidden="true">•</span>
                          <span>CRO: {lead.cro_name}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <a
                          href={getWhatsAppFollowupUrl(lead)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-pill-ghost min-h-9 px-2.5 text-xs"
                          aria-label={`Hubungi ${lead.full_name} via WhatsApp`}
                        >
                          <Phone className="w-3.5 h-3.5 text-forest" strokeWidth={1.5} />
                          <span>WA</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(lead)}
                          className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-sand-border text-stone-gray hover:text-ember-orange hover:border-ember-border transition-colors"
                          aria-label={`Hapus prospek ${lead.full_name}`}
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>

                    {lead.notes && (
                      <p className="text-xs text-stone-gray leading-relaxed">{lead.notes}</p>
                    )}

                    <div
                      className="pt-3 border-t border-sand-border flex flex-wrap items-center justify-between gap-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="metric-mono text-stone-gray inline-flex items-center gap-1">
                          <FileCheck2 className="w-3.5 h-3.5 text-ash-gray" strokeWidth={1.5} />
                          Berkas {docStat.done}/{docStat.total}
                        </span>
                        {isOverdue && (
                          <span className="inline-flex items-center gap-1 text-ember-orange font-medium">
                            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                            Lewat jadwal follow-up ({lead.next_followup_date})
                          </span>
                        )}
                      </div>

                      <select
                        aria-label={`Ubah tahap untuk ${lead.full_name}`}
                        value={lead.stage}
                        onChange={(e) => handleStageChange(lead.id, e.target.value as LeadStage)}
                        className="text-xs font-medium bg-warm-cream border border-sand-border rounded-lg px-2.5 min-h-9 text-ink-black"
                      >
                        {(Object.keys(STAGE_CONFIG) as LeadStage[]).map((st) => (
                          <option key={st} value={st}>
                            {STAGE_CONFIG[st].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Right 5 Cols: Interactive KPR FLPP Document Checklist Panel */}
            <aside className="lg:col-span-5 card-clay space-y-5 lg:sticky lg:top-20">
              {selectedLead ? (
                <>
                  <div className="pb-4 border-b border-sand-border space-y-1">
                    <span className="text-xs text-terracotta font-medium block">
                      Checklist pemberkasan KPR FLPP
                    </span>
                    <h2 className="text-base font-semibold text-ink-black">
                      {selectedLead.full_name}
                    </h2>
                    <p className="text-xs text-stone-gray metric-mono">
                      {selectedLead.phone} • Bank target: {selectedLead.bank_target || 'Belum ditentukan'}
                      {selectedLead.kavling_code ? ` • Blok ${selectedLead.kavling_code}` : ''}
                    </p>
                  </div>

                  {/* Checklist Progress */}
                  {(() => {
                    const { done, total } = getDocCompletion(selectedLead.kpr_docs);
                    const pct = Math.round((done / total) * 100);
                    return (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-stone-gray">Kelengkapan berkas bank</span>
                          <span className="metric-mono font-medium text-ink-black">
                            {done}/{total} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-sm bg-warm-cream border border-sand-border overflow-hidden">
                          <div
                            className="h-full bg-forest"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Interactive Checkboxes */}
                  <div className="space-y-1.5">
                    {KPR_DOC_ITEMS.map((doc) => {
                      const checked = selectedLead.kpr_docs[doc.key];
                      return (
                        <button
                          key={doc.key}
                          type="button"
                          onClick={() => handleToggleKprDoc(selectedLead.id, doc.key)}
                          className={`w-full flex items-center justify-between px-3 min-h-11 rounded-lg border text-left text-xs transition-colors ${
                            checked
                              ? 'bg-forest-surface border-forest-border text-ink-black font-medium'
                              : 'bg-warm-cream border-sand-border text-stone-gray hover:text-ink-black'
                          }`}
                        >
                          <span>{doc.label}</span>
                          {checked ? (
                            <CheckSquare className="w-4 h-4 text-forest shrink-0" strokeWidth={1.5} />
                          ) : (
                            <Square className="w-4 h-4 text-ash-gray shrink-0" strokeWidth={1.5} />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Jadwal Akad Picker */}
                  <div className="pt-3 border-t border-sand-border space-y-2">
                    <label
                      htmlFor="akad-date-input"
                      className="block text-xs font-medium text-stone-gray"
                    >
                      Jadwal akad kredit bank
                    </label>
                    <input
                      id="akad-date-input"
                      type="date"
                      value={selectedLead.kpr_docs.jadwal_akad || ''}
                      onChange={(e) => handleUpdateAkadDate(selectedLead.id, e.target.value)}
                      className="input-clay text-xs"
                    />
                  </div>
                </>
              ) : (
                <p className="text-xs text-stone-gray">
                  Pilih salah satu prospek di sebelah kiri untuk mengelola checklist berkas KPR FLPP.
                </p>
              )}
            </aside>
          </section>
        )}

        {/* Modal: Tambah Prospek Baru */}
        <Modal
          open={isAddOpen}
          onClose={() => setIsAddOpen(false)}
          title="Tambah prospek baru"
          subtitle="Catat calon pembeli dari media sosial, WhatsApp, pameran, atau referral."
        >
          <form onSubmit={handleCreateLead} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Nama lengkap prospek
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  placeholder="Nama calon pembeli"
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Nomor WhatsApp (628...)
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="62812xxxxxxxx"
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Proyek diminati
                </label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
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
                  Kode kavling (opsional)
                </label>
                <input
                  type="text"
                  value={formData.kavling_code}
                  onChange={(e) => setFormData({ ...formData, kavling_code: e.target.value })}
                  placeholder="Contoh: B-08"
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Platform / sumber lead
                </label>
                <select
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}
                  className="input-clay text-xs"
                >
                  {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((src) => (
                    <option key={src} value={src}>
                      {SOURCE_LABELS[src]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Akun kanal digital spesifik
                </label>
                <select
                  value={formData.channel_id}
                  onChange={(e) => setFormData({ ...formData, channel_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  <option value="">Umum / Non-akun digital</option>
                  {INITIAL_CHANNELS.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name} ({ch.handle || ch.platform})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Bank target
                </label>
                <select
                  value={formData.bank_target}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      bank_target: e.target.value as typeof formData.bank_target,
                    })
                  }
                  className="input-clay text-xs"
                >
                  <option value="BTN">Bank BTN</option>
                  <option value="BSI">BSI</option>
                  <option value="Bank Sumut">Bank Sumut</option>
                  <option value="Mandiri">Mandiri</option>
                  <option value="Cash">Cash Keras</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Jadwal follow-up
                </label>
                <input
                  type="date"
                  value={formData.next_followup_date}
                  onChange={(e) =>
                    setFormData({ ...formData, next_followup_date: e.target.value })
                  }
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="lead-cro" className="block text-xs font-medium text-stone-gray mb-1">
                  CRO / Sales penanggung jawab
                </label>
                <select
                  id="lead-cro"
                  required
                  value={formData.cro_name}
                  onChange={(e) => setFormData({ ...formData, cro_name: e.target.value })}
                  className="input-clay text-xs"
                >
                  <optgroup label="Tim CRO / Sales Sedaya">
                    {SEDAYA_CRO_SALES.map((cro) => (
                      <option key={cro} value={cro}>
                        {cro}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Lainnya">
                    <option value="Direct Marketing">Direct Marketing (Belum assign CRO)</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-gray mb-1">
                  Estimasi penghasilan / bln (Rp)
                </label>
                <input
                  type="number"
                  step={250000}
                  value={formData.estimated_income_idr}
                  onChange={(e) =>
                    setFormData({ ...formData, estimated_income_idr: Number(e.target.value) })
                  }
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Catatan kebutuhan konsumen
              </label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Pekerjaan, preferensi blok, atau status BI Checking"
                className="input-clay text-xs min-h-[72px]"
              />
            </div>

            <div className="pt-3 border-t border-sand-border flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="btn-pill-ghost"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta">
                Simpan prospek
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={deleteTarget !== null}
          onClose={() => setDeleteTarget(null)}
          onConfirm={confirmDeleteLead}
          title="Hapus data prospek"
          description={`Data prospek atas nama ${deleteTarget?.full_name || ''} beserta checklist berkas KPR-nya akan dihapus permanen.`}
          confirmLabel="Hapus prospek"
        />
      </div>
    </AppShell>
  );
}
