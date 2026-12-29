# Habit Tracker

A habit tracker for your browser, built with React and TypeScript. You need no account. Your data stays in your browser.

## Features

- Add, rename, and remove habits. The app asks you to confirm each removal.
- Schedule each habit for selected weekdays; existing habits keep their prior daily history when schedules change.
- Check off today's habits in Daily or browse months in the monthly grid to fill in missed days.
- On smaller screens, the monthly grid switches to a tap-friendly calendar for each habit.
- Generate a monthly report with a completion grid, then print it in landscape format.
- See today's completion rate, your 7-day average, this month's check-ins, and your habit count.
- Open **Trends** to see streaks, monthly rates, missed check-ins, and your most consistent habit.
- Export habits to a JSON backup and import a backup to replace your saved habits.

## Getting started

Install [Node.js](https://nodejs.org/) 22.13 or newer. Then run:

```bash
git clone https://github.com/Yangggg-Coding/Habit-Tracker.git
cd Habit-Tracker
npm install
npm run dev
```

Open the local URL shown in your terminal, usually `http://localhost:5173`.

## Usage

1. Select **Add Habit** under Quick Access.
2. Enter a name up to 50 characters, then select **Add**.
3. Choose check-in days when adding a habit. Select a day to mark it complete, or select it again to undo. Future dates are locked and unscheduled days are disabled.
4. Open the **Trends** tab to review your progress.
5. Open **Print Preview** to choose a month, review its report, and open the browser print dialog.
6. Use **Export / Import** under Quick Access to download a JSON backup or restore one. Importing replaces your current habits after confirmation.

## How the app calculates progress

- **Current streak:** consecutive scheduled check-ins. If today is not scheduled or has not been checked off, the count ends at the most recent scheduled day.
- **Best streak:** the longest run of consecutive scheduled check-ins.
- **Monthly rate:** completed scheduled days divided by eligible scheduled days this month.
- **Missed check-ins:** unchecked scheduled days since the habit was added, excluding today.

## Your data

The app saves habits in `localStorage` under the key `habit-tracker:habits:v1`.

- Your habits do not sync across browsers or devices.
- Clearing your site data deletes your habits.
- Keep your own JSON backups if you want to move habits between browsers or devices.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build separate HTML, CSS, and JavaScript files into `dist/` |
| `npm test` | Run the automated tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS 4, and Lucide icons.

## Project structure

```text
src/
├── components/       # Header, dashboard panel, footer
├── features/habits/  # Habit components, hook, storage, types
├── pages/            # Dashboard page
└── utils/            # Date and progress calculations
```

## Current limitations

- Habits support weekday schedules, but not weekly completion targets or reminders.
