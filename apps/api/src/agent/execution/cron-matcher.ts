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

