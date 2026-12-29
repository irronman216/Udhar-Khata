import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { allocatePayment, computeLoanSummary, todayIsoDate } from '@/domain/loanMath';
import { cancelLoanReminders, syncLoanReminders } from '@/services/notifications';
import type {
  AppSettings,
  Borrower,
  Loan,
  LoanEvent,
  LoanSummary,
  PaymentMode,
  RepaymentType,
} from '@/types/khata';

interface AddBorrowerInput {
  name: string;
  phone: string;
  notes: string;
}

interface SaveLoanInput {
  borrowerId: string;
  principalPaise: number;
  givenOn: string;
  dueOn: string;
  dueTime?: string;
  monthlyRate: number;
  repaymentType: RepaymentType;
  notes: string;
}

interface RecordPaymentInput {
  amountPaise: number;
  date: string;
  mode: PaymentMode;
  note: string;
}

interface RecordDelayInput {
  newDueOn: string;
  newDueTime?: string;
  reason: string;
  genuine: boolean;
}

interface RecordWaiverInput {
  amountPaise: number;
  note: string;
}

interface KhataContextValue {
  hasSeenLanding: boolean;
  isAuthenticated: boolean;
  isUnlocked: boolean;
  lenderName: string;
  userEmail: string;
  borrowers: Borrower[];
  loans: Loan[];
  events: LoanEvent[];
  settings: AppSettings;
  getLoanSummary: (loan: Loan) => LoanSummary;
  getBorrowerEvents: (loanId: string) => LoanEvent[];
  completeLanding: () => void;
  signInWithCredentials: (identifier: string, password: string) => void;
  setLenderName: (name: string) => void;
  unlockMock: () => void;
  lockApp: () => void;
  signOutMock: () => void;
  resetFlowMock: () => void;
  addBorrower: (input: AddBorrowerInput) => Borrower;
  addLoan: (input: SaveLoanInput) => Loan;
  updateLoan: (loanId: string, input: SaveLoanInput) => void;
  recordPayment: (loanId: string, input: RecordPaymentInput) => void;
  recordDelay: (loanId: string, input: RecordDelayInput) => void;
  recordWaiver: (loanId: string, input: RecordWaiverInput) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
}

const globalForKhata = globalThis as typeof globalThis & {
  __khataContext?: React.Context<KhataContextValue | null>;
};

const KhataContext =
  globalForKhata.__khataContext ??
  (globalForKhata.__khataContext = createContext<KhataContextValue | null>(null));

