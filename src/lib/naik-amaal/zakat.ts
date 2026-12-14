export type ZakatPayment = { id: string; date: string; amount: number; note?: string; removedAt?: string };
export type ZakatYear = { id: string; label: string; due: number; startDate: string; payments: ZakatPayment[]; closed?: boolean; resetAt?: string };

/** The year shown on screen: the open one, else the last completed one. A reset year is only kept in history. */
export const currentYear = (ys: ZakatYear[]) => ys.find(y => !y.closed && !y.resetAt) ?? (ys.length && !ys[ys.length - 1]!.resetAt ? ys[ys.length - 1]! : null);

export const RESTORE_DAYS = 30;

export const activePayments = (y: ZakatYear) => y.payments.filter((p) => !p.removedAt);
export const paidOf = (y: ZakatYear) => activePayments(y).reduce((a, p) => a + p.amount, 0);
export const remainingOf = (y: ZakatYear) => Math.max(0, y.due - paidOf(y));
export const overpaidOf = (y: ZakatYear) => Math.max(0, paidOf(y) - y.due);

/** Removed payments that can still be restored. */
export function restorable(y: ZakatYear, now = Date.now()): ZakatPayment[] {
  return y.payments.filter((p) => p.removedAt && now - Date.parse(p.removedAt) < RESTORE_DAYS * 864e5);
}

/** A whole positive rupee amount, or null. Accepts "20,000". */
export function parseAmount(raw: string): number | null {
  const n = Number(raw.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 && Number.isInteger(n) ? n : null;
}

/** Second confirmation for removal: the user must retype the exact amount. */
export const removalConfirmed = (typed: string, amount: number) => parseAmount(typed) === amount;

/** 2.5% of zakatable wealth above nisab (silver nisab, the Hanafi precaution). */
export function zakatFor(wealth: number, nisab: number): number {
  return wealth >= nisab && nisab > 0 ? Math.round(wealth * 0.025) : 0;
}

export const formatRs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;
