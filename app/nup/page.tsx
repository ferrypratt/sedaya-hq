'use client';

import { useState, useEffect, useMemo } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/state-blocks';
import { INITIAL_PROJECTS, SEDAYA_CRO_SALES } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';
import { NupRecord, NupStatus, NupRefundType } from '@/lib/types/database';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
} from '@/lib/storage/persistence';
import {
  ClipboardList,
  Plus,
  Search,
  Copy,
  Check,
  FileDown,
  Phone,
  Edit3,
  Trash2,
  CheckCircle2,
  Wallet,
  Users,
  Award,
} from 'lucide-react';

const NUP_PROJECT_IDS = [
  '11111111-1111-1111-1111-111111111107', // Grand Sevilla (Tahap II)
  '11111111-1111-1111-1111-111111111109', // Grand Sevilla (Tahap III)
];

const NUP_STATUS_META: Record<NupStatus, { label: string; badgeClass: string }> = {
  terdaftar: {
    label: 'Terdaftar',
    badgeClass: 'bg-warm-cream text-ink-black border-sand-border',
  },
  terverifikasi: {
    label: 'Terverifikasi',
    badgeClass: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  pilih_unit: {
    label: 'Pilih Unit',
    badgeClass: 'bg-forest-surface text-forest border-forest-border',
  },
  konversi_booking: {
    label: 'Konversi Booking',
    badgeClass: 'bg-ink-black text-paper-white border-ink-black',
  },
  refund_batal: {
    label: 'Refund / Batal',
    badgeClass: 'bg-ember-surface text-ember-orange border-ember-border',
  },
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildWaLink(phone: string, buyerName: string, nupNumber: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  const text = encodeURIComponent(
    `Halo Bapak/Ibu ${buyerName}, kami dari Tim Marketing Sedaya Property ingin mengonfirmasi status pendaftaran ${nupNumber}.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export default function NupPage() {
  const [records, setRecords] = usePersistentState<NupRecord[]>(STORAGE_KEYS.NUP_RECORDS, []);
  const [projectFilter, setProjectFilter] = useState<'all' | string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | NupStatus>('all');
  const [croFilter, setCroFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NupRecord | null>(null);
  const [copiedWa, setCopiedWa] = useState(false);

  const nupProjects = INITIAL_PROJECTS.filter((p) => NUP_PROJECT_IDS.includes(p.id));
  const defaultProjectId = nupProjects[0]?.id || NUP_PROJECT_IDS[0];

  const [formData, setFormData] = useState({
    nup_number: '',
    project_id: defaultProjectId,
    registration_date: '2026-10-13',
    buyer_name: '',
    phone: '',
    preferred_block_or_type: '',
    nup_amount_idr: '1000000',
    refund_type: 'refundable' as NupRefundType,
    source_channel_id: INITIAL_CHANNELS[1]?.id || '',
    source_label: 'Instagram @sedaya_grandsevilla',
    pic_name: SEDAYA_CRO_SALES[0],
    status: 'terdaftar' as NupStatus,
    notes: '',
  });

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      registration_date: getClientTodayString(),
    }));
  }, []);

  const generateNextNupNumber = (projectId: string) => {
    const prefix = projectId === NUP_PROJECT_IDS[1] ? 'NUP-GS3' : 'NUP-GS2';
    const existingCount = records.filter((r) => r.project_id === projectId).length;
    return `${prefix}-${String(existingCount + 1).padStart(3, '0')}`;
  };

  const openCreateModal = (projectId?: string) => {
    const targetProject = projectId || (projectFilter !== 'all' ? projectFilter : defaultProjectId);
    setEditingId(null);
    setFormData({
      nup_number: generateNextNupNumber(targetProject),
      project_id: targetProject,
      registration_date: getClientTodayString(),
      buyer_name: '',
      phone: '',
      preferred_block_or_type: '',
      nup_amount_idr: '1000000',
      refund_type: 'refundable',
      source_channel_id: INITIAL_CHANNELS[1]?.id || '',
      source_label: 'Instagram @sedaya_grandsevilla',
      pic_name: SEDAYA_CRO_SALES[0],
      status: 'terdaftar',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (record: NupRecord) => {
    setEditingId(record.id);
    setFormData({
      nup_number: record.nup_number,
      project_id: record.project_id,
      registration_date: record.registration_date,
      buyer_name: record.buyer_name,
      phone: record.phone,
      preferred_block_or_type: record.preferred_block_or_type || '',
      nup_amount_idr: String(record.nup_amount_idr),
      refund_type: record.refund_type,
      source_channel_id: record.source_channel_id || '',
      source_label: record.source_label,
      pic_name: record.pic_name,
      status: record.status,
      notes: record.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleChannelChange = (val: string) => {
    const ch = INITIAL_CHANNELS.find((c) => c.id === val);
    if (ch) {
      setFormData((prev) => ({
        ...prev,
        source_channel_id: ch.id,
        source_label: `${ch.name} (${ch.handle || ch.platform})`,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        source_channel_id: '',
        source_label: val,
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.buyer_name.trim() || !formData.phone.trim()) return;

    const nowIso = new Date().toISOString();
    const projectObj = INITIAL_PROJECTS.find((p) => p.id === formData.project_id);

    if (editingId) {
      setRecords((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                nup_number: formData.nup_number.trim(),
                project_id: formData.project_id,
                registration_date: formData.registration_date,
                buyer_name: formData.buyer_name.trim(),
                phone: formData.phone.trim(),
                preferred_block_or_type: formData.preferred_block_or_type.trim() || null,
                nup_amount_idr: Number(formData.nup_amount_idr) || 0,
                refund_type: formData.refund_type,
                source_channel_id: formData.source_channel_id || null,
                source_label: formData.source_label.trim() || 'Kanal Digital',
                pic_name: formData.pic_name.trim() || 'Tim Marketing',
                status: formData.status,
                notes: formData.notes.trim() || null,
                updated_at: nowIso,
              }
            : item
        )
      );
      appendAuditLog(
        formData.pic_name || 'Tim Marketing',
        'Daftar NUP',
        'Edit data NUP',
        `${formData.nup_number} - ${formData.buyer_name} (${projectObj?.name || ''})`
      );
    } else {
      const nextRecord: NupRecord = {
        id: generateUUID(),
        nup_number: formData.nup_number.trim() || generateNextNupNumber(formData.project_id),
        project_id: formData.project_id,
        registration_date: formData.registration_date,
        buyer_name: formData.buyer_name.trim(),
        phone: formData.phone.trim(),
        preferred_block_or_type: formData.preferred_block_or_type.trim() || null,
        nup_amount_idr: Number(formData.nup_amount_idr) || 0,
        refund_type: formData.refund_type,
        source_channel_id: formData.source_channel_id || null,
        source_label: formData.source_label.trim() || 'Kanal Digital',
        pic_name: formData.pic_name.trim() || 'Tim Marketing',
        status: formData.status,
        notes: formData.notes.trim() || null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setRecords((prev) => [nextRecord, ...prev]);
      appendAuditLog(
        nextRecord.pic_name,
        'Daftar NUP',
        'Tambah NUP baru',
        `${nextRecord.nup_number} - ${nextRecord.buyer_name} (${projectObj?.name || ''})`
      );
    }

    setIsModalOpen(false);
  };

  const handleQuickStatus = (id: string, nextStatus: NupStatus) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, status: nextStatus, updated_at: new Date().toISOString() } : r
      )
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setRecords((prev) => prev.filter((r) => r.id !== deleteTarget.id));
    appendAuditLog(
      'Tim Marketing',
      'Daftar NUP',
      'Hapus NUP',
      `${deleteTarget.nup_number} - ${deleteTarget.buyer_name}`
    );
    setDeleteTarget(null);
  };

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((r) => {
        if (projectFilter !== 'all' && r.project_id !== projectFilter) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        if (croFilter !== 'all' && r.pic_name !== croFilter) return false;
        if (q) {
          return (
            r.nup_number.toLowerCase().includes(q) ||
            r.buyer_name.toLowerCase().includes(q) ||
            r.phone.toLowerCase().includes(q) ||
            r.pic_name.toLowerCase().includes(q) ||
            r.source_label.toLowerCase().includes(q) ||
            (r.preferred_block_or_type || '').toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.registration_date.localeCompare(a.registration_date));
  }, [records, projectFilter, statusFilter, croFilter, searchQuery]);

  const kpis = useMemo(() => {
    const activeSet = records.filter((r) => r.status !== 'refund_batal');
    const verified = records.filter(
      (r) => r.status === 'terverifikasi' || r.status === 'pilih_unit' || r.status === 'konversi_booking'
    );
    const converted = records.filter(
      (r) => r.status === 'pilih_unit' || r.status === 'konversi_booking'
    );
    const totalFunds = activeSet.reduce((sum, r) => sum + (r.nup_amount_idr || 0), 0);
    const tahap2Count = activeSet.filter((r) => r.project_id === NUP_PROJECT_IDS[0]).length;
    const tahap3Count = activeSet.filter((r) => r.project_id === NUP_PROJECT_IDS[1]).length;
    return {
      totalActive: activeSet.length,
      verifiedCount: verified.length,
      convertedCount: converted.length,
      totalFunds,
      tahap2Count,
      tahap3Count,
    };
  }, [records]);

  const handleExportCsv = () => {
    const headers = [
      'Nomor NUP',
      'Proyek',
      'Tanggal Daftar',
      'Nama Pemesan',
      'No WA',
      'Minat Blok/Tipe',
      'Nominal NUP',
      'Skema',
      'Sumber Kanal',
      'PIC',
      'Status',
      'Catatan',
    ];
    const rows = filteredRecords.map((r) => {
      const proj = INITIAL_PROJECTS.find((p) => p.id === r.project_id)?.name || r.project_id;
      return [
        r.nup_number,
        proj,
        r.registration_date,
        r.buyer_name,
        r.phone,
        r.preferred_block_or_type || '',
        String(r.nup_amount_idr),
        r.refund_type,
        r.source_label,
        r.pic_name,
        NUP_STATUS_META[r.status].label,
        (r.notes || '').replaceAll('\n', ' '),
      ]
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daftar-nup-grand-sevilla-${getClientTodayString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyWaSummary = async () => {
    const today = getClientTodayString();
    const lines = [
      `*UPDATE DAFTAR NUP GRAND SEVILLA (${today})*`,
      `• Grand Sevilla Tahap II: ${kpis.tahap2Count} NUP aktif`,
      `• Grand Sevilla Tahap III: ${kpis.tahap3Count} NUP aktif`,
      `• Terverifikasi / Lunas NUP: ${kpis.verifiedCount}`,
      `• Pilih Unit / Konversi Booking: ${kpis.convertedCount}`,
      `• Total Dana NUP Aktif: ${formatRupiah(kpis.totalFunds)}`,
      '',
      ...filteredRecords.slice(0, 15).map((r, idx) => {
        const projShort = r.project_id === NUP_PROJECT_IDS[1] ? 'Tahap III' : 'Tahap II';
        return `${idx + 1}. ${r.nup_number} | ${r.buyer_name} (${projShort}) - ${NUP_STATUS_META[r.status].label}`;
      }),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <AppShell>
      <div className="space-y-7 max-w-7xl mx-auto pb-12">
        <PageHeader
          eyebrow="Proyek Upcoming • Grand Sevilla Tahap II & III"
          title="Daftar NUP (Nomor Urut Pemesanan)"
          description="Catat dan pantau pemesan NUP untuk proyek upcoming Grand Sevilla Tahap II dan Tahap III, mulai dari pendaftaran hingga pilih unit dan konversi booking."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWaSummary}
                className="btn-pill-ghost text-xs"
              >
                {copiedWa ? <Check className="w-3.5 h-3.5 text-forest" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedWa ? 'Tersalin ke Clipboard' : 'Salin Rekap WA'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filteredRecords.length === 0}
                className="btn-pill-ghost text-xs disabled:opacity-50"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={() => openCreateModal()}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah NUP Baru</span>
              </button>
            </div>
          }
        />

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>NUP Aktif Total</span>
              <Users className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">{kpis.totalActive}</div>
            <p className="text-xs text-stone-gray mt-1 metric-mono">
              Tahap II: {kpis.tahap2Count} • Tahap III: {kpis.tahap3Count}
            </p>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Terverifikasi (Lunas NUP)</span>
              <CheckCircle2 className="w-4 h-4 text-forest" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">{kpis.verifiedCount}</div>
            <p className="text-xs text-stone-gray mt-1">Siap masuk jadwal pemilihan unit</p>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Pilih Unit / Booking</span>
              <Award className="w-4 h-4 text-ink-black" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">{kpis.convertedCount}</div>
            <p className="text-xs text-stone-gray mt-1">Sudah terkonversi ke kavling</p>
          </div>

          <div className="bento-card p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-stone-gray mb-2">
              <span>Total Dana NUP Aktif</span>
              <Wallet className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-xl font-bold metric-mono text-ink-black truncate">
              {formatRupiah(kpis.totalFunds)}
            </div>
            <p className="text-xs text-stone-gray mt-1">Tidak termasuk status refund/batal</p>
          </div>
        </section>

        {/* Filter Bar */}
        <div className="card-cream p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setProjectFilter('all')}
              className={`px-3.5 min-h-10 rounded-lg text-xs font-semibold transition-colors border ${
                projectFilter === 'all'
                  ? 'bg-ink-black text-paper-white border-ink-black'
                  : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
              }`}
            >
              Semua Tahap ({records.length})
            </button>
            {nupProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => setProjectFilter(proj.id)}
                className={`px-3.5 min-h-10 rounded-lg text-xs font-semibold transition-colors border ${
                  projectFilter === proj.id
                    ? 'bg-ink-black text-paper-white border-ink-black'
                    : 'bg-paper-white text-stone-gray border-sand-border hover:text-ink-black'
                }`}
              >
                {proj.name} ({records.filter((r) => r.project_id === proj.id).length})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-ash-gray absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor NUP, nama, CRO..."
                className="input-clay pl-9 pr-3 min-h-10 text-xs w-52"
              />
            </div>

            <select
              value={croFilter}
              onChange={(e) => setCroFilter(e.target.value)}
              aria-label="Filter CRO atau Sales"
              className="min-h-10 px-3 rounded-lg bg-paper-white border border-sand-border text-xs font-medium text-ink-black"
            >
              <option value="all">Semua CRO / Sales</option>
              {SEDAYA_CRO_SALES.map((cro) => (
                <option key={cro} value={cro}>
                  {cro}
                </option>
              ))}
              <option value="Direct Marketing">Direct Marketing</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | NupStatus)}
              aria-label="Filter status NUP"
              className="min-h-10 px-3 rounded-lg bg-paper-white border border-sand-border text-xs font-medium text-ink-black"
            >
              <option value="all">Semua Status</option>
              {(Object.keys(NUP_STATUS_META) as NupStatus[]).map((st) => (
                <option key={st} value={st}>
                  {NUP_STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* NUP Table */}
        {filteredRecords.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-5 h-5" strokeWidth={1.5} />}
            title="Belum ada daftar NUP tercatat"
            description="Tambahkan pemesan NUP untuk Grand Sevilla Tahap II atau Tahap III agar nomor urut, nominal, sumber kanal, dan status verifikasi terpantau rapi."
            action={
              <button
                type="button"
                onClick={() => openCreateModal()}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah NUP Pertama</span>
              </button>
            }
          />
        ) : (
          <div className="card-clay overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border bg-warm-cream text-stone-gray">
                    <th className="py-3 px-4 font-semibold">No. NUP & Tanggal</th>
                    <th className="py-3 px-4 font-semibold">Proyek & CRO / Sales</th>
                    <th className="py-3 px-4 font-semibold">Pemesan & WA</th>
                    <th className="py-3 px-4 font-semibold">Minat & Sumber</th>
                    <th className="py-3 px-4 font-semibold text-right">Nominal NUP</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border/70">
                  {filteredRecords.map((rec) => {
                    const projName =
                      INITIAL_PROJECTS.find((p) => p.id === rec.project_id)?.name || 'Grand Sevilla';
                    return (
                      <tr key={rec.id} className="hover:bg-warm-cream/40 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-bold metric-mono text-ink-black">{rec.nup_number}</div>
                          <div className="text-[11px] metric-mono text-ash-gray mt-0.5">
                            {rec.registration_date}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold text-ink-black">
                          {projName}
                          <div className="text-[11px] font-normal text-stone-gray mt-0.5">
                            CRO: {rec.pic_name}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-ink-black">{rec.buyer_name}</div>
                          <a
                            href={buildWaLink(rec.phone, rec.buyer_name, rec.nup_number)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] metric-mono text-forest hover:underline mt-0.5"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{rec.phone}</span>
                          </a>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-ink-black font-medium">
                            {rec.preferred_block_or_type || 'Belum pilih blok'}
                          </div>
                          <div className="text-[11px] text-stone-gray mt-0.5 truncate max-w-[200px]">
                            {rec.source_label}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="font-bold metric-mono text-ink-black">
                            {formatRupiah(rec.nup_amount_idr)}
                          </div>
                          <div className="text-[10px] text-ash-gray uppercase mt-0.5">
                            {rec.refund_type === 'refundable' ? 'Refundable' : 'Non-Refundable'}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <select
                            value={rec.status}
                            onChange={(e) => handleQuickStatus(rec.id, e.target.value as NupStatus)}
                            aria-label={`Ubah status ${rec.nup_number}`}
                            className={`text-[11px] font-bold px-2.5 py-1 rounded-full border cursor-pointer ${NUP_STATUS_META[rec.status].badgeClass}`}
                          >
                            {(Object.keys(NUP_STATUS_META) as NupStatus[]).map((st) => (
                              <option key={st} value={st} className="bg-paper-white text-ink-black">
                                {NUP_STATUS_META[st].label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(rec)}
                            aria-label={`Edit ${rec.nup_number}`}
                            className="p-2 rounded-lg text-stone-gray hover:text-ink-black hover:bg-warm-cream transition-colors inline-flex"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(rec)}
                            aria-label={`Hapus ${rec.nup_number}`}
                            className="p-2 rounded-lg text-stone-gray hover:text-ember-orange hover:bg-ember-surface transition-colors inline-flex"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Create/Edit NUP Modal */}
        <Modal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingId ? 'Edit Data NUP' : 'Tambah Pendaftar NUP Baru'}
          description="Grand Sevilla Tahap II & Tahap III"
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Proyek Upcoming</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => {
                    const nextProj = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      project_id: nextProj,
                      nup_number: editingId ? prev.nup_number : generateNextNupNumber(nextProj),
                    }));
                  }}
                  className="input-clay text-xs"
                >
                  {nupProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Nomor Urut NUP</label>
                <input
                  type="text"
                  required
                  value={formData.nup_number}
                  onChange={(e) => setFormData({ ...formData, nup_number: e.target.value })}
                  placeholder="NUP-GS2-001"
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Nama Pemesan</label>
                <input
                  type="text"
                  required
                  value={formData.buyer_name}
                  onChange={(e) => setFormData({ ...formData, buyer_name: e.target.value })}
                  placeholder="Nama lengkap pemesan"
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Nomor WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0812xxxxxxxx"
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Tanggal Daftar</label>
                <input
                  type="date"
                  required
                  value={formData.registration_date}
                  onChange={(e) => setFormData({ ...formData, registration_date: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Nominal NUP (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="50000"
                  value={formData.nup_amount_idr}
                  onChange={(e) => setFormData({ ...formData, nup_amount_idr: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Skema NUP</label>
                <select
                  value={formData.refund_type}
                  onChange={(e) =>
                    setFormData({ ...formData, refund_type: e.target.value as NupRefundType })
                  }
                  className="input-clay text-xs"
                >
                  <option value="refundable">Refundable</option>
                  <option value="non_refundable">Non-Refundable</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Minat Blok / Tipe</label>
                <input
                  type="text"
                  value={formData.preferred_block_or_type}
                  onChange={(e) =>
                    setFormData({ ...formData, preferred_block_or_type: e.target.value })
                  }
                  placeholder="Contoh: Blok A / Hook / Tipe 36"
                  className="input-clay text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Sumber Kanal</label>
                <select
                  value={formData.source_channel_id || formData.source_label}
                  onChange={(e) => handleChannelChange(e.target.value)}
                  className="input-clay text-xs"
                >
                  <optgroup label="Kanal Digital Sedaya">
                    {INITIAL_CHANNELS.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.name} ({ch.handle || ch.platform})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Kanal Offline / Lainnya">
                    <option value="Open Booth">Open Booth</option>
                    <option value="Event / Pameran">Event / Pameran</option>
                    <option value="Sosialisasi">Sosialisasi</option>
                    <option value="Walk-in / Referral">Walk-in / Referral</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="nup-cro" className="block text-xs font-semibold text-ink-black mb-1">
                  CRO / Sales
                </label>
                <select
                  id="nup-cro"
                  value={formData.pic_name}
                  onChange={(e) => setFormData({ ...formData, pic_name: e.target.value })}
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
                    <option value="Direct Marketing">Direct Marketing (Tanpa CRO)</option>
                  </optgroup>
                  {formData.pic_name &&
                    !SEDAYA_CRO_SALES.includes(formData.pic_name) &&
                    formData.pic_name !== 'Direct Marketing' && (
                      <option value={formData.pic_name}>{formData.pic_name}</option>
                    )}
                </select>
              </div>
              <div>
                <label htmlFor="nup-status" className="block text-xs font-semibold text-ink-black mb-1">
                  Status NUP
                </label>
                <select
                  id="nup-status"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as NupStatus })}
                  className="input-clay text-xs"
                >
                  {(Object.keys(NUP_STATUS_META) as NupStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {NUP_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Catatan</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Bukti transfer, permintaan posisi hadap, dll"
                className="input-clay text-xs"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn-pill-ghost text-xs"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta text-xs">
                {editingId ? 'Simpan Perubahan' : 'Simpan NUP'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Hapus Data NUP"
          description={
            deleteTarget
              ? `Yakin ingin menghapus ${deleteTarget.nup_number} atas nama ${deleteTarget.buyer_name}? Tindakan ini tidak dapat dibatalkan.`
              : ''
          }
          confirmLabel="Ya, Hapus"
          tone="danger"
        />
      </div>
    </AppShell>
  );
}
