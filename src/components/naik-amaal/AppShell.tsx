import { Link } from "@tanstack/react-router";
import { CalendarDays, Moon, MoonStar, Settings, Sparkles } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { isRamadan, toHijri } from "@/lib/naik-amaal/hijri";
import { useStore } from "@/lib/naik-amaal/store";
import { useT } from "@/lib/naik-amaal/i18n";

const TABS = [
  { to: "/", key: "tab_today", Icon: Moon },
  { to: "/calendar", key: "tab_calendar", Icon: CalendarDays },
  { to: "/extra", key: "tab_extra", Icon: Sparkles },
  { to: "/settings", key: "tab_settings", Icon: Settings },
] as const;

export function AppShell({
  title,
  subtitle,
  children,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const { t, lang } = useT();
  const { data } = useStore();
  const [ramadan, setRamadan] = useState(false);
  useEffect(
    () => setRamadan(isRamadan(toHijri(new Date(), data.settings.hijriOffset ?? -1))),
    [data.settings.hijriOffset],
  );
  const tabs = ramadan
    ? [TABS[0], { to: "/ramadan", key: "ramadan", Icon: MoonStar } as const, ...TABS.slice(1)]
    : TABS;
  return (
    <div className={`min-h-screen ${wide ? "today-shell" : ""}`}>
      <header
        className={
          wide ? "today-header border-b border-border/60" : "mx-auto w-full max-w-xl px-5 pt-8 pb-6"
        }
      >
        <div
          className={
            wide
              ? "mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-5 sm:px-6"
              : ""
          }
        >
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold text-foreground">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
          {wide ? (
            <Link to="/settings" aria-label={t("tab_settings")} className="icon-button md:hidden">
              <Settings className="size-4" />
            </Link>
          ) : null}
          {wide ? (
            <nav aria-label="Main navigation" className="hidden md:block">
              <ul className="flex gap-1">
                {tabs.map((tab) => (
                  <li key={tab.to}>
                    <Link
                      to={tab.to}
                      activeOptions={{ exact: tab.to === "/" }}
                      className="inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-bold text-muted-foreground hover:bg-secondary"
                      activeProps={{ className: "bg-primary/10 !text-primary" }}
                    >
                      <tab.Icon className="size-4" />
                      {tab.key === "ramadan" ? "Ramadan" : t(tab.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </header>
      <main
        className={`page-enter mx-auto w-full flex-1 space-y-4 px-4 pb-28 ${wide ? "max-w-6xl pt-5 sm:px-6 md:pb-10" : "max-w-xl"}`}
      >
        {children}
      </main>
      <nav
        aria-label="Main navigation"
        className={`app-tabbar fixed bottom-0 left-1/2 z-20 w-full max-w-xl -translate-x-1/2 border-t border-border glass-bar ${wide ? "md:hidden" : ""}`}
      >
        <ul className="flex">
          {tabs.map((tab) => (
            <li key={tab.to} className="min-w-0 flex-1">
              <Link
                to={tab.to}
                activeOptions={{ exact: tab.to === "/" }}
                className="tab-link flex flex-col items-center gap-1 px-1 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[11px] font-bold text-muted-foreground transition-colors"
                activeProps={{ className: "!text-primary is-active" }}
              >
                <span className="tab-icon"><tab.Icon aria-hidden className="size-5" strokeWidth={2} /></span>
                <span className="truncate max-w-full">
                  {tab.key === "ramadan" ? "Ramadan" : t(tab.key)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function Card({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`surface p-5 ${className}`}>
      {title ? (
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <h2 className="min-w-0 text-base font-bold text-foreground">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}
