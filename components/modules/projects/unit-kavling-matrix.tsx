'use client';

import { useState, useMemo } from 'react';
import {
  Project,
  UnitSnapshot,
  UnitKavling,
  KavlingStatus,
} from '@/lib/types/database';
import {
  usePersistentState,
  STORAGE_KEYS,
  appendAuditLog,
} from '@/lib/storage/persistence';
import { Modal } from '@/components/ui/modal';
import { SEDAYA_CRO_SALES } from '@/lib/data/seed-data';
import { getClientTodayString } from '@/lib/utils/date-utils';
import { CheckCircle2, AlertTriangle, RefreshCw, Search } from 'lucide-react';

interface UnitKavlingMatrixProps {
  project: Project;
  latestSnapshot?: UnitSnapshot;
  onSyncSnapshot: (counts: {
    belum_terjual: number;
    booking: number;
    sp3k: number;
    akad_kredit: number;
    cash_keras: number;
    hold_manajemen: number;
  }) => void;
}

const STATUS_META: Record<
  KavlingStatus,
  { label: string; short: string; cellClass: string; badgeClass: string }
> = {
  belum_terjual: {
    label: 'Tersedia',
    short: 'TSD',
    cellClass: 'bg-paper-white border-sand-border text-ink-black hover:border-ink-black',
    badgeClass: 'bg-warm-cream text-stone-gray border-sand-border',
  },
  booking: {
    label: 'Booking',
    short: 'BKG',
    cellClass: 'bg-terracotta-surface border-terracotta-border text-terracotta hover:border-terracotta',
    badgeClass: 'bg-terracotta-surface text-terracotta border-terracotta-border',
  },
  sp3k: {
    label: 'SP3K Bank',
    short: 'SP3K',
    cellClass: 'bg-warm-surface border-sand-hover text-ink-black hover:border-ink-black',
    badgeClass: 'bg-warm-surface text-ink-black border-sand-hover',
  },
  akad_kredit: {
    label: 'Akad Kredit',
    short: 'AKAD',
    cellClass: 'bg-forest-surface border-forest-border text-forest hover:border-forest',
    badgeClass: 'bg-forest-surface text-forest border-forest-border',
  },
  cash_keras: {
    label: 'Cash Keras',
    short: 'CASH',
    cellClass: 'bg-ink-black border-ink-black text-paper-white hover:opacity-90',
    badgeClass: 'bg-ink-black text-paper-white border-ink-black',
  },
  hold_manajemen: {
    label: 'Hold Manajemen',
    short: 'HOLD',
    cellClass: 'bg-warm-cream border-sand-border text-ash-gray hover:border-sand-hover',
    badgeClass: 'bg-warm-cream text-ash-gray border-sand-border',
  },
  unallocated: {
    label: 'Unallocated',
    short: 'SELISIH',
    cellClass: 'bg-ember-surface border-ember-orange text-ember-orange font-semibold',
    badgeClass: 'bg-ember-surface text-ember-orange border-ember-border',
  },
};

function generateInitialKavlingForProject(
  project: Project,
  snapshot?: UnitSnapshot
): UnitKavling[] {
  const total = project.total_units;
  const statuses: KavlingStatus[] = [];

  if (snapshot) {
    for (let i = 0; i < snapshot.akad_kredit; i++) statuses.push('akad_kredit');
    for (let i = 0; i < snapshot.cash_keras; i++) statuses.push('cash_keras');
    for (let i = 0; i < snapshot.sp3k; i++) statuses.push('sp3k');
    for (let i = 0; i < snapshot.booking; i++) statuses.push('booking');
    for (let i = 0; i < snapshot.hold_manajemen; i++) statuses.push('hold_manajemen');
    for (let i = 0; i < snapshot.belum_terjual; i++) statuses.push('belum_terjual');
  }

  while (statuses.length < total) {
    statuses.push('unallocated');
  }

  const blocks = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const unitsPerBlock = Math.max(12, Math.ceil(total / 8));

  return statuses.slice(0, total).map((status, idx) => {
    const blockIdx = Math.floor(idx / unitsPerBlock);
    const numInBlock = (idx % unitsPerBlock) + 1;
    const blockLetter = blocks[blockIdx] || `B${blockIdx + 1}`;
    const code = `${blockLetter}-${String(numInBlock).padStart(2, '0')}`;

    return {
      id: `${project.slug}-${code}`,
      project_id: project.id,
      block_code: code,
      house_type: 'Tipe 36/72',
      status,
      buyer_name: null,
      cro_name: null,
      bank_name: status === 'cash_keras' ? 'Cash' : status === 'akad_kredit' || status === 'sp3k' ? 'BTN' : null,
      notes:
        status === 'unallocated'
          ? 'Perlu verifikasi status dengan administrasi KPR/Legal'
          : null,
      updated_at: '2026-10-12T00:00:00Z',
    };
  });
}

