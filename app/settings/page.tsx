'use client';

import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { PageHeader } from '@/components/ui/page-header';
import { Modal } from '@/components/ui/modal';
import { INITIAL_PROFILES, INITIAL_PROJECTS } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';
import {
  usePersistentState,
  STORAGE_KEYS,
  generateUUID,
  appendAuditLog,
} from '@/lib/storage/persistence';
import {
  Profile,
  Project,
  Channel,
  AuditLogEntry,
  QuarterlyTarget,
} from '@/lib/types/database';
import {
  Users,
  Building2,
  Share2,
  Shield,
  CheckCircle2,
  Plus,
  History,
  Target,
} from 'lucide-react';

const DEFAULT_TARGETS: QuarterlyTarget[] = INITIAL_PROJECTS.filter(
  (p) => p.kind === 'active_project'
).map((p) => ({
  project_id: p.id,
  quarter_label: 'Q4 2026',
  target_akad: Math.max(5, Math.round(p.total_units * 0.15)),
  target_leads: Math.max(40, p.total_units * 2),
}));

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'profiles' | 'projects' | 'channels' | 'targets' | 'audit'>('profiles');
  const [profiles, setProfiles] = usePersistentState<Profile[]>(
    STORAGE_KEYS.SETTINGS_PROFILES,
    INITIAL_PROFILES
  );
  const [projects] = usePersistentState<Project[]>(
    STORAGE_KEYS.SETTINGS_PROJECTS,
    INITIAL_PROJECTS
  );
  const [channels, setChannels] = usePersistentState<Channel[]>(
    STORAGE_KEYS.SETTINGS_CHANNELS,
    INITIAL_CHANNELS
  );
  const [targets, setTargets] = usePersistentState<QuarterlyTarget[]>(
    STORAGE_KEYS.QUARTERLY_TARGETS,
    DEFAULT_TARGETS
  );
  const [auditLogs] = usePersistentState<AuditLogEntry[]>(
    STORAGE_KEYS.AUDIT_LOGS,
    []
  );

  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [isAddPicOpen, setIsAddPicOpen] = useState(false);
  const [newPicForm, setNewPicForm] = useState({
    full_name: '',
    position: '',
    role: 'officer' as 'leader' | 'officer',
  });

  const showNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleToggleChannelActive = (id: string) => {
    const target = channels.find((c) => c.id === id);
    setChannels((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, active: !c.active, updated_at: new Date().toISOString() } : c
      )
    );
    appendAuditLog(
      'Ferry Pratama',
      'Pengaturan',
      'Ubah status kanal',
      `${target?.name || id} -> ${target?.active ? 'Non-aktif' : 'Aktif'}`
    );
    showNotice('Status keaktifan saluran diperbarui dan tersimpan.');
  };

  const handleAddPic = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: Profile = {
      id: generateUUID(),
      full_name: newPicForm.full_name.trim(),
      position: newPicForm.position.trim(),
      role: newPicForm.role,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setProfiles((prev) => [...prev, entry]);
    appendAuditLog('Ferry Pratama', 'Pengaturan', 'Tambah PIC', `${entry.full_name} (${entry.position})`);
    setNewPicForm({ full_name: '', position: '', role: 'officer' });
    setIsAddPicOpen(false);
    showNotice(`PIC ${entry.full_name} berhasil ditambahkan.`);
  };

  const handleUpdateTarget = (
    projectId: string,
    field: 'target_akad' | 'target_leads',
    value: number
  ) => {
    setTargets((prev) =>
      prev.map((t) => (t.project_id === projectId ? { ...t, [field]: Math.max(0, value) } : t))
    );
  };

  const activeCount = projects.filter((p) => p.kind === 'active_project').length;
  const businessCount = projects.filter((p) => p.kind === 'business_unit').length;
  const upcomingCount = projects.filter((p) => p.kind === 'upcoming').length;

  return (
    <AppShell>
      <div className="space-y-8">
        <PageHeader
          section="Sistem & laporan"
          meta={
            <span className="inline-flex items-center gap-1.5 text-xs text-stone-gray">
              <Shield className="w-3.5 h-3.5 text-terracotta" strokeWidth={1.5} />
              <span>Akses Leader</span>
            </span>
          }
          title="Pengaturan sistem, target & audit log"
          description="Kelola master data PIC, entitas proyek, keaktifan kanal digital, target kuartalan, dan pantau riwayat perubahan data."
          actions={
            <button
              type="button"
              onClick={() => setIsAddPicOpen(true)}
              className="btn-pill-terracotta"
            >
              <Plus className="w-4 h-4" strokeWidth={1.5} />
              <span>Tambah PIC / CRO</span>
            </button>
          }
        />

        {savedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="p-3.5 rounded-xl bg-forest-surface border border-forest-border text-xs font-medium text-ink-black flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-forest shrink-0" strokeWidth={1.5} />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Tab pengaturan"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 p-1.5 bg-warm-cream border border-sand-border rounded-xl"
        >
          {[
            { id: 'profiles', label: `Profil PIC (${profiles.length})`, icon: Users },
            { id: 'projects', label: `Proyek (${projects.length})`, icon: Building2 },
            { id: 'channels', label: `Saluran (${channels.length})`, icon: Share2 },
            { id: 'targets', label: `Target Q4 (${targets.length})`, icon: Target },
            { id: 'audit', label: `Audit log (${auditLogs.length})`, icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`px-3 min-h-11 rounded-lg transition-colors text-left flex items-center gap-2 border text-xs font-medium ${
                  active
                    ? 'bg-paper-white border-sand-hover text-ink-black'
                    : 'bg-transparent border-transparent text-stone-gray hover:text-ink-black hover:bg-paper-white/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? 'text-terracotta' : 'text-ash-gray'}`}
                  strokeWidth={1.5}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab: Profiles */}
        {activeTab === 'profiles' && (
          <section className="card-clay space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-black">
                Daftar PIC & CRO operasional
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                Anggota tim divisi Branding, Marketing, dan Riset yang tersimpan secara persisten.
              </p>
            </div>

            <div className="space-y-2.5">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-lg bg-warm-cream border border-sand-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-sm text-ink-black">{p.full_name}</h3>
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-md border ${
                          p.role === 'leader'
                            ? 'bg-ink-black text-paper-white border-ink-black'
                            : 'bg-paper-white text-stone-gray border-sand-border'
                        }`}
                      >
                        {p.role === 'leader' ? 'Leader' : 'Officer'}
                      </span>
                    </div>
                    <p className="text-xs text-stone-gray mt-0.5">{p.position}</p>
                  </div>
                  <span className="text-xs text-ash-gray metric-mono">
                    ID: {p.id.substring(0, 8)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab: Projects */}
        {activeTab === 'projects' && (
          <section className="card-clay space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-black">
                Master proyek PT Sedaya Property
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                {activeCount} perumahan subsidi aktif, {businessCount} unit bisnis kos, dan {upcomingCount} proyek mendatang ({projects.length} total entitas).
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border text-stone-gray bg-warm-cream font-medium">
                    <th className="py-3 px-4">Nama proyek</th>
                    <th className="py-3 px-4">Lokasi</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4 text-right">Kapasitas</th>
                    <th className="py-3 px-4">Instagram</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {projects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-warm-cream/40 transition-colors">
                      <td className="py-3 px-4 font-medium text-ink-black">{proj.name}</td>
                      <td className="py-3 px-4 text-stone-gray">{proj.location}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md text-xs bg-warm-cream border border-sand-border text-ink-black">
                          {proj.kind === 'active_project'
                            ? 'Perumahan aktif'
                            : proj.kind === 'business_unit'
                            ? 'Unit bisnis'
                            : 'Pengembangan baru'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right metric-mono font-medium text-ink-black">
                        {proj.total_units} {proj.unit_label}
                      </td>
                      <td className="py-3 px-4 metric-mono text-stone-gray">
                        {proj.instagram_handle ? `@${proj.instagram_handle}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab: Channels */}
        {activeTab === 'channels' && (
          <section className="card-clay space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-black">
                Daftar {channels.length} saluran digital
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                Perubahan status aktif tersimpan permanen di penyimpanan lokal dan sinkronisasi cloud.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border text-stone-gray bg-warm-cream font-medium">
                    <th className="py-3 px-4">Platform</th>
                    <th className="py-3 px-4">Nama saluran</th>
                    <th className="py-3 px-4">Handle / URL</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {channels.map((chan) => (
                    <tr key={chan.id} className="hover:bg-warm-cream/40 transition-colors">
                      <td className="py-3 px-4 text-stone-gray">{chan.platform}</td>
                      <td className="py-3 px-4 font-medium text-ink-black">{chan.name}</td>
                      <td className="py-3 px-4 metric-mono text-stone-gray">
                        {chan.handle || chan.url}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-xs font-medium border ${
                            chan.active
                              ? 'bg-forest-surface text-forest border-forest-border'
                              : 'bg-warm-cream text-stone-gray border-sand-border'
                          }`}
                        >
                          {chan.active ? 'Aktif' : 'Non-aktif'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleChannelActive(chan.id)}
                          className="text-xs font-medium text-terracotta hover:underline min-h-9 px-2"
                        >
                          {chan.active ? 'Nonaktifkan' : 'Aktifkan'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab: Quarterly Targets */}
        {activeTab === 'targets' && (
          <section className="card-clay space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-ink-black">
                  Target realisasi Q4 2026 per proyek
                </h2>
                <p className="text-xs text-stone-gray mt-0.5">
                  Atur target akad kredit dan target perolehan leads tiap perumahan aktif.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  appendAuditLog('Ferry Pratama', 'Target Kuartal', 'Simpan target Q4', 'Pembaruan target akad dan leads per proyek');
                  showNotice('Target kuartal Q4 2026 tersimpan.');
                }}
                className="btn-pill-terracotta"
              >
                Simpan target
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-sand-border text-stone-gray bg-warm-cream font-medium">
                    <th className="py-3 px-4">Proyek</th>
                    <th className="py-3 px-4">Periode</th>
                    <th className="py-3 px-4 text-right">Target akad (unit)</th>
                    <th className="py-3 px-4 text-right">Target prospek (leads)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand-border">
                  {targets.map((t) => {
                    const proj = projects.find((p) => p.id === t.project_id);
                    return (
                      <tr key={t.project_id}>
                        <td className="py-3 px-4 font-medium text-ink-black">
                          {proj?.name || t.project_id}
                        </td>
                        <td className="py-3 px-4 metric-mono text-stone-gray">{t.quarter_label}</td>
                        <td className="py-3 px-4 text-right">
                          <input
                            type="number"
                            aria-label={`Target akad ${proj?.name || ''}`}
                            value={t.target_akad}
                            onChange={(e) =>
                              handleUpdateTarget(t.project_id, 'target_akad', Number(e.target.value))
                            }
                            className="input-clay w-24 ml-auto text-right metric-mono text-xs min-h-9"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <input
                            type="number"
                            aria-label={`Target leads ${proj?.name || ''}`}
                            value={t.target_leads}
                            onChange={(e) =>
                              handleUpdateTarget(t.project_id, 'target_leads', Number(e.target.value))
                            }
                            className="input-clay w-24 ml-auto text-right metric-mono text-xs min-h-9"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab: Audit Log */}
        {activeTab === 'audit' && (
          <section className="card-clay space-y-4">
            <div>
              <h2 className="text-base font-semibold text-ink-black">
                Audit log perubahan operasional
              </h2>
              <p className="text-xs text-stone-gray mt-0.5">
                Rekam jejak otomatis setiap perubahan status kavling, prospek, kampanye, riset, dan pengaturan.
              </p>
            </div>

            {auditLogs.length === 0 ? (
              <div className="p-8 rounded-lg bg-warm-cream border border-sand-border text-center text-xs text-stone-gray">
                Belum ada catatan audit log. Setiap aksi perubahan kavling, prospek, atau pengaturan akan muncul otomatis di sini.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-sand-border text-stone-gray bg-warm-cream font-medium">
                      <th className="py-2.5 px-4">Waktu</th>
                      <th className="py-2.5 px-4">Aktor</th>
                      <th className="py-2.5 px-4">Modul</th>
                      <th className="py-2.5 px-4">Aksi</th>
                      <th className="py-2.5 px-4">Detail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-border">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-warm-cream/40">
                        <td className="py-2.5 px-4 metric-mono text-stone-gray whitespace-nowrap">
                          {log.timestamp.replace('T', ' ').substring(0, 19)}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-ink-black">{log.actor}</td>
                        <td className="py-2.5 px-4 text-stone-gray">{log.module}</td>
                        <td className="py-2.5 px-4 font-medium text-ink-black">{log.action}</td>
                        <td className="py-2.5 px-4 text-stone-gray">{log.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Modal: Tambah PIC / CRO */}
        <Modal
          open={isAddPicOpen}
          onClose={() => setIsAddPicOpen(false)}
          title="Tambah anggota PIC / CRO"
        >
          <form onSubmit={handleAddPic} className="space-y-4 text-xs">
            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Nama lengkap
              </label>
              <input
                type="text"
                required
                value={newPicForm.full_name}
                onChange={(e) => setNewPicForm({ ...newPicForm, full_name: e.target.value })}
                placeholder="Nama lengkap anggota tim"
                className="input-clay text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Jabatan / posisi
              </label>
              <input
                type="text"
                required
                value={newPicForm.position}
                onChange={(e) => setNewPicForm({ ...newPicForm, position: e.target.value })}
                placeholder="Contoh: CRO Grand Sevilla"
                className="input-clay text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-gray mb-1">
                Hak akses
              </label>
              <select
                value={newPicForm.role}
                onChange={(e) =>
                  setNewPicForm({ ...newPicForm, role: e.target.value as 'leader' | 'officer' })
                }
                className="input-clay text-xs"
              >
                <option value="officer">Officer / CRO</option>
                <option value="leader">Leader / Supervisor</option>
              </select>
            </div>
            <div className="pt-3 border-t border-sand-border flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddPicOpen(false)}
                className="btn-pill-ghost"
              >
                Batal
              </button>
              <button type="submit" className="btn-pill-terracotta">
                Simpan PIC
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
