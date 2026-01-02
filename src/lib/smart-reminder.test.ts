import { describe, expect, it } from "vitest";
import { decideAdaptiveReminder, type AdaptiveReminderSettings } from "@/lib/smart-reminder";
import type { IntakeRecord } from "@/types/hydration";

function rec(ts: string, amount = 200): IntakeRecord {
  return {
    id: "1",
    amount,
    timestamp: ts,
    beverageType: "water",
  };
}

const base: AdaptiveReminderSettings = {
  enabled: true,
  sensitivity: "medium",
  minIntervalMinutes: 20,
  maxIntervalMinutes: 90,
  quietHoursStart: "22:00",
  quietHoursEnd: "07:00",
  dailyNudgeLimit: 3,
};

describe("smart-reminder", () => {
  it("suppresses during quiet hours", () => {
    const now = new Date("2026-01-01T23:30:00.000Z");
    const d = decideAdaptiveReminder(base, {
      now,
      todayRecords: [rec("2026-01-01T22:00:00.000Z")],
      currentIntakeMl: 500,
      dailyGoalMl: 2000,
      plannerEnabled: false,
      expectedByNowMl: 0,
      nudgesSentToday: 0,
    });
    expect(d.shouldNotify).toBe(false);
    expect(d.reason).toBe("quiet-hours");
  });

  it("notifies when behind planner", () => {
    const now = new Date("2026-01-01T10:00:00.000Z");
    const d = decideAdaptiveReminder({ ...base, quietHoursStart: undefined, quietHoursEnd: undefined }, {
      now,
      todayRecords: [rec("2026-01-01T09:40:00.000Z")],
      currentIntakeMl: 200,
      dailyGoalMl: 2000,
      plannerEnabled: true,
      expectedByNowMl: 800,
      nudgesSentToday: 0,
    });
    expect(d.reason).toBe("behind");
    expect(typeof d.intervalMinutes).toBe("number");
  });

  it("respects daily cap", () => {
    const now = new Date("2026-01-01T10:00:00.000Z");
    const d = decideAdaptiveReminder({ ...base, dailyNudgeLimit: 1, quietHoursStart: undefined, quietHoursEnd: undefined }, {
      now,
      todayRecords: [rec("2026-01-01T06:00:00.000Z")],
      currentIntakeMl: 0,
      dailyGoalMl: 2000,
      plannerEnabled: false,
      expectedByNowMl: 0,
      nudgesSentToday: 1,
    });
    expect(d.shouldNotify).toBe(false);
    expect(d.reason).toBe("limit");
  });
});

