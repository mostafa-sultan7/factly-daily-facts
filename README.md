<div align="center">

<img src="docs/icon.png" alt="Factly icon" width="120" height="120" />

# 💡 Factly

**61 short, sourced facts in 10 categories, with a new fact of the day, offline.**

![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white) ![React Native](https://img.shields.io/badge/React_Native-0.88.1-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white) ![Offline](https://img.shields.io/badge/100%25-offline-2ea44f) ![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-lightgrey)

</div>

---

Factly brings you short, surprising facts you can actually trust. Each of its 61 facts comes with a clear explanation and a named source, from space agencies and weather services to encyclopedias and peer-reviewed studies. Read one fact a day, or dive into a category whenever you have a spare minute, with no account and no internet connection.

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/1-home.png" alt="Home" width="220"/><br/><sub><b>Home</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/2-fact.png" alt="Fact" width="220"/><br/><sub><b>Fact</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/3-categories.png" alt="Categories" width="220"/><br/><sub><b>Categories</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/4-search.png" alt="Search" width="220"/><br/><sub><b>Search</b></sub></td>
  </tr>
</table>

## ✨ Highlights

- 10 categories: Science, Space, Human Body, Animals, History, Geography, Technology, Psychology, Nature and World Records
- Fact of the day that changes at midnight and does not repeat until you have seen every fact
- "Surprise me" for a random fact, with unread facts shown first
- Every fact has a title, a summary, a full explanation and a source card naming the publisher and the article or paper
- Popular myths corrected, not repeated: glass does not flow, the Great Wall is not visible from the Moon, and more
- Mark facts as read, add favorites, copy or share a fact as text
- Previous and next buttons and related facts at the bottom of every fact
- Read progress for every category, with All, Unread and Read filters

## 🔒 Privacy first

- **No account, no sign-up.** Open the app and start.
- **No internet required.** Everything is stored and computed on the device.
- **No ads, no trackers, no analytics.**
- Privacy policy: <https://mostafa-sultan7.github.io/apps-privacy/com.mostafasultan.factly/>

## Screens

1. **Onboarding:** three slides.
2. **Home:** today's fact, **Surprise me** (a random fact, unread ones first), read progress, favorites count, a category carousel and recently viewed facts.
3. **Categories:** a grid with read progress per category. Each category screen has Start reading (the first unread fact), Random, and an All / Unread / Read filter.
4. **Fact details:**
   - Category artwork, title, summary and full explanation.
   - A **source** card with the publisher, the article or paper, and the publisher's website. The link opens only after you confirm.
   - **Mark as read**, **favorite**, **share as text**, **copy**, **random**, and **Previous / Next** within the list you came from (a category, all facts, or favorites).
   - **Related facts** at the bottom.
5. **Search:** searches titles, summaries, explanations, category names and sources. Every word must match, case and accents don't matter, and title matches rank first. You can filter by category and try suggested searches.
6. **Favorites (Saved tab):** favorites, newest first, plus a **History** tab of viewed facts with times. History can be cleared.
7. **Daily Fact:** today's fact plus the previous seven days, marked read or unread.
8. **Settings:** theme, fact text size, daily notification on/off and time, mark all as unread, delete all data.

## Content and accuracy

Facts live in `src/data/facts.json`, and categories in `src/data/categories.json`.

- **Every fact cites a source.** Each one names the authority it relies on, such as NASA, NOAA, USGS, Britannica, WMO, Guinness World Records, the Nobel Prize or the original peer-reviewed paper (for example Roediger & Karpicke 2006, Simons & Chabris 1999, Jönsson et al. 2008). It gives the article or paper title and a link to the **publisher's website**. Links go to the publisher's site rather than a deep page because deep URLs change often. Search the title on that site to find the exact page.
- **Common myths are corrected, not repeated.** Examples: glass doesn't flow, the Great Wall can't be seen from the Moon, goldfish don't have 3-second memories, Napoleon wasn't short, and "Wi-Fi" isn't an abbreviation.
- **Numbers are given as ranges where sources differ.** For example, Olympus Mons is described as about 22–25 km depending on the reference point.
- **Records that can change are worded carefully.** The tallest building, for instance, is described with the year the record began and a note to check the current holder.
- **Images:** no photos are bundled, to avoid licensing issues. Each fact uses original category artwork drawn with vector icons. The `imageAsset` field is supported in the model if you want to add your own licensed images.

Unit tests enforce:

- unique ids
- valid categories
- related facts that exist and don't point to themselves
- required text fields
- a well-formed https source URL
- at least six facts per category.

## Daily fact and notifications

- **The daily fact is deterministic.** The library is walked in a seeded shuffled order, one fact per day, so **no fact repeats until all have been shown**. Each cycle uses a new order. Everyone sees the same fact on the same date, and it changes at local midnight.
- **Notifications are optional.** A repeating notification can't change its text, so the app schedules **one notification per day for the next 14 days**, each showing that day's fact title.
  - The queue is topped up every time the app is opened or comes back to the foreground.
  - Tapping a notification opens that fact.
  - Everything is scheduled locally, with no push server.

## Storage

| Data | Where |
| --- | --- |
| Facts and categories | Static JSON |
| Favorites (with time), read marks (with time), view history (last 100) | AsyncStorage, one `factState` record |
| Theme, text size, daily notification setting, onboarding flag | AsyncStorage |

The spec asks for AsyncStorage only, so `expo-sqlite`, `expo-file-system`, `expo-sharing` and `react-native-svg` were removed from the shared base.

All updates to the favorites, read marks and history record go through `updateFactState()`. It waits for the stored state to load and always applies changes to the latest value, so a quick tap right after launch can't overwrite saved favorites. On load, the stored state is checked against the bundled content, so ids removed in an app update are dropped safely.

## App-specific dependencies

| Package | Why |
| --- | --- |
| `expo-notifications` | Optional daily fact notification (local) |
| `expo-clipboard` | Copy fact text |

Sharing uses React Native's built-in `Share` API, so no extra package is needed.

## Tests

`src/features/__tests__/facts.test.ts` covers:

- content integrity
- Previous / Next wrap-around and favorites context
- related-fact ordering
- search (all terms required, ranking, accents, source search, category filter)
- the daily fact (stable per date, no repeats within a cycle, recent and upcoming lists, empty library)
- random selection (prefers unread, avoids the current fact)
- favorites ordering, read marks, the history cap and de-duplication
- cleaning up stored state
- share text.

## Native permissions

- **Notifications:** requested only when you turn on the daily notification. If permission is refused, the switch turns off and the app explains how to enable it.
- No camera, location or storage permissions. Copy uses the clipboard; share uses the system share sheet.

## Getting started

Requirements: Node.js 20+ and npm. For a phone, install **Expo Go** or build a development client (see below).

```bash
npm install
npm start            # starts the Expo dev server; press a (Android) or i (iOS)
```

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run android` / `npm run ios` | Start and open on a device or emulator |
| `npm run typecheck` | `tsc --noEmit` with strict mode |
| `npm test` | Run the Jest unit tests |

### Production builds

The project uses Continuous Native Generation (no committed `ios/` or `android/` folders).

```bash
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production
# or build locally (requires Android Studio / Xcode):
npx expo run:android --variant release
npx expo run:ios --configuration Release
```

Run `npx eas-cli@latest build:configure` once to create `eas.json`. The bundle identifiers in `app.json` (`com.offline.*`) are placeholders, so change them to your own before publishing.

## Offline guarantee

- No backend, no accounts, no analytics, no network requests anywhere in the code.
- All data lives on the device (SQLite and/or AsyncStorage). Static content ships as JSON in `src/data/`.
- Exports go through the operating system's share sheet; the app itself never uploads anything.
- The test for this: put the device in airplane mode and use the app normally.

## Architecture

```
src/
  app/            Expo Router screens (file-based routes). Only UI + wiring.
  components/
    ui/           Design-system kit: Text, Card, Button, fields, pickers, charts, onboarding…
    AppProviders  Safe area, theme, navigation theme, status bar
  hooks/          React hooks (data loading on focus, persisted preferences, settings)
  services/       Side-effects: notifications, sharing/export, domain services
  db/             SQLite schema, versioned migrations (PRAGMA user_version) and repositories
  features/       Pure business logic (no React, no I/O) + unit tests
  lib/            Pure utilities: money (integer minor units), dates (timezone-safe day keys), CSV, ids, validation
  types/          Domain models
  constants/      App identity, icon sets and other constants
  data/           Static JSON content
  theme/          Design tokens (colors for light/dark, spacing, radius, typography) and ThemeProvider
```

Principles:

- **Business logic is pure and tested.** Screens call repositories/services; calculations live in `src/features` and `src/lib`.
- **Money is stored as integers** in minor units (cents) and formatted only for display.
- **Dates are local calendar days** (`YYYY-MM-DD`). Day arithmetic happens in UTC on those keys, so daylight-saving changes and time zones never shift a day.
- **Light and dark mode** follow the system by default and can be overridden in Settings.
- **Accessibility:** every interactive element has a role and label; touch targets are at least 44pt; charts carry text descriptions.

## Shared dependencies

| Package | Why |
| --- | --- |
| `expo`, `react`, `react-native` | Runtime |
| `expo-router`, `react-native-screens`, `react-native-safe-area-context`, `react-native-gesture-handler` | Navigation |
| `expo-sqlite` | Structured local database |
| `@react-native-async-storage/async-storage` | Small preferences (theme, currency, onboarding flag) |
| `expo-notifications` | Local (on-device) scheduled notifications. No push service is used |
| `expo-file-system`, `expo-sharing` | Writing export files and opening the share sheet |
| `react-native-svg` | Charts and rings |
| `@expo/vector-icons` | Icons |
| `expo-haptics` | Subtle tap feedback |
| `expo-clipboard` | Copy to clipboard |
| `expo-status-bar`, `expo-constants`, `expo-linking`, `expo-font`, `expo-splash-screen` | Standard Expo app plumbing |
| `jest`, `babel-jest`, `@types/jest` (dev) | Unit tests |

Packages an app doesn't use have been removed from its `package.json`.

## Verification performed

- `npm run typecheck`: passes with `strict` and `noUncheckedIndexedAccess`
- `npm test`: all suites pass
- `npx expo export --platform android`: bundles successfully with networking disabled (`EXPO_OFFLINE=1`)
- Screens were rendered and exercised in a headless browser (light and dark) to check for runtime errors.

---

<div align="center">

**Factly** v1.0.0 · `com.mostafasultan.factly` · Built with Expo + React Native + TypeScript

Made by [Mostafa Sultan](https://github.com/mostafa-sultan7)

</div>
