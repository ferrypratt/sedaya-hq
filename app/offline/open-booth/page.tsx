'use client';

import { useState, useEffect, useMemo } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { OfflineNavTabs } from '@/components/modules/offline/offline-nav-tabs';
import { Modal } from '@/components/ui/modal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/state-blocks';
import { INITIAL_PROJECTS, INITIAL_PROFILES } from '@/lib/data/seed-data';
import { INITIAL_OPEN_BOOTH } from '@/lib/data/seed-offline';
import { OpenBoothRecord, OpenBoothStatus } from '@/lib/types/database';
import { getClientTodayString } from '@/lib/utils/date-utils';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
  deleteFromCloud,
} from '@/lib/storage/persistence';
import {
  Store,
  Plus,
  MapPin,
  Users,
  UserCheck,
  Award,
  Edit3,
  Trash2,
  ExternalLink,
  FileDown,
} from 'lucide-react';

const BOOTH_STATUS_META: Record<OpenBoothStatus, { label: string; className: string }> = {
  terjadwal: {
    label: 'Terjadwal',
    className: 'bg-warm-cream text-ink-black border-sand-border',
  },
  berjalan: {
    label: 'Berjalan',
    className: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  selesai: {
    label: 'Selesai',
    className: 'bg-forest-surface text-forest border-forest-border',
  },
  batal: {
    label: 'Batal',
    className: 'bg-ember-surface text-ember-orange border-ember-border',
  },
};

export default function OpenBoothPage() {
  const [booths, setBooths] = usePersistentState<OpenBoothRecord[]>(
    STORAGE_KEYS.OPEN_BOOTH,
    INITIAL_OPEN_BOOTH
  );
  const [statusFilter, setStatusFilter] = useState<'all' | OpenBoothStatus>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OpenBoothRecord | null>(null);

  const [formData, setFormData] = useState({
    booth_date: '2026-10-13',
    shift_time: '09:00 - 17:00',
    location: '',
    project_id: INITIAL_PROJECTS[0]?.id || '',
    pic_id: INITIAL_PROFILES[0]?.id || '',
    team_members: '',
    visitors: '0',
    brochures_distributed: '0',
    leads_count: '0',
    nup_or_bookings: '0',
    cost_idr: '0',
    status: 'terjadwal' as OpenBoothStatus,
    documentation_url: '',
    notes: '',
  });

  useEffect(() => {
    setFormData((prev) => ({ ...prev, booth_date: getClientTodayString() }));
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      booth_date: getClientTodayString(),
      shift_time: '09:00 - 17:00',
      location: '',
      project_id: INITIAL_PROJECTS[0]?.id || '',
      pic_id: INITIAL_PROFILES[0]?.id || '',
      team_members: '',
      visitors: '0',
      brochures_distributed: '0',
      leads_count: '0',
      nup_or_bookings: '0',
      cost_idr: '0',
      status: 'terjadwal',
      documentation_url: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (rec: OpenBoothRecord) => {
    setEditingId(rec.id);
    setFormData({
      booth_date: rec.booth_date,
      shift_time: rec.shift_time || '09:00 - 17:00',
      location: rec.location,
      project_id: rec.project_id || '',
      pic_id: rec.pic_id,
      team_members: rec.team_members || '',
      visitors: String(rec.visitors),
      brochures_distributed: String(rec.brochures_distributed),
      leads_count: String(rec.leads_count),
      nup_or_bookings: String(rec.nup_or_bookings),
      cost_idr: String(rec.cost_idr),
      status: rec.status,
      documentation_url: rec.documentation_url || '',
      notes: rec.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location.trim()) return;
    const nowIso = new Date().toISOString();
    const picObj = INITIAL_PROFILES.find((p) => p.id === formData.pic_id);

    if (editingId) {
      setBooths((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                booth_date: formData.booth_date,
                shift_time: formData.shift_time.trim() || null,
                location: formData.location.trim(),
                project_id: formData.project_id || null,
                pic_id: formData.pic_id,
                team_members: formData.team_members.trim() || null,
                visitors: Number(formData.visitors) || 0,
                brochures_distributed: Number(formData.brochures_distributed) || 0,
                leads_count: Number(formData.leads_count) || 0,
                nup_or_bookings: Number(formData.nup_or_bookings) || 0,
                cost_idr: Number(formData.cost_idr) || 0,
                status: formData.status,
                documentation_url: formData.documentation_url.trim() || null,
                notes: formData.notes.trim() || null,
                updated_at: nowIso,
              }
            : item
        )
      );
      appendAuditLog(
        picObj?.full_name || 'Tim Marketing',
        'Offline: Open Booth',
        'Edit jadwal booth',
        `${formData.location} (${formData.booth_date})`
      );
    } else {
      const nextBooth: OpenBoothRecord = {
        id: generateUUID(),
        booth_date: formData.booth_date,
        shift_time: formData.shift_time.trim() || null,
        location: formData.location.trim(),
        project_id: formData.project_id || null,
        pic_id: formData.pic_id,
        team_members: formData.team_members.trim() || null,
        visitors: Number(formData.visitors) || 0,
        brochures_distributed: Number(formData.brochures_distributed) || 0,
        leads_count: Number(formData.leads_count) || 0,
        nup_or_bookings: Number(formData.nup_or_bookings) || 0,
        cost_idr: Number(formData.cost_idr) || 0,
        status: formData.status,
        documentation_url: formData.documentation_url.trim() || null,
        notes: formData.notes.trim() || null,
        created_at: nowIso,
        updated_at: nowIso,
      };
      setBooths((prev) => [nextBooth, ...prev]);
      appendAuditLog(
        picObj?.full_name || 'Tim Marketing',
        'Offline: Open Booth',
        'Tambah jadwal booth',
        `${nextBooth.location} (${nextBooth.booth_date})`
      );
    }

    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setBooths((prev) => prev.filter((b) => b.id !== deleteTarget.id));
    void deleteFromCloud(STORAGE_KEYS.OPEN_BOOTH, deleteTarget.id);
    appendAuditLog(
      'Tim Marketing',
      'Offline: Open Booth',
      'Hapus jadwal booth',
      `${deleteTarget.location} (${deleteTarget.booth_date})`
    );
    setDeleteTarget(null);
  };

  const filtered = useMemo(
    () =>
      booths
        .filter((b) => (statusFilter === 'all' ? true : b.status === statusFilter))
        .sort((a, b) => b.booth_date.localeCompare(a.booth_date)),
    [booths, statusFilter]
  );

  const summary = useMemo(() => {
    return {
      totalSessions: booths.length,
      totalVisitors: booths.reduce((s, b) => s + (b.visitors || 0), 0),
      totalLeads: booths.reduce((s, b) => s + (b.leads_count || 0), 0),
      totalBookings: booths.reduce((s, b) => s + (b.nup_or_bookings || 0), 0),
    };
  }, [booths]);

  const handleExportCsv = () => {
    const headers = [
      'Tanggal',
      'Shift',
      'Lokasi',
      'Proyek',
      'Tim Jaga',
      'Pengunjung',
      'Brosur',
      'Leads',
      'NUP/Booking',
      'Biaya (Rp)',
      'Status',
    ];
    const rows = filtered.map((b) => {
      const proj = INITIAL_PROJECTS.find((p) => p.id === b.project_id)?.name || 'Semua Proyek';
      return [
        b.booth_date,
        b.shift_time || '',
        b.location,
        proj,
        b.team_members || '',
        String(b.visitors),
        String(b.brochures_distributed),
        String(b.leads_count),
        String(b.nup_or_bookings),
        String(b.cost_idr),
        BOOTH_STATUS_META[b.status].label,
      ]
        .map((c) => `"${String(c).replaceAll('"', '""')}"`)
        .join(',');
    });
    const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `open-booth-sedaya-${getClientTodayString()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        <PageHeader
          eyebrow="Offline Marketing • Aktivitas Lapangan"
          title="Open Booth"
          description="Catat jadwal jaga open booth di mall, pusat keramaian, atau pasar beserta jumlah pengunjung, distribusi brosur, leads masuk, dan NUP/booking."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={filtered.length === 0}
                className="btn-pill-ghost text-xs disabled:opacity-50"
              >
                <FileDown className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Open Booth</span>
              </button>
            </div>
          }
        />

        <OfflineNavTabs />

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bento-card p-4">
            <div className="flex items-center justify-between text-xs text-stone-gray font-semibold mb-1.5">
              <span>Sesi Open Booth</span>
              <Store className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">{summary.totalSessions}</div>
          </div>
          <div className="bento-card p-4">
            <div className="flex items-center justify-between text-xs text-stone-gray font-semibold mb-1.5">
              <span>Total Pengunjung</span>
              <Users className="w-4 h-4 text-ink-black" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {summary.totalVisitors.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="bento-card p-4">
            <div className="flex items-center justify-between text-xs text-stone-gray font-semibold mb-1.5">
              <span>Leads Lapangan</span>
              <UserCheck className="w-4 h-4 text-forest" />
            </div>
            <div className="text-2xl font-bold metric-mono text-forest">{summary.totalLeads}</div>
          </div>
          <div className="bento-card p-4">
            <div className="flex items-center justify-between text-xs text-stone-gray font-semibold mb-1.5">
              <span>NUP / Booking</span>
              <Award className="w-4 h-4 text-terracotta" />
            </div>
            <div className="text-2xl font-bold metric-mono text-ink-black">
              {summary.totalBookings}
            </div>
          </div>
        </section>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3.5 min-h-9 rounded-lg text-xs font-semibold transition-colors border ${
              statusFilter === 'all'
                ? 'bg-ink-black text-paper-white border-ink-black'
                : 'bg-paper-white border-sand-border text-stone-gray hover:text-ink-black'
            }`}
          >
            Semua ({booths.length})
          </button>
          {(Object.keys(BOOTH_STATUS_META) as OpenBoothStatus[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 min-h-9 rounded-lg text-xs font-semibold transition-colors border ${
                statusFilter === st
                  ? 'bg-ink-black text-paper-white border-ink-black'
                  : 'bg-paper-white border-sand-border text-stone-gray hover:text-ink-black'
              }`}
            >
              {BOOTH_STATUS_META[st].label} ({booths.filter((b) => b.status === st).length})
            </button>
          ))}
        </div>

        {/* Booth List */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Store className="w-5 h-5" strokeWidth={1.5} />}
            title="Belum ada jadwal atau laporan Open Booth"
            description="Tambahkan jadwal open booth pertama Anda untuk melacak lokasi, tim jaga, brosur dibagikan, dan perolehan leads lapangan."
            action={
              <button
                type="button"
                onClick={openCreateModal}
                className="btn-pill-terracotta text-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Open Booth</span>
              </button>
            }
          />
        ) : (
          <div className="card-clay overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border bg-warm-cream text-stone-gray">
                    <th className="py-3 px-4 font-semibold">Tanggal & Shift</th>
                    <th className="py-3 px-4 font-semibold">Lokasi & Proyek</th>
                    <th className="py-3 px-4 font-semibold">Tim Jaga</th>
                    <th className="py-3 px-4 font-semibold text-right">Pengunjung</th>
                    <th className="py-3 px-4 font-semibold text-right">Brosur</th>
                    <th className="py-3 px-4 font-semibold text-right">Leads</th>
                    <th className="py-3 px-4 font-semibold text-right">NUP / Book</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border/70">
                  {filtered.map((b) => {
                    const projName =
                      INITIAL_PROJECTS.find((p) => p.id === b.project_id)?.name || 'Lintas Proyek';
                    const picName =
                      INITIAL_PROFILES.find((p) => p.id === b.pic_id)?.full_name || 'PIC';
                    return (
                      <tr key={b.id} className="hover:bg-warm-cream/40 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-bold metric-mono text-ink-black">{b.booth_date}</div>
                          <div className="text-[11px] text-ash-gray mt-0.5">{b.shift_time || '-'}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-ink-black flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-terracotta shrink-0" />
                            <span>{b.location}</span>
                          </div>
                          <div className="text-[11px] text-stone-gray mt-0.5">{projName}</div>
                        </td>
                        <td className="py-3 px-4 text-stone-gray">
                          <div className="font-semibold text-ink-black">{picName}</div>
                          {b.team_members && (
                            <div className="text-[11px] text-ash-gray mt-0.5">{b.team_members}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right metric-mono font-semibold text-ink-black">
                          {b.visitors}
                        </td>
                        <td className="py-3 px-4 text-right metric-mono text-stone-gray">
                          {b.brochures_distributed}
                        </td>
                        <td className="py-3 px-4 text-right metric-mono font-bold text-forest">
                          {b.leads_count}
                        </td>
                        <td className="py-3 px-4 text-right metric-mono font-bold text-terracotta">
                          {b.nup_or_bookings}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${BOOTH_STATUS_META[b.status].className}`}
                          >
                            {BOOTH_STATUS_META[b.status].label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                          {b.documentation_url && (
                            <a
                              href={b.documentation_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Buka dokumentasi"
                              className="p-2 rounded-lg text-stone-gray hover:text-ink-black hover:bg-warm-cream inline-flex"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditModal(b)}
                            aria-label="Edit open booth"
                            className="p-2 rounded-lg text-stone-gray hover:text-ink-black hover:bg-warm-cream inline-flex"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(b)}
                            aria-label="Hapus open booth"
                            className="p-2 rounded-lg text-stone-gray hover:text-ember-orange hover:bg-ember-surface inline-flex"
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

        {/* Modal Create/Edit */}
        <Modal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingId ? 'Edit Data Open Booth' : 'Catat Aktivitas Open Booth'}
          description="Isi jadwal dan capaian booth lapangan."
          maxWidthClass="max-w-lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Tanggal</label>
                <input
                  type="date"
                  required
                  value={formData.booth_date}
                  onChange={(e) => setFormData({ ...formData, booth_date: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Jam / Shift</label>
                <input
                  type="text"
                  value={formData.shift_time}
                  onChange={(e) => setFormData({ ...formData, shift_time: e.target.value })}
                  placeholder="09:00 - 17:00"
                  className="input-clay text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">
                Lokasi Booth (Mall / Supermarket / Pasar / Area)
              </label>
              <input
                type="text"
                required
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Contoh: Suzuya Tanjung Morawa / DeliPark Medan"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Proyek Fokus</label>
                <select
                  value={formData.project_id}
                  onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  <option value="">Lintas Proyek / Semua</option>
                  {INITIAL_PROJECTS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">PIC Penanggung Jawab</label>
                <select
                  value={formData.pic_id}
                  onChange={(e) => setFormData({ ...formData, pic_id: e.target.value })}
                  className="input-clay text-xs"
                >
                  {INITIAL_PROFILES.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.full_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Anggota Tim Jaga / CRO</label>
              <input
                type="text"
                value={formData.team_members}
                onChange={(e) => setFormData({ ...formData, team_members: e.target.value })}
                placeholder="Nama CRO / sales yang berjaga"
                className="input-clay text-xs"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-stone-gray mb-1">Pengunjung</label>
                <input
                  type="number"
                  min="0"
                  value={formData.visitors}
                  onChange={(e) => setFormData({ ...formData, visitors: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-gray mb-1">Brosur</label>
                <input
                  type="number"
                  min="0"
                  value={formData.brochures_distributed}
                  onChange={(e) =>
                    setFormData({ ...formData, brochures_distributed: e.target.value })
                  }
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-forest mb-1">Leads</label>
                <input
                  type="number"
                  min="0"
                  value={formData.leads_count}
                  onChange={(e) => setFormData({ ...formData, leads_count: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-terracotta mb-1">NUP / Book</label>
                <input
                  type="number"
                  min="0"
                  value={formData.nup_or_bookings}
                  onChange={(e) => setFormData({ ...formData, nup_or_bookings: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Biaya Operasional (Rp)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.cost_idr}
                  onChange={(e) => setFormData({ ...formData, cost_idr: e.target.value })}
                  className="input-clay text-xs metric-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink-black mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as OpenBoothStatus })
                  }
                  className="input-clay text-xs"
                >
                  {(Object.keys(BOOTH_STATUS_META) as OpenBoothStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {BOOTH_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">
                Link Dokumentasi (Google Drive / Foto)
              </label>
              <input
                type="url"
                value={formData.documentation_url}
                onChange={(e) => setFormData({ ...formData, documentation_url: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-ink-black mb-1">Catatan Lapangan</label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Respon pengunjung, kendala lokasi, atau kebutuhan alat peraga"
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
                {editingId ? 'Simpan Perubahan' : 'Simpan Open Booth'}
              </button>
            </div>
          </form>
        </Modal>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
          title="Hapus Data Open Booth"
          description={
            deleteTarget
              ? `Hapus catatan open booth di ${deleteTarget.location} (${deleteTarget.booth_date})?`
              : ''
          }
          confirmLabel="Ya, Hapus"
          tone="danger"
        />
      </div>
    </AppShell>
  );
}
