'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SedayaLogo } from '@/components/shared/sedaya-logo';
import { INITIAL_PROJECTS, INITIAL_UNIT_SNAPSHOTS } from '@/lib/data/seed-data';
import { usePersistentState, STORAGE_KEYS } from '@/lib/storage/persistence';
import { UnitSnapshot } from '@/lib/types/database';
import {
  MapPin,
  Phone,
  Calculator,
  Compass,
  ShieldCheck,
  Check,
  Bed,
  Bath,
  Car,
  Maximize2,
  X,
  Copy,
} from 'lucide-react';

interface CatalogProject {
  id: string;
  slug: string;
  name: string;
  region: string;
  locationDetails: string;
  category: 'subsidi' | 'komersial';
  houseType: string;
  landBuildingSize: string;
  priceStartIdr: number;
  estMonthlyCicilanIdr: number;
  googleMapsUrl: string;
  specs: {
    bedrooms: number;
    bathrooms: number;
    carport: boolean;
    electricalWatt: number;
    waterSource: string;
    wallMaterial: string;
    roofMaterial: string;
    flooring: string;
  };
  highlights: string[];
  description: string;
  whatsappContact: string; // international format
}

const CATALOG_PROJECTS: CatalogProject[] = [
  {
    id: 'p-01',
    slug: 'grand-sevilla',
    name: 'Grand Sevilla (Tahap 1)',
    region: 'Batang Kuis',
    locationDetails: 'Jl. Batang Kuis, Deli Serdang (10 Menit ke Bandara Kualanamu)',
    category: 'subsidi',
    houseType: 'Tipe 36 Subsidi FLPP',
    landBuildingSize: 'LB: 36 m² • LT: 72 m² (6 x 12 m)',
    priceStartIdr: 166000000,
    estMonthlyCicilanIdr: 1050000,
    googleMapsUrl: 'https://maps.google.com/?q=Batang+Kuis+Deli+Serdang',
    specs: {
      bedrooms: 2,
      bathrooms: 1,
      carport: true,
      electricalWatt: 1300,
      waterSource: 'Sumur Bor Bersih / PDAM',
      wallMaterial: 'Batu Bata Merah Diplester & Dicat',
      roofMaterial: 'Rangka Baja Ringan & Genteng Metal',
      flooring: 'Keramik 40x40 cm Berkualitas',
    },
    highlights: [
      '10 Menit ke Bandara Internasional Kualanamu',
      'Row jalan lingkungan cor beton 7 - 8 meter',
      'Sudah padat terhuni dengan komunitas keluarga muda rukun',
      'Sistem drainase tertata bebas genangan air',
    ],
    description:
      'Perumahan subsidi paling dicari di Batang Kuis dengan akses kilat ke bandara dan stasiun. Sangat cocok bagi karyawan bandara, guru, dan keluarga muda yang menginginkan hunian strategis dengan cicilan flat tetap sampai lunas.',
    whatsappContact: '6281265000101',
  },
  {
    id: 'p-02',
    slug: 'grand-lestari',
    name: 'Grand Lestari',
    region: 'Lubuk Pakam',
    locationDetails: 'Lubuk Pakam, Deli Serdang (5 Menit ke Kompleks Perkantoran Pemkab)',
    category: 'subsidi',
    houseType: 'Tipe 36 Asri FLPP',
    landBuildingSize: 'LB: 36 m² • LT: 78 m² (6 x 13 m)',
    priceStartIdr: 166000000,
    estMonthlyCicilanIdr: 1050000,
    googleMapsUrl: 'https://maps.google.com/?q=Lubuk+Pakam+Deli+Serdang',
    specs: {
      bedrooms: 2,
      bathrooms: 1,
      carport: true,
      electricalWatt: 1300,
      waterSource: 'Sumur Bor Bersih',
      wallMaterial: 'Dinding Bata Merah Kokoh',
      roofMaterial: 'Baja Ringan SNI',
      flooring: 'Keramik 40x40 cm',
    },
    highlights: [
      'Dekat Kantor Bupati Deli Serdang & RSUD Amri Tambunan',
      '5 Menit ke Gerbang Tol Lubuk Pakam',
      'Sisa tanah halaman belakang luas untuk dapur',
      'Bebas biaya akad dan subsidi bantuan uang muka',
    ],
    description:
      'Hunian asri nan tenang di jantung Lubuk Pakam. Kawasan ramah anak dengan udara segar, jalan paving block rapi, dan kemudahan akses ke seluruh fasilitas pemerintahan dan layanan publik Deli Serdang.',
    whatsappContact: '6281265000102',
  },
  {
    id: 'p-03',
    slug: 'harmony-hills',
    name: 'Harmony Hills',
    region: 'Patumbak',
    locationDetails: 'Patumbak, Deli Serdang (Akses Langsung Medan Amplas)',
    category: 'subsidi',
    houseType: 'Tipe 36 Hills Modern',
    landBuildingSize: 'LB: 36 m² • LT: 72 m² (6 x 12 m)',
    priceStartIdr: 166000000,
    estMonthlyCicilanIdr: 1050000,
    googleMapsUrl: 'https://maps.google.com/?q=Patumbak+Deli+Serdang',
    specs: {
      bedrooms: 2,
      bathrooms: 1,
      carport: true,
      electricalWatt: 1300,
      waterSource: 'Sumur Bor Jernih',
      wallMaterial: 'Bata Merah Finishing Cat Weatherproof',
      roofMaterial: 'Rangka Baja Ringan & Atap Spandek/Metal',
      flooring: 'Keramik Granit Polos',
    },
    highlights: [
      '15 Menit ke Terminal Terpadu Amplas & Flyover',
      'Kontur perbukitan alami tinggi bebas banjir',
      'Desain fasad minimalis modern gaya Scandinavia',
      'Keamanan satu pintu (One-Gate Security)',
    ],
    description:
      'Pilihan favorit bagi warga Medan Selatan dan sekitarnya. Terletak di Patumbak dengan suasana perbukitan sejuk, bebas kebisingan kota, namun tetap sangat dekat dengan pusat kota Medan melalui koridor Amplas.',
    whatsappContact: '6281265000103',
  },
  {
    id: 'p-04',
    slug: 'setia-residence',
    name: 'Setia Residence',
    region: 'Klumpang',
    locationDetails: 'Klumpang, Kec. Hamparan Perak, Deli Serdang',
    category: 'subsidi',
    houseType: 'Tipe 36 Klumpang',
    landBuildingSize: 'LB: 36 m² • LT: 72 m² (6 x 12 m)',
    priceStartIdr: 166000000,
    estMonthlyCicilanIdr: 1050000,
    googleMapsUrl: 'https://maps.google.com/?q=Klumpang+Hamparan+Perak',
    specs: {
      bedrooms: 2,
      bathrooms: 1,
      carport: true,
      electricalWatt: 1300,
      waterSource: 'Sumur Bor',
      wallMaterial: 'Bata Merah Diplester',
      roofMaterial: 'Baja Ringan',
      flooring: 'Keramik 40x40 cm',
    },
    highlights: [
      'Akses ke Tol Marelan & Helvetia',
      'Kawasan berkembang pesat dengan prospek investasi tinggi',
      'Dekat sarana ibadah dan pasar tradisional',
    ],
    description:
      'Solusi rumah subsidi bagi keluarga di Medan Utara dan Hamparan Perak. Lingkungan tertata dengan harga terjangkau dan legalitas aman terverifikasi.',
    whatsappContact: '6281265000104',
  },
  {
    id: 'p-05',
    slug: 'samudera-residence',
    name: 'Samudera Residence',
    region: 'Binjai',
    locationDetails: 'Binjai Timur, Kota Binjai (Dekat Stasiun & Gerbang Tol)',
    category: 'subsidi',
    houseType: 'Tipe 36 Binjai Emas',
    landBuildingSize: 'LB: 36 m² • LT: 72 m² (6 x 12 m)',
    priceStartIdr: 166000000,
    estMonthlyCicilanIdr: 1050000,
    googleMapsUrl: 'https://maps.google.com/?q=Binjai+Timur+Sumatera+Utara',
    specs: {
      bedrooms: 2,
      bathrooms: 1,
      carport: true,
      electricalWatt: 1300,
      waterSource: 'PDAM / Sumur Bor',
      wallMaterial: 'Dinding Bata Merah',
      roofMaterial: 'Baja Ringan',
      flooring: 'Keramik 40x40 cm',
    },
    highlights: [
      'Akses kilat ke Stasiun Kereta Api Binjai',
      'Dekat jalan lintas Medan - Binjai',
      'Pusat niaga dan perbelanjaan Binjai terjangkau',
    ],
    description:
      'Miliki hunian impian di Kota Rambutan Binjai. Kemudahan komuter kereta api menuju pusat kota Medan dalam 20 menit menjadikan Samudera Residence pilihan investasi cerdas bagi pekerja komuter.',
    whatsappContact: '6281265000105',
  },
];

