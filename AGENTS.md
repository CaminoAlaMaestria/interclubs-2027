# Project rules

- The product is a phone app only, an Expo app under `expo/`; there is no web app. Why: the user asked for an iPhone and Android app.
- Competition facts live in one module, `expo/lib/interclubs.ts`, each with the federation document it comes from; screens import from it and hold no facts of their own. Why: one place to update when the federation publishes.
- Date logic in that module is covered by `expo/lib/interclubs.test.ts` (`bun test` from `expo/`). Why: the first screen depends on it.
