import { describe, expect, it } from "bun:test";
import { normalizeTriggerTimezone } from "./schedules.timezone.js";

function isValidZone(zone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

describe("normalizeTriggerTimezone", () => {
  it("maps the negative half-hour offset for Newfoundland", () => {
    expect(normalizeTriggerTimezone("UTC-3:30")).toBe("America/St_Johns");
  });

  it("maps offsets beyond +12", () => {
    expect(normalizeTriggerTimezone("UTC+13")).toBe("Pacific/Tongatapu");
    expect(normalizeTriggerTimezone("UTC+14")).toBe("Pacific/Kiritimati");
    expect(normalizeTriggerTimezone("UTC+12:45")).toBe("Pacific/Chatham");
  });

  it("returns a zone that Intl accepts for every known offset", () => {
    const inputs = ["UTC-3:30", "UTC+13", "UTC+5:30", "UTC-9:30", "UTC+0"];
    for (const input of inputs) {
      expect(isValidZone(normalizeTriggerTimezone(input))).toBe(true);
    }
  });

  it("rejects an offset that does not exist", () => {
    expect(() => normalizeTriggerTimezone("UTC+25")).toThrow();
    expect(() => normalizeTriggerTimezone("UTC+5:99")).toThrow();
  });
});
