import { describe, expect, it } from "bun:test";
import { fallbackParseSchedulePrompt } from "./schedules.natural.js";

describe("fallbackParseSchedulePrompt", () => {
  it("keeps minute intervals as minute intervals", () => {
    expect(fallbackParseSchedulePrompt("check email every 30 minutes").cronExpression).toBe("*/30 * * * *");
    expect(fallbackParseSchedulePrompt("ping the server every 15 minutes").cronExpression).toBe("*/15 * * * *");
    expect(fallbackParseSchedulePrompt("check the queue every 5 mins").cronExpression).toBe("*/5 * * * *");
  });

  it("handles a bare every minute", () => {
    expect(fallbackParseSchedulePrompt("check the queue every minute").cronExpression).toBe("* * * * *");
  });

  it("leaves the existing schedules alone", () => {
    expect(fallbackParseSchedulePrompt("check email every day at 9am").cronExpression).toBe("0 9 * * *");
    expect(fallbackParseSchedulePrompt("sync files every 6 hours").cronExpression).toBe("0 */6 * * *");
  });
});
