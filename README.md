<p align="center">
  <img src="docs/images/icon.png" width="96" height="96" alt="I Spy app icon" />
</p>

<h1 align="center">Widzę, widzę (I Spy with Edyta)</h1>

<p align="center">
  A calm game of "I spy" for a grown-up and a child (2–5) to play together. Offline, no ads, no purchases, no data collected.<br/>
  <a href="https://pastelki.club">pastelki.club</a>
</p>

<p align="center">
  <a href="https://apps.apple.com/app/apple-store/id6850113472?pt=124114369&ct=github-readme&mt=8"><img src="https://pastelki.club/badges/app-store/en.svg" alt="Download on the App Store" height="48"></a>
</p>

<p align="center">
  On the App Store for iPhone and iPad. About the app: <a href="https://pastelki.club/en/apps/widze-widze?utm_source=github&utm_medium=readme&utm_campaign=widze-widze">pastelki.club/en/apps/widze-widze</a>
</p>

## What it is

A colourful scene made of [Pastelki](https://pastelki.club) pictures. Edyta the sheep asks a riddle in a speech bubble ("I spy with my little eye something red"), the child points at the right picture, and something gently funny happens. A wrong tap is not a mistake: the picture just makes its own small move and Edyta says what it is. After three misses the right picture glows softly. There are 36 scenes and five ways to play, plus "In your room", "A walk" and a sticker album.

- **Calm by design:** no points, stars, timers, streaks or rewards. A round is 5 riddles and then the scene falls asleep. Nothing starts by itself.
- **Together:** the riddle is always written in Edyta's bubble, so the grown-up can read it, or ask their own. The grown-ups' area has a "no riddles" mode for free looking and tapping.
- **Voice:** Edyta reads the riddles aloud in Polish and English only (recorded inside the app, see [docs/VOICE-LINES.md](docs/VOICE-LINES.md)); in the other 15 languages there is only the bubble. Grown-ups can switch the voice off.
- **Made for kids:** fully offline, no network requests, no analytics, no accounts. Settings and all links sit behind a parental gate (hold for 3 seconds, then a multiplication written in words).
- **17 languages** for the bubble and the grown-ups' text (like pastelki.club).

## Tech stack

- [Expo](https://expo.dev) SDK 58, React Native 0.88, React 19 and TypeScript, [Expo Router](https://docs.expo.dev/router/introduction/).
- [`@shopify/react-native-skia`](https://shopify.github.io/react-native-skia/) for the scene backdrop, the soft sparkle and the hint glow.
- [`react-native-reanimated`](https://docs.swmansion.com/react-native-reanimated/) and [`react-native-gesture-handler`](https://docs.swmansion.com/react-native-gesture-handler/) for taps and the pictures' reactions.
- [`react-native-svg`](https://github.com/software-mansion/react-native-svg) for the Pastelki pictures, [`expo-audio`](https://docs.expo.dev/versions/latest/sdk/audio/) for sound (silent on simulators), [`expo-sqlite/kv-store`](https://docs.expo.dev/versions/latest/sdk/sqlite/) for the few settings.

## Run it locally

Requirements: Node.js 20+, npm; for iOS macOS with Xcode and CocoaPods; for Android Android Studio. The app uses native modules that Expo Go does not include, so it runs as a development build:

```bash
git clone https://github.com/tobob/widze-widze.git
cd widze-widze
npm install
npx expo run:ios       # or: npx expo run:android
```

The native `ios/` and `android/` folders are generated and not committed ([Continuous Native Generation](https://docs.expo.dev/workflow/continuous-native-generation/)).

## Checks

```bash
npm run check          # all of the below
npm run lint           # expo lint
npm run typecheck      # tsc --noEmit
npm run check-i18n     # all 17 languages have every string
npm run check-game     # items are synced, every playable scene yields a full round
```

## Project structure

```
src/
├── app/            # Expo Router screens: Start, scene/[id], tutorial (Edyta's guide), parents
├── components/     # backdrop, sparkle, glow (Skia), item view, Edyta + bubble, parental gate
├── game/           # items (tags), scenes (data), riddle generator
├── art/            # Pastelki pictures (library/svgs.ts is generated)
├── audio/, voice/  # sound engine with the simulator guard, Edyta's voice layer (pl/en)
├── i18n/           # 17 languages (strings.json is built by tools/i18n/build.ts)
└── storage/        # settings only
tools/              # pastelki/sync.ts, i18n (Jacek translations), art/icons.mjs
docs/               # DESIGN.md (the plan), VOICE-LINES.md, ART-TODO.md
```

## Illustrations from Pastelki

All pictures come from [Pastelki](https://pastelki.club), a free (MIT) library of gentle illustrations. `npm run sync-art` fetches every picture listed in `src/game/items.ts` into `src/art/library/svgs.ts` (with the item names in 17 languages) and records versions in `pastelki.lock.json`; a [GitHub Action](.github/workflows/sync-pastelki.yml) does it daily. New pictures are ordered in Pastelki, never drawn here ([docs/ART-TODO.md](docs/ART-TODO.md)).

## Regenerating assets

- Icon and splash: `NODE_PATH=<dir with @resvg/resvg-js> node tools/art/icons.mjs`.
- Translations: `python3 tools/i18n/translate.py <lang>` (a local model, reviewed by hand), then `npm run build-i18n`.

## License

[MIT](LICENSE). The Pastelki illustrations are MIT too.
