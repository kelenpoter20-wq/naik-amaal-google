import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Card } from "./AppShell";
import { GuideSheet } from "./GuideSheet";
import { CloseDayCard } from "./CloseDayCard";
import { addonOn } from "@/lib/naik-amaal/addons";
import {
  BookOpen,
  Info,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  CheckCheck,
} from "lucide-react";
import { ToggleRow } from "./ToggleRow";
import { PrayerQualityRow } from "./PrayerQualityRow";
import { QazaCard } from "./QazaCard";
import { qazaOwed } from "@/lib/naik-amaal/todayFocus";
import { MuhasabaPanel } from "./MuhasabaPanel";
import { ConfirmSheet, Sheet } from "./ConfirmSheet";
import {
  PRAYER_NAMES,
  formatDateDisplay,
  getDayName,
  getTodayStr,
  isFriday,
  shiftDays,
  type PrayerQuality,
} from "@/lib/naik-amaal/domain";
import {
  activePractices,
  allPractices,
  isSealed,
  prayerQualityOn,
  qazaFulfilledOn,
  scoreForDate,
} from "@/lib/naik-amaal/selectors";
import { newId, useStore } from "@/lib/naik-amaal/store";
import { localName, useT } from "@/lib/naik-amaal/i18n";
import { defaultTriggers, iconFor, lessonFor, barakahOn, text } from "@/lib/naik-amaal/extra";
import { ItemIcon } from "./ItemIcon";
import { LessonSheet } from "./LessonSheet";
import { AdaabTracker } from "./AdaabTracker";
import { QuranTile } from "./QuranTile";
import { Button } from "@/components/ui/button";

