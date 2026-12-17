<div align="center">
  <img src="assets/gig-logo.svg" alt="Gig. Logo" width="200" />
  <br /><br />
  <p>Task management mobile app built with React Native (Expo), TypeScript, Zustand, and Firebase.</p>
</div>

---

## Features

- **Authentication**: Email/Password sign-up & login, Google Sign-In, password reset, and friendly Firebase error handling, plus an offline guest demo mode.
- **Task Management**: Create, edit, delete, and mark tasks complete/incomplete with title, description, due date & time, and priority (`low`, `medium`, `high`).
- **Sorting & Filtering**: Tasks sorted earliest to latest across date groups (`Overdue`, `Today`, `Tomorrow`, `Upcoming`), with filters for status, priority, and search.
- **Offline-First Sync**: Instant local persistence with `AsyncStorage`, real-time Cloud Firestore replication (`users/{uid}/tasks`), and automatic outbox replay on reconnect.
- **Reminders**: Local due-date notifications scheduled via `expo-notifications`.

## Tech Stack

- **Framework**: React Native (`0.88`) + Expo SDK `58` + Expo Router
- **Language**: TypeScript
- **State Management**: Zustand
- **Backend & Storage**: Firebase Auth, Cloud Firestore (`firestore.rules`), `AsyncStorage`
- **Testing**: Jest (`jest-expo`)

## Project Structure

Clean Architecture layout under `src/`:

- `src/domain/` — Entities, typed errors, repository interfaces, and pure task sorting/filtering rules
- `src/data/` — Firebase config & error mapper, `AsyncStorage` cache/outbox, notifications, and repositories
- `src/presentation/` — Reusable UI components, Zustand stores, DI container, and theme tokens
- `src/app/` — Expo Router screens and auth/onboarding route guards

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Firebase**
   ```bash
   cp .env.example .env
   ```
   Add your Firebase Web App keys to `.env`, enable **Email/Password** & **Google** in Firebase Authentication, and deploy `firestore.rules`:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```

3. **Start the app**
   ```bash
   npx expo start -c
   ```

## Verification

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest (4 suites, 15 tests)
```
