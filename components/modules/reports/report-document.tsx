import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';
import {
  Project,
  UnitSnapshot,
  KosSnapshot,
  DailyActivity,
  ContentItem,
  ContentIdea,
  Channel,
  ChannelInsight,
  LeadRecord,
  NupRecord,
  OfflineEvent,
  OpenBoothRecord,
  MarketingProp,
  SosialisasiAssist,
  SiteplanMeta,
} from '@/lib/types/database';
import { registerSedayaPdfFonts } from '@/lib/pdf/fonts';
import { SEDAYA_LOGO_BASE64 } from '@/components/modules/activities/sedaya-logo-data';

registerSedayaPdfFonts();

export interface ReportSections {
  executiveSummary: boolean;
  channelInsights: boolean;
  siteplanInventory: boolean;
  nupTracker: boolean;
  leadsTracker: boolean;
  contentDaily: boolean;
  offlineMarketing: boolean;
  dailyActivities: boolean;
}

export interface ReportDocumentProps {
  reportType: 'weekly' | 'monthly';
  periodStart: string;
  periodEnd: string;
  generatedBy: string;
  sections: ReportSections;
  projects: Project[];
  snapshots: Record<string, UnitSnapshot[]>;
  kosSnapshots: Record<string, KosSnapshot[]>;
  siteplanMeta: Record<string, SiteplanMeta>;
  channels: (Channel & { projectName?: string })[];
  insights: ChannelInsight[];
  nupRecords: NupRecord[];
  leads: LeadRecord[];
  contentItems: ContentItem[];
  contentIdeas: ContentIdea[];
  offlineEvents: OfflineEvent[];
  openBooths: OpenBoothRecord[];
  marketingProps: MarketingProp[];
  sosialisasiList: SosialisasiAssist[];
  activities: DailyActivity[];
}

const SEDAYA_RED = '#a03033';
const SEDAYA_RED_DARK = '#7c2225';
const SEDAYA_BLUSH = '#faf1f1';
const WARM_CREAM = '#f8f6f2';
const INK = '#181715';
const STONE = '#5b5650';
const BORDER = '#e5dfd7';

