import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors, Palette } from '@/constants/theme';
import { todayIsoDate } from '@/domain/loanMath';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function addDays(baseIso: string, days: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function formatReadableDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]?.slice(0, 3)} ${y}`;
}

export function CalendarDateField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
}) {
  const colors = Colors.light;
  const [open, setOpen] = useState(false);

  const initialParts = useMemo(() => {
    const [y, m] = value.split('-').map(Number);
    return {
      year: y || new Date().getFullYear(),
      month: (m || new Date().getMonth() + 1) - 1,
    };
  }, [value]);

  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);

  const openModal = () => {
    const [y, m] = value.split('-').map(Number);
    if (y && m) {
      setViewYear(y);
      setViewMonth(m - 1);
    }
    setOpen(true);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const daysGrid = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      const mm = String(viewMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      cells.push(`${viewYear}-${mm}-${dd}`);
    }
    return cells;
  }, [viewMonth, viewYear]);

  const today = todayIsoDate();

  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        onPress={openModal}
        style={[
          styles.trigger,
          { backgroundColor: colors.backgroundElement, borderColor: colors.border },
        ]}>
        <Ionicons name="calendar-outline" size={18} color={Palette.primary} />
        <Text style={[styles.triggerText, { color: colors.text }]}>
          {formatReadableDate(value)} ({value})
        </Text>
        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{label}</Text>
              <Pressable onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.presetRow}>
              {[
                { text: 'Today', days: 0 },
                { text: '+7d', days: 7 },
                { text: '+15d', days: 15 },
                { text: '+30d', days: 30 },
              ].map((p) => (
                <Pressable
                  key={p.text}
                  style={[styles.presetChip, { backgroundColor: Palette.charcoalLight }]}
                  onPress={() => {
                    onChange(addDays(today, p.days));
                    setOpen(false);
                  }}>
                  <Text style={styles.presetText}>{p.text}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.monthBar}>
              <Pressable onPress={prevMonth} style={styles.navArrow}>
                <Ionicons name="chevron-back" size={20} color={colors.text} />
              </Pressable>
              <Text style={[styles.monthTitle, { color: colors.text }]}>
                {MONTHS[viewMonth]} {viewYear}
              </Text>
              <Pressable onPress={nextMonth} style={styles.navArrow}>
                <Ionicons name="chevron-forward" size={20} color={colors.text} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map((w) => (
                <Text key={w} style={[styles.weekCell, { color: colors.textSecondary }]}>
                  {w}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {daysGrid.map((iso, i) => {
                if (!iso) {
                  return <View key={`empty_${i}`} style={styles.dayCell} />;
                }
                const dayNum = Number(iso.slice(8, 10));
                const isSelected = iso === value;
                const isToday = iso === today;
                return (
                  <Pressable
                    key={iso}
                    onPress={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                    style={[
                      styles.dayCell,
                      isSelected && { backgroundColor: Palette.primary },
                      !isSelected && isToday && { borderWidth: 1, borderColor: Palette.primary },
                    ]}>
                    <Text
                      style={[
                        styles.dayText,
                        { color: isSelected ? '#FFFFFF' : colors.text },
                      ]}>
                      {dayNum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function parseTime12h(str: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  const match = str.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (match) {
    const h = Math.min(12, Math.max(1, Number(match[1])));
    const m = Math.min(59, Math.max(0, Number(match[2])));
    const p = match[3].toUpperCase() === 'PM' ? 'PM' : 'AM';
    return { hour: h, minute: m, period: p };
  }
  return { hour: 9, minute: 0, period: 'AM' };
}

export function TimePickerField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (timeStr: string) => void;
}) {
  const colors = Colors.light;
  const [open, setOpen] = useState(false);
  const parsed = parseTime12h(value);
  const [hourStr, setHourStr] = useState(String(parsed.hour).padStart(2, '0'));
  const [minStr, setMinStr] = useState(String(parsed.minute).padStart(2, '0'));
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsed.period);

  const openModal = () => {
    const p = parseTime12h(value);
    setHourStr(String(p.hour).padStart(2, '0'));
    setMinStr(String(p.minute).padStart(2, '0'));
    setPeriod(p.period);
    setOpen(true);
  };

  const handleConfirm = () => {
    const h = Math.min(12, Math.max(1, Number(hourStr) || 9));
    const m = Math.min(59, Math.max(0, Number(minStr) || 0));
    const formatted = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
    onChange(formatted);
    setOpen(false);
  };

  return (
    <View style={styles.fieldWrap}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        onPress={openModal}
        style={[
          styles.trigger,
          { backgroundColor: colors.backgroundElement, borderColor: colors.border },
        ]}>
        <Ionicons name="time-outline" size={18} color={Palette.primary} />
        <Text style={[styles.triggerText, { color: colors.text }]}>{value}</Text>
        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: colors.backgroundElement, borderColor: colors.border },
            ]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>{label}</Text>
              <Pressable onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.presetRow}>
              {['09:00 AM', '12:00 PM', '05:00 PM', '08:00 PM'].map((preset) => (
                <Pressable
                  key={preset}
                  style={[styles.presetChip, { backgroundColor: Palette.charcoalLight }]}
                  onPress={() => {
                    onChange(preset);
                    setOpen(false);
                  }}>
                  <Text style={styles.presetText}>{preset}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.timeRow}>
              <View style={styles.timeCol}>
                <Text style={[styles.timeColLabel, { color: colors.textSecondary }]}>Hour (1-12)</Text>
                <TextInput
                  value={hourStr}
                  onChangeText={(t) => setHourStr(t.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[
                    styles.timeInput,
                    { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                  ]}
                />
              </View>

              <Text style={[styles.colon, { color: colors.text }]}>:</Text>

              <View style={styles.timeCol}>
                <Text style={[styles.timeColLabel, { color: colors.textSecondary }]}>Min (00-59)</Text>
                <TextInput
                  value={minStr}
                  onChangeText={(t) => setMinStr(t.replace(/\D/g, '').slice(0, 2))}
                  keyboardType="number-pad"
                  maxLength={2}
                  style={[
                    styles.timeInput,
                    { color: colors.text, borderColor: colors.border, backgroundColor: colors.background },
                  ]}
                />
              </View>

              <View style={styles.periodCol}>
                <Text style={[styles.timeColLabel, { color: colors.textSecondary }]}>AM / PM</Text>
                <View style={styles.periodBtns}>
                  {(['AM', 'PM'] as const).map((p) => {
                    const active = period === p;
                    return (
                      <Pressable
                        key={p}
                        onPress={() => setPeriod(p)}
                        style={[
                          styles.periodBtn,
                          {
                            backgroundColor: active ? Palette.primary : colors.background,
                            borderColor: active ? Palette.primary : colors.border,
                          },
                        ]}>
                        <Text style={{ color: active ? '#FFFFFF' : colors.text, fontWeight: '800' }}>
                          {p}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            <Pressable style={styles.confirmBtn} onPress={handleConfirm}>
              <Text style={styles.confirmText}>Set Time</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: { gap: 6, marginTop: 6 },
  label: { fontSize: 13, fontWeight: '700' },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: { flex: 1, fontSize: 15, fontWeight: '600' },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(28, 25, 23, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  presetRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  presetChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  presetText: { color: Palette.charcoal, fontSize: 12, fontWeight: '700' },
  monthBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navArrow: { padding: 6 },
  monthTitle: { fontSize: 15, fontWeight: '800' },
  weekRow: { flexDirection: 'row' },
  weekCell: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  dayText: { fontSize: 14, fontWeight: '600' },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  timeCol: { flex: 1, gap: 6 },
  timeColLabel: { fontSize: 11, fontWeight: '700' },
  timeInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  colon: { fontSize: 22, fontWeight: '800', paddingBottom: 10 },
  periodCol: { flex: 1.2, gap: 6 },
  periodBtns: { flexDirection: 'row', gap: 6 },
  periodBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  confirmBtn: {
    backgroundColor: Palette.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  confirmText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
