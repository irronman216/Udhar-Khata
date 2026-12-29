import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CalendarDateField } from '@/components/DateTimePickerField';
import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { allocatePayment, formatINR, rupeesToPaise, todayIsoDate } from '@/domain/loanMath';
import type { PaymentMode } from '@/types/khata';

const MODES: { value: PaymentMode; label: string }[] = [
  { value: 'upi', label: 'UPI' },
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank' },
];

export default function RecordPaymentScreen() {
  const { loanId } = useLocalSearchParams<{ loanId: string }>();
  const router = useRouter();
  const colors = Colors.light;
  const { loans, getLoanSummary, recordPayment } = useKhata();

  const loan = loans.find((l) => l.id === loanId);
  const [amountStr, setAmountStr] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [mode, setMode] = useState<PaymentMode>('upi');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  if (!loan) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loan not found.</Text>
      </View>
    );
  }

  const summary = getLoanSummary(loan);
  const parsedPaise = rupeesToPaise(amountStr) ?? 0;
  const preview = allocatePayment(
    parsedPaise,
    summary.unpaidInterestPaise,
    summary.unpaidPrincipalPaise
  );

  const handleSave = () => {
    const amountPaise = rupeesToPaise(amountStr);
    if (!amountPaise || amountPaise <= 0) {
      setError('Enter a positive payment amount.');
      return;
    }
    setError('');
    recordPayment(loan.id, { amountPaise, date, mode, note });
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
            Total Due: {formatINR(summary.totalDuePaise)}
          </Text>
          <Text style={[styles.infoSub, { color: colors.textSecondary }]}>
            Interest {formatINR(summary.unpaidInterestPaise)} + Principal{' '}
            {formatINR(summary.unpaidPrincipalPaise)}
          </Text>
        </View>

        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <View style={styles.chipRow}>
          <Pressable
            style={[
              styles.chip,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}
            onPress={() => setAmountStr(String(summary.totalDuePaise / 100))}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>Fill Full Due</Text>
          </Pressable>
          {summary.unpaidInterestPaise > 0 && (
            <Pressable
              style={[
                styles.chip,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}
              onPress={() => setAmountStr(String(summary.unpaidInterestPaise / 100))}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>Interest Only</Text>
            </Pressable>
          )}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Amount Received (₹)</Text>
        <TextInput
          value={amountStr}
          onChangeText={(v) => {
            setAmountStr(v);
            if (error) setError('');
          }}
          keyboardType="numeric"
          placeholder="e.g. 5000"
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

        {parsedPaise > 0 && (
          <View style={[styles.previewCard, { backgroundColor: Palette.emeraldLight }]}>
            <Text style={{ color: Palette.emerald, fontWeight: '700', fontSize: 13 }}>
              Interest cleared: {formatINR(preview.interestPaidPaise)} · Principal cleared:{' '}
              {formatINR(preview.principalPaidPaise)}
            </Text>
          </View>
        )}

        <CalendarDateField label="Payment Date" value={date} onChange={setDate} />

        <Text style={[styles.label, { color: colors.text }]}>Payment Mode</Text>
        <View style={styles.chipRow}>
          {MODES.map((m) => {
            const selected = mode === m.value;
            return (
              <Pressable
                key={m.value}
                onPress={() => setMode(m.value)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? Palette.primary : colors.backgroundElement,
                    borderColor: selected ? Palette.primary : colors.border,
                  },
                ]}>
                <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontWeight: '700' }}>
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Note (optional)</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="e.g. GPay ref or partial instalment"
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

        <Pressable onPress={handleSave} style={{ marginTop: 12 }}>
          <LinearGradient colors={Gradients.emerald} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>Save Payment</Text>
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
  infoText: { fontSize: 16, fontWeight: '800' },
  infoSub: { fontSize: 13 },
  errorBox: { backgroundColor: '#FEE2E2', padding: 12, borderRadius: 10 },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '700' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  previewCard: { borderRadius: 12, padding: 12 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
