import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AVATAR_COLORS, Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR } from '@/domain/loanMath';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function BorrowersScreen() {
  const router = useRouter();
  const colors = Colors.light;
  const { borrowers, loans, getLoanSummary, addBorrower } = useKhata();

  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = borrowers.filter((b) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || b.phone.toLowerCase().includes(q);
  });

  const handlePhoneChange = (text: string) => {
    const digitsOnly = text.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
    if (formError) setFormError('');
  };

  const handleAdd = () => {
    if (!name.trim()) {
      setFormError('Please enter the borrower name.');
      return;
    }
    if (phone.length > 0 && phone.length !== 10) {
      setFormError('Phone number must be exactly 10 digits.');
      return;
    }
    setFormError('');
    addBorrower({ name, phone, notes });
    setName('');
    setPhone('');
    setNotes('');
    setShowAdd(false);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.shell}>
        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Ionicons name="search-outline" size={18} color={Palette.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search name or 10-digit phone..."
              placeholderTextColor={colors.textSecondary}
              style={[styles.searchInput, { color: colors.text }]}
            />
          </View>
          <Pressable onPress={() => setShowAdd((prev) => !prev)}>
            <LinearGradient colors={Gradients.cta} style={styles.addBtn}>
              <Ionicons name={showAdd ? 'close' : 'person-add'} size={20} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>
        </View>

        {showAdd && (
          <View
            style={[
              styles.formCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <Text style={[styles.formTitle, { color: colors.text }]}>New Borrower</Text>
            {!!formError && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            )}
            <TextInput
              value={name}
              onChangeText={(v) => {
                setName(v);
                if (formError) setFormError('');
              }}
              placeholder="Full name *"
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
            <View style={styles.phoneWrap}>
              <TextInput
                value={phone}
                onChangeText={handlePhoneChange}
                placeholder="10-digit mobile number"
                keyboardType="number-pad"
                maxLength={10}
                placeholderTextColor={colors.textSecondary}
                style={[
                  styles.input,
                  {
                    color: colors.text,
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    paddingRight: 70,
                  },
                ]}
              />
              <Text
                style={[
                  styles.digitCounter,
                  { color: phone.length === 10 ? Palette.emerald : colors.textSecondary },
                ]}>
                {phone.length}/10
              </Text>
            </View>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Notes (shop, relation, etc.)"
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
            <Pressable onPress={handleAdd}>
              <LinearGradient colors={Gradients.emerald} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>Save Borrower</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {filtered.map((borrower, idx) => {
          const borrowerLoans = loans.filter((l) => l.borrowerId === borrower.id);
          let owedPaise = 0;
          let activeCount = 0;
          for (const l of borrowerLoans) {
            const s = getLoanSummary(l);
            if (!s.isPaid) {
              owedPaise += s.totalDuePaise;
              activeCount += 1;
            }
          }
          const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];

          return (
            <Pressable
              key={borrower.id}
              onPress={() => router.push(`/borrower/${borrower.id}`)}
              style={[
                styles.card,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
                <Text style={styles.avatarText}>{getInitials(borrower.name)}</Text>
              </View>
              <View style={styles.cardMid}>
                <Text style={[styles.name, { color: colors.text }]}>{borrower.name}</Text>
                <Text style={[styles.phone, { color: colors.textSecondary }]}>
                  {borrower.phone || 'No phone'} · {activeCount} active
                </Text>
              </View>
              <View style={styles.rightCol}>
                <Text
                  style={[
                    styles.owed,
                    { color: owedPaise > 0 ? Palette.primary : colors.textSecondary },
                  ]}>
                  {formatINR(owedPaise)}
                </Text>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/loan/form', params: { borrowerId: borrower.id } })
                  }
                  style={[styles.quickLoanPill, { backgroundColor: Palette.primaryLight }]}>
                  <Text style={styles.quickLoanText}>+ Loan</Text>
                </Pressable>
              </View>
            </Pressable>
          );
        })}

        {filtered.length === 0 && (
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            No borrowers match &quot;{query}&quot;.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  shell: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 12 },
  searchRow: { flexDirection: 'row', gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 12, fontSize: 15 },
  addBtn: {
    borderRadius: 14,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 10 },
  formTitle: { fontSize: 16, fontWeight: '800' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  errorText: { color: '#DC2626', fontSize: 13, fontWeight: '600' },
  phoneWrap: { position: 'relative', justifyContent: 'center' },
  digitCounter: {
    position: 'absolute',
    right: 12,
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  saveBtn: { borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  saveBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  cardMid: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  phone: { fontSize: 13, marginTop: 2 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  owed: { fontSize: 16, fontWeight: '800' },
  quickLoanPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  quickLoanText: { color: Palette.primary, fontSize: 11, fontWeight: '800' },
  empty: { textAlign: 'center', marginTop: 24, fontSize: 14 },
});
