import { Link } from "@tanstack/react-router";
import { BookOpen } from "lucide-react";

/** Legacy summaries have no exact source slices; direct readers to the audited book paths instead. */
export function VerifiedReadingLinks({ topics, ur }: { topics: readonly string[]; ur: boolean }) {
  return <div className="space-y-3">
    <p className="text-sm text-muted-foreground">{ur ? "Purane khulase aur na-tasdeeq-shuda hawale rok diye gaye hain. Asal kitab mein poora masla aur us ki sharaait parhein." : "Earlier summaries and unverified quotations are withheld. Read the complete ruling and its conditions in the source chapters."}</p>
    <div className="flex flex-wrap gap-2">{topics.map((id, i) => <Link key={id} to="/bahar/topic/$id" params={{ id }} className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-bold text-primary"><BookOpen className="size-4" />{ur ? "Asal bab" : "Source chapter"} {topics.length > 1 ? i + 1 : ""}</Link>)}</div>
  </div>;
}