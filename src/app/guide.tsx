import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AmbientBackdrop, FluidPressable, GlassCard } from '@/components/LiquidUI';
import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { getStrings } from '@/i18n/translations';

const STEP_ICONS = [
  'person-add-outline',
  'calendar-outline',
  'checkmark-done-outline',
  'settings-outline',
] as const;

export default function GuideScreen() {
  const colors = Colors.light;
  const { lenderName, settings, completeGuide } = useKhata();
  const t = getStrings(settings.language);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AmbientBackdrop />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <GlassCard style={styles.headerCard}>
            <View style={styles.accentBar} />
            <View style={styles.headerBody}>
              <Text style={styles.overline}>{t.quickStartOverline}</Text>
              <Text style={[styles.title, { color: colors.text }]}>
                {t.guideWelcome(lenderName || 'Demo')}
              </Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {t.guideSub}
              </Text>
            </View>
          </GlassCard>

          <View style={styles.stepsList}>
            {t.guideSteps.map((step, idx) => (
              <GlassCard key={step.title} style={styles.stepCard}>
                <View style={styles.stepBadge}>
                  <Text style={styles.stepNum}>{idx + 1}</Text>
                </View>
                <View style={styles.stepBody}>
                  <View style={styles.whereRow}>
                    <Ionicons
                      name={STEP_ICONS[idx] ?? 'ellipse-outline'}
                      size={14}
                      color={Palette.primary}
                    />
                    <Text style={styles.whereText}>{step.tab}</Text>
                  </View>
                  <Text style={[styles.stepTitle, { color: colors.text }]}>{step.title}</Text>
                  <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                    {step.desc}
                  </Text>
                </View>
              </GlassCard>
            ))}
          </View>

          <FluidPressable onPress={completeGuide} style={styles.startBtn}>
            <Text style={styles.startText}>{t.guideCta}</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </FluidPressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingVertical: 32, flexGrow: 1, justifyContent: 'center' },
  shell: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 16 },
  headerCard: { overflow: 'hidden' },
  accentBar: { height: 4, backgroundColor: Palette.primary },
  headerBody: { padding: 20, gap: 6 },
  overline: { color: Palette.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 21 },
  stepsList: { gap: 12 },
  stepCard: { padding: 16, flexDirection: 'row', gap: 14 },
  stepBadge: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: Palette.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNum: { color: Palette.primary, fontSize: 14, fontWeight: '800' },
  stepBody: { flex: 1, gap: 4 },
  whereRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  whereText: { color: Palette.primary, fontSize: 12, fontWeight: '700' },
  stepTitle: { fontSize: 15, fontWeight: '800' },
  stepDesc: { fontSize: 13, lineHeight: 19 },
  startBtn: {
    marginTop: 4,
    backgroundColor: Palette.primary,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  startText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
