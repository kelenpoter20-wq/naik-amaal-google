import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, CalendarClock } from "lucide-react";
import { Card } from "@/components/naik-amaal/AppShell";
import { HoldConfirm } from "@/components/naik-amaal/HoldConfirm";
import { useStore } from "@/lib/naik-amaal/store";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { HIJRI_MONTHS, toHijri } from "@/lib/naik-amaal/hijri";
import { formatRs, paidOf, type ZakatYear } from "@/lib/naik-amaal/zakat";
import { daysUntilHijri, emptyWorksheet, fitrTotal, worksheetTotals, type Unit, type Worksheet } from "@/lib/naik-amaal/zakatPlus";
import { emptyRozaExtra } from "@/lib/naik-amaal/roza";

const field = "mt-1 w-full rounded-xl border border-border bg-background px-2.5 py-2 text-sm text-foreground";

/** Saved, always-editable wealth worksheet. */
export function WealthWorksheet({ ur, onUse }: { ur: boolean; onUse: (due: number) => void }) {
  const { data, update } = useStore();
  const w: Worksheet = { ...emptyWorksheet(), ...(data.zakat_plus?.worksheet ?? {}) };
  const set = (patch: Partial<Worksheet>) => update(s => ({ ...s, zakat_plus: { ...(s.zakat_plus ?? {}), worksheet: { ...emptyWorksheet(), ...(s.zakat_plus?.worksheet ?? {}), ...patch } } }));
  const t = worksheetTotals(w);
  const num = (k: keyof Worksheet, label: string) => <label className="text-[11px] font-semibold text-muted-foreground">{label}<input inputMode="numeric" value={String(w[k] ?? "")} onChange={e => set({ [k]: e.target.value })} className={field} /></label>;
  const metal = (q: "goldQty" | "silverQty", u: "goldUnit" | "silverUnit", r: "goldRate" | "silverRate", label: string) => <div className="rounded-2xl border border-border p-2.5">
    <p className="text-xs font-bold text-foreground">{label}</p>
    <div className="mt-1 grid grid-cols-[1fr_auto] gap-2">
      <input inputMode="decimal" aria-label={label} value={w[q]} onChange={e => set({ [q]: e.target.value })} placeholder="0" className={field} />
      <select value={w[u]} onChange={e => set({ [u]: e.target.value as Unit })} className={field}>{(["tola", "gram", "masha"] as Unit[]).map(x => <option key={x} value={x}>{x}</option>)}</select>
    </div>
    <label className="mt-2 block text-[11px] font-semibold text-muted-foreground">{ur ? "Aaj ka rate (fi tola)" : "Today's rate (per tola)"}<input inputMode="numeric" value={w[r]} onChange={e => set({ [r]: e.target.value, rateDate: getTodayStr() })} className={field} /></label>
  </div>;
  return <Card title={ur ? "Maal ka hisaab" : "Wealth worksheet"}>
    <p className="text-[11px] text-muted-foreground">{ur ? "Yeh mehfooz rehta hai — jab chahein badlein. Rate offline hain, khud likhein." : "Saved as you type — edit any time. Rates are offline, so type today's."}{w.rateDate ? ` ${ur ? "Rate likha" : "Rates typed"}: ${w.rateDate}` : ""}</p>
    <div className="mt-3 grid gap-2">{metal("goldQty", "goldUnit", "goldRate", ur ? "Sona" : "Gold")}{metal("silverQty", "silverUnit", "silverRate", ur ? "Chaandi" : "Silver")}</div>
    <p className="mt-3 text-xs font-bold text-foreground">{ur ? "Raqam aur maal" : "Money & goods"}</p>
    <div className="mt-1 grid grid-cols-2 gap-2">
      {num("cash", ur ? "Ghar mein naqdi" : "Cash at home")}{num("bank", ur ? "Bank / bachat" : "Bank & savings")}
      {num("lent", ur ? "Diya hua qarz (wapas milega)" : "Money lent (will return)")}{num("stock", ur ? "Tijarat ka maal (bechne ki qeemat)" : "Business stock (sale value)")}
      {num("foreign", ur ? "Ghair mulki currency (Rs)" : "Foreign currency (Rs)")}{num("investments", ur ? "Shares / prize bond (Rs)" : "Shares / prize bonds (Rs)")}
    </div>
    <p className="mt-3 text-xs font-bold text-foreground">{ur ? "Minus" : "Subtract"}</p>
    <div className="mt-1 grid grid-cols-2 gap-2">{num("debts", ur ? "Aap par qarz" : "Debts you owe now")}{num("bills", ur ? "Waajib-ul-ada bill" : "Bills due now")}</div>
    <div className="mt-4 rounded-2xl bg-secondary/60 p-3 text-sm">
      <div className="flex justify-between"><span className="text-muted-foreground">{ur ? "Kul maal" : "Net wealth"}</span><b className="text-foreground">{formatRs(t.net)}</b></div>
      <div className="flex justify-between"><span className="text-muted-foreground">{t.onlyGold ? (ur ? "Nisab: 7.5 tola sona" : "Nisab: 7.5 tola gold") : (ur ? "Nisab: 52.5 tola chaandi" : "Nisab: 52.5 tola silver")}</span><b className="text-foreground">{t.onlyGold ? "7.5 tola" : t.nisab ? formatRs(t.nisab) : "—"}</b></div>
      <p className={`mt-2 text-xs font-bold ${t.above ? "text-primary" : "text-muted-foreground"}`}>{t.needsSilverRate ? (ur ? "Nisab jaanne ke liye chaandi ka rate likhein." : "Type the silver rate to check nisab.") : t.above ? (ur ? `Nisab poora — Zakat ${formatRs(t.due)} (2.5%)` : `Above nisab — Zakat ${formatRs(t.due)} (2.5%)`) : (ur ? "Nisab se kam — Zakat farz nahin." : "Below nisab — Zakat is not due.")}</p>
      <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">{t.onlyGold ? (ur ? "Sirf sona ho to 7.5 tola dekha jata hai." : "Gold alone is judged by 7.5 tola.") : (ur ? "Sona, chaandi, naqdi mile hon to chaandi ka nisab." : "Any mix of gold, silver or cash uses the silver nisab.")}</p>
    </div>
    {t.due ? <div className="mt-3"><HoldConfirm label={ur ? "Yeh is saal ki Zakat banayein" : "Use as this year's Zakat"} hint={ur ? "Daba kar rakhein" : "Press and hold"} onDone={() => onUse(t.due)} /></div> : null}
  </Card>;
}

