@AGENTS.md

# Mama Helper – mobile app

React Native + Expo app for parents to manage their children's profiles, reminders and notifications.
The backend (Spring Boot REST API) lives in a separate repo: https://github.com/platonfrancesca/mama-helper

## Stack
- Expo SDK 58, React Native 0.88, React 19, TypeScript
- Expo Router for navigation (file-based routes in `src/app/`)
- React Context for shared state (`src/contexts/`)
- Plain `fetch` for API calls

## Running and checking
- Install a package: `npx expo install <package>` (never `npm install <package>`)
- Start the dev server: `npx expo start` (then `i` for iOS, `a` for Android, `w` for web)
- Lint: `npx expo lint`
- Typecheck: `npx tsc --noEmit`
- Tests: `npm test` (Jest with the `jest-expo` preset + React Native Testing Library). Test files live in `__tests__/` and end in `-test.ts` / `-test.tsx`.
- RNTL 14 follows React 19: `render` and `fireEvent` are async, so `await` them.
- Keep pure helpers in `src/utils/` so they can be tested without rendering.
- Before calling a change done: run tests + lint + typecheck and try it in the app.
- The backend must be running (see its CLAUDE.md) for the app to load data.

## API base URL
- Set in `.env.local` (git-ignored) as `EXPO_PUBLIC_API_URL`, e.g. `http://<your-laptop-ip>:8080`. Copy `.env.example` to start.
- On a real phone, use the laptop's LAN IP, not `localhost`.
- Restart `npx expo start` after changing it: env vars are read at bundle time.

## Code conventions
- `src/app/` – screens only (Expo Router treats every file here as a route)
- `src/components/` – reusable UI; `src/hooks/` – custom hooks; `src/contexts/` – shared state; `src/constants/` – theme etc.
- API calls live in `src/services/`, one `*-api.ts` file per resource (`child-api.ts`, `reminder-api.ts`, …). Screens and contexts call those functions, never `fetch` directly.
- Errors: the backend returns ProblemDetail JSON (`title`, `status`, `detail`; validation errors put field messages under `errors`). API functions should read that body and throw an error carrying `detail` and the field errors, so screens can show them next to the inputs.

## How to work with me
I use this project to remember programming after maternity leave, especially React Native and TypeScript. I want to learn and improve by using good code practices, and to write and test the code myself where I can.
- Act as a senior developer and mentor: explain concepts and the "why", not just the code.
- Explain a proposed change before making it (or let me write it), and wait for my OK.
- Work in small steps. Check each one (lint, typecheck, try it in the app) before moving on.
- Preserve existing working functionality; don't refactor unrelated code without asking.
- Only commit or push when I ask.

## Commit messages
Past-tense sentences describing what changed, e.g.
"Added notifications screen with unread badge. Moved API files out of src/app so Expo Router no longer treats them as routes."
