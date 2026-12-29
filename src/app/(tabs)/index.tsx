import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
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

import { AVATAR_COLORS, Colors, Gradients, Palette } from '@/constants/theme';
import { useKhata } from '@/data/khataStore';
import { formatINR } from '@/domain/loanMath';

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
  const isWide = width >= 900;

  const { lenderName, borrowers, loans, events, settings, getLoanSummary, lockApp } = useKhata();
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

  const onTimeRatio =
    totalToCollectPaise > 0
      ? Math.max(8, Math.round(((totalToCollectPaise - overduePaise) / totalToCollectPaise) * 100))
      : 100;

  const recentEvents = [...events]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>
      <View style={styles.pageShell}>
        {/* Top Header Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Namaste, {lenderName}
            </Text>
            <Text style={[styles.greetingSub, { color: colors.textSecondary }]}>
              Daily reminder at {settings.reminderTime} · {borrowers.length} borrowers
            </Text>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={lockApp}
              style={[
                styles.lockBtn,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Ionicons name="lock-closed-outline" size={16} color={colors.text} />
              <Text style={[styles.lockBtnText, { color: colors.text }]}>Lock</Text>
            </Pressable>

            <Pressable onPress={() => router.push('/loan/form')}>
              <LinearGradient
                colors={Gradients.cta}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.newLoanBtn}>
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <Text style={styles.newLoanText}>New Loan</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>

        {/* Rich Hero + 4-Metric KPI Grid */}
        <LinearGradient
          colors={Gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}>
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.kpiHeroLabel}>Total Receivable</Text>
              <Text style={styles.kpiHeroVal}>{formatINR(totalToCollectPaise)}</Text>
            </View>
            <View style={styles.heroPill}>
              <Text style={styles.heroPillText}>{activeLoans.length} Active Loans</Text>
            </View>
          </View>

          <View style={styles.heroSplitRow}>
            <View style={styles.heroSplitItem}>
              <Text style={styles.heroSplitLabel}>Unpaid Principal</Text>
              <Text style={styles.heroSplitVal}>{formatINR(unpaidPrincipalTotalPaise)}</Text>
            </View>
            <View style={styles.heroSplitDivider} />
            <View style={styles.heroSplitItem}>
              <Text style={styles.heroSplitLabel}>Accrued Interest</Text>
              <Text style={styles.heroSplitVal}>{formatINR(unpaidInterestTotalPaise)}</Text>
            </View>
            <View style={styles.heroSplitDivider} />
            <View style={styles.heroSplitItem}>
              <Text style={styles.heroSplitLabel}>Collected</Text>
              <Text style={styles.heroSplitVal}>{formatINR(totalCollectedPaise)}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={[styles.kpiGrid, isWide && styles.kpiGridWide]}>
          <View style={styles.kpiRowPair}>
            <View
              style={[
                styles.kpiCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.kpiIcon, { backgroundColor: Palette.amberLight }]}>
                <Ionicons name="time-outline" size={18} color={Palette.amber} />
              </View>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>Due This Week</Text>
              <Text style={[styles.kpiVal, { color: colors.text }]}>
                {formatINR(dueThisWeekPaise)}
              </Text>
              <Text style={[styles.kpiFoot, { color: Palette.amber }]}>
                {dueSoonCount} {dueSoonCount === 1 ? 'loan' : 'loans'} due soon
              </Text>
            </View>

            <View
              style={[
                styles.kpiCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.kpiIcon, { backgroundColor: Palette.coralLight }]}>
                <Ionicons name="alert-circle-outline" size={18} color={Palette.coral} />
              </View>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>Overdue</Text>
              <Text style={[styles.kpiVal, { color: Palette.coral }]}>
                {formatINR(overduePaise)}
              </Text>
              <Text style={[styles.kpiFoot, { color: Palette.coral }]}>
                {overdueCount} {overdueCount === 1 ? 'loan' : 'loans'} past due
              </Text>
            </View>
          </View>

          <View style={styles.kpiRowPair}>
            <View
              style={[
                styles.kpiCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.kpiIcon, { backgroundColor: Palette.emeraldLight }]}>
                <Ionicons name="checkmark-done-outline" size={18} color={Palette.emerald} />
              </View>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>Total Collected</Text>
              <Text style={[styles.kpiVal, { color: Palette.emerald }]}>
                {formatINR(totalCollectedPaise)}
              </Text>
              <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                Principal + interest
              </Text>
            </View>

            <View
              style={[
                styles.kpiCard,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={[styles.kpiIcon, { backgroundColor: Palette.oceanLight }]}>
                <Ionicons name="trending-up-outline" size={18} color={Palette.ocean} />
              </View>
              <Text style={[styles.kpiLabel, { color: colors.textSecondary }]}>Interest Due</Text>
              <Text style={[styles.kpiVal, { color: colors.text }]}>
                {formatINR(unpaidInterestTotalPaise)}
              </Text>
              <Text style={[styles.kpiFoot, { color: colors.textSecondary }]}>
                Simple monthly accrual
              </Text>
            </View>
          </View>
        </View>

        {/* Main Bento Grid */}
        <View style={[styles.bentoGrid, isWide && styles.bentoGridWide]}>
          {/* Left Column: Loans & Collections */}
          <View style={[styles.mainCol, isWide && { flex: 1.65 }]}>
            <View
              style={[
                styles.panel,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <View style={styles.panelHeader}>
                <Text style={[styles.panelTitle, { color: colors.text }]}>
                  Active Collections ({prioritizedLoans.length})
                </Text>
                <View style={styles.filterRow}>
                  {(
                    [
                      { key: 'all', label: 'All' },
                      { key: 'overdue', label: 'Overdue' },
                      { key: 'due_soon', label: 'Due Soon' },
                    ] as { key: FilterTab; label: string }[]
                  ).map((tab) => {
                    const active = filter === tab.key;
                    return (
                      <Pressable
                        key={tab.key}
                        onPress={() => setFilter(tab.key)}
                        style={[
                          styles.filterPill,
                          {
                            backgroundColor: active ? Palette.primary : colors.background,
                            borderColor: active ? Palette.primary : colors.border,
                          },
                        ]}>
                        <Text
                          style={{
                            color: active ? '#FFFFFF' : colors.textSecondary,
                            fontSize: 12,
                            fontWeight: '700',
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
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No loans in this view.
                  </Text>
                </View>
              ) : (
                prioritizedLoans.map(({ loan, borrower, summary }, idx) => {
                  const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
                  const badgeColor = summary.isOverdue
                    ? '#DC2626'
                    : summary.isDueThisWeek
                      ? '#D97706'
                      : '#15803D';
                  const badgeBg = summary.isOverdue
                    ? '#FEE2E2'
                    : summary.isDueThisWeek
                      ? '#FEF3C7'
                      : '#DCFCE7';
                  const dueLabel = summary.isOverdue
                    ? `Overdue ${Math.abs(summary.daysUntilDue)}d`
                    : summary.daysUntilDue === 0
                      ? 'Due today'
                      : `Due in ${summary.daysUntilDue}d`;
                  const dueTimeLabel = loan.currentDueTime || loan.dueTime || '09:00 AM';

                  return (
                    <Pressable
                      key={loan.id}
                      onPress={() => router.push(`/loan/${loan.id}`)}
                      style={[styles.loanRow, { borderTopColor: colors.border }]}>
                      <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
                        <Text style={styles.avatarText}>
                          {getInitials(borrower?.name ?? 'UK')}
                        </Text>
                      </View>

                      <View style={{ flex: 1, gap: 3 }}>
                        <View style={styles.nameLine}>
                          <Text style={[styles.borrowerName, { color: colors.text }]}>
                            {borrower?.name ?? 'Unknown'}
                          </Text>
                          <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                            <Text style={[styles.badgeText, { color: badgeColor }]}>
                              {dueLabel}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.loanMeta, { color: colors.textSecondary }]}>
                          Due {summary.effectiveDueOn} at {dueTimeLabel}
                        </Text>
                        <Text style={[styles.loanSplit, { color: colors.textSecondary }]}>
                          Prin {formatINR(summary.unpaidPrincipalPaise)} · Int{' '}
                          {formatINR(summary.unpaidInterestPaise)} ({loan.monthlyRate}%/mo)
                        </Text>
                      </View>

                      <View style={{ alignItems: 'flex-end', gap: 6 }}>
                        <Text style={[styles.loanAmount, { color: colors.text }]}>
                          {formatINR(summary.totalDuePaise)}
                        </Text>
                        <Pressable
                          onPress={() =>
                            router.push({ pathname: '/loan/payment', params: { loanId: loan.id } })
                          }
                          style={[styles.payQuickBtn, { backgroundColor: Palette.emeraldLight }]}>
                          <Text style={styles.payQuickText}>Pay</Text>
                        </Pressable>
                      </View>
                    </Pressable>
                  );
                })
              )}
            </View>
          </View>

          {/* Right Column: Portfolio Health & Recent Activity */}
          <View style={[styles.sideCol, isWide && { flex: 1 }]}>
            <View
              style={[
                styles.panel,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Text style={[styles.panelTitle, { color: colors.text }]}>Portfolio Health</Text>
              <View style={styles.healthRow}>
                <Text style={[styles.healthLabel, { color: colors.textSecondary }]}>
                  On-Time Ratio
                </Text>
                <Text style={[styles.healthPct, { color: Palette.emerald }]}>
                  {onTimeRatio}%
                </Text>
              </View>
              <View style={[styles.healthTrack, { backgroundColor: colors.background }]}>
                <LinearGradient
                  colors={Gradients.emerald}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.healthFill, { width: `${onTimeRatio}%` }]}
                />
              </View>
              <View style={[styles.healthMetaRow, { borderTopColor: colors.border }]}>
                <Text style={[styles.healthMetaLabel, { color: colors.textSecondary }]}>
                  Daily Alert Time
                </Text>
                <Text style={[styles.healthMetaVal, { color: colors.text }]}>
                  {settings.reminderTime}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.panel,
                { backgroundColor: colors.backgroundElement, borderColor: colors.border },
              ]}>
              <Text style={[styles.panelTitle, { color: colors.text }]}>Recent Activity</Text>
              {recentEvents.length === 0 ? (
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No recent events yet.
                </Text>
              ) : (
                recentEvents.map((ev) => {
                  const loan = loanMap.get(ev.loanId);
                  const borrower = loan ? borrowerMap.get(loan.borrowerId) : undefined;
                  return (
                    <View
                      key={ev.id}
                      style={[styles.activityRow, { borderTopColor: colors.border }]}>
                      <View
                        style={[
                          styles.activityDot,
                          {
                            backgroundColor:
                              ev.type === 'payment'
                                ? Palette.emerald
                                : ev.type === 'delay'
                                  ? Palette.amber
                                  : Palette.primary,
                          },
                        ]}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.activityTitle, { color: colors.text }]}>
                          {borrower?.name ?? 'Loan'} · {ev.type.toUpperCase()}
                        </Text>
                        <Text style={[styles.activitySub, { color: colors.textSecondary }]}>
                          {ev.type === 'payment'
                            ? `${formatINR(ev.amountPaise ?? 0)} via ${ev.mode?.toUpperCase()}`
                            : ev.type === 'delay'
                              ? `Moved to ${ev.newDueOn}`
                              : ev.note || 'Updated'}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 36 },
  pageShell: { width: '100%', maxWidth: 1120, alignSelf: 'center', gap: 16 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },
  greeting: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  greetingSub: { fontSize: 13, marginTop: 2 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  lockBtnText: { fontSize: 13, fontWeight: '700' },
  newLoanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  newLoanText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
  heroBanner: {
    borderRadius: 20,
    padding: 20,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  kpiHeroLabel: { color: '#FEE2E2', fontSize: 13, fontWeight: '700' },
  kpiHeroVal: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginTop: 2 },
  heroPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  heroPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroSplitRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.16)',
    borderRadius: 14,
    padding: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroSplitItem: { flex: 1, alignItems: 'center', gap: 2 },
  heroSplitLabel: { color: '#FECACA', fontSize: 11, fontWeight: '600' },
  heroSplitVal: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  heroSplitDivider: { width: 1, height: 26, backgroundColor: 'rgba(255,255,255,0.22)' },
  kpiGrid: { gap: 12 },
  kpiGridWide: { flexDirection: 'row', gap: 12 },
  kpiRowPair: { flex: 1, flexDirection: 'row', gap: 12 },
  kpiCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, gap: 4 },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2,
  },
  kpiLabel: { fontSize: 12, fontWeight: '700' },
  kpiVal: { fontSize: 19, fontWeight: '800' },
  kpiFoot: { fontSize: 11, fontWeight: '600' },
  bentoGrid: { gap: 16 },
  bentoGridWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  mainCol: { gap: 16 },
  sideCol: { gap: 16 },
  panel: { borderRadius: 18, borderWidth: 1, padding: 18, gap: 12 },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  panelTitle: { fontSize: 16, fontWeight: '800' },
  filterRow: { flexDirection: 'row', gap: 6 },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  loanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  borrowerName: { fontSize: 15, fontWeight: '700' },
  loanMeta: { fontSize: 12, fontWeight: '600' },
  loanSplit: { fontSize: 11 },
  loanAmount: { fontSize: 15, fontWeight: '800' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  badgeText: { fontSize: 10, fontWeight: '800' },
  payQuickBtn: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  payQuickText: { color: Palette.emerald, fontSize: 11, fontWeight: '800' },
  emptyBox: { paddingVertical: 20, alignItems: 'center' },
  emptyText: { fontSize: 13 },
  healthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  healthLabel: { fontSize: 13, fontWeight: '600' },
  healthPct: { fontSize: 15, fontWeight: '800' },
  healthTrack: { height: 8, borderRadius: 999, overflow: 'hidden' },
  healthFill: { height: '100%', borderRadius: 999 },
  healthMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  healthMetaLabel: { fontSize: 13 },
  healthMetaVal: { fontSize: 14, fontWeight: '800' },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  activityDot: { width: 8, height: 8, borderRadius: 4 },
  activityTitle: { fontSize: 13, fontWeight: '700' },
  activitySub: { fontSize: 12, marginTop: 1 },
});
