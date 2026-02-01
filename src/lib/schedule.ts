import type { Appointment, Studio, Technique } from "@/types";
import { addMinutes, format, isSameDay, startOfDay } from "date-fns";
import { fromISO, setHM } from "@/lib/time";

export type Slot = { start: Date; end: Date; blockedEnd: Date };

function overlaps(aStart: Date, aBlockedEnd: Date, bStart: Date, bBlockedEnd: Date) {
  return aStart < bBlockedEnd && bStart < aBlockedEnd;
}

export function getEffectiveHours(opts: { date: Date; studio: Studio; technique: Technique }) {
  const dow = opts.date.getDay();
  const s = opts.studio.hours[dow];
  const t = opts.technique.weekly[dow];
  if (!s || !t) return null;

  // intersect ranges
  const sStart = setHM(opts.date, s.start);
  const sEnd = setHM(opts.date, s.end);
  const tStart = setHM(opts.date, t.start);
  const tEnd = setHM(opts.date, t.end);

  const start = sStart > tStart ? sStart : tStart;
  const end = sEnd < tEnd ? sEnd : tEnd;

  if (start >= end) return null;
  return { start, end };
}

export function buildSlots(opts: {
  date: Date;
  studio: Studio;
  technique: Technique;
  appointments: Appointment[];
  serviceDurationMin: number;
  bufferMin: number;
  stepMin?: number;
}) {
  const hours = getEffectiveHours({ date: opts.date, studio: opts.studio, technique: opts.technique });
  if (!hours) return [];

  const step = opts.stepMin ?? 15;

  const dayAppts = opts.appointments
    .filter((a) => a.techniqueId === opts.technique.id)
    .filter((a) => isSameDay(fromISO(a.startISO), opts.date))
    .filter((a) => a.status !== "canceled")
    .map((a) => ({ start: fromISO(a.startISO), blockedEnd: fromISO(a.blockedEndISO) }));

  const slots: Slot[] = [];
  for (let cur = new Date(hours.start); cur < hours.end; cur = addMinutes(cur, step)) {
    const start = new Date(cur);
    const end = addMinutes(start, opts.serviceDurationMin);
    const blockedEnd = addMinutes(end, opts.bufferMin);
    if (blockedEnd > hours.end) continue;

    const conflict = dayAppts.some((a) => overlaps(start, blockedEnd, a.start, a.blockedEnd));
    if (!conflict) slots.push({ start, end, blockedEnd });
  }

  return slots;
}

export type SlotSuggestion =
  | { type: "nearby"; techniqueId: string; start: Date }
  | { type: "other-tech"; techniqueId: string; start: Date };

export function suggestSlots(opts: {
  date: Date;
  studio: Studio;
  techniques: Technique[];
  appointments: Appointment[];
  serviceDurationMin: number;
  bufferMin: number;
  selectedTechniqueId: string;
}) {
  const maxDays = 3;
  const suggestions: SlotSuggestion[] = [];

  const selectedTechnique = opts.techniques.find((t) => t.id === opts.selectedTechniqueId);
  if (!selectedTechnique) return suggestions;

  // 1) same technique nearby days
  for (let delta = 1; delta <= maxDays; delta++) {
    for (const dir of [-1, 1] as const) {
      const d = addMinutes(startOfDay(opts.date), delta * dir * 1440);
      const slots = buildSlots({
        date: d,
        studio: opts.studio,
        technique: selectedTechnique,
        appointments: opts.appointments,
        serviceDurationMin: opts.serviceDurationMin,
        bufferMin: opts.bufferMin
      });
      if (slots.length) {
        suggestions.push({ type: "nearby", techniqueId: selectedTechnique.id, start: slots[0].start });
        if (suggestions.length >= 4) return suggestions;
      }
    }
  }

  // 2) other techniques same day
  for (const t of opts.techniques) {
    if (t.id === selectedTechnique.id) continue;
    const slots = buildSlots({
      date: opts.date,
      studio: opts.studio,
      technique: t,
      appointments: opts.appointments,
      serviceDurationMin: opts.serviceDurationMin,
      bufferMin: opts.bufferMin
    });
    if (slots.length) suggestions.push({ type: "other-tech", techniqueId: t.id, start: slots[0].start });
    if (suggestions.length >= 6) break;
  }

  return suggestions;
}

export function labelDay(date: Date) {
  return format(date, "EEE d MMM");
}

export function labelTime(date: Date) {
  return format(date, "HH:mm");
}
