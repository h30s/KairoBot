const DAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

interface ZonedDateParts {
  minute: number;
  hour: number;
  dayOfMonth: number;
  month: number;
  dayOfWeek: number;
  minuteKey: string;
}

function getZonedDateParts(date: Date, timezone: string): ZonedDateParts {
  const safeTz = timezone || "UTC";
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: safeTz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    }).formatToParts(date);
  } catch {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    }).formatToParts(date);
  }

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const year = get("year");
  const monthStr = get("month");
  const dayStr = get("day");
  const hourStr = get("hour");
  const minStr = get("minute");
  const weekdayStr = get("weekday");

  return {
    minute: Number.parseInt(minStr, 10),
    hour: Number.parseInt(hourStr, 10) % 24,
    dayOfMonth: Number.parseInt(dayStr, 10),
    month: Number.parseInt(monthStr, 10),
    dayOfWeek: DAY_MAP[weekdayStr] ?? date.getUTCDay(),
    minuteKey: `${year}-${monthStr}-${dayStr}T${hourStr}:${minStr}`,
  };
}

function matchesCronField(
  field: string,
  value: number,
  min: number,
  max: number,
  allowSevenAsSunday = false,
): boolean {
  const trimmed = field.trim();
  if (!trimmed || trimmed === "*") return true;

  for (const segment of trimmed.split(",")) {
    const part = segment.trim();
    if (!part) continue;

    const [rangePart, stepPart] = part.split("/");
    const step = stepPart ? Number.parseInt(stepPart, 10) : 1;
    if (!Number.isFinite(step) || step <= 0) continue;

    if (rangePart === "*" || !rangePart) {
      if ((value - min) % step === 0) return true;
      continue;
    }

    if (rangePart.includes("-")) {
      const [startRaw, endRaw] = rangePart.split("-");
      let start = Number.parseInt(startRaw ?? "", 10);
      let end = Number.parseInt(endRaw ?? "", 10);
      if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
      if (allowSevenAsSunday && start === 7) start = 0;
      if (allowSevenAsSunday && end === 7) end = 0;
      start = Math.max(min, start);
      end = Math.min(max, end);
      if (value >= start && value <= end && (value - start) % step === 0) {
        return true;
      }
      continue;
    }

    let num = Number.parseInt(rangePart, 10);
    if (!Number.isFinite(num)) continue;
    if (allowSevenAsSunday && num === 7) num = 0;
    if (num === value) return true;
  }

  return false;
}

export function cronMatchesDate(
  cronExpression: string,
  date: Date,
  timezone: string,
): { matches: boolean; minuteKey: string } {
  const fields = cronExpression.trim().split(/\s+/);
  const zoned = getZonedDateParts(date, timezone);

  if (fields.length !== 5) {
    return { matches: false, minuteKey: zoned.minuteKey };
  }

  const [minF, hourF, domF, monF, dowF] = fields as [
    string,
    string,
    string,
    string,
    string,
  ];

  const domMatches = matchesCronField(domF, zoned.dayOfMonth, 1, 31);
  const dowMatches = matchesCronField(dowF, zoned.dayOfWeek, 0, 6, true);
  const bothDayFieldsRestricted = domF.trim() !== "*" && dowF.trim() !== "*";

  const ok =
    matchesCronField(minF, zoned.minute, 0, 59) &&
    matchesCronField(hourF, zoned.hour, 0, 23) &&
    (bothDayFieldsRestricted ? domMatches || dowMatches : domMatches && dowMatches) &&
    matchesCronField(monF, zoned.month, 1, 12);

  return { matches: ok, minuteKey: zoned.minuteKey };
}
