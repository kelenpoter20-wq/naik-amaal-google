import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BookmarkX, Check, MapPin, Pause, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/naik-amaal/store";
import { activeSeconds, spendCredit, consecutivePassages, dwellNeeded, emptyReading, passageComplete, readingKey, resetScope, saveEvidence, type ReadingState } from "@/lib/naik-amaal/reading";

const CHANGE = "naik-reading-change";
function readState(pid: string): ReadingState {
  try {
    const value = JSON.parse(localStorage.getItem(readingKey(pid)) || "null") as ReadingState | null;
    return value && value.anchors && value.threads && value.disabled && value.read && value.tafseer ? value : emptyReading();
  } catch { return emptyReading(); }
}
function change(pid: string, fn: (state: ReadingState) => ReadingState) {
  try { localStorage.setItem(readingKey(pid), JSON.stringify(fn(readState(pid)))); window.dispatchEvent(new Event(CHANGE)); } catch { /* Keep readers usable when storage is unavailable. */ }
}
const snapshots = new Map<string, ReadingState>();
const subscribers = new Set<() => void>();
const serverSnapshot = emptyReading();
const invalidate = () => { snapshots.clear(); subscribers.forEach(callback => callback()); };
function subscribe(callback: () => void) {
  if (!subscribers.size) { window.addEventListener(CHANGE, invalidate); window.addEventListener("storage", invalidate); }
  subscribers.add(callback);
  return () => { subscribers.delete(callback); if (!subscribers.size) { window.removeEventListener(CHANGE, invalidate); window.removeEventListener("storage", invalidate); } };
}
function snapshot(pid: string) {
  let value = snapshots.get(pid); if (!value) { value = readState(pid); snapshots.set(pid, value); } return value;
}
export function useReadingHistory() {
  const { profile } = useStore();
  const state = useSyncExternalStore(subscribe, () => snapshot(profile.id), () => serverSnapshot);
  return { state, update: (fn: (s: ReadingState) => ReadingState) => change(profile.id, fn) };
}
const ReadingContext = createContext("");
export const useReadingScope = () => useContext(ReadingContext);
export function ReadingGroup({ id, children, className, open = false }: { id: string | number; children: ReactNode; className?: string; open?: boolean }) {
  const parent = useContext(ReadingContext);
  const scope = `${parent}/${id}`;
  return <ReadingContext.Provider value={scope}><details data-reading-group data-reading-scope={scope} className={className} open={open}>{children}</details></ReadingContext.Provider>;
}
export function usePassageOpen(id: string, initial = false) {
  const scope = useContext(ReadingContext);
  const [open, setOpen] = useState(initial);
  useEffect(() => {
    const listen = (event: Event) => { const detail = (event as CustomEvent<{ scope: string; id: string }>).detail; if (scope && detail.scope === scope && detail.id !== id) setOpen(false); };
    window.addEventListener("reading-expansion", listen); return () => window.removeEventListener("reading-expansion", listen);
  }, [scope, id]);
  const choose = (value: boolean) => { setOpen(value); if (value && scope) window.dispatchEvent(new CustomEvent("reading-expansion", { detail: { scope, id } })); };
  return [open, choose] as const;
}

/** Source identity is shared across views; resume identity belongs to its smallest group. */
export function ReadingItem({ id, text, children, onResume }: { id: string; text: string; children: ReactNode; onResume?: () => void }) {
  const { state, update } = useReadingHistory();
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = element.current; const resume = () => onResume?.(); el?.addEventListener("reading-open", resume); return () => el?.removeEventListener("reading-open", resume); }, [onResume]);
  const { lang } = useStore();
  return <div ref={element} data-reading-item={id} data-reading-length={text.trim().length} className="relative scroll-mt-20">
    {children}
    {state.read[id] ? <Button variant="ghost" size="icon" title={lang === "ur" ? "Parha hua — nishan hatayein" : "Read — remove mark"} aria-label="Remove automatic read mark" onClick={() => update(s => ({ ...s, read: { ...s.read, [id]: false } }))} className="absolute right-1 top-1 size-6 text-muted-foreground"><Check className="size-3" /></Button> : null}
  </div>;
}