export default function PublicCatalogPage() {
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [activeSimModalProject, setActiveSimModalProject] = useState<CatalogProject | null>(null);
  const [simTenorYears, setSimTenorYears] = useState<10 | 15 | 20>(20);
  const [simCurrentRent, setSimCurrentRent] = useState<number>(1200000);
  const [simCroName, setSimCroName] = useState<string>('Tim Marketing Sedaya');
  const [copiedSim, setCopiedSim] = useState(false);

  const [allHousingSnapshots] = usePersistentState<Record<string, UnitSnapshot[]>>(
    STORAGE_KEYS.HOUSING_SNAPSHOTS,
    INITIAL_UNIT_SNAPSHOTS
  );

  const getLiveRemainingUnits = (slug: string): number | null => {
    const project = INITIAL_PROJECTS.find((p) => p.slug === slug);
    if (!project) return null;
    const latest = (allHousingSnapshots[project.id] || [])[0];
    return latest ? latest.belum_terjual : null;
  };

  const calculateMonthlyKpr = (priceIdr: number, tenorYears: number) => {
    const dp = Math.round(priceIdr * 0.01);
    const principal = priceIdr - dp;
    const r = 0.05 / 12;
    const n = tenorYears * 12;
    const monthly = Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    return { dp, principal, monthly };
  };

  const handleCopySimSlip = (proj: CatalogProject) => {
    const { dp, principal, monthly } = calculateMonthlyKpr(proj.priceStartIdr, simTenorYears);
    const diff = simCurrentRent - monthly;
    const slip = [
      `*SIMULASI KPR SUBSIDI FLPP - ${proj.name.toUpperCase()}*`,
      `Lokasi: ${proj.locationDetails}`,
      `Tipe: ${proj.houseType} (${proj.landBuildingSize})`,
      ``,
      `Harga Rumah: ${formatIdr(proj.priceStartIdr)}`,
      `Uang Muka (DP 1%): ${formatIdr(dp)} (Subsidi SBUM Rp 4.000.000)`,
      `Plafond KPR (Bunga 5% flat): ${formatIdr(principal)}`,
      `Estimasi Angsuran (${simTenorYears} Tahun): *${formatIdr(monthly)} / bulan*`,
      diff > 0
        ? `Lebih hemat ${formatIdr(diff)}/bulan dibanding sewa kontrakan ${formatIdr(simCurrentRent)}/bulan`
        : `Perbandingan dengan kontrakan saat ini: ${formatIdr(simCurrentRent)}/bulan`,
      ``,
      `Konsultasi & Jadwal Survey: ${simCroName}`,
      `PT Sedaya Property`,
    ].join('\n');

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(slip);
      setCopiedSim(true);
      setTimeout(() => setCopiedSim(false), 2500);
    }
  };

  const filteredProjects = CATALOG_PROJECTS.filter((proj) => {
    if (selectedRegion !== 'all' && proj.region !== selectedRegion) return false;
    return true;
  });

  const regions = ['all', 'Batang Kuis', 'Lubuk Pakam', 'Patumbak', 'Klumpang', 'Binjai'];

  const formatIdr = (val: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getWhatsAppLink = (proj: CatalogProject) => {
    const text = encodeURIComponent(
      `Halo Tim Marketing PT Sedaya Property, saya berminat dengan unit di *${proj.name}* (${proj.region}).\n\nBoleh minta info sisa unit, simulasi angsuran KPR subsidi, dan jadwal survey ke lokasi? Terima kasih.`
    );
    return `https://wa.me/${proj.whatsappContact}?text=${text}`;
  };

  return (
    <div className="min-h-dvh bg-warm-canvas text-ink-black flex flex-col font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-paper-white border-b border-sand-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-warm-cream border border-sand-border flex items-center justify-center p-1.5 shrink-0">
              <SedayaLogo className="w-full h-full text-ink-black" />
            </div>
            <div>
              <span className="font-semibold text-sm tracking-tight text-ink-black block leading-none">
                Sedaya Property
              </span>
              <span className="text-xs text-stone-gray block mt-1 leading-none">
                Katalog resmi perumahan subsidi • Medan & Deli Serdang
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/public" className="btn-pill-ghost">
              <span>Portal eksekutif</span>
            </Link>
            <Link href="/login" className="btn-pill-terracotta">
              <span>Masuk admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-paper-white border-b border-sand-border py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-forest">
            <ShieldCheck className="w-4 h-4" strokeWidth={1.5} />
            <span>KPR Bersubsidi Pemerintah (FLPP) 2026 • Bunga 5% tetap sampai lunas</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-semibold text-ink-black tracking-tight max-w-3xl leading-[1.12]">
            Pilihan rumah subsidi PT Sedaya Property di Medan, Deli Serdang, dan Binjai
          </h1>

          <p className="text-sm text-stone-gray max-w-[65ch] leading-relaxed">
            Ketersediaan unit tersinkron langsung dengan data inventaris kantor pemasaran. Booking fee mulai Rp 1 juta dengan pendampingan berkas bank BTN dan BSI sampai akad.
          </p>

          {/* Region Tabs */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setSelectedRegion(reg)}
                className={`px-3.5 min-h-10 rounded-lg text-xs font-medium transition-colors border ${
                  selectedRegion === reg
                    ? 'bg-ink-black text-paper-white border-ink-black'
                    : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black hover:border-sand-hover'
                }`}
              >
                {reg === 'all' ? 'Semua wilayah' : reg}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Catalog Cards Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex-1 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((proj) => {
            const liveRemaining = getLiveRemainingUnits(proj.slug);
            return (
            <div
              key={proj.id}
              className="card-clay p-0 overflow-hidden flex flex-col justify-between group"
            >
              {/* Card Header & Live Stock Badge */}
              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-warm-cream border border-sand-border text-stone-gray inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                        {proj.region}
                      </span>
                      {liveRemaining !== null && (
                        <span className="metric-mono text-xs font-medium px-2 py-0.5 rounded-md bg-forest-surface text-forest border border-forest-border">
                          Sisa {liveRemaining} unit
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-semibold text-ink-black mt-2">
                      {proj.name}
                    </h2>
                    <p className="text-xs text-stone-gray mt-1">{proj.locationDetails}</p>
                  </div>
                  <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-warm-cream border border-sand-border text-ink-black metric-mono shrink-0">
                    {proj.houseType}
                  </span>
                </div>

                {/* Key Room Specs */}
                <div className="grid grid-cols-4 gap-2 text-center p-3 rounded-xl bg-warm-cream border border-sand-border">
                  <div className="flex flex-col items-center">
                    <Bed className="w-4 h-4 text-forest" />
                    <span className="text-[11px] font-bold text-ink-black mt-1">
                      {proj.specs.bedrooms} KT
                    </span>
                    <span className="text-[9px] text-stone-gray">Kamar Tidur</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Bath className="w-4 h-4 text-forest" />
                    <span className="text-[11px] font-bold text-ink-black mt-1">
                      {proj.specs.bathrooms} KM
                    </span>
                    <span className="text-[9px] text-stone-gray">Kamar Mandi</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Car className="w-4 h-4 text-forest" />
                    <span className="text-[11px] font-bold text-ink-black mt-1">
                      {proj.specs.carport ? 'Ada' : '-'}
                    </span>
                    <span className="text-[9px] text-stone-gray">Carport Mobil</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Maximize2 className="w-4 h-4 text-forest" />
                    <span className="text-[11px] font-bold text-ink-black mt-1">Tipe 36</span>
                    <span className="text-[9px] text-stone-gray">72 m² Tanah</span>
                  </div>
                </div>

                <p className="text-xs text-stone-gray leading-relaxed font-sans">
                  {proj.description}
                </p>

                {/* Highlights */}
                <div className="space-y-1.5 pt-2 border-t border-sand-border">
                  <span className="text-[11px] font-bold text-ink-black uppercase tracking-wider block">
                    Keunggulan Utama:
                  </span>
                  {proj.highlights.map((h, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-stone-gray">
                      <Check className="w-3.5 h-3.5 text-forest shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>

                {/* Technical Specs Accordion/List */}
                <div className="p-3 rounded-xl bg-paper-white border border-sand-border space-y-1.5 text-xs">
                  <div className="flex justify-between text-stone-gray">
                    <span>Struktur Dinding:</span>
                    <strong className="text-ink-black font-semibold">{proj.specs.wallMaterial}</strong>
                  </div>
                  <div className="flex justify-between text-stone-gray">
                    <span>Rangka Atap:</span>
                    <strong className="text-ink-black font-semibold">{proj.specs.roofMaterial}</strong>
                  </div>
                  <div className="flex justify-between text-stone-gray">
                    <span>Lantai:</span>
                    <strong className="text-ink-black font-semibold">{proj.specs.flooring}</strong>
                  </div>
                  <div className="flex justify-between text-stone-gray">
                    <span>Listrik & Air:</span>
                    <strong className="text-ink-black font-semibold">
                      PLN {proj.specs.electricalWatt}W • {proj.specs.waterSource}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Price & Action Footer */}
              <div className="p-5 sm:p-6 bg-warm-cream border-t border-sand-border space-y-3">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="text-[10px] text-stone-gray uppercase tracking-wider font-bold block">
                      Harga Rumah Subsidi Resmi
                    </span>
                    <span className="metric-mono text-lg sm:text-xl font-bold text-ink-black block">
                      {formatIdr(proj.priceStartIdr)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-forest uppercase tracking-wider font-bold block">
                      Estimasi Angsuran KPR
                    </span>
                    <span className="metric-mono text-base sm:text-lg font-bold text-forest block">
                      ~{formatIdr(proj.estMonthlyCicilanIdr)}{' '}
                      <small className="text-[10px] text-stone-gray font-normal">/bulan</small>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSimModalProject(proj)}
                    className="btn-pill-ghost text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 border-sand-border bg-paper-white text-ink-black hover:border-sand-hover"
                  >
                    <Calculator className="w-3.5 h-3.5 text-stone-gray" />
                    <span>Simulasi KPR</span>
                  </button>

                  <a
                    href={getWhatsAppLink(proj)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-pill-terracotta text-xs py-2.5 px-3 flex items-center justify-center gap-1.5 shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Tanya via WhatsApp</span>
                  </a>
                </div>

                <a
                  href={proj.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center text-xs font-medium text-stone-gray hover:text-ink-black flex items-center justify-center gap-1.5 pt-1"
                >
                  <Compass className="w-3.5 h-3.5 text-stone-gray" strokeWidth={1.5} />
                  <span>Lihat petunjuk arah di Google Maps</span>
                </a>
              </div>
            </div>
            );
          })}
        </div>
      </main>

      {/* INTERACTIVE KPR FLPP SIMULATOR & WA SLIP EXPORTER */}
      {activeSimModalProject && (() => {
        const calc = calculateMonthlyKpr(activeSimModalProject.priceStartIdr, simTenorYears);
        const rentDiff = simCurrentRent - calc.monthly;
        return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Simulasi angsuran KPR subsidi FLPP"
          className="fixed inset-0 z-50 bg-ink-black/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveSimModalProject(null);
          }}
        >
          <div className="bg-paper-white border border-sand-border rounded-2xl max-w-md w-full p-6 space-y-4 shadow-[0_12px_32px_rgba(24,23,21,0.14)]">
            <div className="flex items-start justify-between pb-3 border-b border-sand-border">
              <div>
                <span className="text-xs font-medium text-terracotta block">
                  Simulasi KPR Subsidi FLPP (Bunga 5% Flat)
                </span>
                <h3 className="text-base font-semibold text-ink-black mt-0.5">
                  {activeSimModalProject.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup simulasi"
                onClick={() => setActiveSimModalProject(null)}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-stone-gray hover:text-ink-black hover:bg-warm-cream transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-lg bg-warm-cream border border-sand-border">
                  <span className="text-ash-gray block">Harga unit</span>
                  <span className="metric-mono text-sm font-medium text-ink-black mt-0.5 block">
                    {formatIdr(activeSimModalProject.priceStartIdr)}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-warm-cream border border-sand-border">
                  <span className="text-ash-gray block">DP 1% / Plafond</span>
                  <span className="metric-mono text-sm font-medium text-ink-black mt-0.5 block">
                    {formatIdr(calc.dp)}
                  </span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-stone-gray mb-1.5">
                  Pilih tenor pinjaman
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {([10, 15, 20] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSimTenorYears(t)}
                      className={`min-h-10 rounded-lg border text-xs font-medium metric-mono transition-colors ${
                        simTenorYears === t
                          ? 'bg-ink-black text-paper-white border-ink-black'
                          : 'bg-warm-cream text-stone-gray border-sand-border hover:text-ink-black'
                      }`}
                    >
                      {t} tahun
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-lg bg-forest-surface border border-forest-border flex items-center justify-between">
                <div>
                  <span className="text-xs font-medium text-forest block">
                    Estimasi angsuran flat ({simTenorYears} thn)
                  </span>
                  <span className="text-xs text-stone-gray">Plafond {formatIdr(calc.principal)}</span>
                </div>
                <span className="metric-mono text-lg font-semibold text-forest">
                  {formatIdr(calc.monthly)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="sim-rent" className="block text-xs text-stone-gray mb-1">
                    Biaya kontrakan/bln (Rp)
                  </label>
                  <input
                    id="sim-rent"
                    type="number"
                    step={100000}
                    value={simCurrentRent}
                    onChange={(e) => setSimCurrentRent(Number(e.target.value))}
                    className="input-clay text-xs metric-mono"
                  />
                </div>
                <div>
                  <label htmlFor="sim-cro" className="block text-xs text-stone-gray mb-1">
                    Nama CRO pengirim
                  </label>
                  <input
                    id="sim-cro"
                    type="text"
                    value={simCroName}
                    onChange={(e) => setSimCroName(e.target.value)}
                    className="input-clay text-xs"
                  />
                </div>
              </div>

              <div className="p-3 rounded-lg bg-warm-cream border border-sand-border text-xs text-stone-gray leading-relaxed">
                {rentDiff > 0
                  ? `Cicilan ini lebih hemat ${formatIdr(rentDiff)}/bulan dibanding biaya kontrakan Anda saat ini, dan unit menjadi hak milik.`
                  : 'Angsuran flat 5% tidak naik mengikuti inflasi sewa tahunan.'}
              </div>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleCopySimSlip(activeSimModalProject)}
                className="btn-pill-ghost min-h-11"
              >
                {copiedSim ? (
                  <>
                    <Check className="w-4 h-4 text-forest" strokeWidth={1.5} />
                    <span>Slip disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-stone-gray" strokeWidth={1.5} />
                    <span>Salin slip WA</span>
                  </>
                )}
              </button>
              <a
                href={getWhatsAppLink(activeSimModalProject)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill-terracotta min-h-11"
              >
                <Phone className="w-4 h-4" strokeWidth={1.5} />
                <span>Hubungi WA</span>
              </a>
            </div>
          </div>
        </div>
        );
      })()}

      {/* Footer */}
      <footer className="bg-paper-white border-t border-sand-border py-8 text-center text-xs text-stone-gray">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-2">
          <p className="font-semibold text-ink-black">
            PT SEDAYA PROPERTY • Divisi Pemasaran & Operasional Lapangan
          </p>
          <p className="text-[11px] text-stone-gray max-w-xl mx-auto">
            Terdaftar dan diawasi oleh Kementerian PKP Republik Indonesia & BP Tapera. Menjamin mutu bangunan berkualitas dan kemudahan akses kepemilikan rumah pertama.
          </p>
          <p className="text-[10px] text-stone-gray pt-2">
            © 2026 Sedaya Property. Hak cipta dilindungi undang-undang.
          </p>
        </div>
      </footer>
    </div>
  );
}
