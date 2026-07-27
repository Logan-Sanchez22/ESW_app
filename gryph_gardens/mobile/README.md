# Gryph Gardens (Mobile) — Dev Setup

The Expo (React Native) app — this is the actual pixel-garden app users install.
Talks to the `web/` Next.js app as its backend API.

## Prerequisites

- Node.js 18+ (20+ OK) — same as the backend
- The **Expo Go** app installed on your iPhone (from the App Store) — this is what lets you
  run and test the app on a real device without a Mac or Xcode.
- Your laptop and iPhone on the **same Wi-Fi network** (Expo Go connects over local network by default).

## 1) Install dependencies

From this `mobile/` directory:

```bash
npm install
```

## 2) Run the dev server

```bash
npx expo start
```

This prints a QR code in your terminal.

## 3) Open it on your iPhone

1. Open the **Camera** app (not Expo Go) on your iPhone and point it at the QR code.
2. Tap the notification banner that appears — it opens directly in Expo Go.
3. The app hot-reloads as you edit and save files in VS Code.

This is also how you'll capture your demo video — screen-record the phone directly,
or use QuickTime/a phone mirroring tool if you want a cleaner capture.

## Current state (MVP)

`App.tsx` currently uses **mock, in-memory task/points data** — nothing is wired to the
backend yet. This was intentional to get a visually working demo fast. It shows:

- A pixel garden grid that fills in as points accumulate
- A daily/weekly sustainability task list (tap a task to mark it complete and earn points)

## Next steps (not done yet)

- Connect to the backend: replace the mock `INITIAL_TASKS` array with a fetch to a new
  `/api/tasks` route on the backend (mirror the pattern in `web/src/app/api/users/route.ts`)
- Add a login screen calling the existing `/api/users` route
- Persist garden/points state per-user in the database instead of local component state
- Add navigation (e.g. `expo-router` or `@react-navigation/native`) once there's more than one screen
