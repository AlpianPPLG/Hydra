# Roadmap Task: Dashboard Integration + Adherence + Insights + Analytics

Tujuan: integrasi fitur Planner & Adherence ke dashboard, tambah Insights Engine, dan perluas Analytics/Statistics. Semua frontend-only (localStorage), type-safe, dan build hijau.

## Kontrak (data contract)
**Input utama**
- `useHydration()` → `state.currentIntake`, `state.dailyGoal`, `state.history`, `state.weeklyHistory`, `weeklyStats`, `streakData`.
- `useHydrationPlan()` → `plan`, `totalPlanned`, helper expected.
- `lib/adherence.ts` → perhitungan expected vs actual, status, score, catch-up.

**Output ke UI**
- Summary card (Dashboard): status planner + expectedByNow + delta + CTA.
- Insights: list kartu insight berprioritas.
- Analytics: grafik/komponen di `/statistics`.

---

## Task 1 (P0) — Integrasi Dashboard: Planner + Adherence Snapshot
**Definisi Done**
- Halaman `/` menampilkan:
  - `Planner status` (on/off)
  - `Expected by now` (dari planner)
  - `Delta` (actual - expected)
  - `Catch-up suggestion` jika tertinggal
  - CTA ke `/planner` + tombol “Sync planner goal”
- Tidak ada crash saat planner off / history kosong.

**Files**
- Add: `src/components/features/hydration/PlannerSummaryCard.tsx`
- Update: `src/app/page.tsx`

**Langkah Implementasi**
1. Buat komponen `PlannerSummaryCard`.
2. Di `page.tsx`, ambil:
   - `useHydration()`
   - `useHydrationPlan()`
   - `expectedByNow(plan, new Date())` dari `lib/adherence.ts` (atau `getExpectedByTime` dari hook).
3. Render card di area utama dashboard.

---

## Task 2 (P1) — Actions & UX Dashboard
**Definisi Done**
- Tombol:
  - “Open Planner” (link)
  - “Sync planner goal” (`setDailyGoalMl(state.dailyGoal)`)
  - “Apply preset from reminders” (opsional) jika reminder aktif

**Files**
- Update: `src/app/page.tsx`

---

## Task 3 (P0) — Insights Engine (core)
**Definisi Done**
- Ada engine `generateInsights()` yang:
  - Aman jika data kosong
  - Menghasilkan 0..N insight cards dengan severity/prioritas

**Files**
- Add: `src/types/insights.ts`
- Add: `src/lib/insights.ts`

**Insight minimal**
- Today adherence (behind/on-track/ahead)
- Weekly completion rate
- Trend 7 hari vs 7 hari sebelumnya (jika cukup data)

---

## Task 4 (P1) — Insights UI
**Definisi Done**
- Dashboard tampil 2–3 insight utama dengan empty state.

**Files**
- Add: `src/components/features/hydration/InsightsPanel.tsx`
- Update: `src/app/page.tsx`

---

## Task 5 (P0) — Analytics: Perluas `/statistics`
**Definisi Done**
- `/statistics` menampilkan trend compare 7d vs prev 7d
- Monthly rollup lebih robust saat data < 30 hari
- Export masih jalan

**Files**
- Add (opsional): `src/lib/analytics.ts`
- Update: `src/app/statistics/page.tsx`

---

## Cara kerja (urutan aman)
1) Task 1 → 2 → 3 → 4 → 5

Setiap task harus: `npx tsc --noEmit` dan `npm run build` PASS.

