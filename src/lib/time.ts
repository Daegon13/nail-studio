import { addMinutes, format, isSameDay, parse, startOfDay } from "date-fns";

export function parseHM(hm: string): { h: number; m: number } {
  const [h, m] = hm.split(":").map((v) => Number(v));
  return { h, m };
}

export function setHM(date: Date, hm: string) {
  const { h, m } = parseHM(hm);
  const d = new Date(date);
  d.setHours(h, m, 0, 0);
  return d;
}

export function hm(date: Date) {
  return format(date, "HH:mm");
}

export function humanDate(date: Date) {
  return format(date, "EEE d MMM", { });
}

export function toISO(date: Date) {
  return date.toISOString();
}

export function fromISO(iso: string) {
  return new Date(iso);
}

export function sameDay(aISO: string, bISO: string) {
  return isSameDay(fromISO(aISO), fromISO(bISO));
}

export function addMin(date: Date, minutes: number) {
  return addMinutes(date, minutes);
}

export function dayKey(date: Date) {
  return format(date, "yyyy-MM-dd");
}

export function parseDayKey(key: string) {
  return parse(key, "yyyy-MM-dd", startOfDay(new Date()));
}
