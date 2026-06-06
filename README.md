<div align="center">

# 💊 MediSafe

### A fully offline, privacy-first family medicine tracker — designed, architected, and built end-to-end through **agentic vibecoding with Claude Code**.

[![Built with Claude Code](https://img.shields.io/badge/Built%20with-Claude%20Code-D97757?style=for-the-badge&logo=anthropic&logoColor=white)](https://claude.com/claude-code)
[![Vibecoded](https://img.shields.io/badge/Workflow-Vibecoding-8A3FFC?style=for-the-badge)](#-the-vibecoding-workflow)
[![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.81-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)

</div>

---

> **Portfolio note.** This repository is a showcase of my ability to drive a complex, production-shaped mobile app from a blank folder to a working product using **Claude Code as a pair-programming agent**. Every screen, schema, security decision, and edge case below was specified, iterated, and refined through natural-language collaboration with Claude — what I call **vibecoding**: steering an AI agent with intent, taste, and architectural judgment rather than typing every line by hand. The value I bring isn't memorized boilerplate; it's knowing *what* to build, *how* to structure it, and *how to direct an AI* to get there fast and correctly.

---

## 🎯 What is MediSafe?

MediSafe is a **100% offline, zero-network** medicine tracker for households (built with Indian medicine packaging in mind). Families use it to track every prescription, dose, and expiry date for multiple members — with all data encrypted and kept entirely on-device. No cloud, no accounts, no analytics, no tracking.

### Feature highlights

| Capability | Detail |
|---|---|
| 👨‍👩‍👧 **Multi-member tracking** | Per-family-member medicine cabinets with avatars and quick switching |
| 📷 **Barcode scanning** | Auto-fills medicine details from a bundled local Indian drug database |
| 🔍 **OCR expiry capture** | Reads expiry dates off packaging using on-device ML Kit text recognition |
| 🔐 **Biometric lock** | Face ID / Touch ID on every cold start and foreground resume |
| 🔔 **Smart expiry alerts** | Local notifications at 90 / 30 / 7 / 0 days before expiry + low-stock warnings |
| 🗄️ **Encrypted storage** | SQLite encrypted with a per-device 256-bit key in the secure enclave |
| 🛡️ **Screen privacy** | Task-switcher blur and screen-capture prevention |
| 📴 **Truly offline** | Zero `fetch` / network calls anywhere in the codebase — verifiably private |

---

## 🤖 Built with Claude Code

This project is, first and foremost, a demonstration of **AI-augmented software engineering**. It was built using [**Claude Code**](https://claude.com/claude-code) — Anthropic's agentic coding tool — as the primary implementation partner.

### How Claude Code was leveraged

- **🏗️ Architecture-first prompting** — I directed Claude to establish a clean, layered structure (`app` / `components` / `lib` / `store`) *before* writing features, so the codebase stays navigable as it grows.
- **🔁 Tight iterative loops** — UI, spacing, and UX were refined conversationally against real device screenshots and reference designs, with Claude applying surgical edits each pass.
- **🧠 Platform-aware abstractions** — Claude generated platform-split components (`PlatformIcon.ios.tsx` / `.android.tsx`) so the app uses native SF Symbols on iOS and Material Icons on Android from a single logical API.
- **🛡️ Security-by-design reviews** — encryption keying, biometric gating, and Expo-Go-safe notification fallbacks were reasoned through with Claude acting as a security reviewer.
- **🧪 Test generation** — the expiry-date parser (the riskiest pure-logic unit) was hardened with a Claude-authored Jest suite covering 15+ real-world packaging formats and adversarial inputs.
- **🩹 Agentic debugging** — runtime errors (e.g. `expo-notifications` being stripped from Expo Go in SDK 53) were diagnosed and patched by Claude tracing the call stack to root cause.
- **🧭 Persistent project memory** — Claude maintained living notes about the codebase (e.g. *"the welcome screen is `BiometricGate.tsx`"*) to stay accurate across sessions.

### 🌊 The Vibecoding Workflow

> **Vibecoding** = describing the *outcome and the vibe* you want, then steering an AI agent toward it through rapid, taste-driven iteration — instead of hand-writing every line.

My role in this project was that of a **technical director / architect**:

1. **Set intent** — "a privacy-first, offline family medicine tracker that feels native on both platforms."
2. **Shape architecture** — decide the layering, state strategy (Zustand), data layer (encrypted SQLite), and security posture.
3. **Steer iteratively** — review each Claude change against design references and real devices, then redirect with precise feedback ("center the content with breathing space," "lift the buttons into the thumb zone").
4. **Guard quality** — enforce TypeScript strictness, accessibility, test coverage, and zero-network guarantees.
5. **Curate** — accept, reject, or refine every suggestion. The taste and judgment are mine; the typing throughput is Claude's.

This is the skillset this repo showcases: **fluently directing AI to produce production-quality software, fast.**

---

## 🧱 Architecture & Approach

MediSafe follows a **clean, layered architecture** with strict separation between UI, state, and platform/IO concerns.

```
┌───────────────────────────────────────────────────────────┐
│  app/            Screens (expo-router, file-based routing)  │
├───────────────────────────────────────────────────────────┤
│  components/     Presentational + composite UI components   │
├───────────────────────────────────────────────────────────┤
│  store/          Zustand stores (app / family / medicine)   │
├───────────────────────────────────────────────────────────┤
│  lib/            Pure logic: db · security · ocr · notif     │
├───────────────────────────────────────────────────────────┤
│  Encrypted SQLite  ·  Secure Store  ·  Device Biometrics     │
└───────────────────────────────────────────────────────────┘
```

**Design principles**

- **Offline-first & private-by-default** — the app makes *zero* network requests. Privacy is a verifiable architectural property, not a policy.
- **Platform-native feel** — a single `PlatformIcon` API resolves to SF Symbols on iOS and Material Icons on Android at build time via Metro's platform extensions.
- **Thin screens, fat lib** — screens orchestrate; all business logic, persistence, and IO live in testable `lib/` modules.
- **Graceful degradation** — notification code detects Expo Go and no-ops cleanly so development never crashes on unsupported native modules.
- **Defense in depth** — encryption + biometrics + screen-capture prevention + no-backup flags layered together.

---

## 🗂️ Project Structure

```
MediSafe/
├── app/                          # Screens — expo-router file-based routing
│   ├── _layout.tsx               # Root layout: fonts, db bootstrap, BiometricGate
│   ├── (auth)/lock.tsx           # PIN/biometric lock screen
│   ├── (tabs)/                   # Main tab navigator
│   │   ├── index.tsx             # Home — family medicine cabinet
│   │   ├── alerts.tsx            # Expiry & low-stock alerts
│   │   ├── prescriptions.tsx     # Prescription list
│   │   └── settings.tsx          # App settings
│   ├── medicine/                 # Add / detail medicine screens
│   ├── prescription/             # Add / detail prescription screens
│   └── family/index.tsx          # Manage family members
│
├── components/
│   ├── ui/                       # BiometricGate, PinPad, PlatformIcon, badges, avatars
│   ├── camera/                   # BarcodeScanner, ExpiryOCRScanner, PhotoCapture
│   └── medicine/                 # MedicineCard, DoseLog, QuantityIndicator, QuickDoseButton
│
├── lib/
│   ├── db/                       # SQLite: schema, migrations, CRUD (medicines, families, doses, prescriptions)
│   ├── security/                 # encryption (key mgmt) + biometrics
│   ├── notifications/            # expiry & low-stock scheduler
│   ├── ocr/                      # expiry-date parser
│   └── utils/                    # local drug-database lookups
│
├── store/                        # Zustand: appStore, familyStore, medicineStore
├── constants/                    # theme tokens (colors, spacing, font sizes, radii)
├── assets/drug-db/               # bundled Indian medicines JSON
├── __tests__/                    # Jest unit tests
└── scripts/                      # a11y-check tooling
```

---

## 🔐 Security Architecture

| Layer | Implementation |
|---|---|
| **Database encryption** | SQLite `PRAGMA key` — 32-byte hex key generated once and stored in `expo-secure-store` (Keychain / Keystore) |
| **Biometric lock** | `expo-local-authentication` with device fallback. Challenges on every cold start and `AppState` → active transition |
| **No cloud backup** | `android.allowBackup = false` in `app.json` |
| **Screen security** | `usePreventScreenCapture` from `expo-screen-capture` on the `BiometricGate` wrapper |
| **Zero network** | No `fetch`, `XMLHttpRequest`, or external calls anywhere in the codebase |

---

## 🛠️ Tech Stack & Standards

**Stack**

- **Framework:** React Native 0.81 + Expo SDK 54
- **Routing:** expo-router (file-based)
- **Language:** TypeScript 5.9 (strict)
- **State:** Zustand
- **Persistence:** expo-sqlite (encrypted)
- **UI:** react-native-paper, platform-native iconography
- **Native capabilities:** camera, ML Kit OCR, local-authentication, secure-store, notifications, haptics
- **Testing:** Jest + ts-jest

**Engineering standards**

- ✅ **Strict TypeScript** with explicit return types on exported functions
- ✅ **Accessibility-first** — `accessibilityRole` / `accessibilityLabel` / `accessibilityHint` on all interactive elements (with a `scripts/a11y-check.js` linter)
- ✅ **Design tokens** — all spacing, color, and typography flow from `constants/theme.ts`
- ✅ **Platform parity** via build-time platform-extension resolution
- ✅ **Pure, testable logic** isolated in `lib/`

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start the Expo dev server
npx expo start
```

### iOS

```bash
npx expo run:ios
```

> Requires Xcode and an Apple Developer account for biometric entitlements.

### Android

```bash
npx expo run:android
```

> **Note:** Biometric auth, secure store, and notifications require a **development build** — some native modules (e.g. `expo-notifications` Android push) are not supported in Expo Go on SDK 53+. The app detects Expo Go and degrades gracefully during development.

---

## 🔔 Notification Flow

1. On every medicine save/delete, `rescheduleAllNotifications()` runs.
2. All existing scheduled notifications are cancelled.
3. For each medicine with an expiry date, notifications are scheduled at **90, 30, 7, and 0 days** before expiry at 10:00 AM local time.
4. For medicines with **≤ 20% remaining stock**, a low-stock notification is scheduled for the next morning at 9:00 AM.
5. Each notification carries `{ medicineId, type }` for deep linking.

---

## 🧪 Testing

```bash
npm test
```

The suite hardens the `parseExpiryDate` function (the riskiest pure-logic unit) with 15+ cases:

- Various date-format patterns found on Indian medicine packaging
- Adversarial input: garbage strings, far-future dates, past/expired dates
- Multiple dates within a single string

---

## 👤 About This Portfolio Piece

I built MediSafe to demonstrate a modern, AI-native engineering workflow: **deep architectural understanding + fluent direction of Claude Code = production-quality software, shipped fast.**

If you're evaluating my work, the signal here is *how* this was built — the judgment in the structure, the security posture, the platform abstractions, and the disciplined human-in-the-loop vibecoding process that produced them.

<div align="center">

**Crafted with intent. Vibecoded with [Claude Code](https://claude.com/claude-code). 🧡**

</div>
