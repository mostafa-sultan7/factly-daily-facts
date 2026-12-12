# Factly

Factly shows a new fact every day, plus 61 facts you can browse across 10 categories (science, space, history, animals...). Every fact has a short explanation and a real source. Some of them correct popular myths, like the Great Wall being visible from space (it isn't).

<p align="center">
  <img src="docs/screenshots/1-home.png" width="200" alt="Home" />
  <img src="docs/screenshots/2-fact.png" width="200" alt="Fact" />
  <img src="docs/screenshots/3-categories.png" width="200" alt="Categories" />
  <img src="docs/screenshots/4-search.png" width="200" alt="Search" />
</p>

## Features

- Fact of the day, no repeats until you've seen all of them
- "Surprise me" for a random unread fact
- Source card on every fact
- Read/unread progress per category
- Search and favorites
- Optional daily notification
- Adjustable text size

It works fully offline. No account, no ads, no analytics, and nothing gets uploaded anywhere.

## Running it

You need Node 20+.

```bash
npm install
npx expo start
```

Then press `a` to open it on an Android emulator, or scan the QR code with Expo Go.

To run the tests:

```bash
npm test
npm run typecheck
```

For a release build: `npx expo prebuild` and then `npx expo run:android --variant release`, or use EAS Build.

## Built with

Expo + React Native, TypeScript, Expo Router, local notifications (expo-notifications).

```
src/
  app/         screens (Expo Router)
  components/  UI components
  features/    business logic + tests
  lib/         helpers (money, dates, ...)
  data/        static JSON content
```

## A few notes

- Facts are in `src/data/facts.json`. Each one needs a source with publisher and title, and the tests check that.

## Privacy

Privacy policy: https://mostafa-sultan7.github.io/apps-privacy/com.mostafasultan.factly/
