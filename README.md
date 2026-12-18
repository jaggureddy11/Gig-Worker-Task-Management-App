<div align="center">
  <img src="assets/gig-logo.svg" alt="Gig. Logo" width="200" />
  <br /><br />
  <p>Task management mobile app built with React Native (Expo), TypeScript, Zustand, and Firebase.</p>
  <p><strong>Live Demo:</strong> <a href="https://gigpulse-tasks.web.app">https://gigpulse-tasks.web.app</a></p>
</div>

---

## UI Screens

<div align="center">
  <img src="assets/screenshots/app-screens.jpg" alt="Gig. App UI Screens — Login, Tasks, Add Task, and Profile" width="100%" />
</div>

## Features

- **Authentication**: Email/Password and Google sign-in via Firebase Auth.
- **Task Management**: Create, edit, delete, and complete tasks with due dates and priority levels.
- **Sorting & Filtering**: Sorted earliest to latest, with status, priority, and search filters.
- **Offline Sync**: Local `AsyncStorage` persistence synced with Cloud Firestore.
- **Reminders**: Local due-date notifications via `expo-notifications`.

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
npm test            # jest (4 suites, 16 tests)
```
