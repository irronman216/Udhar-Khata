import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { AmbientBackdrop, FluidPressable, GlassCard } from '@/components/LiquidUI';
import { Colors, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR } from '@/domain/loanMath';
import { getStrings } from '@/i18n/translations';

type FilterTab = 'all' | 'overdue' | 'due_soon';

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export default function DashboardScreen() {
  const router = useRouter();
  const colors = Colors.light;
  const { width } = useWindowDimensions();
  const isWide = width >= 920;

  const { lenderName, borrowers, loans, events, settings, getLoanSummary, lockApp } = useKhata();
  const t = getStrings(settings.language);
  const [filter, setFilter] = useState<FilterTab>('all');

  const borrowerMap = new Map(borrowers.map((b) => [b.id, b]));
  const loanMap = new Map(loans.map((l) => [l.id, l]));

  let totalToCollectPaise = 0;
  let unpaidPrincipalTotalPaise = 0;
  let unpaidInterestTotalPaise = 0;
  let totalCollectedPaise = 0;
  let dueThisWeekPaise = 0;
  let overduePaise = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;

  for (const ev of events) {
    if (ev.type === 'payment') {
      totalCollectedPaise += ev.amountPaise ?? 0;
    }
  }

  const activeLoans = loans
    .map((loan) => ({
      loan,
      borrower: borrowerMap.get(loan.borrowerId),
      summary: getLoanSummary(loan),
    }))
    .filter(({ summary }) => !summary.isPaid);

  for (const { summary } of activeLoans) {
    totalToCollectPaise += summary.totalDuePaise;
    unpaidPrincipalTotalPaise += summary.unpaidPrincipalPaise;
    unpaidInterestTotalPaise += summary.unpaidInterestPaise;
    if (summary.isOverdue) {
      overduePaise += summary.totalDuePaise;
      overdueCount += 1;
    } else if (summary.isDueThisWeek) {
      dueThisWeekPaise += summary.totalDuePaise;
      dueSoonCount += 1;
    }
  }

  const prioritizedLoans = [...activeLoans]
    .sort((a, b) => a.summary.daysUntilDue - b.summary.daysUntilDue)
    .filter(({ summary }) => {
      if (filter === 'overdue') return summary.isOverdue;
      if (filter === 'due_soon') return summary.isDueThisWeek;
      return true;
    });

  const totalBookPaise = Math.max(1, totalToCollectPaise + totalCollectedPaise);
  const collectedPct = Math.round((totalCollectedPaise / totalBookPaise) * 100);
  const overduePct = Math.round((overduePaise / totalBookPaise) * 100);
  const dueSoonPct = Math.round((dueThisWeekPaise / totalBookPaise) * 100);

  const recentEvents = [...events]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const upcomingReminders = [...activeLoans]
    .sort((a, b) => a.summary.daysUntilDue - b.summary.daysUntilDue)
    .slice(0, 3);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AmbientBackdrop />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.pageShell}>
          {/* Header Bar */}
          <View style={styles.topBar}>
            <View>
              <Text style={[styles.greeting, { color: colors.text }]}>
                {lenderName ? t.ledgerOf(lenderName) : t.yourLedger}
              </Text>
              <Text style={[styles.greetingSub, { color: colors.textSecondary }]}>
                {t.borrowersCount(borrowers.length)} · {t.dailyAlertsAt(settings.reminderTime)}
              </Text>
            </View>

            <View style={styles.topActions}>
              <FluidPressable
                onPress={lockApp}
                style={[
                  styles.lockBtn,
                  { backgroundColor: 'rgba(255,255,255,0.85)', borderColor: colors.border },
                ]}>
                <Ionicons name="lock-closed-outline" size={15} color={colors.text} />
                <Text style={[styles.lockBtnText, { color: colors.text }]}>{t.lock}</Text>
              </FluidPressable>

              <FluidPressable onPress={() => router.push('/loan/form')} style={styles.newLoanBtn}>
                <Ionicons name="add" size={17} color="#FFFFFF" />
                <Text style={styles.newLoanText}>{t.recordLoan}</Text>
              </FluidPressable>
            </View>
          </View>

          {/* Liquid Glass Ledger Card */}
          <GlassCard style={styles.ledgerCard}>
            <View style={styles.ledgerAccentBar} />
            <View style={styles.ledgerInner}>
              <View style={styles.ledgerTopRow}>
                <View>
                  <Text style={[styles.ledgerOverline, { color: Palette.primary }]}>
                    {t.totalReceivable}
                  </Text>
                  <Text style={[styles.ledgerAmount, { color: colors.text }]}>
                    {formatINR(totalToCollectPaise)}
                  </Text>
                </View>
                <View style={[styles.ledgerActivePill, { backgroundColor: Palette.emeraldLight }]}>
                  <View style={styles.ledgerActiveDot} />
                  <Text style={styles.ledgerActiveText}>{t.activeLoans(activeLoans.length)}</Text>
                </View>
              </View>

              <View style={styles.progressWrap}>
                <View style={[styles.progressTrack, { backgroundColor: colors.backgroundSelected }]}>
                  {collectedPct > 0 && (
                    <View
                      style={{
                        width: `${collectedPct}%`,
                        backgroundColor: '#16A34A',
                        height: '100%',
                      }}
                    />
                  )}
                  {dueSoonPct > 0 && (
                    <View
                      style={{
                        width: `${dueSoonPct}%`,
                        backgroundColor: '#D97706',
                        height: '100%',
                      }}
                    />
                  )}
                  {overduePct > 0 && (
                    <View
                      style={{
                        width: `${overduePct}%`,
                        backgroundColor: Palette.primary,
                        height: '100%',
                      }}
                    />
                  )}
                </View>
              </View>
            </View>

            <View
              style={[
                styles.ledgerFooter,
                { backgroundColor: 'rgba(250,247,242,0.75)', borderTopColor: colors.border },
              ]}>
              <Text style={[styles.legendItem, { color: colors.textSecondary }]}>
                {t.collected}{' '}
                <Text style={{ color: Palette.emerald, fontWeight: '800' }}>
                  {formatINR(totalCollectedPaise)}
                </Text>
              </Text>
              <Text style={[styles.legendItem, { color: colors.textSecondary }]}>
                {t.principal}{' '}
                <Text style={{ color: colors.text, fontWeight: '800' }}>
                  {formatINR(unpaidPrincipalTotalPaise)}
                </Text>
              </Text>
              <Text style={[styles.legendItem, { color: colors.textSecondary }]}>
                {t.interest}{' '}
                <Text style={{ color: Palette.primary, fontWeight: '800' }}>
                  {formatINR(unpaidInterestTotalPaise)}
                </Text>
              </Text>
            </View>
          </GlassCard>

          {/* 4 Metric Tiles */}
          <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
            <View style={styles.kpiRowPair}>
              <GlassCard style={styles.kpiCard}>
                <View style={styles.kpiHead}>
                  <View style={[styles.kpiDot, { backgroundColor: Palette.amber }]} />
                  <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                    {t.dueThisWeek}
                  </Text>
                </View>
                <Text style={[styles.kpiVal, { color: colors.text }]}>
                  {formatINR(dueThisWeekPaise)}
                </Text>
                <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                  {t.loansUpcoming(dueSoonCount)}
                </Text>
              </GlassCard>

              <GlassCard style={styles.kpiCard}>
                <View style={styles.kpiHead}>
                  <View style={[styles.kpiDot, { backgroundColor: Palette.primary }]} />
                  <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                    {t.overdue}
                  </Text>
                </View>
                <Text style={[styles.kpiVal, { color: Palette.primary }]}>
                  {formatINR(overduePaise)}
                </Text>
                <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                  {t.loansPastDue(overdueCount)}
                </Text>
              </GlassCard>
            </View>

            <View style={styles.kpiRowPair}>
              <GlassCard style={styles.kpiCard}>
                <View style={styles.kpiHead}>
                  <View style={[styles.kpiDot, { backgroundColor: Palette.emerald }]} />
                  <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                    {t.collected}
                  </Text>
                </View>
                <Text style={[styles.kpiVal, { color: Palette.emerald }]}>
                  {formatINR(totalCollectedPaise)}
                </Text>
                <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                  {t.ofTotalBook(collectedPct)}
                </Text>
              </GlassCard>

              <GlassCard style={styles.kpiCard}>
                <View style={styles.kpiHead}>
                  <View style={[styles.kpiDot, { backgroundColor: Palette.charcoal }]} />
                  <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>
                    {t.interestAccrued}
                  </Text>
                </View>
                <Text style={[styles.kpiVal, { color: colors.text }]}>
                  {formatINR(unpaidInterestTotalPaise)}
                </Text>
                <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                  {t.simpleMonthlyRate}
                </Text>
              </GlassCard>
            </View>
          </View>

          {/* Two-Column Main Workspace */}
          <View style={[styles.bentoGrid, isWide && styles.bentoGridWide]}>
            <View style={[styles.mainCol, isWide && { flex: 1.65 }]}>
              <GlassCard style={styles.panel}>
                <View style={styles.panelHeader}>
                  <Text style={[styles.panelTitle, { color: colors.text }]}>
                    {t.whoOwesYou(prioritizedLoans.length)}
                  </Text>
                  <View style={[styles.segmented, { backgroundColor: colors.background }]}>
                    {(
                      [
                        { key: 'all', label: t.filterAll },
                        { key: 'overdue', label: t.filterOverdue },
                        { key: 'due_soon', label: t.filterDueSoon },
                      ] as { key: FilterTab; label: string }[]
                    ).map((tab) => {
                      const active = filter === tab.key;
                      return (
                        <Pressable
                          key={tab.key}
                          onPress={() => setFilter(tab.key)}
                          style={[
                            styles.segTab,
                            active && {
                              backgroundColor: colors.backgroundElement,
                              borderColor: colors.border,
                              borderWidth: 1,
                            },
                          ]}>
                          <Text
                            style={{
                              color: active ? colors.text : colors.textSecondary,
                              fontSize: 12,
                              fontWeight: active ? '700' : '600',
                            }}>
                            {tab.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                {prioritizedLoans.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>
                      {borrowers.length === 0 ? t.ledgerReady : t.noLoansInView}
                    </Text>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                      {borrowers.length === 0 ? t.startAddingBorrower : t.tapRecordLoan}
                    </Text>
                    {borrowers.length === 0 && (
                      <FluidPressable
                        onPress={() => router.push('/(tabs)/borrowers')}
                        style={styles.emptyCta}>
                        <Text style={styles.emptyCtaText}>{t.addFirstBorrower}</Text>
                      </FluidPressable>
                    )}
                  </View>
                ) : (
                  prioritizedLoans.map(({ loan, borrower, summary }) => {
                    const toneBg = summary.isOverdue
                      ? '#FEE2E2'
                      : summary.isDueThisWeek
                        ? '#FEF3C7'
                        : '#DCFCE7';
                    const toneText = summary.isOverdue
                      ? '#991B1B'
                      : summary.isDueThisWeek
                        ? '#92400E'
                        : '#166534';
                    const dueLabel = summary.isOverdue
                      ? `${Math.abs(summary.daysUntilDue)}d overdue`
                      : summary.daysUntilDue === 0
                        ? 'Due today'
                        : `In ${summary.daysUntilDue}d`;
                    const dueTimeLabel = loan.currentDueTime || loan.dueTime || '09:00 AM';

                    return (
                      <FluidPressable
                        key={loan.id}
                        scaleTo={0.985}
                        onPress={() => router.push(`/loan/${loan.id}`)}
                        style={[styles.loanRow, { borderTopColor: colors.border }]}>
                        <View style={[styles.monogram, { backgroundColor: toneBg }]}>
                          <Text style={[styles.monogramText, { color: toneText }]}>
                            {getInitials(borrower?.name ?? 'UK')}
                          </Text>
                        </View>

                        <View style={{ flex: 1, gap: 2 }}>
                          <View style={styles.nameLine}>
                            <Text style={[styles.borrowerName, { color: colors.text }]}>
                              {borrower?.name ?? 'Unknown'}
                            </Text>
                            <Text style={[styles.statusInline, { color: toneText }]}>
                              · {dueLabel}
                            </Text>
                          </View>
                          <Text style={[styles.loanMeta, { color: colors.textSecondary }]}>
                            {summary.effectiveDueOn} · {dueTimeLabel}
                          </Text>
                          <Text style={[styles.loanSplit, { color: colors.textSecondary }]}>
                            {t.principal} {formatINR(summary.unpaidPrincipalPaise)} · {t.interest}{' '}
                            {formatINR(summary.unpaidInterestPaise)}
                          </Text>
                        </View>

                        <View style={{ alignItems: 'flex-end', gap: 6 }}>
                          <Text style={[styles.loanAmount, { color: colors.text }]}>
                            {formatINR(summary.totalDuePaise)}
                          </Text>
                          <FluidPressable
                            onPress={() =>
                              router.push({ pathname: '/loan/payment', params: { loanId: loan.id } })
                            }
                            style={[
                              styles.payQuickBtn,
                              { borderColor: colors.border, backgroundColor: colors.background },
                            ]}>
                            <Text style={[styles.payQuickText, { color: colors.text }]}>
                              {t.recordPay}
                            </Text>
                          </FluidPressable>
                        </View>
                      </FluidPressable>
                    );
                  })
                )}
              </GlassCard>
            </View>

            <View style={[styles.sideCol, isWide && { flex: 1 }]}>
              <GlassCard style={styles.panel}>
                <Text style={[styles.panelTitle, { color: colors.text }]}>
                  {t.nextReminders}
                </Text>
                {upcomingReminders.length === 0 ? (
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {t.noPendingReminders}
                  </Text>
                ) : (
                  upcomingReminders.map(({ loan, borrower, summary }) => (
                    <FluidPressable
                      key={`rem_${loan.id}`}
                      scaleTo={0.985}
                      onPress={() => router.push(`/loan/${loan.id}`)}
                      style={[styles.remRow, { borderTopColor: colors.border }]}>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.remName, { color: colors.text }]}>
                          {borrower?.name ?? 'Borrower'}
                        </Text>
                        <Text style={[styles.remTime, { color: colors.textSecondary }]}>
                          {summary.effectiveDueOn} · {loan.currentDueTime || loan.dueTime || '09:00 AM'}
                        </Text>
                      </View>
                      <Text style={[styles.remAmt, { color: colors.text }]}>
                        {formatINR(summary.totalDuePaise)}
                      </Text>
                    </FluidPressable>
                  ))
                )}
              </GlassCard>

              <GlassCard style={styles.panel}>
                <Text style={[styles.panelTitle, { color: colors.text }]}>
                  {t.recentEntries}
                </Text>
                {recentEvents.length === 0 ? (
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {t.noEntriesYet}
                  </Text>
                ) : (
                  recentEvents.map((ev) => {
                    const loan = loanMap.get(ev.loanId);
                    const borrower = loan ? borrowerMap.get(loan.borrowerId) : undefined;
                    const dotColor =
                      ev.type === 'payment'
                        ? Palette.emerald
                        : ev.type === 'delay'
                          ? Palette.amber
                          : Palette.primary;
                    return (
                      <View
                        key={ev.id}
                        style={[styles.activityRow, { borderTopColor: colors.border }]}>
                        <View style={[styles.activityDot, { backgroundColor: dotColor }]} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.activityTitle, { color: colors.text }]}>
                            {borrower?.name ?? 'Loan'} · {ev.type}
                          </Text>
                          <Text style={[styles.activitySub, { color: colors.textSecondary }]}>
                            {ev.type === 'payment'
                              ? `${formatINR(ev.amountPaise ?? 0)} via ${ev.mode?.toUpperCase()}`
                              : ev.type === 'delay'
                                ? `Moved to ${ev.newDueOn}`
                                : ev.note || 'Updated'}
                          </Text>
                        </View>
                        <Text style={[styles.activityDate, { color: colors.textSecondary }]}>
                          {ev.createdAt.slice(5, 10)}
                        </Text>
                      </View>
                    );
                  })
                )}
              </GlassCard>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 100 },
  pageShell: { width: '100%', maxWidth: 1120, alignSelf: 'center', gap: 16 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  greeting: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  greetingSub: { fontSize: 13, marginTop: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
  },
  lockBtnText: { fontSize: 13, fontWeight: '600' },
  newLoanBtn: {
    backgroundColor: Palette.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 11,
  },
  newLoanText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  ledgerCard: { overflow: 'hidden' },
  ledgerAccentBar: { height: 4, backgroundColor: Palette.primary },
  ledgerInner: { padding: 20, gap: 14 },
  ledgerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  ledgerOverline: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  ledgerAmount: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
  ledgerActivePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  ledgerActiveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#15803D' },
  ledgerActiveText: { color: '#166534', fontSize: 12, fontWeight: '700' },
  progressWrap: { gap: 4 },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  ledgerFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  legendItem: { fontSize: 12, fontWeight: '600' },
  kpiGrid: { gap: 10 },
  kpiGridWide: { flexDirection: 'row', gap: 12 },
  kpiRowPair: { flex: 1, flexDirection: 'row', gap: 10 },
  kpiCard: { flex: 1, padding: 14, gap: 4 },
  kpiHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kpiDot: { width: 7, height: 7, borderRadius: 4 },
  kpiLabel: { fontSize: 12, fontWeight: '600' },
  kpiVal: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  kpiFoot: { fontSize: 11 },
  bentoGrid: { gap: 16 },
  bentoGridWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  mainCol: { gap: 16 },
  sideCol: { gap: 16 },
  panel: { padding: 18, gap: 12 },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  panelTitle: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    gap: 2,
  },
  segTab: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  loanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  monogram: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monogramText: { fontSize: 13, fontWeight: '800' },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  borrowerName: { fontSize: 15, fontWeight: '700' },
  statusInline: { fontSize: 12, fontWeight: '700' },
  loanMeta: { fontSize: 12 },
  loanSplit: { fontSize: 11 },
  loanAmount: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  payQuickBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
  },
  payQuickText: { fontSize: 11, fontWeight: '700' },
  emptyBox: { paddingVertical: 24, alignItems: 'center', gap: 8 },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptyText: { fontSize: 13, textAlign: 'center' },
  emptyCta: {
    marginTop: 4,
    backgroundColor: Palette.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyCtaText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
  },
  remName: { fontSize: 14, fontWeight: '700' },
  remTime: { fontSize: 12, marginTop: 1 },
  remAmt: { fontSize: 14, fontWeight: '800', fontVariant: ['tabular-nums'] },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  activityDot: { width: 7, height: 7, borderRadius: 4 },
  activityTitle: { fontSize: 13, fontWeight: '600', textTransform: 'capitalize' },
  activitySub: { fontSize: 12, marginTop: 1 },
  activityDate: { fontSize: 11, fontVariant: ['tabular-nums'] },
});
