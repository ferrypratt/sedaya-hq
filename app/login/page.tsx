'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Lock, Mail, AlertCircle, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { INITIAL_PROJECTS } from '@/lib/data/seed-data';
import { INITIAL_CHANNELS } from '@/lib/data/seed-channels';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      {/* Left Column: Architectural Overview */}
      <section className="lg:col-span-7 bg-warm-cream border-b lg:border-b-0 lg:border-r border-sand-border p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-paper-white border border-sand-border flex items-center justify-center p-1.5 text-ink-black shrink-0">
              <SedayaLogo className="w-full h-full" />
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight text-ink-black block leading-none">
                Sedaya Property HQ
              </span>
              <span className="text-xs text-stone-gray block mt-1 leading-none">
                Divisi Branding & Marketing
              </span>
            </div>
          </div>
          <span className="metric-mono text-xs text-stone-gray px-2.5 py-1 rounded-md bg-paper-white border border-sand-border">
            Medan & Deli Serdang
          </span>
        </div>

        <div className="max-w-xl space-y-4">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink-black tracking-tight leading-[1.12]">
            Ruang kerja harian Branding & Marketing PT Sedaya Property
          </h1>
          <p className="text-sm sm:text-base text-stone-gray leading-relaxed max-w-[56ch]">
            Pantau performa seluruh kanal digital, perbarui siteplan proyek, kelola konten harian, riset pasar, daftar NUP, leads digital, offline marketing, hingga laporan manajemen dalam satu tempat.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6 pt-6 border-t border-sand-border">
          <div>
            <span className="metric-mono text-2xl font-semibold text-ink-black block">
              {INITIAL_PROJECTS.length}
            </span>
            <span className="text-xs text-stone-gray mt-0.5 block">
              Proyek & unit bisnis
            </span>
          </div>
          <div>
            <span className="metric-mono text-2xl font-semibold text-ink-black block">
              {activeHousingUnits}
            </span>
            <span className="text-xs text-stone-gray mt-0.5 block">
              Unit perumahan aktif
            </span>
          </div>
          <div>
            <span className="metric-mono text-2xl font-semibold text-terracotta block">
              {INITIAL_CHANNELS.length}
            </span>
            <span className="text-xs text-stone-gray mt-0.5 block">
              Kanal digital resmi
            </span>
          </div>
        </div>
      </section>

      {/* Right Column: Authentication Form */}
      <main className="lg:col-span-5 bg-paper-white p-6 sm:p-10 lg:p-14 flex flex-col justify-center">
        <div className="w-full max-w-sm mx-auto space-y-6">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-ink-black tracking-tight">
              Masuk ke workspace
            </h2>
            <p className="text-sm text-stone-gray">
              Gunakan akun resmi Sedaya Group untuk melanjutkan pekerjaan hari ini.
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
                className="block text-xs font-semibold text-ink-black mb-1.5"
              >
                Alamat email kerja
              </label>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 text-ash-gray absolute left-3.5 pointer-events-none shrink-0"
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
                  className="input-clay pl-11 pr-4"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-ink-black mb-1.5"
              >
                Kata sandi
              </label>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 text-ash-gray absolute left-3.5 pointer-events-none shrink-0"
                  strokeWidth={1.5}
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="input-clay pl-11 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-2 w-8 h-8 inline-flex items-center justify-center rounded-md text-ash-gray hover:text-ink-black hover:bg-warm-cream transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="submit"
                disabled={loading}
                className="btn-pill-terracotta w-full min-h-11 text-sm"
              >
                <span>{loading ? 'Memverifikasi kredensial...' : 'Masuk ke workspace'}</span>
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
              Akses bersifat internal untuk tim Branding & Marketing. Hubungi Supervisor jika memerlukan pengaturan ulang akun.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