export function UnitKavlingMatrix({
  project,
  latestSnapshot,
  onSyncSnapshot,
}: UnitKavlingMatrixProps) {
  const [allKavlingMap, setAllKavlingMap] = usePersistentState<Record<string, UnitKavling[]>>(
    STORAGE_KEYS.UNIT_KAVLING,
    {}
  );

  const [statusFilter, setStatusFilter] = useState<'all' | KavlingStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUnit, setEditingUnit] = useState<UnitKavling | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const [editForm, setEditForm] = useState<{
    status: KavlingStatus;
    buyer_name: string;
    cro_name: string;
    bank_name: '' | 'BTN' | 'BSI' | 'Bank Sumut' | 'Mandiri' | 'Cash';
    notes: string;
  }>({
    status: 'belum_terjual',
    buyer_name: '',
    cro_name: '',
    bank_name: '',
    notes: '',
  });

  const units = useMemo(() => {
    const existing = allKavlingMap[project.id];
    if (existing && existing.length === project.total_units) {
      return existing;
    }
    return generateInitialKavlingForProject(project, latestSnapshot);
  }, [allKavlingMap, project, latestSnapshot]);

  const counts = useMemo(() => {
    return units.reduce(
      (acc, u) => {
        acc[u.status] = (acc[u.status] || 0) + 1;
        return acc;
      },
      {
        belum_terjual: 0,
        booking: 0,
        sp3k: 0,
        akad_kredit: 0,
        cash_keras: 0,
        hold_manajemen: 0,
        unallocated: 0,
      } as Record<KavlingStatus, number>
    );
  }, [units]);

  const filteredUnits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return units.filter((u) => {
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.block_code.toLowerCase().includes(q) ||
        (u.buyer_name || '').toLowerCase().includes(q) ||
        (u.cro_name || '').toLowerCase().includes(q)
      );
    });
  }, [units, statusFilter, searchQuery]);

  const handleSelectUnit = (unit: UnitKavling) => {
    setEditingUnit(unit);
    setEditForm({
      status: unit.status,
      buyer_name: unit.buyer_name || '',
      cro_name: unit.cro_name || '',
      bank_name: unit.bank_name || '',
      notes: unit.notes || '',
    });
  };

  const handleSaveUnit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;

    const updatedUnits = units.map((u) =>
      u.id === editingUnit.id
        ? {
            ...u,
            status: editForm.status,
            buyer_name: editForm.buyer_name.trim() || null,
            cro_name: editForm.cro_name.trim() || null,
            bank_name: editForm.bank_name || null,
            notes: editForm.notes.trim() || null,
            updated_at: new Date().toISOString(),
          }
        : u
    );

    setAllKavlingMap((prev) => ({
      ...prev,
      [project.id]: updatedUnits,
    }));

    appendAuditLog(
      'Ferry Pratama',
      'Matriks Kavling',
      `Ubah status ${project.name} ${editingUnit.block_code}`,
      `${editingUnit.status} -> ${editForm.status}${editForm.buyer_name ? ` (${editForm.buyer_name})` : ''}`
    );

    setEditingUnit(null);
    setSyncNotice(`Blok ${editingUnit.block_code} diperbarui. Klik Sinkronkan ke Snapshot jika ingin memperbarui ringkasan portofolio.`);
    setTimeout(() => setSyncNotice(null), 5000);
  };

  const handlePushToSnapshot = () => {
    onSyncSnapshot({
      belum_terjual: counts.belum_terjual,
      booking: counts.booking,
      sp3k: counts.sp3k,
      akad_kredit: counts.akad_kredit,
      cash_keras: counts.cash_keras,
      hold_manajemen: counts.hold_manajemen,
    });
    appendAuditLog(
      'Ferry Pratama',
      'Rekonsiliasi Unit',
      `Sinkron snapshot ${project.name}`,
      `Tanggal ${getClientTodayString()}: Akad ${counts.akad_kredit}, Cash ${counts.cash_keras}, SP3K ${counts.sp3k}, Booking ${counts.booking}, Tersedia ${counts.belum_terjual}, Selisih ${counts.unallocated}`
    );
    setSyncNotice('Snapshot inventaris proyek telah disinkronkan dari Matriks Kavling.');
    setTimeout(() => setSyncNotice(null), 4000);
  };

  return (
    <section className="card-clay p-6 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-sand-border">
        <div>
          <h2 className="text-base font-semibold text-ink-black">
            Peta blok & matriks kavling ({project.total_units} unit)
          </h2>
          <p className="text-xs text-stone-gray mt-1">
            Klik kotak kavling untuk memperbarui status, nama konsumen, CRO, atau bank KPR. Gunakan sinkronisasi untuk memperbarui angka snapshot proyek.
          </p>
        </div>

        <button
          type="button"
          onClick={handlePushToSnapshot}
          className="btn-pill-terracotta shrink-0 self-start lg:self-auto"
        >
          <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
          <span>Sinkronkan ke snapshot proyek</span>
        </button>
      </div>

      {syncNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3 rounded-lg bg-forest-surface border border-forest-border text-xs font-medium text-ink-black flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-forest shrink-0" strokeWidth={1.5} />
          <span>{syncNotice}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-2.5 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
              statusFilter === 'all'
                ? 'bg-ink-black text-paper-white border-ink-black'
                : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black'
            }`}
          >
            Semua ({units.length})
          </button>
          {(Object.keys(STATUS_META) as KavlingStatus[]).map((st) => {
            if (st === 'unallocated' && counts.unallocated === 0) return null;
            const meta = STATUS_META[st];
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 min-h-9 rounded-lg text-xs font-medium border transition-colors ${
                  statusFilter === st
                    ? 'bg-ink-black text-paper-white border-ink-black'
                    : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black'
                }`}
              >
                {meta.label} ({counts[st]})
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
            placeholder="Cari blok, konsumen, CRO"
            aria-label="Cari blok kavling"
            className="input-clay pl-9 text-xs min-h-10"
          />
        </div>
      </div>

      {/* Architectural Kavling Grid */}
      {filteredUnits.length === 0 ? (
        <div className="p-8 rounded-lg bg-warm-cream border border-sand-border text-center text-xs text-stone-gray">
          Tidak ada kavling yang sesuai filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
          {filteredUnits.map((unit) => {
            const meta = STATUS_META[unit.status];
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(unit)}
                className={`p-2 min-h-14 rounded-lg border text-left transition-colors flex flex-col justify-between ${meta.cellClass}`}
                title={`${unit.block_code} - ${meta.label}${unit.buyer_name ? ` (${unit.buyer_name})` : ''}`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="metric-mono text-xs font-medium leading-none">
                    {unit.block_code}
                  </span>
                  {unit.status === 'unallocated' && (
                    <AlertTriangle className="w-3 h-3 shrink-0" strokeWidth={1.5} />
                  )}
                </div>
                <span className="text-[11px] opacity-85 truncate leading-none mt-1.5">
                  {unit.buyer_name ? unit.buyer_name.split(' ')[0] : meta.short}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Edit Kavling Modal */}
      <Modal
        open={editingUnit !== null}
        onClose={() => setEditingUnit(null)}
        title={editingUnit ? `Kelola kavling ${editingUnit.block_code}` : 'Kelola kavling'}
        subtitle={`${project.name} • ${editingUnit?.house_type || 'Tipe 36/72'}`}
      >
        <form onSubmit={handleSaveUnit} className="space-y-4 text-xs">
          <div>
            <label htmlFor="kavling-status" className="block text-xs font-medium text-stone-gray mb-1">
              Status unit
            </label>
            <select
              id="kavling-status"
              value={editForm.status}
              onChange={(e) =>
                setEditForm({ ...editForm, status: e.target.value as KavlingStatus })
              }
              className="input-clay text-xs"
            >
              {(Object.keys(STATUS_META) as KavlingStatus[]).map((st) => (
                <option key={st} value={st}>
                  {STATUS_META[st].label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="kavling-buyer" className="block text-xs font-medium text-stone-gray mb-1">
                Nama konsumen
              </label>
              <input
                id="kavling-buyer"
                type="text"
                value={editForm.buyer_name}
                onChange={(e) => setEditForm({ ...editForm, buyer_name: e.target.value })}
                placeholder="Kosongkan jika tersedia"
                className="input-clay text-xs"
              />
            </div>

            <div>
              <label htmlFor="kavling-cro" className="block text-xs font-medium text-stone-gray mb-1">
                CRO / Sales penanggung jawab
              </label>
              <select
                id="kavling-cro"
                value={editForm.cro_name}
                onChange={(e) => setEditForm({ ...editForm, cro_name: e.target.value })}
                className="input-clay text-xs"
              >
                <option value="">Belum ditugaskan</option>
                {SEDAYA_CRO_SALES.map((cro) => (
                  <option key={cro} value={cro}>
                    {cro}
                  </option>
                ))}
                {editForm.cro_name && !SEDAYA_CRO_SALES.includes(editForm.cro_name) && (
                  <option value={editForm.cro_name}>{editForm.cro_name}</option>
                )}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="kavling-bank" className="block text-xs font-medium text-stone-gray mb-1">
              Bank KPR / metode pembayaran
            </label>
            <select
              id="kavling-bank"
              value={editForm.bank_name}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  bank_name: e.target.value as typeof editForm.bank_name,
                })
              }
              className="input-clay text-xs"
            >
              <option value="">Belum ditentukan</option>
              <option value="BTN">Bank BTN</option>
              <option value="BSI">Bank Syariah Indonesia (BSI)</option>
              <option value="Bank Sumut">Bank Sumut</option>
              <option value="Mandiri">Bank Mandiri</option>
              <option value="Cash">Cash Keras</option>
            </select>
          </div>

          <div>
            <label htmlFor="kavling-notes" className="block text-xs font-medium text-stone-gray mb-1">
              Catatan administrasi / legal
            </label>
            <textarea
              id="kavling-notes"
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              placeholder="Catatan berkas, SLIK OJK, atau posisi kavling"
              className="input-clay text-xs min-h-[72px]"
            />
          </div>

          <div className="pt-3 border-t border-sand-border flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingUnit(null)}
              className="btn-pill-ghost"
            >
              Batal
            </button>
            <button type="submit" className="btn-pill-terracotta">
              Simpan perubahan kavling
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
