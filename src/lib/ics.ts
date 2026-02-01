import { format } from "date-fns";

function icsDT(date: Date) {
  // floating time (no TZ); good enough for demo
  return format(date, "yyyyMMdd'T'HHmmss");
}

export function buildICS(args: {
  title: string;
  description: string;
  location: string;
  start: Date;
  end: Date;
}) {
  const uid = `${Date.now()}-${Math.random().toString(16).slice(2)}@demo`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NailStudioDemo//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${icsDT(new Date())}`,
    `DTSTART:${icsDT(args.start)}`,
    `DTEND:${icsDT(args.end)}`,
    `SUMMARY:${escapeICS(args.title)}`,
    `DESCRIPTION:${escapeICS(args.description)}`,
    `LOCATION:${escapeICS(args.location)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
}

function escapeICS(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
