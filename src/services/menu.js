// Derive the top-level menu for a given day from src/data/menu.js.
import { MENU, MILESTONES, ABOUT } from "@/data/menu";

const TIME_ZONE = "Asia/Seoul";

// The day the menu is built for, as YYYY-MM-DD in Korea Standard Time.
// A "menuDate" query parameter (for example ?menuDate=2025-06-20) overrides it,
// so any phase can be previewed and checked.
export function menuDay(now = new Date()) {
  if (typeof window !== "undefined") {
    const override = new URLSearchParams(window.location.search).get("menuDate");
    if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  }
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

function resolve(value) {
  if (!value) return null;
  if (MILESTONES[value]) return MILESTONES[value];
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  throw new Error(`Unknown milestone in menu window: ${value}`);
}

function covers(w, day) {
  const start = resolve(w.start);
  const end = resolve(w.end);
  return (!start || start <= day) && (!end || day <= end);
}

function hasStarted(group, day) {
  return (group.windows || []).some((w) => {
    const start = resolve(w.start);
    return !start || start <= day;
  });
}

// The window of a group that covers the day, or null. When two windows cover
// the day, the one that started later applies.
function activeWindow(group, day) {
  let active = null;
  for (const w of group.windows || []) {
    if (!covers(w, day)) continue;
    if (!active || (resolve(w.start) || "") > (resolve(active.start) || "")) active = w;
  }
  return active;
}

// Returns { top, archived }: the groups in the top-level menu, sorted by rank
// with ties kept in list order, and the groups that are listed under About.
// A group is listed under About once one of its windows has started and none
// covers the day. A group whose first window has not started is left out, so
// the menu never links to pages that do not exist yet.
export function menuFor(day = menuDay()) {
  const top = [];
  const archived = [];
  MENU.forEach((group, index) => {
    const w = activeWindow(group, day);
    if (w) top.push({ group, rank: w.rank, index });
    else if (hasStarted(group, day)) archived.push(group);
  });
  top.sort((a, b) => a.rank - b.rank || a.index - b.index);
  return { top: top.map((t) => t.group), archived, about: ABOUT };
}

// Every day on which the menu changes, for checking each phase: the day a
// window starts, and the day after one ends unless another window of the same
// group covers that day.
export function menuChangeDays() {
  const days = new Set();
  for (const group of MENU) {
    for (const w of group.windows || []) {
      const start = resolve(w.start);
      const end = resolve(w.end);
      if (start) days.add(start);
      if (end) {
        const next = new Date(`${end}T00:00:00Z`);
        next.setUTCDate(next.getUTCDate() + 1);
        const day = next.toISOString().slice(0, 10);
        if (!group.windows.some((other) => other !== w && covers(other, day))) days.add(day);
      }
    }
  }
  return [...days].sort();
}