/** Zakat date (hawl) on the Hijri calendar. */
export function ZakatDate({ ur }: { ur: boolean }) {
  const { data, update } = useStore();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const off = data.settings.hijriOffset ?? -1;
  const hawl = data.zakat_plus?.hawl;
  const [draft, setDraft] = useState({ day: hawl?.day ?? 1, month: hawl?.month ?? 9 });
  const [edit, setEdit] = useState(!hawl);
  const days = now && hawl ? daysUntilHijri(hawl, i => toHijri(new Date(now.getTime() + i * 864e5), off)) : null;
  const save = () => { update(s => ({ ...s, zakat_plus: { ...(s.zakat_plus ?? {}), hawl: draft } })); setEdit(false); };
  return <Card title={ur ? "Zakat ki tareekh" : "Your Zakat date"} action={<CalendarClock className="size-4 text-muted-foreground" />}>
    {hawl && !edit ? <>
      <p className="font-display text-2xl font-extrabold text-foreground">{hawl.day} {HIJRI_MONTHS[hawl.month - 1]}</p>
      <p className={`text-sm font-bold ${days !== null && days <= 30 ? "text-warning" : "text-muted-foreground"}`}>{days === null ? "" : days === 0 ? (ur ? "Aaj Zakat ka din hai" : "Today is your Zakat day") : ur ? `Taqreeban ${days} din baqi` : `About ${days} days left`}</p>
      <p className="mt-2 text-[11px] text-muted-foreground">{ur ? "Is din dekhein: kya maal ab bhi nisab ke barabar hai? Saal ke darmiyan kam hua to app khud faisla nahin karti — kitab dekhein." : "On this day, check: is your wealth still at nisab? If it dipped during the year, the app won't decide — check the book."}</p>
      <button type="button" onClick={() => setEdit(true)} className="mt-2 rounded-xl bg-secondary px-3 py-2 text-xs font-bold text-foreground">{ur ? "Badlein" : "Change"}</button>
    </> : <>
      <p className="text-[11px] text-muted-foreground">{ur ? "Jis Hijri tareekh ko pehli baar maal nisab tak pohncha — har qamari saal isi din Zakat." : "The Hijri date your wealth first reached nisab — Zakat falls on it every lunar year."}</p>
      <div className="mt-2 grid grid-cols-[80px_1fr] gap-2">
        <select aria-label="Day" value={draft.day} onChange={e => setDraft({ ...draft, day: +e.target.value })} className={field}>{Array.from({ length: 30 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
        <select aria-label="Month" value={draft.month} onChange={e => setDraft({ ...draft, month: +e.target.value })} className={field}>{HIJRI_MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
      </div>
      <button type="button" onClick={save} className="mt-3 w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground">{ur ? "Mehfooz karein" : "Save"}</button>
    </>}
  </Card>;
}

/** Sadaqa-e-Fitr: shown in Ramadan/Shawwal or when pinned. */
export function FitrCard({ ur, force }: { ur: boolean; force?: boolean }) {
  const { data, update } = useStore();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const ex = { ...emptyRozaExtra(), ...(data.roza_extra ?? {}) };
  const f = ex.fitr ?? { people: 1, rate: 0 };
  const h = now ? toHijri(now, data.settings.hijriOffset ?? -1) : null;
  if (!force && !f.pinned && !(h && (h.month === 9 || h.month === 10))) return null;
  const set = (p: Partial<typeof f>) => update(s => ({ ...s, roza_extra: { ...emptyRozaExtra(), ...(s.roza_extra ?? {}), fitr: { ...f, ...p } } }));
  return <Card title={ur ? "Sadqa-e-Fitr" : "Sadaqa-e-Fitr"}>
    <div className="grid grid-cols-2 gap-2">
      <label className="text-[11px] font-semibold text-muted-foreground">{ur ? "Ghar ke afraad" : "People in household"}<input inputMode="numeric" value={f.people || ""} onChange={e => set({ people: +e.target.value || 0 })} className={field} /></label>
      <label className="text-[11px] font-semibold text-muted-foreground">{ur ? "Fi fard raqam (Rs)" : "Per person (Rs)"}<input inputMode="numeric" value={f.rate || ""} onChange={e => set({ rate: +e.target.value.replace(/\D/g, "") || 0 })} className={field} /></label>
    </div>
    <p className="mt-1 text-[10px] text-muted-foreground">{ur ? "Gandum, jau, khajoor ya kishmish — Dar-ul-Ifta Ahl-e-Sunnat har saal raqam elaan karta hai; wahi likhein." : "Wheat, barley, dates or raisins — Dar-ul-Ifta Ahl-e-Sunnat announces the yearly amount; type that."}</p>
    <p className="mt-2 text-lg font-extrabold text-foreground">{formatRs(fitrTotal(f.people, f.rate))}</p>
    <div className="mt-2 flex flex-wrap gap-2">
      <button type="button" aria-pressed={!!f.paid} onClick={() => update(st => { const cur = { ...emptyRozaExtra(), ...(st.roza_extra ?? {}) }; const { paid, ...rest } = cur.fitr ?? { people: 1, rate: 0 }; return { ...st, roza_extra: { ...cur, fitr: paid ? rest : { ...rest, paid: getTodayStr() } } }; })} className={`rounded-full px-3 py-1.5 text-xs font-bold ${f.paid ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{f.paid ? (ur ? `Ada · ${f.paid}` : `Paid · ${f.paid}`) : (ur ? "Eid namaz se pehle ada kiya" : "Paid before Eid salah")}</button>
      <button type="button" onClick={() => set({ pinned: !f.pinned })} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">{f.pinned ? (ur ? "Hamesha dikhana band" : "Unpin") : (ur ? "Hamesha dikhayein" : "Always show")}</button>
    </div>
    <Link to="/bahar/topic/$id" params={{ id: "sadaqa_fitr" }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary"><BookOpen className="size-3.5" />{ur ? "Bahar-e-Shariat: Sadqa-e-Fitr" : "Bahar-e-Shariat: Sadaqat al-Fitr"}</Link>
  </Card>;
}

export function ZakatReading({ ur }: { ur: boolean }) {
  const links: [string, string, string][] = [["zakat", "Zakat: nisab, maal, kis ko dein", "Zakat: nisab, wealth, who receives"], ["sadaqa_fitr", "Sadqa-e-Fitr", "Sadaqat al-Fitr"], ["begging_rules", "Kis ke liye maangna jaiz", "Who may ask for help"], ["sadaqa_nafl", "Nafl sadqa", "Voluntary charity"], ["siyar", "Ushr (fasal)", "Ushr (crops)"]];
  return <Card title={ur ? "Kitab se parhein" : "Read in the book"}>
    <p className="mb-2 text-[11px] text-muted-foreground">{ur ? "Kis ko Zakat de sakte hain, kis ko nahin — Bahar-e-Shariat ke asal alfaaz mein." : "Who can and cannot receive Zakat — in Bahar-e-Shariat's own words."}</p>
    <div className="grid gap-1.5">{links.map(([id, u, e]) => <Link key={id} to="/bahar/topic/$id" params={{ id }} className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-bold text-foreground"><BookOpen className="size-4 text-primary" />{ur ? u : e}</Link>)}</div>
  </Card>;
}

export function PastYears({ ur, years }: { ur: boolean; years: ZakatYear[] }) {
  const past = years.filter(y => y.closed || y.resetAt);
  if (!past.length) return null;
  return <Card title={ur ? "Pichle saal" : "Past years"}>
    <ul className="divide-y divide-border text-sm">{[...past].reverse().map(y => <li key={y.id} className="flex justify-between py-2"><span className="text-foreground">{y.label}{y.resetAt ? (ur ? " · reset" : " · reset") : ""}</span><span className="text-muted-foreground">{formatRs(paidOf(y))} / {formatRs(y.due)}</span></li>)}</ul>
  </Card>;
}
