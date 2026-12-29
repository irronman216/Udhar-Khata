import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR } from '@/domain/loanMath';

export default function BorrowerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colors = Colors.light;
  const { borrowers, loans, getLoanSummary } = useKhata();

  const borrower = borrowers.find((b) => b.id === id);
  if (!borrower) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Borrower not found.</Text>
      </View>
    );
  }

  const borrowerLoans = loans.filter((l) => l.borrowerId === borrower.id);
  const totalOwedPaise = borrowerLoans.reduce((sum, loan) => {
    const s = getLoanSummary(loan);
    return sum + (s.isPaid ? 0 : s.totalDuePaise);
  }, 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={[styles.headerCard, { backgroundColor: colors.backgroundElement }]}>
        <Text style={[styles.name, { color: colors.text }]}>{borrower.name}</Text>
        <Text style={[styles.phone, { color: colors.textSecondary }]}>
          {borrower.phone || 'No phone number'}
        </Text>
        {!!borrower.notes && (
          <Text style={[styles.notes, { color: colors.textSecondary }]}>{borrower.notes}</Text>
        )}
        <View style={styles.totalRow}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
            Total Owed
          </Text>
          <Text style={styles.totalValue}>{formatINR(totalOwedPaise)}</Text>
        </View>
      </View>

      <Pressable
        style={styles.newLoanBtn}
        onPress={() =>
          router.push({ pathname: '/loan/form', params: { borrowerId: borrower.id } })
        }>
        <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
        <Text style={styles.newLoanText}>New Loan for {borrower.name}</Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        Loans ({borrowerLoans.length})
      </Text>

      {borrowerLoans.map((loan) => {
        const s = getLoanSummary(loan);
        return (
          <Pressable
            key={loan.id}
            onPress={() => router.push(`/loan/${loan.id}`)}
            style={[styles.loanCard, { backgroundColor: colors.backgroundElement }]}>
            <View style={styles.loanTop}>
              <Text style={[styles.loanPrincipal, { color: colors.text }]}>
                Principal: {formatINR(loan.principalPaise)}
              </Text>
              <Text
                style={[
                  styles.loanStatus,
                  { color: s.isPaid ? Palette.emerald : s.isOverdue ? Palette.coral : Palette.amber },
                ]}>
                {s.isPaid ? 'PAID' : s.isOverdue ? 'OVERDUE' : 'ACTIVE'}
              </Text>
            </View>
            <Text style={[styles.loanMeta, { color: colors.textSecondary }]}>
              Given {loan.givenOn} · Due {s.effectiveDueOn} ·{' '}
              {loan.monthlyRate > 0 ? `${loan.monthlyRate}%/mo` : 'Interest-free'}
            </Text>
            {!s.isPaid && (
              <Text style={[styles.loanDue, { color: colors.text }]}>
                Remaining: {formatINR(s.totalDuePaise)}
              </Text>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16, gap: 14, paddingBottom: 32 },
  headerCard: { borderRadius: 14, padding: 16, gap: 6 },
  name: { fontSize: 22, fontWeight: '800' },
  phone: { fontSize: 14 },
  notes: { fontSize: 13, marginTop: 4 },
  totalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#99999944',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontSize: 14, fontWeight: '600' },
  totalValue: { fontSize: 20, fontWeight: '800', color: Palette.primary },
  newLoanBtn: {
    backgroundColor: Palette.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  newLoanText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  loanCard: { borderRadius: 12, padding: 14, gap: 6 },
  loanTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  loanPrincipal: { fontSize: 15, fontWeight: '700' },
  loanStatus: { fontSize: 12, fontWeight: '700' },
  loanMeta: { fontSize: 13 },
  loanDue: { fontSize: 14, fontWeight: '600', marginTop: 2 },
});
