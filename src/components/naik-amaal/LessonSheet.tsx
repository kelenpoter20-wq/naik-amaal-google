
/** Lesson → matching Bahar-e-Shariat chapter, so a lesson leads straight to the book. */
const BAHAR_TOPIC: Record<string, string> = { gheebat: "zaban_ghibat", jamaat: "jamaat", truth: "jhoot" };
import { Sheet } from "./ConfirmSheet";
import { LESSONS, text } from "@/lib/naik-amaal/extra";
import { useLang } from "@/lib/naik-amaal/i18n";
import { VerifiedReadingLinks } from "./VerifiedReadingLinks";

export function LessonSheet({ lessonId, onClose }: { lessonId: string; onClose: () => void }) {
  const lang = useLang();
  const lesson = LESSONS[lessonId];
  if (!lesson) return null;
  return <Sheet title={text(lesson.title, lang)} onClose={onClose}><VerifiedReadingLinks topics={[BAHAR_TOPIC[lessonId] ?? "adab_daily"]} ur={lang === "ur"} /></Sheet>;
}