function addDaysIso(baseIso: string, deltaDays: number): string {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

const TODAY = todayIsoDate();

const INITIAL_BORROWERS: Borrower[] = [
  {
    id: 'b1',
    name: 'Ramesh Patel',
    phone: '98250 11223',
    notes: 'Hardware shop owner, prefers UPI',
    createdAt: addDaysIso(TODAY, -45),
  },
  {
    id: 'b2',
    name: 'Suresh Shah',
    phone: '98791 44556',
    notes: 'Textile market, pays in instalments',
    createdAt: addDaysIso(TODAY, -30),
  },
  {
    id: 'b3',
    name: 'Maheshbhai Joshi',
    phone: '94260 77889',
    notes: 'Neighbour, interest-free friendly loan',
    createdAt: addDaysIso(TODAY, -20),
  },
];

const INITIAL_LOANS: Loan[] = [
  {
    id: 'l1',
    borrowerId: 'b1',
    principalPaise: 2500000, // ₹25,000
    givenOn: addDaysIso(TODAY, -35),
    dueOn: addDaysIso(TODAY, -5),
    dueTime: '09:00 AM',
    currentDueOn: addDaysIso(TODAY, -2),
    currentDueTime: '11:00 AM',
    monthlyRate: 2, // 2% per month
    repaymentType: 'one_time',
    status: 'overdue',
    notes: 'Shop stock purchase',
    createdAt: addDaysIso(TODAY, -35),
  },
  {
    id: 'l2',
    borrowerId: 'b2',
    principalPaise: 5000000, // ₹50,000
    givenOn: addDaysIso(TODAY, -25),
    dueOn: addDaysIso(TODAY, 3),
    dueTime: '10:30 AM',
    currentDueOn: addDaysIso(TODAY, 3),
    currentDueTime: '10:30 AM',
    monthlyRate: 1.5,
    repaymentType: 'instalments',
    status: 'active',
    notes: '2 instalments agreed',
    createdAt: addDaysIso(TODAY, -25),
  },
  {
    id: 'l3',
    borrowerId: 'b3',
    principalPaise: 1000000, // ₹10,000
    givenOn: addDaysIso(TODAY, -15),
    dueOn: addDaysIso(TODAY, 15),
    dueTime: '06:00 PM',
    currentDueOn: addDaysIso(TODAY, 15),
    currentDueTime: '06:00 PM',
    monthlyRate: 0,
    repaymentType: 'one_time',
    status: 'active',
    notes: 'Medical emergency',
    createdAt: addDaysIso(TODAY, -15),
  },
];

const INITIAL_EVENTS: LoanEvent[] = [
  {
    id: 'e1',
    loanId: 'l1',
    type: 'delay',
    oldDueOn: addDaysIso(TODAY, -5),
    newDueOn: addDaysIso(TODAY, -2),
    reason: 'Waiting for wholesale customer payment',
    genuine: true,
    createdAt: `${addDaysIso(TODAY, -5)}T10:30:00Z`,
  },
  {
    id: 'e2',
    loanId: 'l2',
    type: 'payment',
    amountPaise: 1500000, // ₹15,000
    interestPaidPaise: 50000, // ₹500
    principalPaidPaise: 1450000, // ₹14,500
    mode: 'upi',
    note: 'First instalment received',
    createdAt: `${addDaysIso(TODAY, -10)}T16:15:00Z`,
  },
];

const STORAGE_KEY = '@udhaar_khata_state_v1';

export function KhataProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [hasSeenLanding, setHasSeenLanding] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [lenderName, setLenderName] = useState('Demo');
  const [userEmail, setUserEmail] = useState('demo@udhaarkhata.app');
  const [borrowers, setBorrowers] = useState<Borrower[]>(INITIAL_BORROWERS);
  const [loans, setLoans] = useState<Loan[]>(INITIAL_LOANS);
  const [events, setEvents] = useState<LoanEvent[]>(INITIAL_EVENTS);
  const [settings, setSettings] = useState<AppSettings>({
    reminderTime: '09:00 AM',
    language: 'en',
    appLockEnabled: true,
    lastBackupAt: `${TODAY}T08:00:00Z`,
  });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active || !raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.hasSeenLanding === 'boolean') setHasSeenLanding(parsed.hasSeenLanding);
        if (typeof parsed.isAuthenticated === 'boolean') setIsAuthenticated(parsed.isAuthenticated);
        if (typeof parsed.lenderName === 'string') setLenderName(parsed.lenderName);
        if (typeof parsed.userEmail === 'string') setUserEmail(parsed.userEmail);
        if (Array.isArray(parsed.borrowers)) setBorrowers(parsed.borrowers);
        if (Array.isArray(parsed.loans)) setLoans(parsed.loans);
        if (Array.isArray(parsed.events)) setEvents(parsed.events);
        if (parsed.settings) setSettings(parsed.settings);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        hasSeenLanding,
        isAuthenticated,
        lenderName,
        userEmail,
        borrowers,
        loans,
        events,
        settings,
      })
    ).catch(() => {});
  }, [
    hydrated,
    hasSeenLanding,
    isAuthenticated,
    lenderName,
    userEmail,
    borrowers,
    loans,
    events,
    settings,
  ]);

  const value = useMemo<KhataContextValue>(() => {
    const getBorrowerEvents = (loanId: string) =>
      events
        .filter((e) => e.loanId === loanId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const getLoanSummary = (loan: Loan) => {
      const loanEvents = events.filter((e) => e.loanId === loan.id);
      return computeLoanSummary(loan, loanEvents);
    };

    return {
      hasSeenLanding,
      isAuthenticated,
      isUnlocked,
      lenderName,
      userEmail,
      borrowers,
      loans,
      events,
      settings,
      getLoanSummary,
      getBorrowerEvents,
      completeLanding: () => setHasSeenLanding(true),
      signInWithCredentials: (identifier: string, _password: string) => {
        if (identifier.trim()) setUserEmail(identifier.trim());
        setHasSeenLanding(true);
        setIsAuthenticated(true);
        setIsUnlocked(true);
      },
      setLenderName: (name: string) => setLenderName(name),
      unlockMock: () => setIsUnlocked(true),
      lockApp: () => setIsUnlocked(false),
      signOutMock: () => {
        setIsAuthenticated(false);
        setIsUnlocked(false);
      },
      resetFlowMock: () => {
        setHasSeenLanding(false);
        setIsAuthenticated(false);
        setIsUnlocked(true);
      },
      addBorrower: (input) => {
        const created: Borrower = {
          id: `b_${Date.now()}`,
          name: input.name.trim(),
          phone: input.phone.trim(),
          notes: input.notes.trim(),
          createdAt: todayIsoDate(),
        };
        setBorrowers((prev) => [created, ...prev]);
        return created;
      },
      addLoan: (input) => {
        const created: Loan = {
          id: `l_${Date.now()}`,
          borrowerId: input.borrowerId,
          principalPaise: input.principalPaise,
          givenOn: input.givenOn,
          dueOn: input.dueOn,
          dueTime: input.dueTime || '09:00 AM',
          currentDueOn: input.dueOn,
          currentDueTime: input.dueTime || '09:00 AM',
          monthlyRate: input.monthlyRate,
          repaymentType: input.repaymentType,
          status: input.dueOn < todayIsoDate() ? 'overdue' : 'active',
          notes: input.notes.trim(),
          createdAt: todayIsoDate(),
        };
        setLoans((prev) => [created, ...prev]);
        const bName = borrowers.find((b) => b.id === input.borrowerId)?.name ?? 'Borrower';
        void syncLoanReminders(created, bName, created.principalPaise);
        return created;
      },
      updateLoan: (loanId, input) => {
        setLoans((prev) =>
          prev.map((l) =>
            l.id === loanId
              ? {
                  ...l,
                  borrowerId: input.borrowerId,
                  principalPaise: input.principalPaise,
                  givenOn: input.givenOn,
                  dueOn: input.dueOn,
                  dueTime: input.dueTime || l.dueTime || '09:00 AM',
                  currentDueOn:
                    l.currentDueOn === l.dueOn ? input.dueOn : l.currentDueOn,
                  currentDueTime:
                    l.currentDueOn === l.dueOn
                      ? input.dueTime || l.currentDueTime || '09:00 AM'
                      : l.currentDueTime,
                  monthlyRate: input.monthlyRate,
                  repaymentType: input.repaymentType,
                  notes: input.notes.trim(),
                }
              : l
          )
        );
        setEvents((prev) => [
          {
            id: `e_${Date.now()}`,
            loanId,
            type: 'edit',
            note: 'Loan terms updated',
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      recordPayment: (loanId, input) => {
        const target = loans.find((l) => l.id === loanId);
        if (!target) return;

        const summary = getLoanSummary(target);
        const { interestPaidPaise, principalPaidPaise } = allocatePayment(
          input.amountPaise,
          summary.unpaidInterestPaise,
          summary.unpaidPrincipalPaise
        );

        const newEvent: LoanEvent = {
          id: `e_${Date.now()}`,
          loanId,
          type: 'payment',
          amountPaise: input.amountPaise,
          interestPaidPaise,
          principalPaidPaise,
          mode: input.mode,
          note: input.note.trim(),
          createdAt: `${input.date}T12:00:00Z`,
        };

        setEvents((prev) => [newEvent, ...prev]);

        const remainingTotal = Math.max(
          0,
          summary.totalDuePaise - (interestPaidPaise + principalPaidPaise)
        );
        if (remainingTotal === 0) {
          setLoans((prev) =>
            prev.map((l) => (l.id === loanId ? { ...l, status: 'paid' } : l))
          );
          void cancelLoanReminders(loanId);
        }
      },
      recordDelay: (loanId, input) => {
        const target = loans.find((l) => l.id === loanId);
        if (!target) return;

        const oldDueOn = target.currentDueOn || target.dueOn;
        setLoans((prev) =>
          prev.map((l) => {
            if (l.id !== loanId) return l;
            const updated: Loan = {
              ...l,
              currentDueOn: input.newDueOn,
              currentDueTime: input.newDueTime || l.currentDueTime || '09:00 AM',
              status: input.newDueOn < todayIsoDate() ? 'overdue' : 'active',
            };
            const bName = borrowers.find((b) => b.id === l.borrowerId)?.name ?? 'Borrower';
            void syncLoanReminders(updated, bName, getLoanSummary(updated).totalDuePaise);
            return updated;
          })
        );
        setEvents((prev) => [
          {
            id: `e_${Date.now()}`,
            loanId,
            type: 'delay',
            oldDueOn,
            newDueOn: input.newDueOn,
            reason: input.reason.trim(),
            genuine: input.genuine,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      recordWaiver: (loanId, input) => {
        setEvents((prev) => [
          {
            id: `e_${Date.now()}`,
            loanId,
            type: 'waiver',
            amountPaise: input.amountPaise,
            note: input.note.trim(),
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      },
      updateSettings: (partial) => {
        setSettings((prev) => ({ ...prev, ...partial }));
      },
    };
  }, [
    borrowers,
    events,
    hasSeenLanding,
    isAuthenticated,
    isUnlocked,
    lenderName,
    loans,
    settings,
    userEmail,
  ]);

  return <KhataContext.Provider value={value}>{children}</KhataContext.Provider>;
}

export function useKhata() {
  const ctx = useContext(KhataContext);
  if (!ctx) {
    throw new Error('useKhata must be used inside KhataProvider');
  }
  return ctx;
}
