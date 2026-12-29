import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
  useWindowDimensions,
} from 'react-native';

import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';

const FEATURES = [
  {
    icon: 'calculator-outline' as const,
    title: 'Whole-Paise Interest Engine',
    desc: 'Automatic simple interest on unpaid principal, with interest-first payment allocation and documented waivers.',
    accent: Palette.primary,
    bg: Palette.primaryLight,
  },
  {
    icon: 'calendar-outline' as const,
    title: 'Promise & Delay History',
    desc: 'Record new promised dates with reasons and genuineness flags—without ever erasing the original due date.',
    accent: Palette.amber,
    bg: Palette.amberLight,
  },
  {
    icon: 'notifications-outline' as const,
    title: '3-2-0 Day Due Reminders',
    desc: 'Local notifications 3 days before, 2 days before, on the due date, and while overdue—zero server required.',
    accent: Palette.emerald,
    bg: Palette.emeraldLight,
  },
];

export default function LandingScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { completeLanding } = useKhata();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageShell}>
        {/* Top Navigation Bar */}
        <View style={[styles.navbar, { borderBottomColor: colors.border }]}>
          <View style={styles.brandRow}>
            <LinearGradient colors={Gradients.hero} style={styles.logoMark}>
              <Ionicons name="book" size={16} color="#FFFFFF" />
            </LinearGradient>
            <Text style={[styles.brandName, { color: colors.text }]}>Udhaar Khata</Text>
          </View>

          <View style={styles.navActions}>
            <Pressable onPress={completeLanding} style={styles.navSignIn}>
              <Text style={[styles.navSignInText, { color: colors.text }]}>Sign In</Text>
            </Pressable>
            <Pressable onPress={completeLanding}>
              <LinearGradient
                colors={Gradients.cta}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.navCta}>
                <Text style={styles.navCtaText}>Get Started</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        {/* Hero Section */}
        <View style={[styles.heroGrid, isWide && styles.heroGridWide]}>
          <View style={[styles.heroLeft, isWide && { flex: 1.05 }]}>
            <View style={[styles.eyebrow, { backgroundColor: Palette.primaryLight }]}>
              <Ionicons name="sparkles" size={13} color={Palette.primary} />
              <Text style={styles.eyebrowText}>PERSONAL LENDING LEDGER</Text>
            </View>

            <Text style={[styles.headline, { color: colors.text }, isWide && styles.headlineWide]}>
              Track every rupee lent. Never miss a due date.
            </Text>

            <Text style={[styles.subhead, { color: colors.textSecondary }]}>
              Built for lenders who want clarity—not spreadsheets. Manage borrowers, simple
              interest, part-payments, and promised dates in one private place.
            </Text>

            <View style={styles.ctaRow}>
              <Pressable onPress={completeLanding}>
                <LinearGradient
                  colors={Gradients.cta}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryCta}>
                  <Text style={styles.primaryCtaText}>Open Your Khata</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
                </LinearGradient>
              </Pressable>

              <Pressable
                onPress={completeLanding}
                style={[
                  styles.secondaryCta,
                  {
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                ]}>
                <Text style={[styles.secondaryCtaText, { color: colors.text }]}>
                  Sign In
                </Text>
              </Pressable>
            </View>

            <View style={styles.trustRow}>
              <View style={styles.trustItem}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.emerald} />
                <Text style={[styles.trustText, { color: colors.textSecondary }]}>
                  Lender-only privacy
                </Text>
              </View>
              <View style={styles.trustItem}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.emerald} />
                <Text style={[styles.trustText, { color: colors.textSecondary }]}>
                  Whole-paise math
                </Text>
              </View>
              <View style={styles.trustItem}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.emerald} />
                <Text style={[styles.trustText, { color: colors.textSecondary }]}>
                  Offline-ready
                </Text>
              </View>
            </View>
          </View>

          {/* Realistic Product Preview Card */}
          <View
            style={[
              styles.previewWindow,
              {
                backgroundColor: colors.backgroundElement,
                borderColor: colors.border,
              },
              isWide && { flex: 0.95 },
            ]}>
            <View style={[styles.windowBar, { borderBottomColor: colors.border }]}>
              <View style={styles.dots}>
                <View style={[styles.dot, { backgroundColor: '#F43F5E' }]} />
                <View style={[styles.dot, { backgroundColor: '#F59E0B' }]} />
                <View style={[styles.dot, { backgroundColor: '#10B981' }]} />
              </View>
              <Text style={[styles.windowTitle, { color: colors.textSecondary }]}>
                Live Ledger Preview
              </Text>
            </View>

            <LinearGradient
              colors={Gradients.hero}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mockHero}>
              <Text style={styles.mockHeroLabel}>Total Receivable</Text>
              <Text style={styles.mockHeroAmount}>₹71,083.33</Text>
              <View style={styles.mockChips}>
                <View style={styles.mockChip}>
                  <Text style={styles.mockChipText}>Due This Week: ₹35,500</Text>
                </View>
                <View style={[styles.mockChip, { backgroundColor: 'rgba(244,63,94,0.32)' }]}>
                  <Text style={styles.mockChipText}>Overdue: ₹25,583</Text>
                </View>
              </View>
            </LinearGradient>

            <View style={styles.mockRows}>
              <View style={[styles.mockRow, { borderColor: colors.border }]}>
                <View style={[styles.mockAvatar, { backgroundColor: Palette.primary }]}>
                  <Text style={styles.mockAvatarText}>RP</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.mockName, { color: colors.text }]}>Ramesh Patel</Text>
                  <Text style={[styles.mockMeta, { color: colors.textSecondary }]}>
                    2%/mo · Promised 2 days ago
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.mockAmt, { color: colors.text }]}>₹25,583</Text>
                  <Text style={{ color: '#E11D48', fontSize: 11, fontWeight: '700' }}>
                    Overdue 2d
                  </Text>
                </View>
              </View>

              <View style={[styles.mockRow, { borderColor: colors.border }]}>
                <View style={[styles.mockAvatar, { backgroundColor: Palette.emerald }]}>
                  <Text style={styles.mockAvatarText}>SS</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.mockName, { color: colors.text }]}>Suresh Shah</Text>
                  <Text style={[styles.mockMeta, { color: colors.textSecondary }]}>
                    1.5%/mo · 1st instalment paid
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.mockAmt, { color: colors.text }]}>₹35,500</Text>
                  <Text style={{ color: '#D97706', fontSize: 11, fontWeight: '700' }}>
                    Due in 3d
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Feature Bento Grid */}
        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionKicker, { color: Palette.primary }]}>
            BUILT FOR REAL LENDING WORKFLOWS
          </Text>
          <Text style={[styles.sectionHeading, { color: colors.text }]}>
            Everything you need to collect on time
          </Text>

          <View style={[styles.featureGrid, isWide && styles.featureGridWide]}>
            {FEATURES.map((item) => (
              <View
                key={item.title}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: colors.backgroundElement,
                    borderColor: colors.border,
                  },
                  isWide && { flex: 1 },
                ]}>
                <View style={[styles.featureIcon, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon} size={22} color={item.accent} />
                </View>
                <Text style={[styles.featureTitle, { color: colors.text }]}>{item.title}</Text>
                <Text style={[styles.featureDesc, { color: colors.textSecondary }]}>
                  {item.desc}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 48 },
  pageShell: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 40,
  },
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandName: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navSignIn: { paddingHorizontal: 12, paddingVertical: 8 },
  navSignInText: { fontSize: 14, fontWeight: '700' },
  navCta: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 10 },
  navCtaText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  heroGrid: { gap: 28 },
  heroGridWide: { flexDirection: 'row', alignItems: 'center', gap: 40, paddingTop: 12 },
  heroLeft: { gap: 16 },
  eyebrow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  eyebrowText: { color: Palette.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  headline: { fontSize: 32, fontWeight: '800', lineHeight: 38, letterSpacing: -0.5 },
  headlineWide: { fontSize: 44, lineHeight: 50 },
  subhead: { fontSize: 16, lineHeight: 24, maxWidth: 520 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  primaryCta: {
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryCtaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  secondaryCta: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  secondaryCtaText: { fontSize: 15, fontWeight: '700' },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 6 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  trustText: { fontSize: 13, fontWeight: '600' },
  previewWindow: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  windowBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  windowTitle: { fontSize: 12, fontWeight: '600' },
  mockHero: { margin: 16, borderRadius: 16, padding: 18, gap: 6 },
  mockHeroLabel: { color: '#FEE2E2', fontSize: 12, fontWeight: '700' },
  mockHeroAmount: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  mockChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  mockChip: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  mockChipText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  mockRows: { paddingHorizontal: 16, paddingBottom: 16, gap: 10 },
  mockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  mockAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mockAvatarText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  mockName: { fontSize: 14, fontWeight: '700' },
  mockMeta: { fontSize: 11, marginTop: 2 },
  mockAmt: { fontSize: 14, fontWeight: '800' },
  sectionBlock: { gap: 12 },
  sectionKicker: { fontSize: 12, fontWeight: '800', letterSpacing: 0.9 },
  sectionHeading: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  featureGrid: { gap: 14 },
  featureGridWide: { flexDirection: 'row', gap: 16 },
  featureCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 10,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTitle: { fontSize: 16, fontWeight: '700' },
  featureDesc: { fontSize: 13, lineHeight: 20 },
});
