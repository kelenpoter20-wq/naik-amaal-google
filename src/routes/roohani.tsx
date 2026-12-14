import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { useStore } from "@/lib/naik-amaal/store";

const title = "Roohani Ilaj & Namaz Recitations — Naik Amaal";
const description = "Dawat-e-Islami's spiritual cures with wazifa and count, plus every Namaz recitation word by word, offline.";

export const Route = createFileRoute("/roohani")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RoohaniPage,
});

type Cure = { no: number; title: string; read: string; count: number; detail: string };
type Rec = { heading: string; arabic: string; words: string[] };
const LANGS = [["ur", "اردو"], ["en", "English"], ["ar", "العربية"], ["hi", "हिन्दी"], ["bn", "বাংলা"], ["gu", "ગુજરાતી"]] as const;
const RTL = new Set(["ur", "ar"]);

function RoohaniPage() {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [book, setBook] = useState<string>(ur ? "ur" : "en");
  const [cures, setCures] = useState<Cure[] | null>(null);
  const [recs, setRecs] = useState<Rec[] | null>(null);
  const [tab, setTab] = useState<"cures" | "namaz">("cures");
  useEffect(() => { setCures(null); void fetch(`/roohani-data/${book}.json`).then(r => r.json()).then(setCures).catch(() => setCures([])); }, [book]);
  useEffect(() => { void fetch("/roohani-data/namaz-recitations.json").then(r => r.json()).then(setRecs).catch(() => setRecs([])); }, []);
  const dir = RTL.has(book) ? "rtl" : "ltr";

  return (
    <AppShell title={ur ? "Roohani Ilaj" : "Roohani Ilaj"} subtitle={ur ? "Dawat-e-Islami ki Prayer Times app se, bilkul usi alfaaz mein." : "From Dawat-e-Islami's Prayer Times app, word for word."}>
      <div className="mb-3 grid grid-cols-2 gap-2">{(["cures", "namaz"] as const).map(t => <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-2xl py-2.5 text-sm font-bold ${tab === t ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{t === "cures" ? (ur ? "Roohani ilaj" : "Spiritual cures") : (ur ? "Namaz ke alfaaz" : "Namaz recitations")}</button>)}</div>
      {tab === "cures" ? <>
        <div className="mb-3 flex flex-wrap gap-1.5">{LANGS.map(([k, n]) => <button key={k} type="button" onClick={() => setBook(k)} className={`rounded-full px-3 py-1.5 text-xs font-bold ${book === k ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{n}</button>)}</div>
        {!cures ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : cures.map(c => (
          <details key={c.no} className="surface mb-2 rounded-2xl p-3" open={c.no === 0}>
            <summary lang={book} dir={dir} className="cursor-pointer text-base font-bold text-foreground">{c.title}{c.count ? <span className="ms-2 rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary">×{c.count}</span> : null}</summary>
            {c.read ? <p lang="ar" dir="rtl" className="mt-3 rounded-xl bg-secondary/50 p-3 text-center text-2xl leading-loose text-foreground">{c.read}</p> : null}
            <p lang={book} dir={dir} className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground">{c.detail}</p>
          </details>
        ))}
        <p className="mt-2 text-[11px] text-muted-foreground">{ur ? "Har wird ke shuru aur aakhir mein ek baar Durood Shareef parhein. Tasveerein file mein shamil nahin thin." : "Read Durood Shareef once before and after each wird. The original pictures were not in the file."}</p>
      </> : (
        <Card title={ur ? "Namaz mein parhi jaane wali cheezein" : "What is recited in Namaz"}>
          {!recs ? <p className="text-sm text-muted-foreground">…</p> : recs.map((r, i) => (
            <details key={i} className="border-b border-border py-2 last:border-0">
              <summary className="cursor-pointer text-sm font-bold text-foreground">{i + 1}. {r.heading}</summary>
              <p lang="ar" dir="rtl" className="mt-2 text-2xl leading-loose text-foreground">{r.arabic}</p>
              {r.words.length > 1 ? <div dir="rtl" className="mt-2 flex flex-wrap gap-1.5">{r.words.map((w, j) => <span key={j} lang="ar" className="rounded-lg bg-secondary px-2 py-1 text-lg text-foreground">{w}</span>)}</div> : null}
            </details>
          ))}
        </Card>
      )}
    </AppShell>
  );
}