export function DayView({
  date,
  context,
  compact = false,
}: {
  date: string;
  context?: ReactNode;
  compact?: boolean;
}) {
  const { data, ready, update, config } = useStore();
  const { t, lang } = useT();
  const navigate = useNavigate();

  const today = getTodayStr();
  const isToday = date === today;
  const isFuture = date > today;

  const [newPracticeName, setNewPracticeName] = useState("");
  const [newPracticeWeight, setNewPracticeWeight] = useState(2);
  const [reflectionDraft, setReflectionDraft] = useState("");
  const [managing, setManaging] = useState(false);
  const [editUnlocked, setEditUnlocked] = useState(false);
  const [askEdit, setAskEdit] = useState(false);
  const [sinSheet, setSinSheet] = useState<string | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [otherTrigger, setOtherTrigger] = useState("");

  const entry = data.daily_entries.find((e) => e.date === date);
  const sealed = isSealed(data, date);
  const isExempted = entry?.is_exempted === true;
  const editable = !isFuture && (!sealed || editUnlocked);

  const practices = useMemo(() => allPractices(data), [data]);
  const visiblePractices = useMemo(() => activePractices(data), [data]);
  const result = useMemo(() => scoreForDate(data, date), [data, date]);

  useEffect(() => {
    setReflectionDraft(entry?.reflection ?? "");
  }, [entry?.reflection, date]);

  useEffect(() => {
    setEditUnlocked(false);
  }, [date]);

  useEffect(() => {
    if (!ready || !isToday) return;
    if (result.prayersDone >= 5 && result.missedFaraz === 0 && !celebrated) {
      setCelebrated(true);
      setShowCelebration(true);
      window.setTimeout(() => setShowCelebration(false), 4000);
    }
    if (result.prayersDone < 5 && celebrated) setCelebrated(false);
  }, [ready, isToday, result.prayersDone, result.missedFaraz, celebrated]);

  const markEdited = (s: typeof data) =>
    sealed
      ? {
          ...s,
          daily_entries: s.daily_entries.map((e) =>
            e.date === date ? { ...e, edited_at: new Date().toISOString() } : e,
          ),
        }
      : s;

  const setQuality = (name: string, quality: PrayerQuality) =>
    update((s) => {
      const previous = s.prayers.find((p) => p.date === date && p.prayer_name === name);
      const prayers = previous
        ? s.prayers.map((p) =>
            p.date === date && p.prayer_name === name
              ? { ...p, quality, is_completed: quality !== "missed" }
              : p,
          )
        : s.prayers.concat({
            date,
            prayer_name: name,
            quality,
            is_completed: quality !== "missed",
          });

      /* Auto-Qaza: a missed Faraz goes straight into the Qaza ledger, and the
         entry is reversed if the day is later corrected. */
      const autoNote = `auto:${date}:${name}`;
      const wasMissed = previous?.quality === "missed";
      const nowMissed = quality === "missed";
      let qaza_tracker = s.qaza_tracker;
      let qaza_events = s.qaza_events;

      const bump = (delta: number) => {
        const row = qaza_tracker.find((q) => q.prayer_name === name);
        qaza_tracker = row
          ? qaza_tracker.map((q) =>
              q.prayer_name === name ? { ...q, count: Math.max(0, (q.count || 0) + delta) } : q,
            )
          : qaza_tracker.concat({ prayer_name: name, count: Math.max(0, delta) });
      };

      if (!wasMissed && nowMissed) {
        bump(1);
        qaza_events = qaza_events.concat({
          id: newId("qz"),
          date,
          prayer_name: name,
          delta: 1,
          created_at: new Date().toISOString(),
          note: autoNote,
        });
      } else if (wasMissed && !nowMissed) {
        const auto = qaza_events.find((e) => e.note === autoNote && e.delta > 0);
        if (auto) {
          bump(-1);
          qaza_events = qaza_events.filter((e) => e.id !== auto.id);
        }
      }

      return markEdited({ ...s, prayers, qaza_tracker, qaza_events });
    });

  const practiceDone = (id: string) =>
    data.practice_logs.some((l) => l.date === date && l.practice_id === id && l.is_completed);

  const togglePractice = (id: string) =>
    update((s) => {
      const exists = s.practice_logs.find((l) => l.date === date && l.practice_id === id);
      const practice_logs = exists
        ? s.practice_logs.map((l) =>
            l.date === date && l.practice_id === id ? { ...l, is_completed: !l.is_completed } : l,
          )
        : s.practice_logs.concat({ date, practice_id: id, is_completed: true });
      return markEdited({ ...s, practice_logs });
    });

  const [mulkInfo, setMulkInfo] = useState(false);
  const mulkDone = Boolean(data.muhasaba.find((m) => m.date === date)?.mulk);
  const toggleMulk = () =>
    update((s) => {
      const cur = s.muhasaba.find((m) => m.date === date) ?? { date };
      return markEdited({
        ...s,
        muhasaba: s.muhasaba.filter((m) => m.date !== date).concat({ ...cur, mulk: !cur.mulk }),
      });
    });

  const sinRow = (name: string) =>
    data.sins_avoided.find((s) => s.date === date && s.sin_name === name);

  const toggleSin = (name: string) => {
    const existing = sinRow(name);
    if (existing) {
      update((s) =>
        markEdited({
          ...s,
          sins_avoided: s.sins_avoided.filter((x) => !(x.date === date && x.sin_name === name)),
        }),
      );
      return;
    }
    update((s) =>
      markEdited({ ...s, sins_avoided: s.sins_avoided.concat({ date, sin_name: name }) }),
    );
    setSinSheet(name);
  };

  const patchSin = (name: string, patch: { trigger?: string; istighfar?: boolean }) =>
    update((s) => ({
      ...s,
      sins_avoided: s.sins_avoided.map((x) =>
        x.date === date && x.sin_name === name ? { ...x, ...patch } : x,
      ),
    }));

  const patchEntry = (patch: Partial<(typeof data)["daily_entries"][number]>) =>
    update((s) => {
      const exists = s.daily_entries.find((e) => e.date === date);
      const daily_entries = exists
        ? s.daily_entries.map((e) => (e.date === date ? { ...e, ...patch } : e))
        : s.daily_entries.concat({ date, ...patch });
      return { ...s, daily_entries };
    });

  const addCustomPractice = () => {
    const name = newPracticeName.trim();
    if (!name) return;
    update((s) => ({
      ...s,
      practices: s.practices.concat({
        id: `custom-${Date.now()}`,
        practice_name: name,
        practice_type: "Custom",
        weight: newPracticeWeight,
        is_default: false,
        disabled: false,
      }),
    }));
    setNewPracticeName("");
    setNewPracticeWeight(2);
  };

  const setPracticeDisabled = (id: string, disabled: boolean) =>
    update((s) => {
      const base = practices.find((p) => p.id === id);
      if (!base) return s;
      const exists = s.practices.some((p) => p.id === id);
      return {
        ...s,
        practices: exists
          ? s.practices.map((p) => (p.id === id ? { ...p, disabled } : p))
          : s.practices.concat({ ...base, disabled }),
      };
    });

  const logTheDay = () => {
    const now = new Date().toISOString();
    patchEntry({
      reflection: reflectionDraft,
      is_locked: true,
      score_snapshot: result.total,
      barakah_snapshot: barakahOn(data, date),
      ...(sealed ? { edited_at: now } : { logged_at: now }),
    });
    setEditUnlocked(false);
  };

  const ikhlasId = data.muhasaba.find((m) => m.date === date)?.ikhlas;
  const daySins = data.sins_avoided.filter((s) => s.date === date);
  const closeSummary = {
    exempt: isExempted,
    prayersDone: result.prayersDone,
    missed: result.missedFaraz,
    jamaat: result.jamaatCount,
    fajrJamaat: prayerQualityOn(data, date, "Fajr") === config.quality[0]?.id,
    sins: daySins.map((s) => s.sin_name),
    repented: daySins.length > 0 && daySins.every((s) => s.istighfar),
    deedsDone: visiblePractices.filter((p) => practiceDone(p.id)).length,
    deedsTotal: visiblePractices.length,
    mulk: Boolean(data.muhasaba.find((m) => m.date === date)?.mulk),
    parents: Boolean(data.muhasaba.find((m) => m.date === date)?.parents?.length),
    ikhlasAllah: ikhlasId === "allah" || ikhlasId === "corrected",
  };

  if (!ready) {
    return (
      <Card>
        <p className="text-sm text-muted-foreground">{t("loading_day")}</p>
      </Card>
    );
  }

  const goto = (d: string) =>
    d === today ? navigate({ to: "/" }) : navigate({ to: "/day/$date", params: { date: d } });

  return (
    <>
      <div className={compact ? "today-layout" : "contents"}>
        <div className={compact ? "min-w-0 space-y-4" : "contents"}>
          <Card className={compact ? "today-date" : ""}>
            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
              <NavArrow label={t("prev_day")} onClick={() => goto(shiftDays(date, -1))}>
                ‹
              </NavArrow>
              <div className="min-w-0 text-center">
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  {getDayName(date)}
                  {isToday ? ` · ${t("today_word")}` : ""}
                </p>
                <p className="text-sm font-semibold text-foreground">{formatDateDisplay(date)}</p>
              </div>
              <NavArrow
                label={t("next_day")}
                disabled={date >= today}
                onClick={() => goto(shiftDays(date, 1))}
              >
                ›
              </NavArrow>
            </div>

            {!isToday ? (
              <div className="mt-2 text-center">
                <Link to="/" className="text-xs font-bold text-primary">
                  {t("back_to_today")}
                </Link>
              </div>
            ) : null}
          </Card>

          {context}
          {isFuture ? (
            <Card>
              <p className="text-sm text-muted-foreground">{t("future_day")}</p>
            </Card>
          ) : null}

          {sealed ? (
            <Card>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-foreground">
                    {editUnlocked ? t("editing_sealed") : t("sealed_title")}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("logged_word")}{" "}
                    {entry?.logged_at ? new Date(entry.logged_at).toLocaleString() : ""}
                    {entry?.edited_at ? t("edited_since") : ""}
                  </p>
                </div>
                {editUnlocked ? (
                  <button
                    type="button"
                    onClick={() => setEditUnlocked(false)}
                    className="shrink-0 rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground"
                  >
                    {t("done")}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAskEdit(true)}
                    className="shrink-0 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground"
                  >
                    {t("edit_this_day")}
                  </button>
                )}
              </div>
            </Card>
          ) : null}

          <QuranTile date={date} />
          {compact && !isFuture ? (
            <MuhasabaPanel date={date} editable={editable} reflection={reflectionDraft} />
          ) : null}
        </div>
        <div className={compact ? "min-w-0 space-y-4" : "contents"}>
          <Card
            title={t("faraz_salah")}
            action={
              <span className="text-xs font-semibold text-muted-foreground">
                {PRAYER_NAMES.filter((n) => prayerQualityOn(data, date, n) !== null).length}/5
              </span>
            }
          >
            {isExempted ? (
              <p className="mb-3 rounded-2xl bg-secondary px-3 py-2 text-xs text-foreground">
                {t("exempted_note")}
              </p>
            ) : null}
            <div>
              {PRAYER_NAMES.map((name) => (
                <PrayerQualityRow
                  key={name}
                  name={name}
                  options={config.quality}
                  scoring={config.scoring}
                  value={prayerQualityOn(data, date, name)}
                  disabled={!editable || isExempted}
                  onChange={(q) => setQuality(name, q)}
                  {...(name === "Fajr" && config.id === "men"
                    ? { onLearn: () => setLessonId("jamaat") }
                    : {})}
                />
              ))}
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground">{t("auto_qaza_added")}</p>
            {isFriday(date) ? (
              <p className="mt-3 rounded-xl bg-primary/10 px-3 py-2 text-xs text-primary">
                {t("jumuah_note")}
              </p>
            ) : null}
          </Card>

          <Card
            title={t("good_deeds")}
            action={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setManaging((v) => !v)}
                className="gap-1.5 px-2 text-xs text-primary"
              >
                <Pencil className="size-3.5" />
                {managing ? t("done") : t("manage")}
              </Button>
            }
          >
            <div>
              {(managing
                ? practices
                : visiblePractices.filter(
                    (p) =>
                      !(compact && p.id === "quran-surah-mulk" && addonOn(data.addons, "mulk")),
                  )
              ).map((p) => (
                <div key={p.id}>
                  <ToggleRow
                    label={localName(p, p.practice_name, lang)}
                    compact={compact}
                    onLearn={
                      !managing && lessonFor(p)
                        ? () => setLessonId(lessonFor(p) ?? null)
                        : undefined
                    }
                    learnLabel={lang === "ur" ? "Aur seekhein" : "Learn more"}
                    checked={practiceDone(p.id)}
                    icon={<ItemIcon name={iconFor(p)} itemId={p.icon ? undefined : p.id} />}
                    disabled={!editable || managing || p.disabled === true}
                    onToggle={() => togglePractice(p.id)}
                  />
                  {managing ? (
                    <div className="mt-1 mb-2 flex items-center gap-2 px-1">
                      <button
                        type="button"
                        onClick={() => setPracticeDisabled(p.id, !p.disabled)}
                        className="ml-auto rounded-2xl border border-border px-2.5 py-1 text-[11px] font-bold text-foreground"
                      >
                        {p.disabled ? t("enable") : t("disable")}
                      </button>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            {!managing && addonOn(data.addons, "mulk") ? (
              <div className="mt-2">
                <ToggleRow
                  label={
                    lang === "ur" ? "Aaj Surah Al-Mulk parhi?" : "Recited Surah Al-Mulk today?"
                  }
                  checked={mulkDone}
                  icon={<ItemIcon name="book" />}
                  disabled={!editable}
                  onToggle={toggleMulk}
                />
                <div className="ml-12 mt-1 flex items-center gap-3">
                  <Link
                    to="/surah/$n"
                    params={{ n: "67" }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-primary"
                  >
                    <BookOpen className="size-3.5" />
                    {lang === "ur" ? "Abhi parhein" : "Read it now"}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMulkInfo(true)}
                    aria-label={lang === "ur" ? "Fazilat" : "Rewards"}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-primary"
                  >
                    <Info className="size-3.5" />
                    {lang === "ur" ? "Fazilat" : "Rewards"}
                  </button>
                </div>
              </div>
            ) : null}
            {mulkInfo ? <GuideSheet id="mulk" onClose={() => setMulkInfo(false)} /> : null}
            {!managing ? <AdaabTracker date={date} compact={compact} disabled={!editable} /> : null}
            {managing ? (
              <div>
                {" "}
                <div className="mt-3 flex gap-2">
                  <input
                    value={newPracticeName}
                    onChange={(e) => setNewPracticeName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addCustomPractice()}
                    placeholder={t("add_own_practice")}
                    disabled={!editable}
                    className="min-w-0 flex-1 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="button"
                    onClick={addCustomPractice}
                    disabled={!editable}
                    className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                  >
                    {t("add")}
                  </button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setManaging(true)}
                className="mt-3 gap-1.5 px-2 text-xs text-muted-foreground"
              >
                <Plus />
                {t("add_own_practice")}
              </Button>
            )}
          </Card>

          <Card title={t("sins_title")}>
            <p className="mb-3 text-xs text-muted-foreground">{t("sins_hint")}</p>
            <div>
              {(data.sin_defs || []).map((s) => {
                const row = sinRow(s.sin_name);
                return (
                  <div key={s.id}>
                    <ToggleRow
                      compact={compact}
                      onLearn={lessonFor(s) ? () => setLessonId(lessonFor(s) ?? null) : undefined}
                      learnLabel={lang === "ur" ? "Samjhein" : "Understand"}
                      label={localName(s, s.sin_name, lang)}
                      checked={Boolean(row)}
                      icon={
                        <ItemIcon
                          name={iconFor(s)}
                          itemId={s.icon ? undefined : s.id}
                          tone="destructive"
                        />
                      }
                      disabled={!editable}
                      tone="destructive"
                      onToggle={() => toggleSin(s.sin_name)}
                    />
                    {row ? (
                      <button
                        type="button"
                        disabled={!editable}
                        onClick={() => setSinSheet(s.sin_name)}
                        className="mt-1 mb-2 px-1 text-[11px] font-semibold text-muted-foreground disabled:opacity-50"
                      >
                        {row.trigger ? `${t("trigger")}: ${row.trigger}` : t("add_trigger")}
                        {row.istighfar ? ` · ${t("istighfar_made")}` : ""}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <details className="today-disclosure" open={qazaOwed(data) > 0 || !compact ? true : undefined}>
            <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-sm font-bold text-foreground">
              <span>{lang === "ur" ? "Qaza ka hisaab" : "Qaza ledger"}{qazaOwed(data) > 0 ? ` · ${qazaOwed(data)}` : ""}</span>
              <ChevronDown className="size-4 text-muted-foreground" />
            </summary>
            <QazaCard date={date} />
          </details>

          {!compact && !isFuture ? (
            <MuhasabaPanel date={date} editable={editable} reflection={reflectionDraft} />
          ) : null}

          {!isFuture ? (
            <CloseDayCard
              date={date}
              summary={closeSummary}
              editable={editable}
              sealed={sealed}
              reflection={reflectionDraft}
              setReflection={setReflectionDraft}
              saveReflection={() => editable && patchEntry({ reflection: reflectionDraft })}
              exempt={isExempted}
              toggleExempt={() => patchEntry({ is_exempted: !isExempted })}
              onLog={logTheDay}
              onRequestEdit={() => setAskEdit(true)}
            />
          ) : null}
        </div>
      </div>

      {askEdit ? (
        <ConfirmSheet
          title={t("edit_sealed_q")}
          description={t("edit_sealed_desc")}
          confirmLabel={t("unlock_edit")}
          onConfirm={() => {
            setEditUnlocked(true);
            setAskEdit(false);
          }}
          onClose={() => setAskEdit(false)}
        />
      ) : null}

      {sinSheet ? (
        <Sheet title={sinSheet} description={t("trigger_hint")} onClose={() => setSinSheet(null)}>
          <div className="flex flex-wrap gap-2">
            {defaultTriggers(
              data.sin_defs.find((s) => s.sin_name === sinSheet) ?? {
                id: "",
                sin_name: sinSheet,
                penalty: 0,
              },
            ).map((trg) => {
              const label = text(trg, lang);
              const active = sinRow(sinSheet)?.trigger === label;
              return (
                <button
                  key={trg.en}
                  type="button"
                  onClick={() => patchSin(sinSheet, { trigger: label })}
                  className={`rounded-2xl border px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-card text-muted-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2">
            <input
              value={otherTrigger}
              onChange={(e) => setOtherTrigger(e.target.value)}
              placeholder={lang === "ur" ? "Koi aur sabab" : "Other trigger"}
              className="min-w-0 flex-1 rounded-2xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground"
            />
            <button
              type="button"
              disabled={!otherTrigger.trim()}
              onClick={() => {
                patchSin(sinSheet, { trigger: otherTrigger.trim() });
                setOtherTrigger("");
              }}
              className="rounded-2xl border border-border px-3 text-xs font-bold text-foreground disabled:opacity-40"
            >
              {t("add")}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              patchSin(sinSheet, { istighfar: true });
              setSinSheet(null);
            }}
            className="mt-4 w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"
          >
            {t("istighfar_btn")}
          </button>
          <button
            type="button"
            onClick={() => setSinSheet(null)}
            className="mt-2 w-full rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground"
          >
            {t("close")}
          </button>
        </Sheet>
      ) : null}

      {lessonId ? <LessonSheet lessonId={lessonId} onClose={() => setLessonId(null)} /> : null}

      {showCelebration ? (
        <button
          type="button"
          onClick={() => setShowCelebration(false)}
          className="page-enter fixed inset-x-4 bottom-24 z-30 mx-auto flex max-w-sm items-center gap-3 rounded-2xl border border-primary/40 bg-card solid-read p-4 text-left shadow-xl"
          aria-live="polite"
        >
          <CheckCheck className="size-6 shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-extrabold text-foreground">{t("all_faraz_done")}</span>
            <span className="block text-xs text-muted-foreground">Alhamdulillah · {t("continue")}</span>
          </span>
        </button>
      ) : null}
    </>
  );
}


function NavArrow({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: string;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="size-9 shrink-0 rounded-2xl border border-border bg-secondary/40 text-lg font-bold text-foreground transition-colors hover:bg-secondary disabled:opacity-30"
    >
      {children === "‹" ? <ChevronLeft /> : <ChevronRight />}
    </Button>
  );
}
