import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { CalendarDateField, TimePickerField } from '@/components/DateTimePickerField';
import { Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR, rupeesToPaise, todayIsoDate } from '@/domain/loanMath';
import type { RepaymentType } from '@/types/khata';

export default function LoanFormScreen() {
  const { loanId, borrowerId: paramBorrowerId } = useLocalSearchParams<{
    loanId?: string;
    borrowerId?: string;
  }>();
  const router = useRouter();
  const navigation = useNavigation();
  const colors = Colors.light;
  const { borrowers, loans, settings, addLoan, updateLoan } = useKhata();

  const existingLoan = loanId ? loans.find((l) => l.id === loanId) : undefined;

  const [borrowerId, setBorrowerId] = useState(
    existingLoan?.borrowerId ?? paramBorrowerId ?? borrowers[0]?.id ?? ''
  );
  const [amountStr, setAmountStr] = useState(
    existingLoan ? String(existingLoan.principalPaise / 100) : ''
  );
  const [givenOn, setGivenOn] = useState(existingLoan?.givenOn ?? todayIsoDate());
  const [dueOn, setDueOn] = useState(existingLoan?.dueOn ?? todayIsoDate());
  const [dueTime, setDueTime] = useState(
    existingLoan?.dueTime ?? settings.reminderTime ?? '09:00 AM'
  );
  const [monthlyRateStr, setMonthlyRateStr] = useState(
    existingLoan ? String(existingLoan.monthlyRate) : '0'
  );
  const [repaymentType, setRepaymentType] = useState<RepaymentType>(
    existingLoan?.repaymentType ?? 'one_time'
  );
  const [notes, setNotes] = useState(existingLoan?.notes ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: existingLoan ? 'Edit Loan' : 'Add Loan' });
  }, [existingLoan, navigation]);

  const parsedPrincipal = rupeesToPaise(amountStr) ?? 0;
  const parsedRate = Number(monthlyRateStr) || 0;
  const monthlyInterestPaise = Math.round(parsedPrincipal * (parsedRate / 100));

  const handleSave = () => {
    if (!borrowerId) {
      setError('Please add or select a borrower first.');
      return;
    }
    const principalPaise = rupeesToPaise(amountStr);
    if (!principalPaise || principalPaise <= 0) {
      setError('Enter a valid loan amount in rupees.');
      return;
    }
    const rate = Number(monthlyRateStr);
    if (!Number.isFinite(rate) || rate < 0) {
      setError('Monthly interest rate must be 0 or higher.');
      return;
    }
    setError('');

    const payload = {
      borrowerId,
      principalPaise,
      givenOn,
      dueOn,
      dueTime,
      monthlyRate: rate,
      repaymentType,
      notes,
    };

    if (existingLoan) {
      updateLoan(existingLoan.id, payload);
    } else {
      addLoan(payload);
    }
    router.back();
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.shell}>
        {!!error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        <Text style={[styles.label, { color: colors.text }]}>Borrower</Text>
        <View style={styles.chipRow}>
          {borrowers.map((b) => {
            const selected = b.id === borrowerId;
            return (
              <Pressable
                key={b.id}
                onPress={() => setBorrowerId(b.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? Palette.primary : colors.backgroundElement,
                    borderColor: selected ? Palette.primary : colors.border,
                  },
                ]}>
                <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontWeight: '700' }}>
                  {b.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>Amount Given (₹)</Text>
        <TextInput
          value={amountStr}
          onChangeText={(v) => {
            setAmountStr(v);
            if (error) setError('');
          }}
          keyboardType="numeric"
          placeholder="e.g. 25000"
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

        <CalendarDateField label="Given Date" value={givenOn} onChange={setGivenOn} />
        <CalendarDateField label="Due Date" value={dueOn} onChange={setDueOn} />
        <TimePickerField label="Due Time (AM / PM)" value={dueTime} onChange={setDueTime} />

        <Text style={[styles.label, { color: colors.text }]}>Repayment Type</Text>
        <View style={styles.chipRow}>
          {(['one_time', 'instalments'] as RepaymentType[]).map((type) => {
            const selected = repaymentType === type;
            return (
              <Pressable
                key={type}
                onPress={() => setRepaymentType(type)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: selected ? Palette.primary : colors.backgroundElement,
                    borderColor: selected ? Palette.primary : colors.border,
                  },
                ]}>
                <Text style={{ color: selected ? '#FFFFFF' : colors.text, fontWeight: '700' }}>
                  {type === 'one_time' ? 'One-time' : 'Instalments'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: colors.text }]}>
          Monthly Interest Rate (% per month, 0 for none)
        </Text>
        <TextInput
          value={monthlyRateStr}
          onChangeText={setMonthlyRateStr}
          keyboardType="decimal-pad"
          placeholder="0"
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

        {parsedPrincipal > 0 && (
          <View style={[styles.previewCard, { backgroundColor: Palette.charcoalLight }]}>
            <Text style={[styles.previewTitle, { color: colors.text }]}>
              Summary Preview
            </Text>
            <Text style={[styles.previewSub, { color: colors.textSecondary }]}>
              Principal {formatINR(parsedPrincipal)} · Monthly Interest{' '}
              {formatINR(monthlyInterestPaise)}/mo · Due {dueOn} at {dueTime}
            </Text>
          </View>
        )}

        <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Purpose or terms"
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
          <LinearGradient colors={Gradients.cta} style={styles.saveBtn}>
            <Text style={styles.saveBtnText}>
              {existingLoan ? 'Save Changes' : 'Create Loan'}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  shell: { width: '100%', maxWidth: 600, alignSelf: 'center', gap: 10 },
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  previewCard: { borderRadius: 12, padding: 12, gap: 4, marginTop: 4 },
  previewTitle: { fontSize: 13, fontWeight: '800' },
  previewSub: { fontSize: 12, lineHeight: 18 },
  saveBtn: { borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
