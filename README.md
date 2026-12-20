# PixelReplay

DOM pixel-art editor with stroke-level undo and time-lapse.

[Official challenge brief](https://geekhaven-scriptwars-2026.vercel.app/tasks/pixel-replay)

## Working application

**[Open live demo](https://pixelreplay-five.vercel.app)**

![PixelReplay real Chromium screenshot](screenshot.jpg)

[Passing browser and engine verification run](https://github.com/Gaushik2008/PixelReplay/actions/runs/50660460434).

## Run locally
Open an HTTP server in the repository:
```sh
python3 -m http.server 8000
```
Visit http://localhost:8000. All application code is vanilla HTML, CSS and JavaScript; no runtime dependencies.

## Features and implementation
- 256 CSS-grid cells; pointer delegation and capture on parent, interpolated paths, keyboard editing.
- Palette, custom color, eraser, flood fill and PNG export.
- Undo/redo, branching, persisted actions; replay 1×, 2×, 4× with editing locked.

### Technical answers
1. `Engine.edit()` stores one record per changed cell in a Map: {i, before, after}. Repeated visits keep the original before value. `commit()` makes one array for the full stroke, clears redo only on a real change, and persists both stacks.
2. Replay snapshots the current committed undo branch (including clear actions), starts with a white grid, and applies each action to a separate replay board. Changing speed affects the next scheduled delay; Clear is disabled during playback. Stop cancels the timeout and redraws the live board. Undo removes an action from the active replay branch; redo restores it.

### Limitations
The board is 16×16 only; localStorage quotas limit very long histories. Export uses an off-screen canvas solely for PNG encoding, not editing.

## Challenge acceptance evidence

| Area | Implementation |
|---|---|
| DOM editing | 16×16 grid, delegated pointer events and drag interpolation |
| History | Stroke-level undo/redo with redo invalidation |
| Playback | 1×/2×/4× and edit lock |
| Persistence | Action history and artwork retained locally |
| Optional stories | Flood fill and PNG export |

The passing verification run covers engine regressions, simulated DOM interactions, actual Chromium smoke tests and 390px layout overflow checks. See Limitations for remaining edge cases.

## Tests
```sh
node --check engine.js
node --check app.js
node test.js
```
Expanded engine tests, simulated DOM integration and real Chromium smoke checks passed on GitHub Actions. Browser smoke exercised the primary workflow, checked JavaScript console/page errors, and checked horizontal overflow at 390px. This is targeted verification, not proof of every possible browser/device combination.

## Judge demo (60 seconds)
Load sample art → Replay. Switch speeds, stop midway, undo/redo a stroke, paint a new stroke to invalidate the redo branch, and export PNG. Select Grid lines to inspect the artwork without cell dividers.

## Verified regression coverage
65,536 endpoint pairs, reversible sample artwork, simulated DOM history branching, playback locking and grid toggle.

Run the optional DOM integration smoke test with Node.js and jsdom installed in the testing environment: `node dom_smoke.cjs`. This dependency is used only for tests, never by the application.

## Deployment
Import this repository into Vercel. Select **Other**, leave build command empty and serve the repository root. No environment variables. Alternatively deploy as any static HTTPS site. Current production URL: [https://pixelreplay-five.vercel.app](https://pixelreplay-five.vercel.app). Open it and verify the user stories after each deployment.

## Submission status
Source implementation, local tests, Chromium CI and screenshot evidence completed. Public Vercel application opened successfully in Chromium on 20 December 2026. Live page availability was verified; the detailed browser acceptance suite ran against the candidate source, not every production interaction. Verify organizer AI-assistance/disclosure rules before submitting. Implementation was AI-assisted.

Optional browser smoke script: install Playwright for Python and Chromium in your test environment (not application dependencies), start the local server, and run `python browser_smoke.py`. It captures a screenshot after interaction checks. The script passed in GitHub Actions; local execution requires a supported Chromium installation.

## Quality sprint changes

Restored histories are validated against the actual forward and redo pixel states. Damaged history is rejected with a visible message, stroke color is fixed at stroke start, and export/replay finalize the active stroke. Browser checks include PNG dimensions and invalid history recovery.

New browser regression checks are included in the verification workflow. Test results for these changes should be confirmed against the associated commit before submission.
