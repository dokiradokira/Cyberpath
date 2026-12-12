# Lesson 06 Refinement Results

Commit baseline before this refinement: `f4c46e9`.

## Executed checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | Passed |
| ESLint | `npm run lint` | Passed |
| Unit tests | `npm test` | 22 files, **168/168 passed** |
| Production build | `npm run build` | Passed, 14 static pages |
| Complete Playwright | `npx playwright test --output=test-results/lesson06-refinement-full-rerun` (port 3229) | **140/140 passed**, Chromium 70/70, WebKit iPhone 70/70, 10.5 minutes |
| Lesson 04/05/06 targeted | `npx playwright test tests/e2e/lesson04-quality.spec.ts tests/e2e/lesson05-final.spec.ts tests/e2e/lesson06.spec.ts` (port 3230) | **20/20 passed** |
| LAN | `npm run test:lan` | **2/2 passed** |

## First complete run of this refinement

The first complete run (`port 3226`) ended **139/140**. The only failure was WebKit iPhone:

`history-storage.spec.ts:56` — “100 legacy records migrate idempotently and the 101st quiz persists with a complete export” timed out waiting for the download event.

The failure was in an unrelated history-storage test, not Lesson 06. The test passed when re-run alone on WebKit:

```text
npx playwright test tests/e2e/history-storage.spec.ts -g "100 legacy records" --project=webkit-iphone
1 passed
```

The complete 140-test suite was then re-run and passed **140/140**. No assertion was removed, skipped, or weakened. The timeout remains a possible WebKit flake under load; it was not reproduced in the clean full rerun.

## What the added tests cover

- `tests/reading-polish.test.ts`
  - `path` does not become PATH;
  - `PATH` and `$PATH` resolve to `path variable`;
  - `path variable` and `PATH variable` resolve to the phrase;
  - other acronym behavior remains unchanged (`pc`/`PC`, `dma`/`DMA`, `alu`/`ALU`).
- `tests/foundations.test.ts`
  - l1 distinguishes built-in from external execution;
  - l3 asks about a regular file;
  - technical goals/objectives mention variables and argument vectors;
  - the Understand exercise includes the quoted-variable/glob argument-vector case and per-option feedback.

## Not verified

- Real iPhone Safari, system keyboard and VoiceOver: **NOT VERIFIED**.
- CI for the refinement commit: **NOT RUN**.
- The WebKit history-storage timeout was not diagnosed as a product bug; it is reported as a flake and a risk for future full runs.
- `terminal-sim` remains a teaching simulator with documented limits (no ownership enforcement, general pipes, fd duplication, `pipefail`, ACL/SELinux).
