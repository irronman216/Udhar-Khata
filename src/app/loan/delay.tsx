import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CalendarDateField, TimePickerField } from '@/components/DateTimePickerField';
import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { todayIsoDate } from '@/domain/loanMath';

function shiftDays(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export default function RecordDelayScreen() {
  const { loanId } = useLocalSearchParams<{ loanId: string }>();
  const router = useRouter();
  const colors = Colors.light;
  const { loans, recordDelay } = useKhata();

  const loan = loans.find((l) => l.id === loanId);
  const [newDueOn, setNewDueOn] = useState(shiftDays(todayIsoDate(), 7));
  const [newDueTime, setNewDueTime] = useState(
    loan?.currentDueTime || loan?.dueTime || '09:00 AM'
  );
  const [reason, setReason] = useState('');
  const [genuine, setGenuine] = useState(true);
  const [error, setError] = useState('');

  if (!loan) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loan not found.</Text>
      </View>
    );
  }

  const handleSave = () => {
    if (!reason.trim()) {
      setError('Please note the borrower’s reason for the delay.');
      return;
    }
    setError('');
    recordDelay(loan.id, { newDueOn, newDueTime, reason, genuine });
    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.shell}>
        <View
          style={[
            styles.infoCard,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <Text style={[styles.infoText, { color: colors.text }]}>
            Original Due Date: {loan.dueOn} ({loan.dueTime || '09:00 AM'})
          </Text>
          <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
            Current Promised: {loan.currentDueOn || loan.dueOn} at{' '}
            {loan.currentDueTime || loan.dueTime || '09:00 AM'}
          </Text>
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <CalendarDateField label="New Promised Date" value={newDueOn} onChange={setNewDueOn} />
        <TimePickerField
          label="New Promised Time (AM / PM)"
          value={newDueTime}
          onChange={setNewDueTime}
        />

        <Text style={[styles.label, { color: colors.text }]}>Reason Given</Text>
        <TextInput
          value={reason}
          onChangeText={(v) => {
            setReason(v);
            if (error) setError('');
          }}
          placeholder="e.g. Waiting for client payment"
          placeholderTextColor={colors.textSecondary}
          style={[
            styles.input,
            {
              color: colors.text,
              backgroundColor: colors.backgroundElement,
              borderColor: colors.border,
            },
          ]}
        />

        <View
          style={[
            styles.switchCard,
            { backgroundColor: colors.backgroundElement, borderColor: colors.border },
          ]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.switchTitle, { color: colors.text }]}>
              Do you find this genuine?
            </Text>
            <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
              Helps track promise reliability over time
            </Text>
          </View>
          <Switch
            value={genuine}
            onValueChange={setGenuine}
            trackColor={{ false: '#CBD5E1', true: Palette.primary }}
          />
        </View>

        <Pressable onPress={handleSave} style={{ marginTop: 12 }}>
          <LinearGradient colors={Gradients.cta} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Delay</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, paddingBottom: 36 },
  shell: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: 10 },
  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14, gap: 4 },
  infoText: { fontSize: 15, fontWeight: '800' },
  infoSub: { fontSize: 12 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 12, borderRadius: 10 },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  switchCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  switchTitle: { fontSize: 15, fontWeight: '700' },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
