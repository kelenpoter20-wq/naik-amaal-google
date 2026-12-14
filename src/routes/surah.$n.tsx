import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { QuranStudy } from "@/components/naik-amaal/QuranStudy";
import { loadQuranText } from "@/lib/naik-amaal/quran";
import { SURAHS } from "@/lib/naik-amaal/quran-meta";
import { useLang } from "@/lib/naik-amaal/i18n";

export const Route = createFileRoute("/surah/$n")({
  head: ({ params }) => {
    const name = SURAHS[Number(params.n) - 1]?.[0] ?? "Surah";
    const title = `Surah ${name} — Naik Amaal`;
    const description = `Recite Surah ${name} in Indo-Pak script with Kanzul Iman translation, without changing your daily Ruku bookmark.`;
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }] };
  },
  component: SurahPage,
});

const BISMILLAH = "بِسۡمِ اللّٰهِ الرَّحۡمٰنِ الرَّحِيۡمِ";
const ar = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩".charAt(Number(d)));

function SurahPage() {
  const { n } = Route.useParams();
  const surah = Math.min(114, Math.max(1, Number(n) || 1));
  const meta = SURAHS[surah - 1]!;
  const ur = useLang() === "ur";
  const [text, setText] = useState<string[][] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => { loadQuranText().then(setText).catch(() => setError(true)); }, []);
  const ayahs = text?.[surah - 1] ?? [];
  return (
    <AppShell title={`Surah ${meta[0]}`} subtitle={`${meta[2]} ${ur ? "ayaat" : "ayahs"}`}>
      <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"><ArrowLeft className="size-4" />{ur ? "Wapas" : "Back"}</Link>
      <div className="rounded-2xl border border-border bg-card px-4 py-6" dir="rtl" lang="ar">
        <p className="quran-text mb-2 text-center text-2xl text-foreground">{meta[1]}</p>
        {error ? <p className="text-center text-sm text-destructive" dir="ltr">{ur ? "Load nahin hua." : "Couldn't load."}</p> : null}
        {!text && !error ? <p className="text-center text-sm text-muted-foreground" dir="ltr">{ur ? "Load ho raha hai…" : "Loading…"}</p> : null}
        {text ? (
          <>
            {surah !== 1 && surah !== 9 ? <p className="quran-text mb-6 text-center text-3xl text-foreground">{BISMILLAH}</p> : null}
            <p className="quran-text text-justify text-3xl text-foreground" style={{ lineHeight: 2.3 }}>
              {ayahs.map((a, i) => <span key={i}>{a.replace(/\u200f/g, "")} <span className="ayah-mark">﴿{ar(i + 1)}﴾</span>{" "}</span>)}
            </p>
          </>
        ) : null}
      </div>
      <QuranStudy surah={surah} startAyah={1} endAyah={meta[2]} ur={ur} />
    </AppShell>
  );
}
