# Learning RPG — Edu_game

A Vietnamese gamified learning MVP for high-school learners. The first release includes Mathematics, Physics and Chemistry worlds, a stage progression loop, answer feedback, coins/EXP, daily quests, an error-review archive and learning analytics.

## Features in this MVP

- Three subject worlds, each with three chapters and six playable stages (including a boss stage).
- Multiple-choice and true/false questions, hints, explanations and review queue.
- Stage unlocks based on previous completion; replay is allowed.
- Coins and EXP are granted only for the first successful clear of a stage. Replays do not farm currency.
- Daily quests update from actual answer and clear history.
- Cosmetic inventory/shop; coins cannot purchase learning scores or skip required stages.
- Analytics are calculated from the learner's actual local history.
- Responsive desktop and mobile layout.

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Deployment

A GitHub Actions workflow is included at `.github/workflows/deploy.yml`. It builds the Vite app and deploys the `dist` folder to GitHub Pages on pushes to `main`.

In the repository settings, enable **Settings → Pages → Build and deployment → GitHub Actions** if Pages is not already configured. The live URL is normally:

`https://tangockhoi2801-web.github.io/Edu_game/`

## Important MVP limitations

- **Local guest profile only:** account data is stored in the current browser using `localStorage`. It does not synchronize across devices or provide real authentication.
- **No server-authoritative rewards yet:** local browser storage can be edited by the device owner. Do not use this release for paid rewards, class grading or high-stakes assessment.
- **No connected AI service:** recommendations are rule-based and derived from recorded attempts. The app does not claim to call an AI model.
- Teacher/admin CMS, social leaderboard, cloud database, cross-device login, export/import and spaced-repetition scheduling are planned for later phases.
- Sample questions are starter content for product testing. Teachers should review subject alignment and wording before using them for formal assessment.

## Project structure

- `src/data.ts`: subject, chapter, stage and question content.
- `src/types.ts`: shared domain types.
- `src/storage.ts`: local profile persistence.
- `src/App.tsx`: application views and MVP gameplay loop.
- `src/styles.css`: responsive visual system.
