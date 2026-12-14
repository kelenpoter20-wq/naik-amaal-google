import { ROZA_MASAIL, type MasailGroup } from "@/lib/naik-amaal/masail";
import type { Preset } from "@/lib/naik-amaal/profiles";
import { VerifiedReadingLinks } from "./VerifiedReadingLinks";

export function MasailList({ groups, ur }: { groups: MasailGroup[]; preset: Preset | undefined; ur: boolean }) {
  return <VerifiedReadingLinks topics={groups === ROZA_MASAIL ? ["roza", "roza_makruhat", "suhoor_iftar", "roza_mannat"] : ["zakat", "sadaqa_fitr"]} ur={ur} />;
}
