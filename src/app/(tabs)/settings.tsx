import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { TimePickerField } from '@/components/DateTimePickerField';
import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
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
    signOutMock,
    resetFlowMock,
  } = useKhata();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.shell}>
        <LinearGradient
          colors={Gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}>
          <View style={styles.profileIcon}>
            <Ionicons name="person" size={24} color={Palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileName}>{lenderName || 'Lender'}</Text>
            <Text style={styles.profileEmail}>{userEmail}</Text>
          </View>
        </LinearGradient>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Profile &amp; Business Setup
          </Text>
          <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
            Your Name or Business Name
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
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Daily Reminder Time (AM / PM)
          </Text>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Choose any exact hour, minute, and AM/PM for daily due reminders.
          </Text>
          <TimePickerField
            label="Reminder Time"
            value={settings.reminderTime}
            onChange={(time) => updateSettings({ reminderTime: time })}
          />
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Language</Text>
          <View style={styles.chipRow}>
            {LANGUAGES.map((lang) => {
              const active = settings.language === lang.code;
              return (
                <Pressable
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
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>App Lock</Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                Require fingerprint or PIN on open
              </Text>
            </View>
            <Switch
              value={settings.appLockEnabled}
              onValueChange={(val) => updateSettings({ appLockEnabled: val })}
              trackColor={{ false: '#CBD5E1', true: Palette.primary }}
            />
          </View>
          <Pressable onPress={lockApp}>
            <LinearGradient colors={Gradients.cta} style={styles.secondaryBtn}>
              <Text style={styles.secondaryBtnText}>Lock App Now</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <Pressable
          style={[
            styles.replayBtn,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}
          onPress={resetFlowMock}>
          <Text style={[styles.replayText, { color: Palette.primary }]}>
            Replay Landing → Login Flow
          </Text>
        </Pressable>

        <Pressable style={styles.signOutBtn} onPress={signOutMock}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  shell: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 14 },
  profileCard: {
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileName: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  profileEmail: { color: '#FEE2E2', fontSize: 13, marginTop: 2 },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '800' },
  fieldLabel: { fontSize: 12, fontWeight: '700' },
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
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  secondaryBtn: { borderRadius: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  replayBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  replayText: { fontSize: 14, fontWeight: '700' },
  signOutBtn: {
    backgroundColor: '#FFE4E6',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signOutText: { color: '#E11D48', fontSize: 15, fontWeight: '800' },
});
