# PixelReplay

DOM pixel-art editor with stroke-level undo and time-lapse.

[Official challenge brief](https://geekhaven-scriptwars-2026.vercel.app/tasks/pixel-replay)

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

## Tests
```sh
node --check engine.js
node --check app.js
node test.js
```
Expanded engine tests and simulated DOM integration smoke checks passed in the development environment. A real Chromium executable was unavailable locally; physical pointer workflows, visual layout, browser console, and deployed behavior are not certified. DOM smoke checks use a simulated DOM, not a browser.

## Judge demo (60 seconds)
Load sample art → Replay. Switch speeds, stop midway, undo/redo a stroke, paint a new stroke to invalidate the redo branch, and export PNG. Select Grid lines to inspect the artwork without cell dividers.

## Verified regression coverage
65,536 endpoint pairs, reversible sample artwork, simulated DOM history branching, playback locking and grid toggle.

Run the optional DOM integration smoke test with Node.js and jsdom installed in the testing environment: `node dom_smoke.cjs`. This dependency is used only for tests, never by the application.

## Deployment
Import this repository into Vercel. Select **Other**, leave build command empty and serve the repository root. No environment variables. Alternatively deploy as any static HTTPS site. Open the deployed URL and manually verify the user stories; add a real screenshot or short recording and the deployed URL to this README.

## Submission status
Source implementation and local tests completed. Live deployment URL and actual screenshots are pending; no claim of final judging readiness. Verify organizer AI-assistance/disclosure rules before submitting. Implementation was AI-assisted.

Optional browser smoke script: install Playwright for Python and Chromium in your test environment (not application dependencies), start the local server, and run `python browser_smoke.py`. It captures a screenshot after interaction checks. This script is supplied but has not run successfully here because Chromium is missing.
