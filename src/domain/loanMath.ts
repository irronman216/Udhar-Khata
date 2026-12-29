import type { Loan, LoanEvent, LoanSummary } from '@/types/khata';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Parses a YYYY-MM-DD string into a UTC midnight timestamp (ms)
 * so day-difference math is immune to local DST shifts.
 */
export function parseIsoDateUtc(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function diffDays(fromDate: string, toDate: string): number {
  return Math.round((parseIsoDateUtc(toDate) - parseIsoDateUtc(fromDate)) / MS_PER_DAY);
}

/**
 * Formats whole paise as Indian Rupees (e.g. ₹12,500 or ₹12,500.50).
 */
export function formatINR(paise: number): string {
  const negative = paise < 0;
  const absPaise = Math.abs(Math.round(paise));
  const rupees = Math.floor(absPaise / 100);
  const remPaise = absPaise % 100;

  const formattedRupees = rupees.toLocaleString('en-IN');
  const suffix = remPaise > 0 ? `.${String(remPaise).padStart(2, '0')}` : '';
  return `${negative ? '-' : ''}₹${formattedRupees}${suffix}`;
}

/**
 * Converts a rupee string (e.g. "2500" or "2500.50") into whole paise.
 * Returns null if invalid or negative.
 */
export function rupeesToPaise(input: string): number | null {
  const cleaned = input.replace(/,/g, '').trim();
  if (!cleaned || !/^\d+(\.\d{1,2})?$/.test(cleaned)) {
    return null;
  }
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100);
}

/**
 * Simple interest in whole paise:
 * principal * (monthlyRate / 100) * days / 30
 */
export function calculateSimpleInterestPaise(
  principalPaise: number,
  monthlyRate: number,
  days: number
): number {
  if (principalPaise <= 0 || monthlyRate <= 0 || days <= 0) {
    return 0;
  }
  return Math.round((principalPaise * (monthlyRate / 100) * days) / 30);
}

/**
 * Computes full balance, interest, and status summary for a loan
 * from its immutable event history.
 */
export function computeLoanSummary(
  loan: Loan,
  events: LoanEvent[],
  referenceDate: string = todayIsoDate()
): LoanSummary {
  let principalPaidPaise = 0;
  let interestPaidPaise = 0;
  let interestWaivedPaise = 0;

  for (const ev of events) {
    if (ev.type === 'payment') {
      interestPaidPaise += ev.interestPaidPaise ?? 0;
      principalPaidPaise += ev.principalPaidPaise ?? 0;
    } else if (ev.type === 'waiver') {
      interestWaivedPaise += ev.amountPaise ?? 0;
    }
  }

  const unpaidPrincipalPaise = Math.max(0, loan.principalPaise - principalPaidPaise);
  const daysElapsed = Math.max(0, diffDays(loan.givenOn, referenceDate));

  // Simple interest calculated on the unpaid principal
  const accruedInterestPaise = calculateSimpleInterestPaise(
    unpaidPrincipalPaise,
    loan.monthlyRate,
    daysElapsed
  );

  const unpaidInterestPaise = Math.max(
    0,
    accruedInterestPaise - interestPaidPaise - interestWaivedPaise
  );

  const totalDuePaise = unpaidPrincipalPaise + unpaidInterestPaise;
  const isPaid = loan.status === 'paid' || totalDuePaise === 0;

  const effectiveDueOn = loan.currentDueOn || loan.dueOn;
  const daysUntilDue = diffDays(referenceDate, effectiveDueOn);

  const isOverdue = !isPaid && daysUntilDue < 0;
  const isDueThisWeek = !isPaid && daysUntilDue >= 0 && daysUntilDue <= 7;

  return {
    principalPaidPaise,
    interestPaidPaise,
    interestWaivedPaise,
    unpaidPrincipalPaise,
    accruedInterestPaise,
    unpaidInterestPaise,
    totalDuePaise,
    effectiveDueOn,
    daysElapsed,
    daysUntilDue,
    isOverdue,
    isDueThisWeek,
    isPaid,
  };
}

/**
 * Splits a payment into interest first, then principal.
 */
export function allocatePayment(
  paymentPaise: number,
  unpaidInterestPaise: number,
  unpaidPrincipalPaise: number
): { interestPaidPaise: number; principalPaidPaise: number } {
  const interestPaidPaise = Math.min(paymentPaise, unpaidInterestPaise);
  const remaining = Math.max(0, paymentPaise - interestPaidPaise);
  const principalPaidPaise = Math.min(remaining, unpaidPrincipalPaise);
  return { interestPaidPaise, principalPaidPaise };
}
