🥤 Drink Reminder App (Frontend Only)

A modern, accessibility-first Drink Reminder Web App built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Shadcn UI.
Designed to help users track daily water intake, receive smart reminders, and visualize hydration progress — without any backend dependency.

Role: You are a Senior Frontend Engineer specializing in Next.js, TypeScript, and UI/UX design.

Create a high-end, industry-standard using Next.js 14+ (App Router), Tailwind CSS, Shadcn UI, and TypeScript.

🎯 Project Scope & Philosophy

Frontend-only application (no API, no authentication, no database)

State handled locally using React state + browser storage

Emphasis on UX clarity, motion feedback, and type safety

Scalable architecture, ready to be extended into PWA or fullstack later

🧠 Core Features
1. Daily Hydration Tracking

Input daily water goal (ml / liters)

Add water intake in customizable portions (e.g. 100ml, 250ml, 500ml)

Real-time progress calculation

2. Smart Reminder System (Client-side)

Time-based reminder schedule (e.g. every 30 / 60 / 90 minutes)

Visual reminder notifications (toast / modal)

Auto-disable reminders once daily goal is reached

3. Visual Progress Dashboard

Circular / linear progress indicator

Animated hydration level updates

Daily completion status (Incomplete / Completed)

4. Customization & Preferences

Unit selection (ml / liter)

Theme support (Light / Dark)

Reminder interval configuration

Persisted using localStorage

🧩 Technical Architecture
1. Folder Structure (Scalable & Industry-Standard)

src/
├── app/                     # App Router (Next.js 14)
│   ├── layout.tsx
│   ├── page.tsx             # Dashboard (Main Screen)
│   └── globals.css
│
├── components/
│   ├── ui/                  # Shadcn UI primitives
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── progress.tsx
│   │   └── toast.tsx
│   │
│   ├── features/
│   │   └── hydration/
│   │       ├── WaterForm.tsx
│   │       ├── ProgressDisplay.tsx
│   │       ├── ReminderSettings.tsx
│   │       └── DailySummary.tsx
│   │
│   └── shared/
│       ├── Navbar.tsx
│       └── Footer.tsx
│
├── hooks/
│   ├── useHydration.ts       # Core hydration logic
│   ├── useReminder.ts        # Timer & reminder logic
│   └── useLocalStorage.ts
│
├── lib/
│   ├── schemas.ts            # Zod schemas
│   ├── constants.ts          # Default values
│   └── utils.ts
│
├── types/
│   └── hydration.ts


🧪 State Management Strategy

react-hook-form → input & form handling

Zod → schema validation & type inference

Custom Hooks → encapsulate hydration + reminder logic

localStorage → persist daily progress & preferences

📦 Recommended Dependencies
Core Framework

next@14+

react

typescript

UI & Styling

tailwindcss

shadcn-ui

lucide-react – clean, consistent icons

Forms & Validation

react-hook-form

zod

@hookform/resolvers

Animation & UX

framer-motion – subtle progress & state transitions

Utilities

clsx

tailwind-merge

⚙️ Installation & Setup

# 1. Create Next.js App
npx create-next-app@latest drink-reminder --typescript --tailwind --eslint

cd drink-reminder

# 2. Initialize Shadcn UI
npx shadcn-ui@latest init

# 3. Add Required UI Components
npx shadcn-ui@latest add button card progress toast form input label

# 4. Install Functional Dependencies
npm install zod react-hook-form @hookform/resolvers framer-motion lucide-react


🧾 Core Logic Overview
Hydration Schema (Zod)

// lib/schemas.ts
import { z } from "zod";

export const hydrationSchema = z.object({
  dailyGoal: z.number().min(500).max(5000),
  intakeAmount: z.number().min(50).max(1000),
  unit: z.enum(["ml", "liter"]),
});


Custom Hook: useHydration

// hooks/useHydration.ts
import { useState } from "react";

export function useHydration(dailyGoal: number) {
  const [currentIntake, setCurrentIntake] = useState(0);

  const addWater = (amount: number) => {
    setCurrentIntake((prev) => Math.min(prev + amount, dailyGoal));
  };

  const progress = (currentIntake / dailyGoal) * 100;

  return {
    currentIntake,
    progress,
    addWater,
    isCompleted: currentIntake >= dailyGoal,
  };
}


UI Pattern (Dashboard Style)

Card-based layout

Clear hierarchy:

Daily Goal

Progress Indicator

Add Water Action

Reminder Settings

Motion feedback on every meaningful user action

♿ Accessibility & UX Standards

Full keyboard navigation

ARIA labels on all interactive elements

High contrast color palette

Touch-friendly buttons (mobile-first)

🚀 Future Enhancements (Optional Roadmap)

PWA support with background notifications

Weekly / monthly hydration analytics

Health API integration

Sync across devices (when backend is added)

🧠 Closing Insight

This architecture is intentionally over-engineered for a “simple app” —
because the goal is professional readiness, not just feature completion.

It is:

scalable,

testable,

readable,

and production-aligned.

# 1. Initialize Next.js npx create-next-app@latest billing-qr-gen --typescript --tailwind --eslint # 2. Install UI & Icons npx shadcn-ui@latest init npx shadcn-ui@latest add card input label button toast form # 3. Install Functional Dependencies npm install qrcode.react zod react-hook-form @hookform/resolvers lucide-react jspdf html2canvas framer-motionWell, that's an example of what I want. Now your job is to understand it, do it and develop it as far as possible.