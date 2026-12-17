# Gig. — Gig-Worker Task Manager

A production-ready React Native (Expo SDK 58 + TypeScript) task management application built for gig workers with **Clean Architecture**, **Zustand** state management, **Firebase Authentication + Cloud Firestore**, **local due-date notifications**, and **AsyncStorage offline-first persistence**.

---

## Key Features

- **Animated Launch & Onboarding Flow**
  - Smooth zoom-in splash screen with cubic-Bezier SVG bottom waves and shared-element **Gig.** wordmark transition into onboarding, login, or home.
  - Two-step onboarding flow introducing **Gig.** and requesting real device notification permissions (`expo-notifications`).
- **Firebase Authentication (Email/Password + Google)**
  - Email/password registration, sign-in, password reset (`sendPasswordResetEmail`), and Google Sign-In (`GoogleAuthProvider`).
  - Native session persistence via `initializeAuth` + `getReactNativePersistence(AsyncStorage)` and human-friendly Firebase error mapping.
  - Built-in **Offline Demo Mode** fallback when exploring without credentials.
- **Full Task CRUD, Reminders & Real-Time Offline-First Sync**
  - Create, edit, delete, and toggle completion with haptic feedback (`expo-haptics`).
  - Fields: **Title**, **Description**, **Due Date & Time** (quick presets, native iOS/Android `DateTimePicker`, and Web `datetime-local`), and **Priority** (`low`, `medium`, `high`).
  - Instant `AsyncStorage` local persistence + Cloud Firestore replication (`users/{uid}/tasks/{taskId}`) with live `onSnapshot` multi-device sync, an offline outbox queue, and automatic replay on foreground/network reconnect.
  - Automatic local reminder scheduling & sync for upcoming due dates (`expo-notifications`).
- **Chronological Grouping, Filtering & Alerts**
  - Grouped by due-date buckets (**Overdue**, **Earlier**, **Today**, **Tomorrow**, **Upcoming**) sorted strictly **earliest to latest**.
  - Filter by **Status** (`All`, `Open`, `Done`), **Priority** (`High`, `Medium`, `Low`), keyword search, inline open/done/overdue summary, and an **Alerts** sheet for overdue/high-priority tasks.

---

## Clean Architecture Layout

```text
src/
├── domain/                 # Pure TypeScript business rules (zero React/Firebase imports)
│   ├── entities/           # AuthUser, Task, TaskFilterCriteria, TaskSummary
│   ├── errors/             # Typed AppError
│   ├── repositories/       # AuthRepository & TaskRepository interfaces
│   └── usecases/           # AuthUseCases, TaskUseCases, sort/filter/grouping/validation rules
├── data/                   # Infrastructure & adapters
│   ├── firebase/           # Firebase app/auth/firestore init + error code mapper
│   ├── local/              # AsyncStorage cache & offline outbox queue
│   ├── notifications/      # Permission request & due-date local reminder scheduler
│   └── repositories/       # FirebaseAuthRepository & OfflineFirstTaskRepository
├── presentation/           # UI, design tokens, DI container, and Zustand stores
│   ├── components/         # SplashOverlay, OnboardingScreen, AuthFormScreen, TaskDashboardScreen, etc.
│   ├── di/                 # Dependency injection wiring repositories -> use cases
│   ├── store/              # Zustand stores (useAuthStore, useTaskStore, useOnboardingStore, useSplashStore)
│   ├── theme/              # Editorial Obsidian + Warm Alabaster + Signal Tangerine tokens
│   └── utils/              # Due-date formatting & cross-platform confirmation dialogs
└── app/                    # Expo Router file-based navigation (screens only)
    ├── _layout.tsx         # Root font loader, auth/onboarding guards, ErrorBoundary & SplashOverlay
    ├── (auth)/             # onboarding.tsx, login.tsx, register.tsx
    └── (app)/              # index.tsx (protected task hub)
```

---

## Setup & Running Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Firebase
1. Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
   ```bash
   cp .env.example .env
   ```
2. Enable **Authentication (Email/Password & Google)** and **Cloud Firestore** in your Firebase project.
3. Deploy the hardened owner-only schema rules from [firestore.rules](firestore.rules):
   ```bash
   npx -y firebase-tools@latest deploy --only firestore:rules
   ```

### 3. Start the App
```bash
npx expo start -c
```
Open in **Expo Go** (iOS/Android), **Web** (`http://localhost:8081`), an Android emulator (`npx expo start --android`), or iOS simulator (`npx expo start --ios`).

---

## Verification Commands

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npm test            # jest (4 suites, 14 tests covering domain rules, error mapper, offline repo, and store)
```
