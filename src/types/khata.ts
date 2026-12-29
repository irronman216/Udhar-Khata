export type LoanStatus = 'active' | 'overdue' | 'paid';

export type RepaymentType = 'one_time' | 'instalments';

export type PaymentMode = 'cash' | 'upi' | 'bank';

export type LoanEventType = 'payment' | 'delay' | 'waiver' | 'edit';

export type AppLanguage = 'en' | 'hi' | 'gu';

export interface Borrower {
  id: string;
  name: string;
  phone: string;
  notes: string;
  createdAt: string;
}

export interface Loan {
  id: string;
  borrowerId: string;
  principalPaise: number;
  givenOn: string; // YYYY-MM-DD
  dueOn: string; // YYYY-MM-DD (original due date, never erased)
  dueTime?: string; // e.g. "09:00 AM"
  currentDueOn: string; // YYYY-MM-DD (latest promised date)
  currentDueTime?: string; // e.g. "09:00 AM"
  monthlyRate: number; // e.g. 2 means 2% per month; 0 means interest-free
  repaymentType: RepaymentType;
  status: LoanStatus;
  notes: string;
  createdAt: string;
}

export interface LoanEvent {
  id: string;
  loanId: string;
  type: LoanEventType;
  amountPaise?: number;
  interestPaidPaise?: number;
  principalPaidPaise?: number;
  mode?: PaymentMode;
  oldDueOn?: string;
  newDueOn?: string;
  reason?: string;
  genuine?: boolean;
  note?: string;
  createdAt: string;
}

export interface AppSettings {
  reminderTime: string; // e.g. "09:00 AM"
  language: AppLanguage;
  appLockEnabled: boolean;
  lastBackupAt: string | null;
}

export interface LoanSummary {
  principalPaidPaise: number;
  interestPaidPaise: number;
  interestWaivedPaise: number;
  unpaidPrincipalPaise: number;
  accruedInterestPaise: number;
  unpaidInterestPaise: number;
  totalDuePaise: number;
  effectiveDueOn: string;
  daysElapsed: number;
  daysUntilDue: number;
  isOverdue: boolean;
  isDueThisWeek: boolean;
  isPaid: boolean;
}
