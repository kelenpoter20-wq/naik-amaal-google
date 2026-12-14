import { useEffect, useState } from "react";
import { BookText, BookOpen, Undo2, X } from "lucide-react";
import { useDismiss } from "@/hooks/use-dismiss";
import { getOfflineSurah, type OfflineSurah } from "@/lib/quranOffline";
import { useReadingHistory } from "./ReadingProgress";
import { Button } from "@/components/ui/button";
import { createPortal } from "react-dom";

const OPTIONS = [
  { id: 0, label: "Off" },
  { id: 1, label: "Kanz-ul-Iman (Urdu)" },
  { id: 2, label: "Kanz-ul-Irfan (Urdu)" },
  { id: 3, label: "Kanz-ul-Iman (English)" },
  { id: 8, label: "Kanz-ul-Irfan (English)" },
];
const KEY = "naik-amaal:translation";

/** Translation + Sirat-ul-Jinan tafseer for the current Ruku, from bundled local files. */
export function QuranStudy({ surah, startAyah, endAyah, ur }: { surah: number; startAyah: number; endAyah: number; ur: boolean }) {
  const { state: history, update: updateHistory } = useReadingHistory();
  const [type, setType] = useState(1);
  const [data, setData] = useState<OfflineSurah | null>(null);
  const [error, setError] = useState(false);
  const [tafseer, setTafseer] = useState<{ n: number; text: string } | null>(null);
  useDismiss(() => setTafseer(null), !!tafseer);

  useEffect(() => {
    const v = Number(localStorage.getItem(KEY));
    if (OPTIONS.some((o) => o.id === v) && localStorage.getItem(KEY) !== null) setType(v);
  }, []);
  const choose = (v: number) => { setType(v); localStorage.setItem(KEY, String(v)); };

  useEffect(() => {
    setData(null); setError(false);
    getOfflineSurah(surah).then((s) => (s ? setData(s) : setError(true))).catch(() => setError(true));
  }, [surah]);

  const ayahs = (data?.ayahs ?? []).filter((a) => a.visible && a.number >= startAyah && a.number <= endAyah).sort((a, b) => a.number - b.number);
  const rtl = type === 1 || type === 2;

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2">
        <BookText className="size-4 text-primary" />
        <h2 className="font-display text-sm font-bold text-foreground">{ur ? "Tarjuma o Tafseer" : "Translation & Tafseer"}</h2>
      </div>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {OPTIONS.map((o) => (
          <button key={o.id} type="button" onClick={() => choose(o.id)} className={`rounded-2xl px-2.5 py-1.5 text-[11px] font-bold ${o.id === type ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{o.label}</button>
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{ur ? "Tarjuma load nahin hua." : "Couldn't load the translation."}</p> : null}
      {!data && !error && type !== 0 ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : null}
      {data && type !== 0 ? (
        <ol className="space-y-3">
          {ayahs.map((a) => {
            const tr = a.translations.find((t) => t.typeId === type)?.text.trim();
            const tf = a.tafseerSiratUlJinan.filter((t) => t.visible).map((t) => t.text).filter(Boolean).join("\n\n");
            return (
              <li key={a.id} className="border-b border-border pb-3 last:border-0">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-primary">{ur ? "Ayat" : "Ayah"} {a.number}</span>
                  {tf ? (
                    <Button variant="ghost" type="button" aria-label={`Tafseer for ayah ${a.number}`} aria-pressed={!!history.tafseer[`${surah}:${a.number}`]} onClick={() => { setTafseer({ n: a.number, text: tf }); updateHistory(s => ({ ...s, tafseer: { ...s.tafseer, [`${surah}:${a.number}`]: true } })); }} className="h-auto gap-1 rounded-xl bg-primary/15 px-2 py-1 text-[11px] font-bold text-primary"><BookOpen className={`size-3 ${history.tafseer[`${surah}:${a.number}`] ? "text-muted-foreground" : "text-primary"}`} />Tafseer</Button>
                  ) : null}
                </div>
                {tr ? <p lang={rtl ? "ur" : "en"} dir={rtl ? "rtl" : "ltr"} className={`text-foreground ${rtl ? "text-lg leading-loose" : "text-sm leading-relaxed"}`}>{tr}</p> : <p className="text-xs text-muted-foreground">{ur ? "Is ayat ka tarjuma maujood nahin." : "No translation for this ayah."}</p>}
              </li>
            );
          })}
        </ol>
      ) : null}
      <p className="mt-3 text-[11px] text-muted-foreground">{ur ? "Tafseer: Sirat-ul-Jinan (Urdu). Kuch ayaat ki tafseer pichli ayat ke saath hoti hai." : "Tafseer: Sirat-ul-Jinan (Urdu). Some ayahs share tafseer with the ayah before them."}</p>

      {tafseer ? createPortal((
        <div data-reading-overlay className="fixed inset-0 z-50 flex items-end bg-background/70 backdrop-blur-sm sm:items-center sm:justify-center" onClick={() => setTafseer(null)}>
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-border bg-card solid-read p-4 sm:max-w-lg sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <Button variant="ghost" size="icon" aria-label="Mark Tafseer unopened" title="Mark unopened" onClick={() => { const n = tafseer.n; updateHistory(s => ({ ...s, tafseer: { ...s.tafseer, [`${surah}:${n}`]: false } })); }}><Undo2 className="size-4" /></Button>
              <h3 className="font-display text-base font-bold text-foreground">Sirat-ul-Jinan · {ur ? "Ayat" : "Ayah"} {tafseer.n}</h3>
              <button type="button" aria-label="Close" className="icon-button" onClick={() => setTafseer(null)}><X className="size-4" /></button>
            </div>
            <p dir="rtl" lang="ur" className="whitespace-pre-line text-lg leading-loose text-foreground">{tafseer.text}</p>
          </div>
        </div>
      ), document.body) : null}
    </div>
  );
}
