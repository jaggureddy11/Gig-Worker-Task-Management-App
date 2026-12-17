<div align="center">
  <br />
  <a href="#features">
    <img src="assets/gig-logo.svg" alt="Gig. Logo" width="240" />
  </a>
  <br /><br />
  <p>
    <strong>Offline-first React Native task manager built for speed, clarity, and real-time Cloud Firestore sync.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-SDK%2058-18181B?style=flat-square&logo=expo&logoColor=white" alt="Expo SDK 58" />
    <img src="https://img.shields.io/badge/React%20Native-0.88-18181B?style=flat-square&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
    <img src="https://img.shields.io/badge/TypeScript-6.0-18181B?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript 6" />
    <img src="https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-EA580C?style=flat-square&logo=firebase&logoColor=white" alt="Firebase Auth and Firestore" />
    <img src="https://img.shields.io/badge/State-Zustand-18181B?style=flat-square" alt="Zustand" />
    <img src="https://img.shields.io/badge/Tests-15%2F15%20Passing-047857?style=flat-square" alt="15 of 15 Tests Passing" />
  </p>

  <p>
    <a href="#features">Features</a> &middot;
    <a href="#architecture">Architecture</a> &middot;
    <a href="#sync--offline-flow">Sync Flow</a> &middot;
    <a href="#setup--running-locally">Setup</a> &middot;
    <a href="#verification">Verification</a>
  </p>
  <br />
</div>

---

## Features

| Area | What Is Included |
| :--- | :--- |
| **Launch & Onboarding** | Zoom-in launch splash with layered SVG bottom waves and shared-element **Gig.** wordmark transition, followed by a 2-step onboarding flow requesting device notification permissions (`expo-notifications`). |
| **Authentication** | Email/Password registration and sign-in, Google Sign-In (`GoogleAuthProvider`), password reset (`sendPasswordResetEmail`), persistent native sessions via `AsyncStorage`, user-friendly Firebase error mapping, and an offline **Guest Demo** session. |
| **Task Management** | Create, edit, delete, and toggle completion with haptic feedback (`expo-haptics`). Supports **Title**, **Notes**, **Due Date & Time** (quick presets, native iOS/Android `DateTimePicker`, Web `datetime-local`), and **Priority** (`low`, `medium`, `high`). |
| **Chronological Grouping & Filters** | Tasks stay sorted **earliest to latest** inside date buckets (**Overdue**, **Earlier**, **Today**, **Tomorrow**, **Upcoming**), with segmented status tabs (`All`, `Open`, `Done`), priority filters, keyword search, and an **Alerts** sheet for overdue/high-priority items. |
| **Real-Time & Offline Sync** | Instant `AsyncStorage` hydration paired with Cloud Firestore `onSnapshot` live updates, an offline outbox queue, and automatic replay on foreground resume (`AppState`) or Web network reconnect. |
| **Local Reminders** | Automatically schedules, updates, and cancels local due-date notifications (`expo-notifications`) when tasks are created, edited, completed, deleted, or synced across devices. |

---

## Design System

- **Palette**: Warm Alabaster canvas (`#F7F6F3`), crisp white grouped surfaces (`#FFFFFF`), Obsidian Ink primary (`#18181B`), and Signal Tangerine accent (`#EA580C`).
- **Typography**: `Syne` for the **Gig.** wordmark paired with clean platform-native UI typography (`Space Grotesk` loaded at startup).
- **Cross-Platform**: Responsive single-column mobile shell (`maxWidth: 760` on dashboard, `440` on auth) tested across iOS, Android, and Web (`react-native-web`).

---

## Architecture

Structured using **Clean Architecture** so business logic stays independent of Firebase, `AsyncStorage`, and React Native UI components:

```text
src/
├── domain/                 # Pure TypeScript rules (zero React or Firebase imports)
│   ├── entities/           # AuthUser, Task, TaskFilterCriteria, TaskSummary
│   ├── errors/             # Typed AppError
│   ├── repositories/       # AuthRepository & TaskRepository contracts
│   └── usecases/           # AuthUseCases, TaskUseCases, sort/filter/grouping/validation
├── data/                   # Infrastructure & persistence adapters
│   ├── firebase/           # Firebase App/Auth/Firestore init + error mapper
│   ├── local/              # AsyncStorage task cache & deduplicated outbox queue
│   ├── notifications/      # Permission prompts & local due-date reminder sync
│   └── repositories/       # FirebaseAuthRepository & OfflineFirstTaskRepository
├── presentation/           # UI, stores, theme tokens & dependency container
│   ├── components/         # SplashOverlay, OnboardingScreen, AuthFormScreen, TaskDashboardScreen, etc.
│   ├── di/                 # Dependency injection wiring repositories -> use cases
│   ├── store/              # Zustand stores (useAuthStore, useTaskStore, useOnboardingStore, useSplashStore)
│   ├── theme/              # Color, spacing, elevation & priority tokens
│   └── utils/              # Date formatting & cross-platform confirmation dialogs
└── app/                    # Expo Router file-based navigation (screens only)
    ├── _layout.tsx         # Root font loader, auth/onboarding guards, ErrorBoundary & SplashOverlay
    ├── (auth)/             # onboarding.tsx, login.tsx, register.tsx
    └── (app)/              # index.tsx (protected dashboard)
```

---

## Sync & Offline Flow

1. **Instant Hydration** — On login, `useTaskStore.loadTasks` reads cached tasks from `AsyncStorage` immediately so the list renders without waiting on the network.
2. **Live Cloud Updates** — `OfflineFirstTaskRepository.subscribeTasks` attaches a Firestore `onSnapshot` listener on `users/{uid}/tasks`, keeping mobile and web sessions updated in real time and syncing local notification reminders.
3. **Offline Outbox Queue** — If a create, update, or delete occurs offline, the mutation is stored in `AsyncStorage` (deduplicated per `taskId`) and displayed with a quiet `Pending sync` indicator.
4. **Automatic Replay & Cleanup** — Returning the app to the foreground (`AppState`), regaining connectivity (`online`), or pulling to refresh flushes the outbox; successful remote writes call `clearMutation` so stale offline edits never replay.

---

## Firestore Security Rules

Task documents live under `users/{userId}/tasks/{taskId}` and are protected by schema-validated owner-only rules in [firestore.rules](firestore.rules) (`request.auth.uid == userId`, required fields, valid priority enum, string length caps, and immutable `userId`/`createdAt`).

---

## Setup & Running Locally

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Copy `.env.example` to `.env` and add your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
2. In your Firebase project, enable **Authentication** (**Email/Password** and **Google**) and **Cloud Firestore**.
3. Deploy the security rules:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```

### 3. Start the App

```bash
npx expo start -c
```

Open in **Expo Go** (iOS/Android), **Web** (`http://localhost:8081`), an Android emulator (`npm run android`), or iOS simulator (`npm run ios`).

---

## Verification

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest (4 suites, 15 tests: taskRules, firebaseErrorMapper, offlineTaskRepo, taskStore)
```
