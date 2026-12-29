/// <reference types="jest" />
import {
  allocatePayment,
  calculateSimpleInterestPaise,
  computeLoanSummary,
  diffDays,
  formatINR,
  rupeesToPaise,
} from '@/domain/loanMath';
import type { Loan, LoanEvent } from '@/types/khata';

describe('loanMath money helpers', () => {
  it('converts rupees to whole paise accurately', () => {
    expect(rupeesToPaise('2500')).toBe(250000);
    expect(rupeesToPaise('2,500.50')).toBe(250050);
    expect(rupeesToPaise('0')).toBe(0);
    expect(rupeesToPaise('-100')).toBeNull();
    expect(rupeesToPaise('abc')).toBeNull();
    expect(rupeesToPaise('10.123')).toBeNull();
  });

  it('formats paise in Indian Rupee notation', () => {
    expect(formatINR(2500000)).toBe('₹25,000');
    expect(formatINR(2558333)).toBe('₹25,583.33');
    expect(formatINR(-50000)).toBe('-₹500');
  });

  it('calculates simple interest using principal * rate * days / 30', () => {
    // ₹10,000 (1,000,000 paise) at 2%/month for 30 days = ₹200 (20,000 paise)
    expect(calculateSimpleInterestPaise(1000000, 2, 30)).toBe(20000);
    // ₹25,000 at 2%/month for 35 days = 25000 * 0.02 * 35 / 30 = ₹583.33 (58,333 paise)
    expect(calculateSimpleInterestPaise(2500000, 2, 35)).toBe(58333);
    // Interest-free or zero days
    expect(calculateSimpleInterestPaise(1000000, 0, 30)).toBe(0);
    expect(calculateSimpleInterestPaise(1000000, 2, 0)).toBe(0);
  });

  it('allocates payments to interest first, then principal', () => {
    // ₹500 unpaid interest, ₹10,000 unpaid principal, payment ₹2,000
    expect(allocatePayment(200000, 50000, 1000000)).toEqual({
      interestPaidPaise: 50000,
      principalPaidPaise: 150000,
    });

    // Payment smaller than unpaid interest
    expect(allocatePayment(30000, 50000, 1000000)).toEqual({
      interestPaidPaise: 30000,
      principalPaidPaise: 0,
    });
  });

  it('computes loan summary with payments, waivers, and overdue status', () => {
    const loan: Loan = {
      id: 'l_test',
      borrowerId: 'b1',
      principalPaise: 1000000, // ₹10,000
      givenOn: '2026-11-01',
      dueOn: '2026-12-01',
      currentDueOn: '2026-12-01',
      monthlyRate: 3, // 3%/month
      repaymentType: 'one_time',
      status: 'active',
      notes: '',
      createdAt: '2026-11-01',
    };

    const events: LoanEvent[] = [
      {
        id: 'e1',
        loanId: 'l_test',
        type: 'payment',
        amountPaise: 230000, // ₹2,300
        interestPaidPaise: 30000, // ₹300
        principalPaidPaise: 200000, // ₹2,000
        mode: 'upi',
        createdAt: '2026-12-01T10:00:00Z',
      },
      {
        id: 'e2',
        loanId: 'l_test',
        type: 'waiver',
        amountPaise: 10000, // ₹100 waived
        note: 'Goodwill waiver',
        createdAt: '2026-12-05T10:00:00Z',
      },
    ];

    // Reference date: 2026-12-11 -> 40 days elapsed, 10 days overdue
    const summary = computeLoanSummary(loan, events, '2026-12-11');
    expect(diffDays('2026-11-01', '2026-12-11')).toBe(40);
    expect(summary.unpaidPrincipalPaise).toBe(800000); // ₹8,000 left
    // Accrued on ₹8,000 for 40 days at 3%/mo = 8000 * 0.03 * 40 / 30 = ₹320 (32,000 paise)
    expect(summary.accruedInterestPaise).toBe(32000);
    // Unpaid interest = 32,000 - 30,000 (paid) - 10,000 (waived) = 0
    expect(summary.unpaidInterestPaise).toBe(0);
    expect(summary.totalDuePaise).toBe(800000);
    expect(summary.isOverdue).toBe(true);
    expect(summary.daysUntilDue).toBe(-10);
  });
});
