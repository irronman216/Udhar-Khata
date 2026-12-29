import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR, rupeesToPaise } from '@/domain/loanMath';

export default function LoanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = Colors.light;
  const { borrowers, loans, getLoanSummary, getBorrowerEvents, recordWaiver } = useKhata();

  const [showWaiver, setShowWaiver] = useState(false);
  const [waiveAmountStr, setWaiveAmountStr] = useState('');
  const [waiveNote, setWaiveNote] = useState('');

  const loan = loans.find((l) => l.id === id);
  if (!loan) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Loan not found.</Text>
      </View>
    );
  }

  const borrower = borrowers.find((b) => b.id === loan.borrowerId);
  const summary = getLoanSummary(loan);
  const events = getBorrowerEvents(loan.id);

  const handleWaiver = () => {
    const amountPaise = rupeesToPaise(waiveAmountStr);
    if (!amountPaise || amountPaise <= 0) {
      Alert.alert('Invalid amount', 'Enter a valid waiver amount in rupees.');
      return;
    }
    if (!waiveNote.trim()) {
      Alert.alert('Note required', 'Waiving interest always requires a note.');
      return;
    }
    recordWaiver(loan.id, { amountPaise, note: waiveNote });
    setWaiveAmountStr('');
    setWaiveNote('');
    setShowWaiver(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.borrower, { color: colors.text }]}>
            {borrower?.name ?? 'Unknown'}
          </Text>
          <Text
            style={[
              styles.statusBadge,
              {
                color: summary.isPaid
                  ? Palette.emerald
                  : summary.isOverdue
                    ? Palette.coral
                    : Palette.amber,
              },
            ]}>
            {summary.isPaid ? 'PAID' : summary.isOverdue ? 'OVERDUE' : 'ACTIVE'}
          </Text>
        </View>

        <Text style={styles.totalDue}>{formatINR(summary.totalDuePaise)}</Text>
        <Text style={[styles.sub, { color: colors.textSecondary }]}>
          Total Remaining Due
        </Text>

        <View style={styles.breakdown}>
          <DetailRow label="Original Principal" value={formatINR(loan.principalPaise)} colors={colors} />
          <DetailRow label="Unpaid Principal" value={formatINR(summary.unpaidPrincipalPaise)} colors={colors} />
          <DetailRow label="Accrued Interest" value={formatINR(summary.accruedInterestPaise)} colors={colors} />
          <DetailRow label="Interest Paid" value={formatINR(summary.interestPaidPaise)} colors={colors} />
          <DetailRow label="Interest Waived" value={formatINR(summary.interestWaivedPaise)} colors={colors} />
          <DetailRow label="Given On" value={loan.givenOn} colors={colors} />
          <DetailRow label="Original Due Date" value={`${loan.dueOn} · ${loan.dueTime || '09:00 AM'}`} colors={colors} />
          <DetailRow label="Current Promised Date" value={`${summary.effectiveDueOn} · ${loan.currentDueTime || loan.dueTime || '09:00 AM'}`} colors={colors} />
          <DetailRow
            label="Interest Rate"
            value={loan.monthlyRate > 0 ? `${loan.monthlyRate}% / month` : 'Interest-free'}
            colors={colors}
          />
        </View>
      </View>

      {!summary.isPaid && (
        <View style={styles.actionsGrid}>
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              router.push({ pathname: '/loan/payment', params: { loanId: loan.id } })
            }>
            <Text style={styles.primaryBtnText}>Record Payment</Text>
          </Pressable>
          <Pressable
            style={[styles.secondaryBtn, { backgroundColor: colors.backgroundElement }]}
            onPress={() =>
              router.push({ pathname: '/loan/delay', params: { loanId: loan.id } })
            }>
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
              Record Delay
            </Text>
          </Pressable>
          <Pressable
            style={[styles.secondaryBtn, { backgroundColor: colors.backgroundElement }]}
            onPress={() => setShowWaiver((v) => !v)}>
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
              Waive Interest
            </Text>
          </Pressable>
          <Pressable
            style={[styles.secondaryBtn, { backgroundColor: colors.backgroundElement }]}
            onPress={() =>
              router.push({ pathname: '/loan/form', params: { loanId: loan.id } })
            }>
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Edit Loan</Text>
          </Pressable>
        </View>
      )}

      {showWaiver && (
        <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Waive Interest
          </Text>
          <TextInput
            value={waiveAmountStr}
            onChangeText={setWaiveAmountStr}
            keyboardType="numeric"
            placeholder="Waiver amount (₹)"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
          />
          <TextInput
            value={waiveNote}
            onChangeText={setWaiveNote}
            placeholder="Reason / note (required)"
            placeholderTextColor={colors.textSecondary}
            style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
          />
          <Pressable style={styles.primaryBtn} onPress={handleWaiver}>
            <Text style={styles.primaryBtnText}>Confirm Waiver</Text>
          </Pressable>
        </View>
      )}

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        History ({events.length})
      </Text>

      {events.length === 0 ? (
        <Text style={{ color: colors.textSecondary }}>No payments or delays recorded yet.</Text>
      ) : (
        events.map((ev) => (
          <View
            key={ev.id}
            style={[styles.eventCard, { backgroundColor: colors.backgroundElement }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.eventType, { color: colors.text }]}>
                {ev.type.toUpperCase()}
              </Text>
              <Text style={[styles.eventDate, { color: colors.textSecondary }]}>
                {ev.createdAt.slice(0, 10)}
              </Text>
            </View>
            {ev.type === 'payment' && (
              <Text style={[styles.eventBody, { color: colors.text }]}>
                Paid {formatINR(ev.amountPaise ?? 0)} ({ev.mode?.toUpperCase()}) — Interest{' '}
                {formatINR(ev.interestPaidPaise ?? 0)}, Principal{' '}
                {formatINR(ev.principalPaidPaise ?? 0)}
              </Text>
            )}
            {ev.type === 'delay' && (
              <Text style={[styles.eventBody, { color: colors.text }]}>
                Moved {ev.oldDueOn} → {ev.newDueOn} ({ev.genuine ? 'Genuine' : 'Not genuine'})
                {ev.reason ? `\nReason: ${ev.reason}` : ''}
              </Text>
            )}
            {ev.type === 'waiver' && (
              <Text style={[styles.eventBody, { color: colors.text }]}>
                Waived {formatINR(ev.amountPaise ?? 0)}
              </Text>
            )}
            {!!ev.note && (
              <Text style={[styles.eventNote, { color: colors.textSecondary }]}>{ev.note}</Text>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

function DetailRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: (typeof Colors)['light'] | (typeof Colors)['dark'];
}) {
  return (
    <View style={styles.rowBetween}>
      <Text style={{ color: colors.textSecondary, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, gap: 14, paddingBottom: 36 },
  card: { borderRadius: 14, padding: 16, gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  borrower: { fontSize: 20, fontWeight: '700' },
  statusBadge: { fontSize: 12, fontWeight: '800' },
  totalDue: { fontSize: 30, fontWeight: '800', color: Palette.primary, marginTop: 4 },
  sub: { fontSize: 12, marginBottom: 8 },
  breakdown: {
    gap: 6,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#99999944',
  },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  primaryBtn: {
    minWidth: '48%',
    flex: 1,
    backgroundColor: Palette.primary,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    minWidth: '48%',
    flex: 1,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  input: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  eventCard: { borderRadius: 12, padding: 12, gap: 4 },
  eventType: { fontSize: 12, fontWeight: '800' },
  eventDate: { fontSize: 12 },
  eventBody: { fontSize: 14, lineHeight: 20 },
  eventNote: { fontSize: 12 },
});
