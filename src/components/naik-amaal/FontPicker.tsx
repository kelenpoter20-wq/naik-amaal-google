import { Check } from "lucide-react";
import { FONTS, FONT_SAMPLES, pickFont, type FontLang } from "@/lib/naik-amaal/fonts";
import type { AppSettings } from "@/lib/naik-amaal/store";

const ROWS: { lang: FontLang; en: string; ur: string }[] = [
  { lang: "ur", en: "Urdu", ur: "Urdu" },
  { lang: "ar", en: "Arabic (Quran, Hadith, duas)", ur: "Arabi (Quran, Hadees, duaen)" },
  { lang: "en", en: "English", ur: "English" },
];

export function FontPicker({ settings, lang, save }: { settings: AppSettings; lang: string; save: (fn: (s: AppSettings) => AppSettings) => void }) {
  return (
    <div className="space-y-4">
      {ROWS.map(row => {
        const current = pickFont(row.lang, settings.fonts?.[row.lang]).id;
        return (
          <div key={row.lang}>
            <p className="mb-2 text-xs font-bold text-muted-foreground">{lang === "ur" ? row.ur : row.en}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {FONTS[row.lang].map(f => {
                const on = f.id === current;
                return (
                  <button key={f.id} type="button" aria-pressed={on}
                    onClick={() => save(s => ({ ...s, fonts: { ...s.fonts, [row.lang]: f.id } }))}
                    className={`rounded-2xl border p-3 text-start transition ${on ? "border-primary bg-primary/10 ring-1 ring-primary" : "border-border bg-secondary/40"}`}>
                    <span className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span>{f.label} <span className="font-normal text-muted-foreground">· {f.tag}</span></span>
                      {on ? <Check className="size-4 text-primary" /> : null}
                    </span>
                    <span dir={row.lang === "en" ? "ltr" : "rtl"} className="mt-1 block text-lg text-foreground"
                      style={{ fontFamily: f.family, lineHeight: f.lineHeight ?? (row.lang === "en" ? 1.4 : 1.9) }}>
                      {FONT_SAMPLES[row.lang]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
