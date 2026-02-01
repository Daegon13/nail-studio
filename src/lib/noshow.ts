import { differenceInHours, getDay, getHours, isWeekend } from "date-fns";

export function calcNoShowRisk(args: {
  start: Date;
  now: Date;
  isReturning: boolean;
}) {
  let score = 20;

  if (!args.isReturning) score += 25;

  const hrs = differenceInHours(args.start, args.now);
  if (hrs < 6) score += 35;
  else if (hrs < 24) score += 20;
  else if (hrs < 72) score += 10;

  const hour = getHours(args.start);
  if (hour >= 18) score += 15;
  if (hour <= 10) score += 10;
  if (hour >= 12 && hour <= 14) score += 8;

  const day = getDay(args.start);
  if (day === 5) score += 6; // Friday
  if (isWeekend(args.start)) score += 10;

  score = Math.max(0, Math.min(100, score));

  const label: "bajo" | "medio" | "alto" =
    score < 40 ? "bajo" : score < 70 ? "medio" : "alto";

  return { score, label };
}
