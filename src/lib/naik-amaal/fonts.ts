export type FontLang = "ur" | "ar" | "en";
export type FontOption = { id: string; label: string; family: string; lineHeight?: number; tag: "Readable" | "Beautiful" | "Classic" | "Decorative" };

export const FONTS: Record<FontLang, FontOption[]> = {
  ur: [
    { id: "naskh", label: "Noto Naskh", family: '"Noto Naskh Arabic", serif', lineHeight: 2, tag: "Readable" },
    { id: "gulzar", label: "Gulzar", family: '"Gulzar", "Noto Naskh Arabic", serif', lineHeight: 2.3, tag: "Beautiful" },
    { id: "nastaliq", label: "Noto Nastaliq", family: '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif', lineHeight: 2.5, tag: "Classic" },
    { id: "lateef", label: "Lateef", family: '"Lateef", "Noto Naskh Arabic", serif', lineHeight: 1.9, tag: "Readable" },
  ],
  ar: [
    { id: "amiri-quran", label: "Amiri Quran", family: '"Amiri Quran", "Amiri", "Noto Naskh Arabic", serif', tag: "Beautiful" },
    { id: "scheherazade", label: "Scheherazade", family: '"Scheherazade New", "Noto Naskh Arabic", serif', tag: "Readable" },
    { id: "amiri", label: "Amiri", family: '"Amiri", "Noto Naskh Arabic", serif', tag: "Classic" },
    { id: "naskh", label: "Noto Naskh", family: '"Noto Naskh Arabic", serif', tag: "Readable" },
    { id: "kufi", label: "Reem Kufi", family: '"Reem Kufi", "Noto Naskh Arabic", sans-serif', tag: "Decorative" },
  ],
  en: [
    { id: "manrope", label: "Manrope", family: '"Manrope", ui-sans-serif, system-ui, sans-serif', tag: "Classic" },
    { id: "atkinson", label: "Atkinson Hyperlegible", family: '"Atkinson Hyperlegible", ui-sans-serif, system-ui, sans-serif', tag: "Readable" },
    { id: "lora", label: "Lora", family: '"Lora", Georgia, serif', tag: "Beautiful" },
    { id: "sora", label: "Sora", family: '"Sora", ui-sans-serif, system-ui, sans-serif', tag: "Decorative" },
  ],
};

export const DEFAULT_FONTS: Record<FontLang, string> = { ur: "naskh", ar: "amiri-quran", en: "manrope" };

export function pickFont(lang: FontLang, id?: string): FontOption {
  const list = FONTS[lang];
  return list.find(f => f.id === id) ?? list.find(f => f.id === DEFAULT_FONTS[lang])!;
}

export const FONT_SAMPLES: Record<FontLang, string> = {
  ur: "نماز دین کا ستون ہے، اسے وقت پر ادا کریں۔",
  ar: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ",
  en: "Prayer is the pillar of the religion.",
};
