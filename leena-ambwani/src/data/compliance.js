// Statutory due dates under the Companies Act, 2013 and LLP Act, 2008, for entities whose
// financial year ends on 31 March and (for companies) whose AGM is held on 30 September.
// MCA can extend dates by circular — the UI says so wherever these are shown.

export const LATE_FEE_PER_DAY = 100; // ₹ additional fee per day of delay

const fy = (y) => `FY ${y - 1}-${String(y).slice(2)}`;

export const deadlines = [
  {
    id: 'msme-1-apr', form: 'MSME-1', entity: 'company', month: 4, day: 30,
    title: 'Half-yearly return of dues to MSME suppliers',
    period: (y) => `Oct ${y - 1} – Mar ${y}`,
  },
  {
    id: 'llp-11', form: 'Form 11', entity: 'llp', month: 5, day: 30,
    title: 'Annual Return of LLP', period: fy, fee: 'perDay',
  },
  {
    id: 'dpt-3', form: 'DPT-3', entity: 'company', month: 6, day: 30,
    title: 'Return of deposits / outstanding receipt of money', period: (y) => `As on 31 Mar ${y}`,
  },
  {
    id: 'dir-3-kyc', form: 'DIR-3 KYC', entity: 'all', month: 9, day: 30,
    title: 'Annual KYC of every DIN / DPIN holder', period: fy, fee: 'flat', flatFee: 5000,
  },
  {
    id: 'agm', form: 'AGM', entity: 'company', month: 9, day: 30,
    title: 'Last date to hold the Annual General Meeting', period: fy,
  },
  {
    id: 'adt-1', form: 'ADT-1', entity: 'company', month: 10, day: 14,
    title: 'Intimation of auditor appointment (within 15 days of AGM)', period: fy,
  },
  {
    id: 'aoc-4', form: 'AOC-4', entity: 'company', month: 10, day: 30,
    title: 'Filing of financial statements (within 30 days of AGM)', period: fy, fee: 'perDay',
  },
  {
    id: 'llp-8', form: 'Form 8', entity: 'llp', month: 10, day: 30,
    title: 'Statement of Account & Solvency of LLP', period: fy, fee: 'perDay',
  },
  {
    id: 'msme-1-oct', form: 'MSME-1', entity: 'company', month: 10, day: 31,
    title: 'Half-yearly return of dues to MSME suppliers', period: (y) => `Apr – Sep ${y}`,
  },
  {
    id: 'mgt-7', form: 'MGT-7 / 7A', entity: 'company', month: 11, day: 29,
    title: 'Annual Return of the company (within 60 days of AGM)', period: fy, fee: 'perDay',
  },
];

const DAY = 86400000;
export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / DAY);

/** Most recent due date on or before `today` for a rule. */
export function lastDue(rule, today = new Date()) {
  const t = startOfDay(today);
  const d = new Date(t.getFullYear(), rule.month - 1, rule.day);
  return d <= t ? d : new Date(t.getFullYear() - 1, rule.month - 1, rule.day);
}

/** Additional (late) fee for filing `rule` on `filedOn` when it was due on `dueOn`. */
export function lateFee(rule, dueOn, filedOn) {
  const days = Math.max(0, daysBetween(dueOn, filedOn));
  if (!days) return { days, fee: 0 };
  return { days, fee: rule.fee === 'flat' ? rule.flatFee : days * LATE_FEE_PER_DAY };
}

/** Every rule with its next due date, days left and whether the last one just passed. */
export function schedule(today = new Date()) {
  const t = startOfDay(today);
  return deadlines
    .map((r) => {
      const prev = lastDue(r, t);
      const isToday = prev.getTime() === t.getTime();
      const due = isToday ? prev : new Date(prev.getFullYear() + 1, r.month - 1, r.day);
      const daysLeft = daysBetween(t, due);
      const sincePrev = isToday ? 0 : daysBetween(prev, t);
      const recent = !isToday && r.fee && sincePrev <= 60 ? { since: sincePrev, ...lateFee(r, prev, t), prev } : null;
      const status = daysLeft <= 15 ? 'urgent' : daysLeft <= 45 ? 'soon' : 'later';
      return { ...r, due, daysLeft, status, periodLabel: r.period(due.getFullYear()), recent };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

export const formatDue = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const inr = (n) => `₹${n.toLocaleString('en-IN')}`;
