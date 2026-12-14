import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { FitrCard, PastYears, WealthWorksheet, ZakatDate, ZakatReading } from "@/components/naik-amaal/ZakatExtras";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { ConfirmSheet, Sheet } from "@/components/naik-amaal/ConfirmSheet";
import { HoldConfirm } from "@/components/naik-amaal/HoldConfirm";
import { newId, useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { currentYear, activePayments, formatRs, paidOf, parseAmount, remainingOf, removalConfirmed, restorable, type ZakatPayment, type ZakatYear } from "@/lib/naik-amaal/zakat";

const title = "Zakat Tracker — Naik Amaal";
const description = "Set this year's Zakat, log payments through the year and see what is left — with careful confirmations.";

export const Route = createFileRoute("/zakat")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: ZakatPage,
});

function ZakatPage() {
  const { data, update } = useStore();
  const ur = useLang() === "ur";
  const years = data.zakat ?? [];
  const year = currentYear(years);
  const resets = years.filter(y => y.resetAt);
  const [resetStep, setResetStep] = useState<0 | 1 | 2 | 3>(0);
  const [editDue, setEditDue] = useState<string | null>(null);
  const [dueDraft, setDueDraft] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [review, setReview] = useState<number | null>(null);
  const [removeStep, setRemoveStep] = useState<{ p: ZakatPayment; step: 1 | 2 } | null>(null);
  const [typed, setTyped] = useState("");
  const [reopen, setReopen] = useState(false);

  const saveYear = (fn: (y: ZakatYear) => ZakatYear) => update(s => ({ ...s, zakat: (s.zakat ?? []).map(y => y.id === year?.id ? fn(y) : y) }));
  const startYear = (due: number) => update(s => ({ ...s, zakat: (s.zakat ?? []).concat({ id: newId("zk"), label: new Date().getFullYear().toString(), due, startDate: getTodayStr(), payments: [] }) }));


  if (!year) {
    return <AppShell title="Zakat" subtitle={ur ? "Is saal ki Zakat set karein" : "Set this year's Zakat"}>
      <Card title={ur ? "Kitni Zakat farz hai?" : "How much Zakat is due?"}>
        <input inputMode="numeric" value={dueDraft} onChange={e => setDueDraft(e.target.value)} placeholder="Rs 1,00,000" className="w-full rounded-xl border border-border bg-background px-3 py-3 text-lg font-bold text-foreground" />
        <div className="mt-3"><HoldConfirm disabled={!parseAmount(dueDraft)} label={ur ? "Saal shuru karein" : "Start this Zakat year"} hint={ur ? "Daba kar rakhein" : "Press and hold"} onDone={() => { const d = parseAmount(dueDraft); if (d) startYear(d); }} /></div>
      </Card>
      <ZakatDate ur={ur} />
      <WealthWorksheet ur={ur} onUse={startYear} />
      <FitrCard ur={ur} />
      {resets.length ? <Card title={ur ? "Reset ki tareekh" : "Reset history"}>
        <ul className="space-y-1 text-xs text-muted-foreground">{resets.map(r => <li key={r.id}>{r.resetAt?.slice(0, 10)} · {ur ? "Kul" : "Due"} {formatRs(r.due)} · {ur ? "Ada" : "Paid"} {formatRs(paidOf(r))}</li>)}</ul>
      </Card> : null}
      <ZakatReading ur={ur} />
    </AppShell>;
  }

  const paid = paidOf(year), left = remainingOf(year), pct = Math.min(100, (paid / Math.max(1, year.due)) * 100);
  const removed = restorable(year);

  return (
    <AppShell title="Zakat" subtitle={`${ur ? "Saal" : "Year"} ${year.label}${year.closed ? (ur ? " · mukammal" : " · completed") : ""}`}>
      <Link to="/bahar/topic/$id" params={{ id: "zakat" }} className="surface block p-3 text-sm font-bold text-primary">📖 {ur ? "Bahar-e-Shariat: Zakat ke tamam masail" : "Bahar-e-Shariat: all Zakat rulings"}</Link>
      <section className="surface p-5">
        <p className="text-xs text-muted-foreground">{ur ? "Baqi" : "Remaining"}</p>
        <p className="font-display text-4xl font-extrabold text-foreground">{formatRs(left)}</p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${pct}%`, backgroundImage: "var(--gradient-score)" }} /></div>
        <div className="mt-2 flex justify-between text-xs"><span className="text-primary font-bold">{ur ? "Ada" : "Paid"} {formatRs(paid)}</span><span className="text-muted-foreground">{ur ? "Kul" : "Due"} {formatRs(year.due)}</span></div>
        {!year.closed ? <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setEditDue(String(year.due || ""))} className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-secondary py-2.5 text-xs font-bold text-foreground"><Pencil className="size-3.5" />{ur ? "Kul raqam badlein" : "Change total due"}</button>
          <button type="button" onClick={() => setResetStep(1)} className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-destructive/50 py-2.5 text-xs font-bold text-destructive"><RotateCcw className="size-3.5" />{ur ? "Saal reset karein" : "Reset this year"}</button>
        </div> : null}
      </section>

      {year.closed ? <Card title={ur ? "Yeh saal band hai" : "This year is locked"}>
        <p className="text-sm text-muted-foreground">{ur ? "Mukammal saal mein tabdeeli ke liye do baar tasdeeq zaroori hai." : "Changing a completed year needs two confirmations."}</p>
        <button type="button" onClick={() => setReopen(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-2xl border border-border px-3 py-2 text-xs font-bold text-foreground"><Lock className="size-3.5" />{ur ? "Dobara kholein" : "Reopen"}</button>
        <button type="button" onClick={() => update(s => ({ ...s, zakat: (s.zakat ?? []).concat({ id: newId("zk"), label: String(new Date().getFullYear()), due: 0, startDate: getTodayStr(), payments: [], closed: false }) }))} className="mt-3 ml-2 rounded-2xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground">{ur ? "Naya saal" : "New year"}</button>
      </Card> : <Card title={ur ? "Ada ki gayi raqam likhein" : "Log a payment"}>
        <input inputMode="numeric" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Rs 20,000" aria-label="Amount" className="w-full rounded-xl border border-border bg-background px-3 py-3 text-lg font-bold text-foreground" />
        <input value={note} onChange={e => setNote(e.target.value)} placeholder={ur ? "Kis ko di? (yaad rakhne ke liye)" : "Paid to whom? (so you remember)"} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground" />
        <button type="button" disabled={!parseAmount(amount)} onClick={() => setReview(parseAmount(amount))} className="mt-3 w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-40">{ur ? "Jaanch karein" : "Review"}</button>
        {year.due === 0 ? <p className="mt-2 text-xs text-warning">{ur ? "Kul Zakat abhi set nahin." : "Total due is not set yet."}</p> : null}
        {left === 0 && paid > 0 ? <button type="button" onClick={() => saveYear(y => ({ ...y, closed: true }))} className="mt-3 w-full rounded-xl border border-primary py-2.5 text-xs font-bold text-primary">{ur ? "MashaAllah — saal mukammal karein" : "MashaAllah — mark year complete"}</button> : null}
      </Card>}

      <Card title={ur ? "Adaigiyan" : "Payments"}>
        {activePayments(year).length === 0 ? <p className="text-sm text-muted-foreground">{ur ? "Abhi koi nahin." : "None yet."}</p> : <ul className="divide-y divide-border">
          {[...activePayments(year)].reverse().map(p => <li key={p.id} className="flex items-center gap-3 py-2.5">
            <div className="flex-1"><p className="text-sm font-bold text-foreground">{formatRs(p.amount)}</p><p className="text-[11px] text-muted-foreground">{p.date}{p.note ? ` · ${p.note}` : ""}</p></div>
            {!year.closed ? <button type="button" aria-label="Remove payment" onClick={() => { setTyped(""); setRemoveStep({ p, step: 1 }); }} className="icon-button"><Trash2 className="size-4" /></button> : null}
          </li>)}
        </ul>}
        {removed.length ? <div className="mt-4 border-t border-border pt-3"><p className="text-xs font-semibold text-muted-foreground">{ur ? "Haal hi mein hatayi gayi (30 din)" : "Recently removed (30 days)"}</p>
          {removed.map(p => <div key={p.id} className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><span className="flex-1 line-through">{formatRs(p.amount)} · {p.date}</span><button type="button" onClick={() => saveYear(y => ({ ...y, payments: y.payments.map(x => { if (x.id !== p.id) return x; const { removedAt: _r, ...rest } = x; return rest; }) }))} className="inline-flex items-center gap-1 text-xs font-bold text-primary"><RotateCcw className="size-3.5" />{ur ? "Wapas" : "Restore"}</button></div>)}
        </div> : null}
      </Card>

      <ZakatDate ur={ur} />
      {!year.closed ? <WealthWorksheet ur={ur} onUse={d => saveYear(y => ({ ...y, due: d }))} /> : null}
      <FitrCard ur={ur} />
      <ZakatReading ur={ur} />
      <PastYears ur={ur} years={years} />

      {review !== null ? <Sheet title={ur ? "Tasdeeq karein" : "Confirm payment"} onClose={() => setReview(null)}>
        <p className="text-center font-display text-3xl font-extrabold text-foreground">{formatRs(review)}</p>
        <p className="mt-1 text-center text-xs text-muted-foreground">{ur ? "Is ke baad baqi" : "Remaining after this"}: {formatRs(Math.max(0, left - review))}</p>
        {review > left && left > 0 ? <p className="mt-2 text-center text-xs font-bold text-warning">{ur ? "Yeh baqi raqam se zyada hai." : "This is more than what is left."}</p> : null}
        <div className="mt-4"><HoldConfirm label={ur ? "Daba kar rakhein — jama karein" : "Hold to save payment"} hint={ur ? "1 second" : "about 1 second"} onDone={() => { saveYear(y => ({ ...y, payments: y.payments.concat({ id: newId("pay"), date: getTodayStr(), amount: review, ...(note.trim() ? { note: note.trim() } : {}) }) })); setReview(null); setAmount(""); setNote(""); }} /></div>
        <button type="button" onClick={() => setReview(null)} className="mt-2 w-full rounded-xl border border-border py-3 text-sm font-semibold text-foreground">{ur ? "Wapas" : "Cancel"}</button>
      </Sheet> : null}

      {removeStep?.step === 1 ? <ConfirmSheet title={ur ? "Yeh adaigi hatayein?" : "Remove this payment?"} description={`${formatRs(removeStep.p.amount)} · ${removeStep.p.date}`} tone="destructive" confirmLabel={ur ? "Haan, aage" : "Yes, continue"} onConfirm={() => setRemoveStep({ ...removeStep, step: 2 })} onClose={() => setRemoveStep(null)} /> : null}
      {removeStep?.step === 2 ? <Sheet title={ur ? "Doosri tasdeeq" : "Second confirmation"} description={ur ? "Raqam dobara likhein." : "Type the amount again to remove it."} onClose={() => setRemoveStep(null)}>
        <input inputMode="numeric" autoFocus value={typed} onChange={e => setTyped(e.target.value)} placeholder={String(removeStep.p.amount)} className="w-full rounded-xl border border-border bg-background px-3 py-3 text-lg font-bold text-foreground" />
        <div className="mt-3"><HoldConfirm tone="destructive" disabled={!removalConfirmed(typed, removeStep.p.amount)} label={ur ? "Daba kar rakhein — hatayein" : "Hold to remove"} hint={ur ? "30 din tak wapas la sakte hain" : "You can restore it for 30 days"} onDone={() => { const id = removeStep.p.id; saveYear(y => ({ ...y, payments: y.payments.map(x => x.id === id ? { ...x, removedAt: new Date().toISOString() } : x) })); setRemoveStep(null); }} /></div>
      </Sheet> : null}
      {editDue !== null ? <Sheet title={ur ? "Kul Zakat badlein" : "Change total due"} description={ur ? `Abhi: ${formatRs(year.due)}` : `Now: ${formatRs(year.due)}`} onClose={() => setEditDue(null)}>
        <input inputMode="numeric" autoFocus value={editDue} onChange={e => setEditDue(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-3 text-lg font-bold text-foreground" />
        <div className="mt-3"><HoldConfirm disabled={!parseAmount(editDue) || parseAmount(editDue) === year.due} label={ur ? "Daba kar rakhein — badlein" : "Hold to change"} hint={ur ? "Adaigiyan wesi hi rahengi" : "Payments stay as they are"} onDone={() => { const d = parseAmount(editDue); if (d) saveYear(y => ({ ...y, due: d })); setEditDue(null); }} /></div>
      </Sheet> : null}
      {resetStep === 1 ? <ConfirmSheet title={ur ? "Poora saal reset karein?" : "Reset the whole year?"} description={ur ? `Kul ${formatRs(year.due)} aur ${activePayments(year).length} adaigiyan screen se hat jayengi. Record 'Reset ki tareekh' mein mehfooz rahega.` : `The due of ${formatRs(year.due)} and ${activePayments(year).length} payments leave the screen. A record stays in Reset history.`} tone="destructive" confirmLabel={ur ? "Haan, aage" : "Yes, continue"} onConfirm={() => setResetStep(2)} onClose={() => setResetStep(0)} /> : null}
      {resetStep === 2 ? <ConfirmSheet title={ur ? "Doosri tasdeeq" : "Second confirmation"} description={ur ? "Tasdeeq ke liye RESET likhein." : "Type RESET to confirm."} requirePhrase="RESET" tone="destructive" confirmLabel={ur ? "Aage" : "Continue"} onConfirm={() => setResetStep(3)} onClose={() => setResetStep(0)} /> : null}
      {resetStep === 3 ? <Sheet title={ur ? "Aakhri tasdeeq" : "Final confirmation"} onClose={() => setResetStep(0)}>
        <HoldConfirm tone="destructive" label={ur ? "Daba kar rakhein — reset" : "Hold to reset"} hint={ur ? "Phir naye siray se raqam likhein" : "Then enter the amount again"} onDone={() => { saveYear(y => ({ ...y, resetAt: new Date().toISOString(), closed: true })); setResetStep(0); }} />
        <button type="button" onClick={() => setResetStep(0)} className="mt-2 w-full rounded-xl border border-border py-3 text-sm font-semibold text-foreground">{ur ? "Wapas" : "Cancel"}</button>
      </Sheet> : null}
      {reopen ? <ConfirmSheet title={ur ? "Saal dobara kholein?" : "Reopen this year?"} requirePhrase="REOPEN" confirmLabel={ur ? "Kholein" : "Reopen"} onConfirm={() => { saveYear(y => ({ ...y, closed: false })); setReopen(false); }} onClose={() => setReopen(false)} /> : null}
    </AppShell>
  );
}
