import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Check, Lock, Palette, Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { PinPad } from "@/components/naik-amaal/PinPad";
import { ConfirmSheet } from "@/components/naik-amaal/ConfirmSheet";
import { CustomThemeEditor } from "@/components/naik-amaal/CustomThemeEditor";
import { FontPicker } from "@/components/naik-amaal/FontPicker";
import { PrayerSettings } from "@/components/naik-amaal/PrayerSettings";

import { useT, localName } from "@/lib/naik-amaal/i18n";
import { PRESET_LIST, type Preset } from "@/lib/naik-amaal/profiles";
import {
  addProfile,
  applyPreset,
  deleteProfile,
  hashPin,
  markUnlocked,
  patchProfile,
  replaceStore,
  setActiveProfile,
  setLang,
  useRoot,
  useStore,
  verifyPin,
  newId,
  type Profile,
  type StoreShape,
} from "@/lib/naik-amaal/store";
import { THEMES, type Theme } from "@/lib/naik-amaal/extra";

const title = "Settings — Naik Amaal";
const description =
  "Profiles, language, editable amaal lists, optional PIN lock and backups — all stored on your own device.";

export const Route = createFileRoute("/settings")({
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
  component: SettingsPage,
});

function SettingsPage() {
  const { t, lang } = useT();
  const { root } = useRoot();
  const { data, profile, update, reset } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [newName, setNewName] = useState("");
  const [newPreset, setNewPreset] = useState<Preset>("men");
  const [switchTo, setSwitchTo] = useState<Profile | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const [settingPin, setSettingPin] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [presetSwap, setPresetSwap] = useState<Preset | null>(null);

  /* ---------- backups ---------- */
  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `naik-amaal-${profile.name}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus("✓");
  };

  const importData = async (file: File) => {
    try {
      replaceStore(JSON.parse(await file.text()) as Partial<StoreShape>);
      setStatus("✓");
    } catch {
      setStatus("✗");
    }
  };

  /* ---------- catalogue editing ---------- */
  const renamePractice = (id: string, name: string) =>
    update((s) => ({
      ...s,
      practices: s.practices.map((p) => (p.id === id ? { ...p, practice_name: name } : p)),
    }));

  const removePractice = (id: string) =>
    update((s) => ({ ...s, practices: s.practices.filter((p) => p.id !== id) }));

  const renameSin = (id: string, name: string) =>
    update((s) => ({
      ...s,
      sin_defs: s.sin_defs.map((x) => (x.id === id ? { ...x, sin_name: name } : x)),
    }));

  const removeSin = (id: string) =>
    update((s) => ({ ...s, sin_defs: s.sin_defs.filter((x) => x.id !== id) }));

  const addSin = () =>
    update((s) => ({
      ...s,
      sin_defs: s.sin_defs.concat({ id: newId("sin"), sin_name: "", penalty: 3 }),
    }));

  /* ---------- profile switching ---------- */
  const trySwitch = (p: Profile) => {
    setPinError(null);
    if (p.id === profile.id) return;
    if (p.pinHash) {
      setSwitchTo(p);
      return;
    }
    setActiveProfile(p.id);
  };

  const submitSwitch = async (pin: string) => {
    if (!switchTo) return;
    if (await verifyPin(switchTo, pin)) {
      setActiveProfile(switchTo.id);
      markUnlocked(switchTo.id);
      setSwitchTo(null);
      return;
    }
    setPinError(t("wrong_pin"));
  };

  const savePin = async (pin: string) => {
    patchProfile(profile.id, { pinHash: await hashPin(pin) });
    markUnlocked(profile.id);
    setSettingPin(false);
  };

  return (
    <AppShell title={t("settings_title")} subtitle={t("settings_sub")}>
      {/* Language */}
      <Card title={t("language")}>
        <p className="mb-3 text-xs text-muted-foreground">{t("language_hint")}</p>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              { id: "en", label: "English" },
              { id: "ur", label: "Roman Urdu" },
            ] as const
          ).map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setLang(o.id)}
              className={`rounded-xl border px-3 py-3 text-sm font-bold transition-all active:scale-[0.98] ${
                lang === o.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </Card>

      <Card title={lang === "ur" ? "App ka rang" : "Appearance"}>
        <div className="grid grid-cols-3 gap-2">{THEMES.map(theme => { const unlocked = (data.settings.unlockedThemes ?? ["forest"]).includes(theme); const selected = (data.settings.selectedTheme ?? "forest") === theme; return <button key={theme} type="button" disabled={!unlocked} onClick={() => update(s => ({ ...s, settings: { ...s.settings, selectedTheme: theme, activeCustomTheme: undefined } }))} className={`theme-swatch theme-${theme} ${selected && !data.settings.activeCustomTheme ? "ring-2 ring-ring" : ""} disabled:grayscale`}><Palette className="size-4"/><span>{theme}</span>{!unlocked ? <Lock className="size-3"/> : null}</button>; })}</div><p className="mt-3 text-xs text-muted-foreground">{lang === "ur" ? "Seerah Quest mein 4/5 se naye rang unlock hote hain." : "Score 4/5 in a Seerah Quest to unlock new themes."}</p>
        <CustomThemeEditor settings={data.settings} lang={lang} save={fn => update(s => ({ ...s, settings: fn(s.settings) }))} />
      </Card>

      <Card title={lang === "ur" ? "Fonts" : "Fonts"}>
        <FontPicker settings={data.settings} lang={lang} save={fn => update(s => ({ ...s, settings: fn(s.settings) }))} />
      </Card>

      <Card title={lang === "ur" ? "Mehsoos karna" : "Feel"}>
        {([
          ["haptics", lang === "ur" ? "Halki vibration" : "Gentle vibrations", lang === "ur" ? "Button dabane par chhoti si thapki. Band rehti hai jab tak aap on na karein." : "A short, soft tap when you press things. Off until you turn it on."],
          ["motion", lang === "ur" ? "Kam harkat" : "Reduce motion", lang === "ur" ? "Animations band; sirf halka fade." : "Turns off springs and slides; only quick fades stay."],
        ] as const).map(([k, label, hint]) => (
          <label key={k} className="mt-2 flex items-start gap-3 text-sm text-foreground first:mt-0">
            <input type="checkbox" checked={k === "haptics" ? data.settings.haptics === true : data.settings.motion === "reduced"} onChange={(e) => update(s => ({ ...s, settings: { ...s.settings, ...(k === "haptics" ? { haptics: e.target.checked } : { motion: e.target.checked ? "reduced" : "auto" }) } }))} className="mt-1 size-4 accent-[oklch(var(--primary))]" />
            <span><span className="block font-semibold">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
          </label>
        ))}
      </Card>

      <Card title={lang === "ur" ? "Quran parhne ke auzar" : "Quran reading tools"}>
        {([
          ["repeatOn", lang === "ur" ? "Ruku dobara parhne ki ginti" : "Ruku repeat counter", lang === "ur" ? "Hifz, daur ya wazifa ke liye — har Ruku kitni baar parha." : "For Hifz, revision or a wazifa — counts how many times you read a Ruku."],
          ["scrollOn", lang === "ur" ? "Bina chhue upar/neeche" : "No-touch up/down buttons", lang === "ur" ? "Wuzu toot jaye to Quran ko chhue baghair safha aage karein." : "Move the page without touching the Quran text, e.g. if wudu breaks."],
        ] as const).map(([k, label, hint]) => (
          <label key={k} className="mt-2 flex items-start gap-3 text-sm text-foreground first:mt-0">
            <input type="checkbox" checked={data.quran[k] === true} onChange={(e) => update(s => ({ ...s, quran: { ...s.quran, [k]: e.target.checked } }))} className="mt-1 size-4 accent-[oklch(var(--primary))]" />
            <span><span className="block font-semibold">{label}</span><span className="block text-xs text-muted-foreground">{hint}</span></span>
          </label>
        ))}
      </Card>

      <PrayerSettings />
      <Link to="/extra" className="surface block p-4 text-sm font-bold text-primary">{lang === "ur" ? "Nafil amaal aur add-ons → Nafil Amaal tab" : "Extra ibadat & add-ons → Extra Ibadat tab"}</Link>
      <Link to="/badges" className="surface block p-4 text-sm font-bold text-primary">{lang === "ur" ? "Progress aur badges" : "Progress & badges"}</Link>

      {/* Profiles */}
      <Card title={t("profiles")}>
        <p className="mb-3 text-xs text-muted-foreground">{t("profiles_hint")}</p>
        <ul className="space-y-2">
          {root.profiles.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-2 rounded-2xl border border-border bg-secondary/40 px-3 py-3"
            >
              <input
                value={p.name}
                onChange={(e) => patchProfile(p.id, { name: e.target.value })}
                aria-label={t("profile_name")}
                className="min-w-0 flex-1 bg-transparent text-sm font-bold text-foreground focus:outline-none"
              />
              {p.pinHash ? <Lock aria-hidden className="size-3.5 text-muted-foreground" /> : null}
              {p.id === profile.id ? (
                <span className="rounded-2xl bg-primary/15 px-2 py-1 text-[11px] font-bold text-primary">
                  {t("active")}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => trySwitch(p)}
                  className="rounded-2xl bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground"
                >
                  {t("switch_to")}
                </button>
              )}
              {root.profiles.length > 1 ? (
                <button
                  type="button"
                  onClick={() => setDeleteId(p.id)}
                  aria-label={t("delete")}
                  className="text-muted-foreground"
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("profile_name")}
            className="min-w-0 flex-1 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
          />
          <select
            value={newPreset}
            onChange={(e) => setNewPreset(e.target.value as Preset)}
            aria-label={t("preset")}
            className="rounded-xl border border-border bg-secondary/40 px-2 py-2.5 text-xs font-semibold text-foreground"
          >
            {PRESET_LIST.map((p) => (
              <option key={p.id} value={p.id}>
                {lang === "ur" ? p.labelUr : p.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => {
              if (!newName.trim()) return;
              addProfile(newName, newPreset);
              setNewName("");
            }}
            className="rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground"
          >
            <Plus aria-hidden className="size-4" />
            <span className="sr-only">{t("add_profile")}</span>
          </button>
        </div>
      </Card>

      {/* Amaal list preset */}
      <Card title={t("preset")}>
        <div className="grid gap-2">
          {PRESET_LIST.map((p) => {
            const active = profile.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => !active && setPresetSwap(p.id)}
                className={`rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${
                  active ? "border-primary bg-primary/10" : "border-border bg-card"
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                  {lang === "ur" ? p.labelUr : p.label}
                  {active ? <Check aria-hidden className="size-4 text-primary" /> : null}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{p.blurb}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* PIN */}
      <Card title={t("protect_pin")}>
        <p className="mb-3 text-xs text-muted-foreground">{t("pin_hint")}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSettingPin(true)}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
          >
            {profile.pinHash ? t("change_pin") : t("set_pin")}
          </button>
          {profile.pinHash ? (
            <button
              type="button"
              onClick={() => patchProfile(profile.id, { pinHash: null, lockOnOpen: false })}
              className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground"
            >
              {t("remove_pin")}
            </button>
          ) : null}
        </div>
        {profile.pinHash ? (
          <label className="mt-4 flex items-center gap-3 text-sm text-foreground">
            <input
              type="checkbox"
              checked={profile.lockOnOpen === true}
              onChange={(e) => patchProfile(profile.id, { lockOnOpen: e.target.checked })}
              className="size-4 accent-[oklch(var(--primary))]"
            />
            {t("ask_on_open")}
          </label>
        ) : null}
      </Card>

      {/* Editable catalogues */}
      <Card title={t("catalogue")}>
        <p className="mb-3 text-xs text-muted-foreground">{t("catalogue_hint")}</p>

        <p className="mb-2 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          {t("good_deeds")}
        </p>
        <ul className="space-y-1.5">
          {data.practices.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <Pencil aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
              <input
                value={localName(p, p.practice_name, lang)}
                onChange={(e) => renamePractice(p.id, e.target.value)}
                className="min-w-0 flex-1 rounded-2xl border border-border bg-secondary/40 px-2.5 py-2 text-xs text-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removePractice(p.id)}
                aria-label={t("delete")}
                className="text-muted-foreground"
              >
                <Trash2 aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-5 mb-2 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          {t("bad_deeds")}
        </p>
        <ul className="space-y-1.5">
          {data.sin_defs.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <Pencil aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
              <input
                value={localName(s, s.sin_name, lang)}
                onChange={(e) => renameSin(s.id, e.target.value)}
                className="min-w-0 flex-1 rounded-2xl border border-border bg-secondary/40 px-2.5 py-2 text-xs text-foreground focus:outline-none"
              />
              <button
                type="button"
                onClick={() => removeSin(s.id)}
                aria-label={t("delete")}
                className="text-muted-foreground"
              >
                <Trash2 aria-hidden className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={addSin}
            className="rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground"
          >
            {t("add")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(profile.id, profile.preset)}
            className="rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground"
          >
            {t("reset_list")}
          </button>
        </div>
      </Card>

      {/* Backup */}
      <Card title={t("backup")}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportData}
            className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground"
          >
            {t("export_backup")}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground"
          >
            {t("import_backup")}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importData(file);
              e.target.value = "";
            }}
          />
        </div>
      </Card>

      {/* Danger zone */}
      <Card title={t("danger_zone")}>
        {confirming ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <input
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
                placeholder="ERASE"
                className="min-w-0 flex-1 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground focus:outline-none"
              />
              <button
                type="button"
                disabled={phrase.trim().toUpperCase() !== "ERASE"}
                onClick={() => {
                  reset();
                  setPhrase("");
                  setConfirming(false);
                  setStatus("✓");
                }}
                className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-bold text-destructive-foreground disabled:opacity-40"
              >
                {t("reset_all")}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground"
              >
                {t("cancel")}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-xl border border-destructive px-4 py-2.5 text-sm font-bold text-destructive"
          >
            {t("reset_all")}
          </button>
        )}
      </Card>

      {status ? (
        <p className="px-1 text-center text-xs text-muted-foreground">{status}</p>
      ) : null}

      {/* PIN sheets */}
      {switchTo || settingPin ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/90 px-6 backdrop-blur">
          <PinPad
            title={switchTo ? switchTo.name : t("set_pin")}
            subtitle={t("enter_pin")}
            error={pinError}
            onComplete={(pin) => void (switchTo ? submitSwitch(pin) : savePin(pin))}
            onCancel={() => {
              setSwitchTo(null);
              setSettingPin(false);
              setPinError(null);
            }}
          />
        </div>
      ) : null}

      {deleteId ? (
        <ConfirmSheet
          title={t("delete")}
          description={t("reset_all")}
          confirmLabel={t("delete")}
          onConfirm={() => {
            deleteProfile(deleteId);
            setDeleteId(null);
          }}
          onClose={() => setDeleteId(null)}
        />
      ) : null}

      {presetSwap ? (
        <ConfirmSheet
          title={t("preset")}
          description={t("catalogue_hint")}
          confirmLabel={t("switch_to")}
          onConfirm={() => {
            applyPreset(profile.id, presetSwap);
            setPresetSwap(null);
          }}
          onClose={() => setPresetSwap(null)}
        />
      ) : null}
    </AppShell>
  );
}
