'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Lock, Mail, AlertCircle, ShieldCheck } from 'lucide-react';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { INITIAL_PROJECTS } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  const activeHousingUnits = INITIAL_PROJECTS.filter(
    (p) => p.kind === 'active_project'
  ).reduce((sum, p) => sum + p.total_units, 0);

  const enterDemoWorkspace = () => {
    document.cookie = 'sedaya_demo=1; path=/; max-age=86400; SameSite=Lax';
    router.push('/');
    router.refresh();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const configuredUrl =
        process.env.NEXT_PUBLIC_SUPABASE_URL ||
        process.env.NEXT_PUBLIC_FERRYPRATASUPABASE_URL;

      const isPlaceholder = !configuredUrl || configuredUrl.includes('placeholder');

      if (isPlaceholder) {
        enterDemoWorkspace();
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        if (
          error.message.includes('fetch') ||
          error.message.includes('network') ||
          error.message.includes('Failed to fetch')
        ) {
          enterDemoWorkspace();
          return;
        }
        if (error.message.includes('Invalid login credentials')) {
          setErrorMsg('Email atau kata sandi tidak sesuai. Periksa kembali kredensial Anda.');
        } else {
          setErrorMsg(error.message || 'Gagal masuk ke sistem. Silakan coba kembali.');
        }
        setLoading(false);
        return;
      }

      if (data?.session) {
        document.cookie = 'sedaya_demo=; path=/; max-age=0; SameSite=Lax';
        router.push('/');
        router.refresh();
        return;
      }

      setLoading(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Terjadi gangguan jaringan.';
      if (
        message.includes('fetch') ||
        message.includes('network') ||
        message.includes('placeholder')
      ) {
        enterDemoWorkspace();
        return;
      }
      setErrorMsg(message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-paper-white text-ink-black">
      {/* Left Column: Calm Architectural Overview */}
      <section className="lg:col-span-7 bg-warm-cream border-b lg:border-b-0 lg:border-r border-sand-border p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-paper-white border border-sand-border flex items-center justify-center p-1.5 text-ink-black shrink-0">
              <SedayaLogo className="w-full h-full" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-ink-black block leading-none">
                Sedaya Property HQ
              </span>
              <span className="text-xs text-stone-gray block mt-1 leading-none">
                Divisi Branding, Marketing & Riset
              </span>
            </div>
          </div>
          <span className="metric-mono text-xs text-stone-gray px-2.5 py-1 rounded-md bg-paper-white border border-sand-border">
            Medan & Deli Serdang
          </span>
        </div>

        <div className="my-10 lg:my-0 max-w-xl space-y-4">
          <h1 className="text-3xl sm:text-4xl font-semibold text-ink-black tracking-tight leading-[1.12]">
            Kendali stok unit, prospek KPR, dan eksekusi pemasaran dalam satu ruang kerja
          </h1>
          <p className="text-sm sm:text-base text-stone-gray leading-relaxed max-w-[56ch]">
            Sistem operasional internal PT Sedaya Property untuk memantau rekonsiliasi kavling perumahan subsidi FLPP, pencatatan aktivitas harian PIC, riset kompetitor, dan pelaporan manajemen.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-6 border-t border-sand-border">
          <div>
            <span className="metric-mono text-2xl font-medium text-ink-black block">
              {INITIAL_PROJECTS.length}
            </span>
            <span className="text-xs text-stone-gray">
              Entitas proyek terdaftar
            </span>
          </div>
          <div>
            <span className="metric-mono text-2xl font-medium text-ink-black block">
              {activeHousingUnits}
            </span>
            <span className="text-xs text-stone-gray">
              Unit perumahan aktif
            </span>
          </div>
          <div>
            <span className="metric-mono text-2xl font-medium text-ink-black block">
              {INITIAL_CHANNELS.length}
            </span>
            <span className="text-xs text-stone-gray">
              Kanal digital terpantau
            </span>
          </div>
        </div>
      </section>

      {/* Right Column: Authentication Form */}
      <main className="lg:col-span-5 bg-paper-white p-6 sm:p-10 lg:p-14 flex flex-col justify-center">
        <div className="w-full max-w-sm mx-auto space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-semibold text-ink-black tracking-tight">
              Masuk ke sistem
            </h2>
            <p className="text-sm text-stone-gray">
              Gunakan akun resmi Sedaya Group untuk mengakses portal operasional.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-lg bg-ember-surface border border-ember-border flex items-start gap-2.5 text-ember-orange text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium text-ink-black mb-1.5"
              >
                Alamat email kerja
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-ash-gray absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@sedayagroup.id"
                  className="input-clay pl-10 pr-4"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-ink-black mb-1.5"
              >
                Kata sandi
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-ash-gray absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="input-clay pl-10 pr-4"
                />
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="btn-pill-terracotta w-full min-h-11 text-sm"
              >
                <span>{loading ? 'Memverifikasi kredensial' : 'Masuk ke workspace'}</span>
              </button>
              <button
                type="button"
                onClick={enterDemoWorkspace}
                className="btn-pill-ghost w-full min-h-11 text-xs"
              >
                <span>Buka mode demo</span>
              </button>
            </div>
          </form>

          <div className="pt-6 border-t border-sand-border flex items-start gap-2.5 text-xs text-stone-gray">
            <ShieldCheck className="w-4 h-4 text-ash-gray shrink-0 mt-0.5" strokeWidth={1.5} />
            <p className="leading-relaxed">
              Akses bersifat tertutup untuk anggota tim internal. Hubungi Supervisor Marketing jika memerlukan reset akses.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