function leafScope(element: Element, fallback: string) { return element.closest<HTMLElement>("[data-reading-scope]")?.dataset['readingScope'] || fallback; }
function visible(element: Element) {
  const rect = element.getBoundingClientRect();
  return element.getClientRects().length > 0 && rect.bottom > 65 && rect.top < window.innerHeight - 80;
}
function reveal(element: HTMLElement, root: HTMLElement) {
  const ancestors: HTMLDetailsElement[] = [];
  let parent: HTMLElement | null = element.parentElement;
  while (parent && parent !== root) { if (parent instanceof HTMLDetailsElement) ancestors.unshift(parent); parent = parent.parentElement; }
  for (const detail of ancestors) detail.open = true;
  element.dispatchEvent(new Event("reading-open", { bubbles: false }));
}
type Chunk = { range: Range; chars: number; seconds: number; item: HTMLElement; index: number; total: number };

export function ReadingArea({ section, children }: { section: string; children: ReactNode }) {
  const { profile, lang } = useStore();
  const { state, update } = useReadingHistory();
  const root = useRef<HTMLDivElement>(null);
  const [scope, setScope] = useState(section);
  const [menu, setMenu] = useState(false);
  const [notice, setNotice] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const resetThisVisit = useRef(new Set<string>());
  const candidate = useRef<{ item: string; fraction: number; scope: string } | null>(null);
  const ur = lang === "ur";

  useEffect(() => {
    const container = root.current; if (!container) return;
    let disposed = false, restored = false, userMoved = false;
    setRestoring(true); setNotice(false); setScope(section); resetThisVisit.current.clear(); candidate.current = null;
    const saved = readState(profile.id);
    const savedScope = saved.threads[section];
    const anchor = savedScope ? saved.anchors[savedScope] : undefined;
    const tryRestore = () => {
      if (disposed || restored || userMoved) return;
      if (!anchor || (savedScope && saved.disabled[savedScope])) { restored = true; setRestoring(false); return; }
      const item = Array.from(container.querySelectorAll<HTMLElement>("[data-reading-item]")).find(e => e.dataset['readingItem'] === anchor.item && leafScope(e, section) === savedScope);
      if (!item) return;
      reveal(item, container);
      // Allow nested content to render, then position relative to the passage, not the page.
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (disposed || userMoved) return;
        item.querySelectorAll<HTMLDetailsElement>("details").forEach(detail => { if (detail.querySelector("[data-reading-text]")) detail.open = true; });
        const rect = item.getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + rect.top + Math.max(0, rect.height - 140) * anchor.fraction - 76, behavior: "instant" });
        restored = true; setRestoring(false); setScope(savedScope || section); setNotice(true);
      }));
    };
    const observer = new MutationObserver(tryRestore); observer.observe(container, { childList: true, subtree: true });
    const stopRestore = () => { userMoved = true; setRestoring(false); };
    window.addEventListener("wheel", stopRestore, { passive: true }); window.addEventListener("touchmove", stopRestore, { passive: true });
    document.fonts.ready.then(tryRestore); tryRestore();
    const timeout = window.setTimeout(() => { restored = true; setRestoring(false); }, 5000);
    const closeSiblings = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLDetailsElement) || !target.open || !target.hasAttribute("data-reading-group")) return;
      const parentGroup = target.parentElement?.closest("[data-reading-group]") || container;
      parentGroup.querySelectorAll<HTMLDetailsElement>("details[data-reading-group]").forEach(sibling => {
        if (sibling !== target && (sibling.parentElement?.closest("[data-reading-group]") || container) === parentGroup) sibling.open = false;
      });
      setScope(target.dataset['readingScope'] || section);
      // A newly opened leaf resumes its own saved position, without replacing the tab's reading thread.
      if (restored) {
        const localState = readState(profile.id);
        const localScope = target.dataset['readingScope'] || "";
        const local = localState.disabled[localScope] ? undefined : localState.anchors[localScope];
        const item = local && Array.from(target.querySelectorAll<HTMLElement>("[data-reading-item]")).find(e => e.dataset['readingItem'] === local.item);
        if (item) { reveal(item, container); requestAnimationFrame(() => { const r = item.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + Math.max(0, r.height - 140) * local.fraction - 76, behavior: "instant" }); }); }
      }
    };
    container.addEventListener("toggle", closeSiblings, true);
    return () => { disposed = true; observer.disconnect(); clearTimeout(timeout); container.removeEventListener("toggle", closeSiblings, true); window.removeEventListener("wheel", stopRestore); window.removeEventListener("touchmove", stopRestore); };
  }, [section, profile.id]);

  useEffect(() => {
    const container = root.current; if (!container || restoring) return;
    let chunks: Chunk[] = [], dirty = true, lastScroll = performance.now(), lastTick = performance.now();
    const previous = new Map<string, { item: string; y: number; at: number }>();
    const emitted = new Map<string, number>();
    const scroll = () => { lastScroll = performance.now(); };
    const rebuild = () => {
      const retained = new Map(chunks.map(c => [`${leafScope(c.item, section)}:${c.item.dataset['readingItem']}:${c.index}:${c.chars}`, c.seconds]));
      chunks.forEach(c => c.range.detach()); chunks = [];
      container.querySelectorAll<HTMLElement>("[data-reading-item]").forEach(item => {
        // Only explicit source text, never headings, footnotes or hidden collapsed content.
        const ownText = Array.from(item.querySelectorAll<HTMLElement>("[data-reading-text]")).filter(p => p.closest("[data-reading-item]") === item && p.getClientRects().length);
        const ranges: { range: Range; chars: number }[] = [];
        ownText.forEach(p => {
          const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
          let node: Node | null;
          while ((node = walker.nextNode())) {
            const length = node.textContent?.length || 0;
            const style = getComputedStyle(p); const font = parseFloat(style.fontSize) || 18; const line = parseFloat(style.lineHeight) || font * 2;
            const size = Math.max(24, Math.min(180, Math.floor((window.innerHeight - 170) / line - 1) * Math.floor(p.clientWidth / (font * 0.7))));
            for (let at = 0; at < length; at += size) { const r = document.createRange(); r.setStart(node, at); r.setEnd(node, Math.min(length, at + size)); ranges.push({ range: r, chars: Math.min(size, length - at) }); }
          }
        });
        ranges.forEach((c, index) => chunks.push({ ...c, seconds: retained.get(`${leafScope(item, section)}:${item.dataset['readingItem']}:${index}:${c.chars}`) || 0, item, index, total: ranges.length }));
      });
      dirty = false;
    };
    const observer = new MutationObserver(() => { dirty = true; }); observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["open"] });
    const tick = () => {
      if (dirty) rebuild();
      const now = performance.now(); const dt = activeSeconds((now - lastTick) / 1000, document.visibilityState === "visible" && !document.querySelector('[role="dialog"], [data-reading-overlay]') && !menu, now - lastScroll > 450); lastTick = now;
      const groups = new Map<HTMLElement, Chunk[]>(); const onScreen: Chunk[] = [];
      for (const c of chunks) {
        const rects = Array.from(c.range.getClientRects());
        const shown = rects.length > 0 && rects.every(r => r.top >= 65 && r.bottom <= window.innerHeight - 80);
        if (shown && visible(c.item)) onScreen.push(c);
        const list = groups.get(c.item) || []; list.push(c); groups.set(c.item, list);
      }
      spendCredit(onScreen.map(c => ({ characters: c.chars, seconds: c.seconds })), dt).forEach((v, i) => { onScreen[i]!.seconds = v; });
      groups.forEach((parts, item) => {
        const qualified = parts.filter(c => c.seconds >= dwellNeeded(c.chars));
        if (!qualified.length) return;
        const current = qualified.at(-1); if (!current) return;
        const id = item.dataset['readingItem']; if (!id) return;
        const s = leafScope(item, section);
        const count = qualified.length;
        if ((emitted.get(id) || 0) >= count) return;
        emitted.set(id, count);
        const order = Array.from(container.querySelectorAll<HTMLElement>("[data-reading-item]")).filter(e => leafScope(e, section) === s).map(e => e.dataset['readingItem'] || "");
        const currentState = readState(profile.id);
        const predecessor = previous.get(s);
        const progressed = predecessor && now - predecessor.at >= 1500 && window.scrollY > predecessor.y + 24;
        const consecutive = !!(progressed && consecutivePassages(order, predecessor.item, id)) || (currentState.threads[section] === s && consecutivePassages(order, currentState.anchors[s]?.item || null, id));
        const complete = passageComplete(Number(item.dataset['readingLength'] || 0), parts.map(c => ({ characters: c.chars, seconds: c.seconds })));
        const itemRect = item.getBoundingClientRect();
        const fraction = itemRect.height < window.innerHeight - 170 ? 0 : Math.max(0, Math.min(1, (current.range.getBoundingClientRect().top - itemRect.top) / Math.max(1, itemRect.height - 140)));
        candidate.current = { item: id, fraction, scope: s }; setScope(s);
        change(profile.id, state => resetThisVisit.current.has(s) ? { ...state, read: complete ? { ...state.read, [id]: true } : state.read } : saveEvidence(state, section, s, { item: id, fraction, complete }, consecutive));
        // Only an entire passage establishes the predecessor for a new reading thread.
        if (complete) previous.set(s, { item: id, y: window.scrollY, at: now });
      });
    };
    window.addEventListener("scroll", scroll, { passive: true });
    const timer = window.setInterval(tick, 500);
    const flush = () => tick(); window.addEventListener("pagehide", flush);
    return () => { clearInterval(timer); observer.disconnect(); window.removeEventListener("scroll", scroll); window.removeEventListener("pagehide", flush); chunks.forEach(c => c.range.detach()); };
  }, [section, profile.id, restoring, menu]);

  return <ReadingContext.Provider value={section}><div ref={root} data-reading-scope={section} className="space-y-3">
    {children}
    <div className="reading-thumb fixed bottom-24 right-3 z-30 flex flex-col items-end gap-1">
      {menu ? <div className="solid-read rounded-lg border border-border bg-card p-2 text-xs shadow-sm">
        <Button variant="ghost" size="sm" className="flex w-full justify-start gap-2" onClick={() => { resetThisVisit.current.add(scope); update(s => resetScope(s, scope)); setNotice(false); setMenu(false); }}><BookmarkX className="size-4" />{ur ? "Sirf yahan se nishan hatayein" : "Reset this section"}</Button>
        <Button variant="ghost" size="sm" className="flex w-full justify-start gap-2" onClick={() => { update(s => resetScope(s, scope, !s.disabled[scope])); setMenu(false); }} >{state.disabled[scope] ? <Play className="size-4" /> : <Pause className="size-4" />}{state.disabled[scope] ? "Enable resume here" : "Disable resume here"}</Button>
        <Button variant="ghost" size="sm" className="flex w-full justify-start gap-2" onClick={() => { const c = candidate.current; if (c) { resetThisVisit.current.delete(c.scope); update(s => ({ ...s, disabled: { ...s.disabled, [c.scope]: false }, anchors: { ...s.anchors, [c.scope]: { item: c.item, fraction: c.fraction } }, threads: { ...s.threads, [section]: c.scope } })); } setMenu(false); }}><MapPin className="size-4" />{ur ? "Ab yahin se jari rakhein" : "Continue here"}</Button>
      </div> : null}
      <div className="flex items-center gap-1 rounded-full border border-border bg-card solid-read">
        {notice ? <><span className="pl-3 text-[11px] text-muted-foreground">{ur ? "Yahin chhora tha" : "Resumed"}</span><Button variant="ghost" size="icon" className="size-7" aria-label="Dismiss resume notice" onClick={() => setNotice(false)}><X className="size-3" /></Button></> : null}
        <Button variant="ghost" size="icon" className="size-9 rounded-full text-primary" title="Reading position" aria-label="Reading position" aria-expanded={menu} onClick={() => { if (!menu) { const item = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-reading-item]") || []).find(e => visible(e) && !e.closest("details:not([open])")); const id = item?.dataset['readingItem']; if (item && id) { const rect = item.getBoundingClientRect(); const currentScope = leafScope(item, section); candidate.current = { item: id, scope: currentScope, fraction: Math.max(0, Math.min(1, (90 - rect.top) / Math.max(1, rect.height - 140))) }; setScope(currentScope); } } setMenu(v => !v); }}><MapPin className="size-4" /></Button>
      </div>
    </div>
  </div></ReadingContext.Provider>;
}

export function ReadingTabs({ children }: { children: ReactNode }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let previous = window.scrollY, movement = 0;
    const scroll = () => {
      const now = window.scrollY, delta = now - previous; previous = now;
      if (Math.sign(delta) !== Math.sign(movement)) movement = 0;
      movement += delta;
      if (now < 100 || movement < -6) setHidden(false);
      else if (movement > 18) setHidden(true);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return <div role="tablist" aria-label="Chapter sections" className={`reading-tabs sticky top-0 z-20 flex overflow-x-auto rounded-full bg-secondary p-1 text-xs font-bold ${hidden ? "reading-tabs-hidden" : ""}`}>{children}</div>;
}
export function useRememberedTab<T extends string>(chapter: string, fallback: T, options: readonly T[]) {
  const { profile } = useStore();
  const [tab, setTab] = useState<T>(fallback);
  useEffect(() => {
    try { const value = localStorage.getItem(`naik-amaal:reading-tab:${profile.id}:${chapter}`) as T | null; setTab(value && options.includes(value) ? value : fallback); } catch { setTab(fallback); }
  }, [profile.id, chapter, fallback]);
  return [tab, (value: T) => { setTab(value); try { localStorage.setItem(`naik-amaal:reading-tab:${profile.id}:${chapter}`, value); } catch { /* offline storage unavailable */ } }] as const;
}
