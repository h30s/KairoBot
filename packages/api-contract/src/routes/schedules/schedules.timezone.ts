export const TIMEZONE_CANONICAL_MAP: Record<string, string> = {
  "asia/kolkata": "Asia/Calcutta",
  ist: "Asia/Calcutta",
  india: "Asia/Calcutta",
  "asia/kathmandu": "Asia/Katmandu",
  npt: "Asia/Katmandu",
  nepal: "Asia/Katmandu",

  utc: "UTC",
  gmt: "UTC",
  "etc/gmt": "UTC",
  "etc/utc": "UTC",
  z: "UTC",
  wet: "Europe/London",
  west: "Europe/London",
  bst: "Europe/London",
  uk: "Europe/London",
  "europe/belfast": "Europe/London",

  est: "America/New_York",
  edt: "America/New_York",
  et: "America/New_York",
  "us/eastern": "America/New_York",
  cst: "America/Chicago",
  cdt: "America/Chicago",
  ct: "America/Chicago",
  "us/central": "America/Chicago",
  mst: "America/Denver",
  mdt: "America/Denver",
  mt: "America/Denver",
  "us/mountain": "America/Denver",
  pst: "America/Los_Angeles",
  pdt: "America/Los_Angeles",
  pt: "America/Los_Angeles",
  "us/pacific": "America/Los_Angeles",
  akst: "America/Anchorage",
  akdt: "America/Anchorage",
  hst: "Pacific/Honolulu",
  hawaii: "Pacific/Honolulu",

  cet: "Europe/Paris",
  cest: "Europe/Paris",
  eet: "Europe/Athens",
  eest: "Europe/Athens",
  msk: "Europe/Moscow",

  jst: "Asia/Tokyo",
  tokyo: "Asia/Tokyo",
  japan: "Asia/Tokyo",
  kst: "Asia/Seoul",
  korea: "Asia/Seoul",
  cst_china: "Asia/Shanghai",
  hkt: "Asia/Hong_Kong",
  sgt: "Asia/Singapore",
  singapore: "Asia/Singapore",
  "asia/saigon": "Asia/Ho_Chi_Minh",
  vietnam: "Asia/Ho_Chi_Minh",
  aest: "Australia/Sydney",
  aedt: "Australia/Sydney",
  sydney: "Australia/Sydney",
  acst: "Australia/Adelaide",
  acdt: "Australia/Adelaide",
  awst: "Australia/Perth",
  nzst: "Pacific/Auckland",
  nzdt: "Pacific/Auckland",

  gst: "Asia/Dubai",
  dubai: "Asia/Dubai",
  ast: "Asia/Riyadh",
  sast: "Africa/Johannesburg",
  eat: "Africa/Nairobi",
  cat: "Africa/Maputo",
  wat: "Africa/Lagos",

  art: "America/Argentina/Buenos_Aires",
  brt: "America/Sao_Paulo",
  clt: "America/Santiago",
  cot: "America/Bogota",
  pet: "America/Lima",
};

export function normalizeTriggerTimezone(tz?: string | null): string {
  if (!tz) return "UTC";
  const cleaned = tz.trim();
  if (!cleaned) return "UTC";

  const lower = cleaned.toLowerCase();

  if (TIMEZONE_CANONICAL_MAP[lower]) {
    return TIMEZONE_CANONICAL_MAP[lower]!;
  }

  const offsetMatch = cleaned.match(
    /^(?:UTC|GMT)?\s*([+-])(\d{1,2})(?::?(\d{2}))?$/i,
  );
  if (offsetMatch) {
    const sign = offsetMatch[1];
    const hours = parseInt(offsetMatch[2] ?? "0", 10);
    const minutes = parseInt(offsetMatch[3] ?? "0", 10);
    const totalMinutes = (sign === "-" ? -1 : 1) * (hours * 60 + minutes);

    if (hours > 14 || minutes > 59 || (hours === 14 && minutes > 0)) {
      throw new RangeError(`Unsupported UTC offset: ${cleaned}`);
    }

    switch (totalMinutes) {
      case -480:
        return "America/Los_Angeles";
      case -420:
        return "America/Denver";
      case -360:
        return "America/Chicago";
      case -300:
        return "America/New_York";
      case -240:
        return "America/Halifax";
      case -570:
        return "Pacific/Marquesas";
      case -210:
        return "America/St_Johns";
      case -180:
        return "America/Sao_Paulo";
      case 0:
        return "UTC";
      case 60:
        return "Europe/Paris";
      case 120:
        return "Europe/Athens";
      case 180:
        return "Europe/Moscow";
      case 210:
        return "Asia/Tehran";
      case 240:
        return "Asia/Dubai";
      case 270:
        return "Asia/Kabul";
      case 300:
        return "Asia/Karachi";
      case 330:
        return "Asia/Calcutta";
      case 345:
        return "Asia/Katmandu";
      case 360:
        return "Asia/Dhaka";
      case 390:
        return "Asia/Yangon";
      case 420:
        return "Asia/Bangkok";
      case 480:
        return "Asia/Singapore";
      case 540:
        return "Asia/Tokyo";
      case 570:
        return "Australia/Adelaide";
      case 600:
        return "Australia/Sydney";
      case 660:
        return "Pacific/Guadalcanal";
      case 720:
        return "Pacific/Auckland"; // UTC+12
      case 765:
        return "Pacific/Chatham"; // UTC+12:45
      case 780:
        return "Pacific/Tongatapu"; // UTC+13
      case 840:
        return "Pacific/Kiritimati"; // UTC+14
    }
  }

  if (cleaned.includes("/")) {
    const formatted = cleaned
      .split("/")
      .map((part) =>
        part
          .split("_")
          .map(
            (sub) => sub.charAt(0).toUpperCase() + sub.slice(1).toLowerCase(),
          )
          .join("_"),
      )
      .join("/");

    const formattedLower = formatted.toLowerCase();
    if (TIMEZONE_CANONICAL_MAP[formattedLower]) {
      return TIMEZONE_CANONICAL_MAP[formattedLower]!;
    }
    return formatted;
  }

  return cleaned;
}
