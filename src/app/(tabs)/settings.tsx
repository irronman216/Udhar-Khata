import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { TimePickerField } from '@/components/DateTimePickerField';
import { AmbientBackdrop, FluidPressable, GlassCard } from '@/components/LiquidUI';
import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { getStrings } from '@/i18n/translations';
import type { AppLanguage } from '@/types/khata';

const LANGUAGES: { code: AppLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'gu', label: 'ગુજરાતી' },
];

export default function SettingsScreen() {
  const colors = Colors.light;
  const {
    lenderName,
    setLenderName,
    settings,
    userEmail,
    updateSettings,
    lockApp,
    openGuide,
    signOutMock,
    resetFlowMock,
  } = useKhata();
  const t = getStrings(settings.language);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AmbientBackdrop />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <GlassCard style={styles.profileCard}>
            <View style={[styles.profileIcon, { backgroundColor: Palette.primaryLight }]}>
              <Ionicons name="person" size={20} color={Palette.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.profileName, { color: colors.text }]}>
                {lenderName || 'Demo'}
              </Text>
              <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
                {userEmail}
              </Text>
            </View>
          </GlassCard>

          <GlassCard style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.profileBusinessName}
            </Text>
            <TextInput
              value={lenderName}
              onChangeText={setLenderName}
              placeholder="e.g. Demo"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                },
              ]}
            />
          </GlassCard>

          <GlassCard style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.dailyReminderTime}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {t.reminderTimeHint}
            </Text>
            <TimePickerField
              label={t.reminderTimeLabel}
              value={settings.reminderTime}
              onChange={(time) => updateSettings({ reminderTime: time })}
            />
          </GlassCard>

          <GlassCard style={styles.card}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.language}</Text>
            <View style={styles.chipRow}>
              {LANGUAGES.map((lang) => {
                const active = settings.language === lang.code;
                return (
                  <FluidPressable
                    key={lang.code}
                    onPress={() => updateSettings({ language: lang.code })}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? Palette.primary : colors.background,
                        borderColor: active ? Palette.primary : colors.border,
                      },
                    ]}>
                    <Text style={{ color: active ? '#FFFFFF' : colors.text, fontWeight: '700' }}>
                      {lang.label}
                    </Text>
                  </FluidPressable>
                );
              })}
            </View>
          </GlassCard>

          <GlassCard style={styles.card}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.appLock}</Text>
                <Text style={[styles.meta, { color: colors.textSecondary }]}>
                  {t.appLockHint}
                </Text>
              </View>
              <Switch
                value={settings.appLockEnabled}
                onValueChange={(val) => updateSettings({ appLockEnabled: val })}
                trackColor={{ false: '#D6D3D1', true: Palette.primary }}
              />
            </View>
            <FluidPressable
              onPress={lockApp}
              style={[
                styles.secondaryBtn,
                { borderColor: colors.border, backgroundColor: colors.background },
              ]}>
              <Text style={[styles.secondaryBtnText, { color: colors.text }]}>{t.lockAppNow}</Text>
            </FluidPressable>
          </GlassCard>

          <FluidPressable
            style={[
              styles.replayBtn,
              { backgroundColor: 'rgba(255,255,255,0.85)', borderColor: colors.border },
            ]}
            onPress={openGuide}>
            <Text style={[styles.replayText, { color: Palette.primary }]}>
              {t.viewQuickGuide}
            </Text>
          </FluidPressable>

          <FluidPressable
            style={[
              styles.replayBtn,
              { backgroundColor: 'rgba(255,255,255,0.85)', borderColor: colors.border },
            ]}
            onPress={resetFlowMock}>
            <Text style={[styles.replayText, { color: colors.text }]}>{t.replayFlow}</Text>
          </FluidPressable>

          <FluidPressable style={styles.signOutBtn} onPress={signOutMock}>
            <Text style={styles.signOutText}>{t.signOut}</Text>
          </FluidPressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  shell: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 14 },
  profileCard: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: { fontSize: 17, fontWeight: '800' },
  profileEmail: { fontSize: 13, marginTop: 2 },
  card: { padding: 16, gap: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '800' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
  },
  meta: { fontSize: 13, lineHeight: 18 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  secondaryBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '700' },
  replayBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  replayText: { fontSize: 14, fontWeight: '700' },
  signOutBtn: {
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signOutText: { color: Palette.primary, fontSize: 14, fontWeight: '700' },
});