const styles = StyleSheet.create({
  page: {
    paddingTop: 34,
    paddingBottom: 46,
    paddingHorizontal: 36,
    fontSize: 8.5,
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 400,
    backgroundColor: '#ffffff',
    color: INK,
  },
  topBand: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 7,
    backgroundColor: SEDAYA_RED,
  },
  masthead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: SEDAYA_RED,
    marginBottom: 14,
  },
  mastheadLeft: {
    flex: 1,
    paddingRight: 16,
  },
  logo: {
    width: 118,
    height: 40,
    marginBottom: 8,
  },
  eyebrow: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 700,
    fontSize: 7.5,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: SEDAYA_RED,
    marginBottom: 3,
  },
  heroTitle: {
    fontFamily: 'National Park',
    fontWeight: 800,
    fontSize: 20,
    color: INK,
    lineHeight: 1.15,
  },
  heroSubtitle: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 500,
    fontSize: 8.5,
    color: STONE,
    marginTop: 4,
  },
  mastheadRight: {
    width: 185,
    backgroundColor: WARM_CREAM,
    borderWidth: 0.75,
    borderColor: BORDER,
    borderRadius: 6,
    padding: 10,
  },
  badgePill: {
    backgroundColor: SEDAYA_RED,
    color: '#ffffff',
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 700,
    fontSize: 7,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingVertical: 3,
    paddingHorizontal: 7,
    borderRadius: 3,
    alignSelf: 'flex-start',
    marginBottom: 7,
  },
  metaLine: {
    fontSize: 7.5,
    color: STONE,
    marginBottom: 2.5,
  },
  metaStrong: {
    fontWeight: 700,
    color: INK,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: WARM_CREAM,
    borderWidth: 0.75,
    borderColor: BORDER,
    borderRadius: 6,
    padding: 9,
  },
  kpiCardAccent: {
    flex: 1,
    backgroundColor: SEDAYA_BLUSH,
    borderWidth: 0.75,
    borderColor: '#e6c2c3',
    borderLeftWidth: 3,
    borderLeftColor: SEDAYA_RED,
    borderRadius: 6,
    padding: 9,
  },
  kpiLabel: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 600,
    fontSize: 7,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: STONE,
    marginBottom: 3,
  },
  kpiValue: {
    fontFamily: 'National Park',
    fontWeight: 800,
    fontSize: 16,
    color: INK,
  },
  kpiValueRed: {
    fontFamily: 'National Park',
    fontWeight: 800,
    fontSize: 16,
    color: SEDAYA_RED,
  },
  kpiCaption: {
    fontSize: 7,
    color: STONE,
    marginTop: 2,
  },
  section: {
    marginTop: 12,
    marginBottom: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
    marginBottom: 7,
  },
  sectionIndex: {
    fontFamily: 'National Park',
    fontWeight: 800,
    fontSize: 11,
    color: SEDAYA_RED,
  },
  sectionTitle: {
    fontFamily: 'National Park',
    fontWeight: 700,
    fontSize: 12,
    color: INK,
  },
  paragraph: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 400,
    fontSize: 8.5,
    lineHeight: 1.5,
    color: '#2e2b27',
    marginBottom: 6,
  },
  calloutBox: {
    backgroundColor: SEDAYA_BLUSH,
    borderLeftWidth: 3,
    borderLeftColor: SEDAYA_RED,
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 4,
    marginBottom: 8,
  },
  calloutTitle: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 700,
    fontSize: 8,
    color: SEDAYA_RED_DARK,
    marginBottom: 2,
  },
  calloutText: {
    fontSize: 8,
    lineHeight: 1.4,
    color: INK,
  },
  table: {
    width: '100%',
    borderWidth: 0.75,
    borderColor: BORDER,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: SEDAYA_RED,
    paddingVertical: 5.5,
    paddingHorizontal: 6,
  },
  thText: {
    fontFamily: 'Plus Jakarta Sans',
    fontWeight: 700,
    fontSize: 7.5,
    color: '#ffffff',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: BORDER,
    paddingVertical: 4.5,
    paddingHorizontal: 6,
    backgroundColor: '#ffffff',
  },
  tableRowAlt: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: BORDER,
    paddingVertical: 4.5,
    paddingHorizontal: 6,
    backgroundColor: WARM_CREAM,
  },
  cellText: {
    fontSize: 7.8,
    color: INK,
  },
  cellMuted: {
    fontSize: 7.5,
    color: STONE,
  },
  cellBold: {
    fontSize: 7.8,
    fontWeight: 700,
    color: INK,
  },
  miniGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  miniStat: {
    flex: 1,
    padding: 7,
    backgroundColor: WARM_CREAM,
    borderWidth: 0.5,
    borderColor: BORDER,
    borderRadius: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 36,
    right: 36,
    borderTopWidth: 0.75,
    borderTopColor: BORDER,
    paddingTop: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 7,
    color: STONE,
  },
  footerBrand: {
    fontWeight: 700,
    color: SEDAYA_RED,
  },
});

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ReportDocument({
  reportType,
  periodStart,
  periodEnd,
  generatedBy,
  sections,
  projects,
  snapshots,
  kosSnapshots,
  siteplanMeta,
  channels,
  insights,
  nupRecords,
  leads,
  contentItems,
  contentIdeas,
  offlineEvents,
  openBooths,
  marketingProps,
  sosialisasiList,
  activities,
}: ReportDocumentProps) {
  const activeHousing = projects.filter((p) => p.kind === 'active_project');
  const kosProject = projects.find((p) => p.kind === 'business_unit');
  const upcomingProjects = projects.filter((p) => p.kind === 'upcoming');

  const digitalSources = ['instagram', 'tiktok', 'youtube', 'website', 'google_maps', 'whatsapp'];
  const digitalLeads = leads.filter((l) => digitalSources.includes(l.source));
  const activeNups = nupRecords.filter((n) => n.status !== 'refund_batal');
  const nupTahap2 = activeNups.filter((n) => n.project_id === '11111111-1111-1111-1111-111111111107');
  const nupTahap3 = activeNups.filter((n) => n.project_id === '11111111-1111-1111-1111-111111111109');
  const totalNupFunds = activeNups.reduce((s, n) => s + (n.nup_amount_idr || 0), 0);

  const publishedContent = contentItems.filter((c) => c.status === 'published').length;
  const scheduledContent = contentItems.filter((c) => c.status === 'scheduled').length;
  const doneActivities = activities.filter((a) => a.status === 'done').length;
  const activityRate =
    activities.length > 0 ? Math.round((doneActivities / activities.length) * 100) : 0;

  let sectionNum = 0;
  const nextSec = () => {
    sectionNum += 1;
    return String(sectionNum).padStart(2, '0');
  };

  return (
    <Document title={`Sedaya Property - ${reportType === 'weekly' ? 'Weekly' : 'Monthly'} Report (${periodStart} s/d ${periodEnd})`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.topBand} fixed />

        {/* Agency Editorial Masthead */}
        <View style={styles.masthead}>
          <View style={styles.mastheadLeft}>
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image src={SEDAYA_LOGO_BASE64} style={styles.logo} />
            <Text style={styles.eyebrow}>Divisi Branding & Marketing • PT Sedaya Property</Text>
            <Text style={styles.heroTitle}>
              {reportType === 'weekly'
                ? 'Weekly Performance Report'
                : 'Monthly Performance Report'}
            </Text>
            <Text style={styles.heroSubtitle}>
              Laporan terpadu performa kanal digital, siteplan proyek, konten harian, NUP, leads, dan offline marketing.
            </Text>
          </View>

          <View style={styles.mastheadRight}>
            <Text style={styles.badgePill}>
              {reportType === 'weekly' ? 'Laporan Mingguan' : 'Laporan Bulanan'}
            </Text>
            <Text style={styles.metaLine}>
              Periode: <Text style={styles.metaStrong}>{periodStart}</Text>
            </Text>
            <Text style={styles.metaLine}>
              Sampai: <Text style={styles.metaStrong}>{periodEnd}</Text>
            </Text>
            <Text style={styles.metaLine}>
              Disusun oleh: <Text style={styles.metaStrong}>{generatedBy}</Text>
            </Text>
            <Text style={styles.metaLine}>
              Kanal Aktif: <Text style={styles.metaStrong}>{channels.length} Akun</Text>
            </Text>
          </View>
        </View>

        {/* Top Executive KPI Bento */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCardAccent}>
            <Text style={styles.kpiLabel}>Leads Digital</Text>
            <Text style={styles.kpiValueRed}>{digitalLeads.length}</Text>
            <Text style={styles.kpiCaption}>Dari total {leads.length} leads masuk</Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Daftar NUP Aktif</Text>
            <Text style={styles.kpiValue}>{activeNups.length}</Text>
            <Text style={styles.kpiCaption}>
              GS II: {nupTahap2.length} • GS III: {nupTahap3.length}
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Konten Harian</Text>
            <Text style={styles.kpiValue}>{publishedContent}</Text>
            <Text style={styles.kpiCaption}>
              Tayang • {scheduledContent} jadwal • {contentIdeas.length} ide
            </Text>
          </View>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel}>Daily Report</Text>
            <Text style={styles.kpiValue}>{activityRate}%</Text>
            <Text style={styles.kpiCaption}>
              {doneActivities} dari {activities.length} tugas selesai
            </Text>
          </View>
        </View>

        {/* Section 1: Executive Summary */}
        {sections.executiveSummary && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Ringkasan Eksekutif Periode</Text>
            </View>
            <Text style={styles.paragraph}>
              Dokumen ini menyajikan rekapitulasi kinerja operasional Divisi Branding & Marketing PT Sedaya Property untuk periode {periodStart} hingga {periodEnd}. Cakupan laporan meliputi monitoring seluruh kanal digital resmi (8 akun Instagram, 2 akun TikTok, 2 situs web, YouTube, dan Google Maps seluruh proyek), pembaruan siteplan proyek, progres NUP Grand Sevilla Tahap II dan III, pipeline leads digital, produksi konten harian, serta eksekusi offline marketing.
            </Text>
            <View style={styles.calloutBox}>
              <Text style={styles.calloutTitle}>Sorotan Utama Periode Ini</Text>
              <Text style={styles.calloutText}>
                • Total {digitalLeads.length} prospek berasal dari kanal digital dari keseluruhan {leads.length} leads tercatat.{'\n'}
                • Pendaftaran NUP proyek upcoming mencatat {activeNups.length} NUP aktif dengan akumulasi dana {formatRupiah(totalNupFunds)}.{'\n'}
                • Aktivitas offline mencakup {offlineEvents.length} event, {openBooths.length} sesi open booth, {marketingProps.length} alat peraga, dan {sosialisasiList.length} sosialisasi.
              </Text>
            </View>
          </View>
        )}

        {/* Section 2: Digital Channels Performance */}
        {sections.channelInsights && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Performa Kanal Digital Sedaya</Text>
            </View>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.thText, { width: '28%' }]}>Kanal / Akun</Text>
                <Text style={[styles.thText, { width: '16%' }]}>Platform</Text>
                <Text style={[styles.thText, { width: '24%' }]}>Handle / Domain</Text>
                <Text style={[styles.thText, { width: '18%', textAlign: 'right' }]}>Metrik Utama</Text>
                <Text style={[styles.thText, { width: '14%', textAlign: 'right' }]}>Update</Text>
              </View>
              {channels.map((ch, idx) => {
                const chInsights = insights
                  .filter((i) => i.channel_id === ch.id)
                  .sort((a, b) => b.period_end.localeCompare(a.period_end));
                const latestEnd = chInsights[0]?.period_end || '-';
                const latestBatch = chInsights.filter((i) => i.period_end === latestEnd);
                const keyMetric =
                  latestBatch.find((i) =>
                    ['reach', 'video_views', 'views', 'sessions', 'profile_views'].includes(i.metric_key)
                  ) || latestBatch[0];
                return (
                  <View key={ch.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                    <Text style={[styles.cellBold, { width: '28%' }]}>{ch.name}</Text>
                    <Text style={[styles.cellMuted, { width: '16%', textTransform: 'uppercase' }]}>
                      {ch.platform.replace('_', ' ')}
                    </Text>
                    <Text style={[styles.cellMuted, { width: '24%' }]}>{ch.handle || '-'}</Text>
                    <Text style={[styles.cellBold, { width: '18%', textAlign: 'right' }]}>
                      {keyMetric
                        ? `${keyMetric.value.toLocaleString('id-ID')} (${keyMetric.metric_key})`
                        : 'Belum diisi'}
                    </Text>
                    <Text style={[styles.cellMuted, { width: '14%', textAlign: 'right' }]}>
                      {latestEnd}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Section 3: Siteplan & Stock All Projects */}
        {sections.siteplanInventory && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Status Siteplan & Stok Unit Semua Proyek</Text>
            </View>
            <View style={styles.table}>
              <View style={styles.tableHeader}>
                <Text style={[styles.thText, { width: '26%' }]}>Proyek</Text>
                <Text style={[styles.thText, { width: '11%', textAlign: 'right' }]}>Tersedia</Text>
                <Text style={[styles.thText, { width: '11%', textAlign: 'right' }]}>Booking</Text>
                <Text style={[styles.thText, { width: '10%', textAlign: 'right' }]}>SP3K</Text>
                <Text style={[styles.thText, { width: '12%', textAlign: 'right' }]}>Akad/Cash</Text>
                <Text style={[styles.thText, { width: '12%', textAlign: 'right' }]}>Kapasitas</Text>
                <Text style={[styles.thText, { width: '18%', textAlign: 'right' }]}>Update Siteplan</Text>
              </View>
              {activeHousing.map((p, idx) => {
                const snap = snapshots[p.id]?.[0];
                const sp = siteplanMeta[p.id];
                const sold = snap ? snap.akad_kredit + snap.cash_keras : 0;
                return (
                  <View key={p.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                    <Text style={[styles.cellBold, { width: '26%' }]}>{p.name}</Text>
                    <Text style={[styles.cellText, { width: '11%', textAlign: 'right' }]}>
                      {snap ? snap.belum_terjual : '-'}
                    </Text>
                    <Text style={[styles.cellText, { width: '11%', textAlign: 'right' }]}>
                      {snap ? snap.booking : '-'}
                    </Text>
                    <Text style={[styles.cellText, { width: '10%', textAlign: 'right' }]}>
                      {snap ? snap.sp3k : '-'}
                    </Text>
                    <Text style={[styles.cellBold, { width: '12%', textAlign: 'right', color: '#02693e' }]}>
                      {snap ? sold : '-'}
                    </Text>
                    <Text style={[styles.cellText, { width: '12%', textAlign: 'right' }]}>
                      {p.total_units} u
                    </Text>
                    <Text style={[styles.cellMuted, { width: '18%', textAlign: 'right' }]}>
                      {sp ? `${sp.version_label || 'Rev'} (${sp.last_updated_date})` : snap?.snapshot_date || '-'}
                    </Text>
                  </View>
                );
              })}
              {kosProject && (() => {
                const kSnap = kosSnapshots[kosProject.id]?.[0];
                const sp = siteplanMeta[kosProject.id];
                return (
                  <View style={styles.tableRowAlt}>
                    <Text style={[styles.cellBold, { width: '26%' }]}>{kosProject.name}</Text>
                    <Text style={[styles.cellText, { width: '11%', textAlign: 'right' }]}>
                      {kSnap ? kSnap.belum_terisi : '-'}
                    </Text>
                    <Text style={[styles.cellText, { width: '11%', textAlign: 'right' }]}>
                      {kSnap ? kSnap.booking_hold : '-'}
                    </Text>
                    <Text style={[styles.cellMuted, { width: '10%', textAlign: 'right' }]}>-</Text>
                    <Text style={[styles.cellBold, { width: '12%', textAlign: 'right', color: '#02693e' }]}>
                      {kSnap ? `${kSnap.terisi} isi` : '-'}
                    </Text>
                    <Text style={[styles.cellText, { width: '12%', textAlign: 'right' }]}>
                      {kosProject.total_units} kmr
                    </Text>
                    <Text style={[styles.cellMuted, { width: '18%', textAlign: 'right' }]}>
                      {sp ? sp.last_updated_date : kSnap?.snapshot_date || '-'}
                    </Text>
                  </View>
                );
              })()}
              {upcomingProjects.map((p, idx) => {
                const sp = siteplanMeta[p.id];
                return (
                  <View key={p.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                    <Text style={[styles.cellBold, { width: '26%' }]}>{p.name}</Text>
                    <Text style={[styles.cellMuted, { width: '44%', textAlign: 'right' }]}>
                      Proyek Upcoming / Pre-Launch
                    </Text>
                    <Text style={[styles.cellText, { width: '12%', textAlign: 'right' }]}>
                      {p.total_units > 0 ? `${p.total_units} u` : 'TBD'}
                    </Text>
                    <Text style={[styles.cellMuted, { width: '18%', textAlign: 'right' }]}>
                      {sp ? `${sp.version_label || 'Rev'} (${sp.last_updated_date})` : 'Menunggu rev'}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Section 4: NUP Upcoming (Grand Sevilla Tahap II & III) */}
        {sections.nupTracker && (
          <View style={styles.section} wrap={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Daftar NUP Proyek Upcoming (Grand Sevilla Tahap II & III)</Text>
            </View>
            <View style={styles.miniGrid}>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Grand Sevilla Tahap II</Text>
                <Text style={styles.kpiValue}>{nupTahap2.length} NUP</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Grand Sevilla Tahap III</Text>
                <Text style={styles.kpiValue}>{nupTahap3.length} NUP</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Total Dana NUP Aktif</Text>
                <Text style={[styles.kpiValueRed, { fontSize: 13 }]}>{formatRupiah(totalNupFunds)}</Text>
              </View>
            </View>
            {nupRecords.length > 0 ? (
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.thText, { width: '18%' }]}>No. NUP</Text>
                  <Text style={[styles.thText, { width: '22%' }]}>Pemesan</Text>
                  <Text style={[styles.thText, { width: '20%' }]}>Proyek</Text>
                  <Text style={[styles.thText, { width: '22%' }]}>Sumber Kanal</Text>
                  <Text style={[styles.thText, { width: '18%', textAlign: 'right' }]}>Status</Text>
                </View>
                {nupRecords.slice(0, 12).map((n, idx) => {
                  const pName = projects.find((p) => p.id === n.project_id)?.name || 'Grand Sevilla';
                  return (
                    <View key={n.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                      <Text style={[styles.cellBold, { width: '18%' }]}>{n.nup_number}</Text>
                      <Text style={[styles.cellText, { width: '22%' }]}>{n.buyer_name}</Text>
                      <Text style={[styles.cellMuted, { width: '20%' }]}>{pName}</Text>
                      <Text style={[styles.cellMuted, { width: '22%' }]}>{n.source_label}</Text>
                      <Text style={[styles.cellBold, { width: '18%', textAlign: 'right' }]}>
                        {n.status.replace('_', ' ')}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.paragraph}>Belum ada data pendaftar NUP pada periode laporan ini.</Text>
            )}
          </View>
        )}

        {/* Section 5: Leads Tracker Digital */}
        {sections.leadsTracker && (
          <View style={styles.section} wrap={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Rekap Leads Tracker per Kanal Digital</Text>
            </View>
            <View style={styles.miniGrid}>
              {(['instagram', 'tiktok', 'website', 'google_maps', 'youtube'] as const).map((src) => (
                <View key={src} style={styles.miniStat}>
                  <Text style={styles.kpiLabel}>{src.replace('_', ' ')}</Text>
                  <Text style={styles.kpiValue}>
                    {leads.filter((l) => l.source === src).length}
                  </Text>
                </View>
              ))}
            </View>
            {leads.length > 0 ? (
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.thText, { width: '22%' }]}>Nama Prospek</Text>
                  <Text style={[styles.thText, { width: '20%' }]}>Proyek Minat</Text>
                  <Text style={[styles.thText, { width: '24%' }]}>Sumber Kanal</Text>
                  <Text style={[styles.thText, { width: '16%' }]}>CRO / PIC</Text>
                  <Text style={[styles.thText, { width: '18%', textAlign: 'right' }]}>Tahap</Text>
                </View>
                {leads.slice(0, 12).map((l, idx) => {
                  const pName = projects.find((p) => p.id === l.project_id)?.name || '-';
                  return (
                    <View key={l.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                      <Text style={[styles.cellBold, { width: '22%' }]}>{l.full_name}</Text>
                      <Text style={[styles.cellText, { width: '20%' }]}>{pName}</Text>
                      <Text style={[styles.cellMuted, { width: '24%' }]}>
                        {l.channel_label || l.source}
                      </Text>
                      <Text style={[styles.cellMuted, { width: '16%' }]}>{l.cro_name}</Text>
                      <Text style={[styles.cellBold, { width: '18%', textAlign: 'right' }]}>
                        {l.stage.replace('_', ' ')}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <Text style={styles.paragraph}>Belum ada data leads tercatat pada periode ini.</Text>
            )}
          </View>
        )}

        {/* Section 6: Daily Content */}
        {sections.contentDaily && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Riset, Ide & Eksekusi Konten Harian</Text>
            </View>
            <Text style={styles.paragraph}>
              Bank ide aktif mencatat {contentIdeas.length} ide hasil riset, dengan {publishedContent} konten telah tayang dan {scheduledContent} konten terjadwal dari total {contentItems.length} antrian eksekusi.
            </Text>
            {contentItems.length > 0 && (
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.thText, { width: '15%' }]}>Tanggal</Text>
                  <Text style={[styles.thText, { width: '37%' }]}>Judul Konten</Text>
                  <Text style={[styles.thText, { width: '16%' }]}>Format</Text>
                  <Text style={[styles.thText, { width: '16%' }]}>Proyek</Text>
                  <Text style={[styles.thText, { width: '16%', textAlign: 'right' }]}>Status</Text>
                </View>
                {contentItems.slice(0, 14).map((c, idx) => {
                  const pName = projects.find((p) => p.id === c.project_id)?.name || 'Korporat';
                  return (
                    <View key={c.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                      <Text style={[styles.cellMuted, { width: '15%' }]}>{c.publish_date}</Text>
                      <Text style={[styles.cellBold, { width: '37%' }]}>{c.title}</Text>
                      <Text style={[styles.cellMuted, { width: '16%' }]}>{c.format}</Text>
                      <Text style={[styles.cellMuted, { width: '16%' }]}>{pName}</Text>
                      <Text style={[styles.cellBold, { width: '16%', textAlign: 'right' }]}>
                        {c.status}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Section 7: Offline Marketing */}
        {sections.offlineMarketing && (
          <View style={styles.section} wrap={false}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Aktivitas Offline Marketing (Event, Alat Peraga, Open Booth, Sosialisasi)</Text>
            </View>
            <View style={styles.miniGrid}>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Event</Text>
                <Text style={styles.kpiValue}>{offlineEvents.length}</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Alat Peraga</Text>
                <Text style={styles.kpiValue}>{marketingProps.length}</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Open Booth</Text>
                <Text style={styles.kpiValue}>{openBooths.length}</Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.kpiLabel}>Sosialisasi</Text>
                <Text style={styles.kpiValue}>{sosialisasiList.length}</Text>
              </View>
            </View>
            {openBooths.length > 0 && (
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.thText, { width: '16%' }]}>Tanggal</Text>
                  <Text style={[styles.thText, { width: '32%' }]}>Lokasi Open Booth</Text>
                  <Text style={[styles.thText, { width: '14%', textAlign: 'right' }]}>Pengunjung</Text>
                  <Text style={[styles.thText, { width: '14%', textAlign: 'right' }]}>Leads</Text>
                  <Text style={[styles.thText, { width: '12%', textAlign: 'right' }]}>NUP/Book</Text>
                  <Text style={[styles.thText, { width: '12%', textAlign: 'right' }]}>Status</Text>
                </View>
                {openBooths.slice(0, 8).map((b, idx) => (
                  <View key={b.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                    <Text style={[styles.cellMuted, { width: '16%' }]}>{b.booth_date}</Text>
                    <Text style={[styles.cellBold, { width: '32%' }]}>{b.location}</Text>
                    <Text style={[styles.cellText, { width: '14%', textAlign: 'right' }]}>{b.visitors}</Text>
                    <Text style={[styles.cellBold, { width: '14%', textAlign: 'right' }]}>{b.leads_count}</Text>
                    <Text style={[styles.cellBold, { width: '12%', textAlign: 'right', color: SEDAYA_RED }]}>
                      {b.nup_or_bookings}
                    </Text>
                    <Text style={[styles.cellMuted, { width: '12%', textAlign: 'right' }]}>{b.status}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Section 8: Daily Report Log */}
        {sections.dailyActivities && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionIndex}>{nextSec()}</Text>
              <Text style={styles.sectionTitle}>Rekap Daily Report Pekerjaan</Text>
            </View>
            {activities.length > 0 ? (
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.thText, { width: '14%' }]}>Tanggal</Text>
                  <Text style={[styles.thText, { width: '44%' }]}>Aktivitas / Pekerjaan</Text>
                  <Text style={[styles.thText, { width: '24%' }]}>Kategori & PIC</Text>
                  <Text style={[styles.thText, { width: '18%', textAlign: 'right' }]}>Status</Text>
                </View>
                {activities.slice(0, 20).map((act, idx) => (
                  <View key={act.id} style={idx % 2 === 0 ? styles.tableRow : styles.tableRowAlt}>
                    <Text style={[styles.cellMuted, { width: '14%' }]}>{act.activity_date}</Text>
                    <Text style={[styles.cellBold, { width: '44%' }]}>{act.title}</Text>
                    <Text style={[styles.cellMuted, { width: '24%' }]}>
                      {act.category.replace(/_/g, ' ')} • {act.pic?.full_name || 'Tim'}
                    </Text>
                    <Text style={[styles.cellBold, { width: '18%', textAlign: 'right' }]}>
                      {act.status}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.paragraph}>
                Belum ada catatan Daily Report pada rentang tanggal {periodStart} hingga {periodEnd}.
              </Text>
            )}
          </View>
        )}

        {/* Running Agency Footer */}
        <View style={styles.footer} fixed>
          <Text style={styles.footerBrand}>PT SEDAYA PROPERTY • BRANDING & MARKETING</Text>
          <Text>Laporan {reportType === 'weekly' ? 'Mingguan' : 'Bulanan'} ({periodStart} s/d {periodEnd})</Text>
          <Text
            render={({ pageNumber, totalPages }) => `Halaman ${pageNumber} / ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
