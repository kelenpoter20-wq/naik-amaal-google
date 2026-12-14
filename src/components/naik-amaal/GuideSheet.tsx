import { Sheet } from "./ConfirmSheet";
import { GUIDES, type AddonId } from "@/lib/naik-amaal/addons";
import { useLang } from "@/lib/naik-amaal/i18n";
import type { LocalText } from "@/lib/naik-amaal/extra";
import { ADDON_TOPICS } from "@/lib/naik-amaal/bahar";
import { VerifiedReadingLinks } from "./VerifiedReadingLinks";

export function GuideSheet({ id, onClose }: { id: AddonId; onClose: () => void }) {
  const ur = useLang() === "ur";
  const g = GUIDES[id];
  if (!g) return null;
  const t = (x: LocalText) => (ur ? x.ur : x.en);
  // These legacy hand-written summaries have no source-unit proof; retain only title and safe navigation.
  return <Sheet title={t(g.title)} onClose={onClose}><VerifiedReadingLinks topics={ADDON_TOPICS[id] ?? ["adab_daily"]} ur={ur} /></Sheet>;
}
