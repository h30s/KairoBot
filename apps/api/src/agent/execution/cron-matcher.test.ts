import { describe, expect, it } from "bun:test";
import { cronMatchesDate } from "./cron-matcher.js";

const at = (iso: string) => new Date(iso);
const matches = (expr: string, iso: string) => cronMatchesDate(expr, at(iso), "UTC").matches;

describe("cronMatchesDate day fields", () => {
  it("matches when either restricted day field matches", () => {
    expect(matches("30 4 1 * 1", "2027-06-07T04:30:00Z")).toBe(true);
    expect(matches("30 4 1 * 1", "2027-06-01T04:30:00Z")).toBe(true);
  });

  it("still rejects a day that matches neither", () => {
    expect(matches("30 4 1 * 1", "2027-06-02T04:30:00Z")).toBe(false);
  });

  it("keeps AND behaviour when one day field is a wildcard", () => {
    expect(matches("30 4 * * 1", "2027-06-07T04:30:00Z")).toBe(true);
    expect(matches("30 4 * * 1", "2027-06-08T04:30:00Z")).toBe(false);
    expect(matches("30 4 1 * *", "2027-06-01T04:30:00Z")).toBe(true);
    expect(matches("30 4 1 * *", "2027-06-02T04:30:00Z")).toBe(false);
  });
});
