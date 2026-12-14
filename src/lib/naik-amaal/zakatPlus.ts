/** Pure Zakat worksheet maths. Prices are typed by the user (offline); nothing here is a ruling. */
export const TOLA_G = 11.664;
export const MASHA_G = TOLA_G / 12;
export const SILVER_NISAB_TOLA = 52.5;
export const GOLD_NISAB_TOLA = 7.5;
export type Unit = "tola" | "gram" | "masha";
export const toTola = (qty: number, unit: Unit) => unit === "tola" ? qty : unit === "gram" ? qty / TOLA_G : (qty * MASHA_G) / TOLA_G;

export type Worksheet = {
  goldQty: string; goldUnit: Unit; goldRate: string;
  silverQty: string; silverUnit: Unit; silverRate: string;
  rateDate?: string;
  cash: string; bank: string; lent: string; stock: string; foreign: string; investments: string;
  debts: string; bills: string;
};
export const emptyWorksheet = (): Worksheet => ({ goldQty: "", goldUnit: "tola", goldRate: "", silverQty: "", silverUnit: "tola", silverRate: "", cash: "", bank: "", lent: "", stock: "", foreign: "", investments: "", debts: "", bills: "" });

const num = (s: string | undefined) => { const n = Number((s ?? "").replace(/[,\s]/g, "")); return Number.isFinite(n) && n > 0 ? n : 0; };

export function worksheetTotals(w: Worksheet) {
  const gold = Math.round(toTola(num(w.goldQty), w.goldUnit) * num(w.goldRate));
  const silver = Math.round(toTola(num(w.silverQty), w.silverUnit) * num(w.silverRate));
  const assets = gold + silver + num(w.cash) + num(w.bank) + num(w.lent) + num(w.stock) + num(w.foreign) + num(w.investments);
  const minus = num(w.debts) + num(w.bills);
  const net = Math.max(0, assets - minus);
  const nisab = Math.round(SILVER_NISAB_TOLA * num(w.silverRate));
  const onlyGold = gold > 0 && assets === gold;
  // Hanafi: gold alone is judged by 7.5 tola; any mix (or cash) uses the silver nisab.
  const goldTola = toTola(num(w.goldQty), w.goldUnit);
  const above = onlyGold ? goldTola - (minus > 0 ? minus / Math.max(1, num(w.goldRate)) : 0) >= GOLD_NISAB_TOLA : nisab > 0 && net >= nisab;
  return { gold, silver, assets, minus, net, nisab, onlyGold, above, due: above ? Math.round(net * 0.025) : 0, needsSilverRate: !onlyGold && nisab === 0 };
}

/** Days from `start` until the Hijri day/month next occurs (0 = today). `hijriOf(i)` = Hijri date i days from now. */
export function daysUntilHijri(target: { day: number; month: number }, hijriOf: (i: number) => { day: number; month: number }, limit = 360): number | null {
  for (let i = 0; i <= limit; i++) { const h = hijriOf(i); if (h.day === target.day && h.month === target.month) return i; }
  // 30th may not exist this month — fall back to the 29th.
  if (target.day === 30) return daysUntilHijri({ day: 29, month: target.month }, hijriOf, limit);
  return null;
}

/** Sadaqa-e-Fitr: people × the per-person rate the user typed (announced yearly by Dar-ul-Ifta). */
export const fitrTotal = (people: number, rate: number) => Math.max(0, Math.floor(people)) * Math.max(0, Math.round(rate));
