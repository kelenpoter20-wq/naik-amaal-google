import { Link, createFileRoute } from "@tanstack/react-router";
import { useT } from "@/lib/naik-amaal/i18n";
import { useMemo, useState } from "react";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import {
  DAY_NAMES,
  MONTH_NAMES,
  TONE_CLASS,
  formatDateDisplay,
  getScoreTone,
  getTodayStr,
} from "@/lib/naik-amaal/domain";
import { isSealed, loggedDates, scoreForDate } from "@/lib/naik-amaal/selectors";
import { useStore } from "@/lib/naik-amaal/store";

const title = "Prayer Calendar — Naik Amaal";
const description =
  "See every logged day of prayers and practices on a monthly grid, coloured by your Amaal score.";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CalendarPage,
});

function CalendarPage() {
  const { t } = useT();
  const { data, ready } = useStore();
  const todayStr = getTodayStr();
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState<string | null>(null);

  const logged = useMemo(() => new Set(loggedDates(data)), [data]);

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();

  const cells: (string | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const m = cursor.month + 1;
      return `${cursor.year}-${m < 10 ? "0" + m : m}-${day < 10 ? "0" + day : day}`;
    }),
  ];

  const shiftMonth = (delta: number) =>
    setCursor((c) => {
      const d = new Date(c.year, c.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const selectedResult = selected ? scoreForDate(data, selected) : null;
  const selectedEntry = selected ? data.daily_entries.find((e) => e.date === selected) : undefined;

  return (
    <AppShell title={t("calendar_title")} subtitle={t("calendar_sub")}>
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <NavButton label="Previous month" onClick={() => shiftMonth(-1)}>
            ‹
          </NavButton>
          <p className="text-sm font-bold text-foreground">
            {MONTH_NAMES[cursor.month]} {cursor.year}
          </p>
          <NavButton label="Next month" onClick={() => shiftMonth(1)}>
            ›
          </NavButton>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {DAY_NAMES.map((d) => (
            <div key={d} className="pb-1 text-[10px] font-bold text-muted-foreground">
              {d.slice(0, 1)}
            </div>
          ))}
          {cells.map((date, idx) => {
            if (!date) return <div key={`empty-${idx}`} />;
            const has = ready && logged.has(date);
            const score = has ? scoreForDate(data, date).total : 0;
            const tone = getScoreTone(score);
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelected(date)}
                className={`aspect-square rounded-2xl text-xs font-semibold transition-colors ${
                  has ? `${TONE_CLASS[tone].bg} ${TONE_CLASS[tone].text}` : "bg-secondary/40 text-muted-foreground"
                } ${date === todayStr ? "ring-2 ring-ring" : ""} ${
                  selected === date ? "outline outline-2 outline-primary" : ""
                }`}
              >
                {parseInt(date.slice(-2), 10)}
              </button>
            );
          })}
        </div>
      </Card>

      {selected && selectedResult ? (
        <Card title={formatDateDisplay(selected)}>
          {logged.has(selected) ? (
            <div className="space-y-2 text-sm">
              <Row label="Amaal score" value={`${selectedResult.total}/100`} />
              <Row label="Faraz completed" value={`${selectedResult.prayersDone}/5`} />
              <Row label="Practices" value={`${selectedResult.practicesPercent}%`} />
              <Row label="Sin penalty" value={`−${selectedResult.sinsPenalty}`} />
              {selectedEntry?.is_exempted ? <Row label="Status" value="Exempted" /> : null}
              {selectedEntry?.logged_at ? <Row label="Status" value="Sealed" /> : null}
              {selectedEntry?.edited_at ? <Row label="Edited" value="Yes" /> : null}
              {selectedEntry?.reflection ? (
                <p className="mt-3 rounded-xl bg-secondary/50 p-3 text-xs text-muted-foreground">
                  {selectedEntry.reflection}
                </p>
              ) : null}
              <Link
                to="/day/$date"
                params={{ date: selected }}
                className="mt-4 block rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground"
              >
                {isSealed(data, selected) ? "Open & review this day" : "Open & edit this day"}
              </Link>
            </div>
          ) : (
            <div>
              <p className="text-sm text-muted-foreground">Nothing logged on this day.</p>
              {selected <= todayStr ? (
                <Link
                  to="/day/$date"
                  params={{ date: selected }}
                  className="mt-4 block rounded-xl border border-border px-4 py-3 text-center text-sm font-bold text-foreground"
                >
                  Log this day now
                </Link>
              ) : null}
            </div>
          )}
        </Card>
      ) : null}

      <Card>
        <div className="text-center">
          <p className="text-base font-bold text-foreground">Monthly Spiritual Overview</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {ready ? logged.size : 0} day{logged.size === 1 ? "" : "s"} logged total
          </p>
        </div>
      </Card>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-bold text-foreground">{value}</span>
    </div>
  );
}

function NavButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="size-9 rounded-2xl border border-border bg-secondary/40 text-lg font-bold text-foreground transition-colors hover:bg-secondary"
    >
      {children}
    </button>
  );
}
