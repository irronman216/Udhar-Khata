# Udhaar Khata app: features, tech stack and build plan

Prepared for Krishu · 22 December 2026

The first version should do one job well: always show who owes what and when, and remind you before the date. It is for you, the lender, only. Borrowers don't need the app.

## Core features (version 1)

- **Sign in and app lock.** Google sign-in, plus fingerprint or PIN to open.
- **Borrowers.** Name, phone, notes, and all their loans in one place.
- **Loans.** Amount, date given, due date, one-time or instalments, no interest or a monthly rate.
- **Payments.** Full or part payments with date and mode (cash, UPI, bank).
- **Delays.** Their reason, the new promised date, and whether you find it genuine.
- **Waivers.** Waive all or part of the interest, always with a note.
- **Reminders.** Notifications 3 and 2 days before, on the day, and while overdue, showing name and amount.
- **Dashboard.** Total to collect, due this week, overdue.
- **History.** Every change to a loan, in order.
- **Offline use and cloud backup.**

## Additional features (later)

- WhatsApp reminder with a ready message in Gujarati, Hindi or English
- UPI payment link or QR code in that message
- PDF statement and receipt for each borrower
- Signed or photographed loan agreement attached to the loan
- Promise record: how often each person has kept their new date
- Monthly report of money given, collected and interest waived
- Excel export
- Home screen widget for today's dues
- Voice entry, such as “Ramesh paid 2000”

## Tech stack

| Part | Choice | Why |
| --- | --- | --- |
| App | React Native with Expo, TypeScript | Builds on your React skills, runs on Android and iOS |
| Navigation | Expo Router | File-based, like Next.js |
| Login | Firebase Authentication | Google sign-in without your own server |
| Database | Cloud Firestore through React Native Firebase | Keeps data offline and syncs later |
| Reminders | expo-notifications (local) | Scheduled on the phone, no server needed |
| App lock | expo-local-authentication | Fingerprint or PIN |
| Forms | React Hook Form and Zod | Validates amounts and dates |
| Testing | Jest | For the money calculations |
| Builds | EAS Build | Produces the APK you install |

React Native Firebase needs an Expo development build, not Expo Go. Set that up on day one.

## How the software fits together

```
Screens
  |
Loan logic (interest, balance, reminder dates)
  |
Firestore (offline cache <-> cloud)
  |
Notification scheduler (on the phone)
```

Keep the loan logic in plain TypeScript files with no screen or Firebase code, so you can test it on its own.

## Screens

1. Sign in and unlock
2. Home dashboard
3. Borrower list and search
4. Borrower details
5. Add or edit loan
6. Loan details with history
7. Record payment
8. Record delay
9. Settings: reminder time, language, backup

## Data model

Everything sits under `users/{uid}`, so one account can't read another's data.

| Collection | Main fields |
| --- | --- |
| borrowers | name, phone, notes |
| loans | borrowerId, principalPaise, givenOn, dueOn, monthlyRate, status |
| loans/{id}/events | type (payment, delay, waiver, edit), amountPaise, oldDueOn, newDueOn, reason, genuine, createdAt |

## Money rules

- Store money as whole paise, never decimals.
- Start with simple interest: `principal × monthly rate × days ÷ 30`, on the principal still unpaid.
- A payment clears interest first, then principal. Agree this with borrowers in advance.
- A new date never erases the original due date.
- Never edit or delete a payment silently. Add a correcting entry.

## Reminder logic

- When a loan is saved or changed, cancel its old notifications and schedule new ones.
- Cancel them all when it is paid.
- iPhones keep only 64 pending local notifications, so schedule the nearest ones and refresh each time the app opens.
- Some Android phones delay notifications to save battery. Test on your own phone with the app closed.
- Reminders created on one phone don't appear on a second phone until the app is opened there.

## Build plan

The timing is a rough guess for part-time work.

| Week | Build | Done when |
| --- | --- | --- |
| 1 | Project setup, sign-in, borrowers | You can add a person and it survives a restart |
| 2 | Loans, interest logic, tests | Balances match your hand calculations |
| 3 | Payments, delays, waivers, history | A full loan can be closed |
| 4 | Notifications, dashboard, app lock | A reminder arrives with the app closed |
| 5 | Offline testing, bug fixes, APK | You use it with real entries |

Add the later features one at a time after that, starting with WhatsApp reminders and PDF statements.

## Safety and legal checks

- Write Firestore rules so only the signed-in owner can read or write their data.
- Don't store Aadhaar or PAN numbers.
- If lending is your business, Gujarat requires registration under the [Money-Lenders Act, 2011](https://www.indiacode.nic.in/bitstream/123456789/19571/1/the_gujarat_money_lenders_act_2011_%e0%aa%85%e0%aa%82%e0%aa%97%e0%ab%8d%e0%aa%b0%e0%ab%87%e0%aa%9c%e0%ab%80.pdf), and the state can cap interest rates. Confirm your case with a lawyer before charging interest.
- Before putting it on the Play Store, check Google's current policy for finance and loan apps.
