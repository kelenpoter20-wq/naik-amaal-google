import { Link } from "@tanstack/react-router";
import { BookOpen, Check } from "lucide-react";
import { useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { readingsOn, rukuInfo, TOTAL_RUKUS } from "@/lib/naik-amaal/quran";

export function QuranTile({ date }: { date: string }) {
  const { data } = useStore();
  const ur = useLang() === "ur";
  const read = readingsOn(data.quran, date);
  const next = rukuInfo(data.quran.nextRuku);
  const done = read.length > 0;
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`grid size-11 place-items-center rounded-xl ${done ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}>
          {done ? <Check className="size-5" /> : <BookOpen className="size-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">{ur ? "Kya aaj Quran parha?" : "Did you read Quran today?"}</p>
          <p className="text-xs text-muted-foreground">
            {done
              ? `${ur ? "Aaj parhe" : "Read today"}: Ruku ${read.join(", ")}`
              : `${ur ? "Aaj ka" : "Today's"} Ruku ${next.ruku}/${TOTAL_RUKUS} · ${next.surahName} · Para ${next.para}`}
          </p>
        </div>
        <Link to="/quran" className="rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground">
          {done ? (ur ? "Aur parhein" : "Read more") : ur ? "Kholein" : "Open"}
        </Link>
      </div>
    </div>
  );
}
