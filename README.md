# AI ಕಲಿಕಾ ಪಯಣ (AI Learning Journey)

A personal, single-user, offline-first PWA learning tracker built with React, TypeScript, Vite, Tailwind CSS, Dexie (IndexedDB), and `vite-plugin-pwa`.

## Key Features

- **Parallel AI, SWE & PRJ Tracks (115 Topics, 18 Modules)**: Stored in [src/data/curriculum.json](src/data/curriculum.json) with soft prerequisites (`after`), recommended track ordering, optional/volatile/suggestKnown tags, and zero strict locking.
- **3 Proof-Based Checkpoints & "ಈಗಾಗಲೇ ಗೊತ್ತು"**: Every topic requires `ಕಲಿತೆ / Learned`, `ನನ್ನ ಮಾತಿನಲ್ಲಿ ವಿವರಿಸಿದೆ / Explained` (non-empty explanation note), and a `proofType`-specific 3rd checkpoint (`code`, `design`, `deploy`, `writeup`, or `project`). Marking **ಈಗಾಗಲೇ ಗೊತ್ತು** skips re-learning while still requiring explanation + proof, excludes the topic from time stats, and starts spaced review at stage 1 (`+3` days).
- **Importance Ratings & Readiness**: Editable per-level `I` (Interview) and `J` (Job) ratings (`L0–L15`), goal modes (`both` / `interview` / `job`), `Essential / Important / Extra` tier badges, and Interview % / Job % readiness bars.
- **Manual Elapsed-Time Stopwatch**: Open-ended timestamp-based study timer (no Pomodoro, no countdowns, no blocking) with pause/resume, unfinished session recovery, and explicit **Submit today's work** commit.
- **Safe Migration & Archive**: Dexie `v1 → v2 → v3` migrations preserve legacy topics in a read-only `archive` table browsable under **More > ಹಳೆಯ ಪಯಣ**, with **ಹಳೆಯ ಪ್ರಗತಿಯಿಂದ ಜೋಡಿಸಿ** to copy archived notes into new topics.
- **Bilingual (ಕನ್ನಡ / English) & Dark-First Design**: Defaults to Kannada, dark theme (`#0E1116` background, `#151A22` surface, `#8EA2FF` accent), `both` goal mode, 5 topics/week, and Monday week start.

## Run Locally

### Using Deno 2.x

```powershell
deno install
deno run -A ./node_modules/vite/bin/vite.js preview --port 4173
```

### Using Node.js / npm

```sh
npm install
npm run build
npm run preview
```

### Typecheck & Tests

```powershell
deno run -A ./node_modules/typescript/bin/tsc --noEmit
deno run -A ./node_modules/vitest/vitest.mjs run --pool=threads --no-file-parallelism
```
