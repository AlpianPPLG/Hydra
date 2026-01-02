import type { InsightsInput, Insight } from "@/types/insights";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function formatMl(n: number) {
  return `${Math.round(n).toLocaleString()} ml`;
}

function compareWindows(
  days: Array<{ totalIntake: number; completed: boolean }>,
  windowSize: number
) {
  if (days.length < windowSize * 2) return null;
  const last = days.slice(-windowSize);
  const prev = days.slice(-(windowSize * 2), -windowSize);
  const avg = (arr: typeof last) => Math.round(arr.reduce((s, d) => s + d.totalIntake, 0) / arr.length);
  const rate = (arr: typeof last) => Math.round((arr.filter((d) => d.completed).length / arr.length) * 100);
  return {
    lastAvg: avg(last),
    prevAvg: avg(prev),
    lastRate: rate(last),
    prevRate: rate(prev),
  };
}

export function generateInsights(input: InsightsInput): Insight[] {
  const insights: Insight[] = [];

  // 1) Planner / Adherence (Today)
  if (!input.planner.enabled) {
    insights.push({
      id: "planner-off",
      category: "planner",
      severity: "info",
      title: "Planner is off",
      description: "Aktifkan planner untuk dapat target expected-by-now dan rekomendasi catch-up.",
      actions: [
        { label: "Open Planner", href: "/planner" },
        { label: "Enable planner", actionId: "enable-planner" },
      ],
    });
  } else {
    const delta = input.currentIntakeMl - input.planner.expectedByNowMl;
    const abs = Math.abs(delta);

    if (delta <= -150) {
      insights.push({
        id: "behind-today",
        category: "adherence",
        severity: "warning",
        title: "You’re behind right now",
        description: `Kamu tertinggal sekitar ${formatMl(abs)} dari jadwal planner. Coba catch-up supaya balik on-track.`,
        metricLabel: "Delta",
        metricValue: `-${formatMl(abs)}`,
        actions: [
          { label: "Open Planner", href: "/planner" },
          { label: "Apply reminders preset", actionId: "apply-reminders-preset" },
          { label: "Sync planner goal", actionId: "sync-planner-goal" },
        ],
      });
    } else if (delta >= 150) {
      insights.push({
        id: "ahead-today",
        category: "adherence",
        severity: "success",
        title: "You’re ahead—nice!",
        description: `Kamu lebih cepat sekitar ${formatMl(abs)} dari jadwal hari ini. Pertahankan konsistensi ya.`,
        metricLabel: "Delta",
        metricValue: `+${formatMl(abs)}`,
      });
    } else {
      insights.push({
        id: "ontrack-today",
        category: "adherence",
        severity: "success",
        title: "On track",
        description: "Intake kamu sudah sesuai jadwal planner untuk saat ini.",
      });
    }
  }

  // 2) Weekly completion insight
  if (typeof input.weeklyCompletionRate === "number") {
    const rate = clamp(input.weeklyCompletionRate, 0, 100);
    insights.push({
      id: "weekly-completion",
      category: "goal",
      severity: rate >= 70 ? "success" : rate >= 40 ? "warning" : "danger",
      title: "Weekly completion",
      description: rate >= 70
        ? "Kamu konsisten minggu ini. Mantap!"
        : rate >= 40
          ? "Masih lumayan, tapi bisa lebih konsisten."
          : "Minggu ini cukup berat. Coba kecilkan goal atau pakai planner agar lebih terarah.",
      metricLabel: "Completion",
      metricValue: `${rate}%`,
      actions: [{ label: "View Statistics", href: "/statistics" }],
    });
  }

  // 2b) Planner analytics (7d/30d)
  if (input.plannerAnalytics && (input.plannerAnalytics.days7d > 0 || input.plannerAnalytics.days30d > 0)) {
    const a7 = clamp(input.plannerAnalytics.rate7d, 0, 100);
    const a30 = clamp(input.plannerAnalytics.rate30d, 0, 100);

    insights.push({
      id: "planner-adherence-7d",
      category: "adherence",
      severity: a7 >= 70 ? "success" : a7 >= 45 ? "warning" : "danger",
      title: "Planner adherence (7 days)",
      description: `On-track days dalam 7 hari terakhir: ${a7}% (berdasarkan ${input.plannerAnalytics.days7d} hari).`,
      metricLabel: "Adherence",
      metricValue: `${a7}%`,
      actions: [{ label: "View Planner Analytics", href: "/statistics" }],
    });

    insights.push({
      id: "planner-adherence-30d",
      category: "adherence",
      severity: a30 >= 70 ? "success" : a30 >= 45 ? "warning" : "danger",
      title: "Planner adherence (30 days)",
      description: `On-track days dalam 30 hari terakhir: ${a30}% (berdasarkan ${input.plannerAnalytics.days30d} hari).`,
      metricLabel: "Adherence",
      metricValue: `${a30}%`,
      actions: [{ label: "Open Planner", href: "/planner" }],
    });

    // Data quality hint about snapshots
    if (input.planner.enabled && input.plannerAnalytics.snapshotDays === 0) {
      insights.push({
        id: "planner-snapshots-missing",
        category: "planner",
        severity: "info",
        title: "Plan snapshots belum ada",
        description: "Planner analytics pakai plan yang sekarang untuk tanggal-tanggal lama. Simpan snapshot harian biar expected-vs-actual lebih akurat.",
        actions: [
          { label: "Open Planner", href: "/planner" },
        ],
      });
    }
  }

  // 3) Trend: last 7 days vs prev 7 days (needs 14)
  const compactDays = input.weeklyHistory.map((d) => ({ totalIntake: d.totalIntake, completed: d.completed }));
  const cmp = compareWindows(compactDays, 7);
  if (cmp) {
    const diff = cmp.lastAvg - cmp.prevAvg;
    const trend = diff === 0 ? 0 : Math.round((diff / Math.max(1, cmp.prevAvg)) * 100);
    const better = diff >= 0;

    insights.push({
      id: "trend-7v7",
      category: "trend",
      severity: better ? "success" : "warning",
      title: "7-day trend",
      description: better
        ? `Rata-rata 7 hari terakhir naik ${formatMl(Math.abs(diff))} (~${trend}%).`
        : `Rata-rata 7 hari terakhir turun ${formatMl(Math.abs(diff))} (~${Math.abs(trend)}%).`,
      metricLabel: "Avg/day",
      metricValue: `${formatMl(cmp.lastAvg)}`,
      actions: [{ label: "Open Statistics", href: "/statistics" }],
    });
  }

  // 4) Activity / logging hint
  if (input.todayRecordsCount === 0 && input.currentIntakeMl === 0) {
    insights.push({
      id: "start-day",
      category: "goal",
      severity: "info",
      title: "Start your hydration day",
      description: "Belum ada intake tercatat hari ini. Tambah 1 gelas pertama biar momentum jalan.",
    });
  }

  // Sort by severity priority
  const prio: Record<Insight["severity"], number> = {
    danger: 0,
    warning: 1,
    info: 2,
    success: 3,
  };

  return insights.sort((a, b) => prio[a.severity] - prio[b.severity]);
}
