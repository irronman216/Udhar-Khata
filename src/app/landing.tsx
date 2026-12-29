import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';

const PILLARS = [
  {
    icon: 'calculator-outline' as const,
    title: 'Exact paise & simple interest',
    desc: 'Every rupee is tracked in whole paise. Monthly simple interest and interest-first payments are calculated automatically.',
  },
  {
    icon: 'calendar-clear-outline' as const,
    title: 'Honest delay tracking',
    desc: 'Log new promised dates with reasons and reliability notes—while always keeping the original due date visible.',
  },
  {
    icon: 'notifications-outline' as const,
    title: 'Quiet, timely reminders',
    desc: 'On-device alerts 3 days before, 2 days before, and on the due date at the exact AM/PM time you choose.',
  },
];

export default function LandingScreen() {
  const colors = Colors.light;
  const { width } = useWindowDimensions();
  const isWide = width >= 880;
  const { completeLanding } = useKhata();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageShell}>
        {/* Minimal Editorial Navbar */}
        <View style={[styles.navbar, { borderBottomColor: colors.border }]}>
          <View style={styles.brandRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoGlyph}>₹</Text>
            </View>
            <Text style={[styles.brandName, { color: colors.text }]}>Udhaar Khata</Text>
          </View>

          <View style={styles.navActions}>
            <Pressable onPress={completeLanding} style={styles.navLink}>
              <Text style={[styles.navLinkText, { color: colors.textSecondary }]}>Sign in</Text>
            </Pressable>
            <Pressable onPress={completeLanding} style={styles.navCta}>
              <Text style={styles.navCtaText}>Open Ledger</Text>
            </Pressable>
          </View>
        </View>

        {/* Split Hero */}
        <View style={[styles.heroGrid, isWide && styles.heroGridWide]}>
          <View style={[styles.heroLeft, isWide && { flex: 1.05 }]}>
            <View style={styles.tagRow}>
              <View style={styles.tagDot} />
              <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                Private personal ledger · For lenders only
              </Text>
            </View>

            <Text style={[styles.headline, { color: colors.text }, isWide && styles.headlineWide]}>
              Know who owes what, and when it’s due.
            </Text>

            <Text style={[styles.subhead, { color: colors.textSecondary }]}>
              A calm, accurate record of money you’ve lent—borrowers, simple interest,
              part-payments, and promised dates in one place. Borrowers never need an app.
            </Text>

            <View style={styles.ctaRow}>
              <Pressable onPress={completeLanding} style={styles.primaryCta}>
                <Text style={styles.primaryCtaText}>Continue to Sign in</Text>
                <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={[styles.metaStrip, { borderTopColor: colors.border }]}>
              <View style={styles.metaItem}>
                <Text style={[styles.metaValue, { color: colors.text }]}>100%</Text>
                <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                  Offline-capable
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={[styles.metaValue, { color: colors.text }]}>Paise</Text>
                <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                  Zero rounding drift
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={[styles.metaValue, { color: colors.text }]}>3-2-0d</Text>
                <Text style={[styles.metaLabel, { color: colors.textSecondary }]}>
                  Local due alerts
                </Text>
              </View>
            </View>
          </View>

          {/* Realistic Ledger Preview Card */}
          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              isWide && { flex: 0.95 },
            ]}>
            <View style={[styles.darkLedgerTop, { backgroundColor: colors.backgroundSelected, borderBottomColor: colors.border }]}>
              <View style={styles.ledgerTopRow}>
                <Text style={[styles.ledgerLabel, { color: Palette.primary }]}>TOTAL RECEIVABLE</Text>
                <View style={[styles.ledgerStatusPill, { backgroundColor: Palette.emeraldLight }]}>
                  <View style={styles.ledgerStatusDot} />
                  <Text style={styles.ledgerStatusText}>Sample view</Text>
                </View>
              </View>
              <Text style={[styles.ledgerAmount, { color: colors.text }]}>₹71,083.33</Text>
              <Text style={[styles.ledgerSub, { color: colors.textSecondary }]}>
                Principal ₹70,500 · Interest ₹583.33 · Collected ₹15,000
              </Text>
            </View>

            <View style={styles.previewList}>
              <View style={[styles.previewRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.monogram, { backgroundColor: '#FEE2E2' }]}>
                  <Text style={[styles.monogramText, { color: '#991B1B' }]}>RP</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowName, { color: colors.text }]}>Ramesh Patel</Text>
                  <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                    Promised 2 days ago · 11:00 AM
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.rowAmt, { color: colors.text }]}>₹25,583.33</Text>
                  <Text style={[styles.rowStatus, { color: Palette.primary }]}>2d overdue</Text>
                </View>
              </View>

              <View style={[styles.previewRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.monogram, { backgroundColor: '#FEF3C7' }]}>
                  <Text style={[styles.monogramText, { color: '#92400E' }]}>SS</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowName, { color: colors.text }]}>Suresh Shah</Text>
                  <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                    1st instalment paid · 10:30 AM
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.rowAmt, { color: colors.text }]}>₹35,500</Text>
                  <Text style={[styles.rowStatus, { color: Palette.amber }]}>Due in 3d</Text>
                </View>
              </View>

              <View style={[styles.previewRow, { borderBottomWidth: 0 }]}>
                <View style={[styles.monogram, { backgroundColor: '#DCFCE7' }]}>
                  <Text style={[styles.monogramText, { color: '#166534' }]}>MJ</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowName, { color: colors.text }]}>Maheshbhai Joshi</Text>
                  <Text style={[styles.rowMeta, { color: colors.textSecondary }]}>
                    Interest-free · 06:00 PM
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.rowAmt, { color: colors.text }]}>₹10,000</Text>
                  <Text style={[styles.rowStatus, { color: Palette.emerald }]}>On track</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Three Pillars */}
        <View style={[styles.pillarsGrid, isWide && styles.pillarsGridWide]}>
          {PILLARS.map((item) => (
            <View
              key={item.title}
              style={[
                styles.pillarCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
                isWide && { flex: 1 },
              ]}>
              <View style={[styles.pillarIcon, { backgroundColor: colors.backgroundSelected }]}>
                <Ionicons name={item.icon} size={18} color={Palette.charcoal} />
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.pillarDesc, { color: colors.textSecondary }]}>
                {item.desc}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 56 },
  pageShell: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 44,
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: Palette.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoGlyph: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  brandName: { fontSize: 17, fontWeight: '800', letterSpacing: -0.4 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  navLink: { paddingHorizontal: 8, paddingVertical: 6 },
  navLinkText: { fontSize: 14, fontWeight: '600' },
  navCta: {
    backgroundColor: Palette.charcoal,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  navCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  heroGrid: { gap: 28 },
  heroGridWide: { flexDirection: 'row', alignItems: 'center', gap: 44, paddingTop: 8 },
  heroLeft: { gap: 18 },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tagDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Palette.primary },
  tagText: { fontSize: 13, fontWeight: '600' },
  headline: { fontSize: 34, fontWeight: '800', lineHeight: 40, letterSpacing: -0.8 },
  headlineWide: { fontSize: 46, lineHeight: 52, letterSpacing: -1.1 },
  subhead: { fontSize: 16, lineHeight: 25, maxWidth: 500 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  primaryCta: {
    backgroundColor: Palette.primary,
    borderRadius: 10,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryCtaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  metaStrip: {
    flexDirection: 'row',
    gap: 28,
    paddingTop: 18,
    marginTop: 6,
    borderTopWidth: 1,
  },
  metaItem: { gap: 2 },
  metaValue: { fontSize: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  metaLabel: { fontSize: 12 },
  previewCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#1C1917',
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  darkLedgerTop: {
    padding: 22,
    gap: 6,
    borderBottomWidth: 1,
  },
  ledgerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ledgerLabel: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  ledgerStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ledgerStatusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#15803D' },
  ledgerStatusText: { color: '#166534', fontSize: 11, fontWeight: '700' },
  ledgerAmount: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.6,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  ledgerSub: { fontSize: 12 },
  previewList: { paddingHorizontal: 18, paddingVertical: 6 },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  monogram: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monogramText: { fontSize: 13, fontWeight: '800' },
  rowName: { fontSize: 14, fontWeight: '700' },
  rowMeta: { fontSize: 12, marginTop: 2 },
  rowAmt: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rowStatus: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  pillarsGrid: { gap: 14 },
  pillarsGridWide: { flexDirection: 'row', gap: 16 },
  pillarCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 8,
  },
  pillarIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  pillarTitle: { fontSize: 15, fontWeight: '700' },
  pillarDesc: { fontSize: 13, lineHeight: 20 },
});
