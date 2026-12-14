import { useEffect, useRef } from "react";

/**
 * Shared close behaviour for full-screen sheets: Escape closes the top sheet,
 * the phone/browser Back button closes the top sheet instead of leaving the page,
 * and the page behind stops scrolling while any sheet is open.
 * One extra history entry is shared by all open sheets.
 */
type Entry = { id: number; close: () => void };
const stack: Entry[] = [];
let seq = 0;
let ignorePop = false;
let savedOverflow = "";
let listening = false;
let locked = false;

function hasMarker() {
  return !!(window.history.state && window.history.state.__sheet);
}

function onPop() {
  if (ignorePop) { ignorePop = false; return; }
  const top = stack[stack.length - 1];
  if (!top) return;
  top.close();
  // More sheets still open underneath: keep Back closing them one by one.
  queueMicrotask(() => {
    if (stack.length && !hasMarker()) window.history.pushState({ ...(window.history.state ?? {}), __sheet: true }, "", window.location.href);
  });
}

function onKey(e: KeyboardEvent) {
  if (e.key !== "Escape") return;
  const top = stack[stack.length - 1];
  if (top) { e.stopPropagation(); top.close(); }
}

export function useDismiss(onClose: () => void, active = true) {
  const ref = useRef(onClose);
  ref.current = onClose;

  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const entry: Entry = { id: ++seq, close: () => ref.current() };
    if (stack.length === 0) {
      if (!locked) { savedOverflow = document.body.style.overflow; locked = true; }
      document.body.style.overflow = "hidden";
      if (!listening) {
        window.addEventListener("popstate", onPop);
        window.addEventListener("keydown", onKey);
        listening = true;
      }
      if (!hasMarker()) window.history.pushState({ ...(window.history.state ?? {}), __sheet: true }, "", window.location.href);
    }
    stack.push(entry);
    const url = window.location.href;
    return () => {
      const i = stack.indexOf(entry);
      if (i >= 0) stack.splice(i, 1);
      setTimeout(() => {
        if (stack.length) return;
        document.body.style.overflow = savedOverflow;
        locked = false;
        // Closed from inside the app: drop the extra entry unless the user moved on.
        if (hasMarker() && window.location.href === url) {
          ignorePop = true;
          window.history.back();
        }
      }, 0);
    };
  }, [active]);
}
