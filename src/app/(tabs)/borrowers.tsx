import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AmbientBackdrop, FluidPressable, GlassCard } from '@/components/LiquidUI';
import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR } from '@/domain/loanMath';
import { getStrings } from '@/i18n/translations';

const MONOGRAM_TONES = [
  { bg: '#FEE2E2', text: '#991B1B' },
  { bg: '#FEF3C7', text: '#92400E' },
  { bg: '#DCFCE7', text: '#166534' },
  { bg: '#E0F2FE', text: '#075985' },
  { bg: '#F3EDE4', text: '#1C1917' },
] as const;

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
  const { borrowers, loans, settings, getLoanSummary, addBorrower } = useKhata();
  const t = getStrings(settings.language);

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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AmbientBackdrop />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.shell}>
          <View style={styles.searchRow}>
            <GlassCard style={styles.searchBox}>
              <Ionicons name="search-outline" size={17} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t.searchPlaceholder}
                placeholderTextColor={colors.textSecondary}
                style={[styles.searchInput, { color: colors.text }]}
              />
            </GlassCard>
            <FluidPressable
              onPress={() => setShowAdd((prev) => !prev)}
              style={[
                styles.addBtn,
                { backgroundColor: showAdd ? Palette.charcoal : Palette.primary },
              ]}>
              <Ionicons
                name={showAdd ? 'close' : 'person-add-outline'}
                size={19}
                color="#FFFFFF"
              />
            </FluidPressable>
          </View>

          {showAdd && (
            <GlassCard style={styles.formCard}>
              <Text style={[styles.formTitle, { color: colors.text }]}>{t.addBorrower}</Text>
              {!!formError && (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={16} color={Palette.primary} />
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              )}
              <TextInput
                value={name}
                onChangeText={(v) => {
                  setName(v);
                  if (formError) setFormError('');
                }}
                placeholder={t.fullNamePlaceholder}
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
                  placeholder={t.phonePlaceholder}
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
                placeholder={t.notesPlaceholder}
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
              <FluidPressable onPress={handleAdd} style={styles.saveBtn}>
                <Text style={styles.saveBtnText}>{t.saveBorrower}</Text>
              </FluidPressable>
            </GlassCard>
          )}

          <GlassCard style={styles.listCard}>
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
              const tone = MONOGRAM_TONES[idx % MONOGRAM_TONES.length];

              return (
                <FluidPressable
                  key={borrower.id}
                  scaleTo={0.985}
                  onPress={() => router.push(`/borrower/${borrower.id}`)}
                  style={[
                    styles.row,
                    idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                  ]}>
                  <View style={[styles.monogram, { backgroundColor: tone.bg }]}>
                    <Text style={[styles.monogramText, { color: tone.text }]}>
                      {getInitials(borrower.name)}
                    </Text>
                  </View>
                  <View style={styles.cardMid}>
                    <Text style={[styles.name, { color: colors.text }]}>{borrower.name}</Text>
                    <Text style={[styles.phone, { color: colors.textSecondary }]}>
                      {borrower.phone || t.noPhone} · {t.activeCount(activeCount)}
                    </Text>
                  </View>
                  <View style={styles.rightCol}>
                    <Text
                      style={[
                        styles.owed,
                        { color: owedPaise > 0 ? colors.text : colors.textSecondary },
                      ]}>
                      {formatINR(owedPaise)}
                    </Text>
                    <FluidPressable
                      onPress={() =>
                        router.push({
                          pathname: '/loan/form',
                          params: { borrowerId: borrower.id },
                        })
                      }
                      style={[styles.quickLoanPill, { borderColor: colors.border }]}>
                      <Text style={[styles.quickLoanText, { color: Palette.primary }]}>
                        {t.newLoanPill}
                      </Text>
                    </FluidPressable>
                  </View>
                </FluidPressable>
              );
            })}

            {filtered.length === 0 && (
              <View style={styles.emptyBox}>
                <Text style={[styles.empty, { color: colors.textSecondary }]}>
                  {borrowers.length === 0 ? t.startAddingBorrower : `No match for "${query}".`}
                </Text>
              </View>
            )}
          </GlassCard>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  shell: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 14 },
  searchRow: { flexDirection: 'row', gap: 10 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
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
  formCard: { padding: 16, gap: 10 },
  formTitle: { fontSize: 16, fontWeight: '800' },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  errorText: { color: Palette.primary, fontSize: 13, fontWeight: '600' },
  phoneWrap: { position: 'relative', justifyContent: 'center' },
  digitCounter: {
    position: 'absolute',
    right: 12,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: Palette.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  listCard: { overflow: 'hidden' },
  row: {
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  monogram: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monogramText: { fontSize: 13, fontWeight: '800' },
  cardMid: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700' },
  phone: { fontSize: 12, marginTop: 2 },
  rightCol: { alignItems: 'flex-end', gap: 5 },
  owed: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  quickLoanPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: '#FAF7F2',
  },
  quickLoanText: { fontSize: 11, fontWeight: '700' },
  emptyBox: { padding: 24, alignItems: 'center' },
  empty: { textAlign: 'center', fontSize: 14 },
});
