# Phase 3 · Story studio

Open http://127.0.0.1:7741/ after running .\\start.ps1 from the project directory. Reload an already-open tab. The studio uses the original Node server, a bounded local JSON endpoint and Python's built-in sqlite3. No additional packages or model downloads were required.

## Review workflow

1. Choose the next episode. Accepted scripts remain readable and their earlier revisions can be inspected. The selector only offers the next eligible number.
2. Choose duration, language, style and ratio. The default is one minute, Tamil, 2D, vertical. Leave the idea blank for an unused topic or try hostel, assignment, exam, project, friendship, interview, office, travel, crush, college or tea. Tamil keywords work too.
3. Generate Story saves a draft. Regenerate creates a new revision. Write manually supplies the six required headings for your own dialogue. The browser retains unsaved work on this computer. Save Draft writes a revision to SQLite. Use each friend's English name followed by a colon. Tamil or English dialogue can follow. Keep one spoken line per row.
4. Use Animation instructions to examine the acting and shot list, or download the complete story JSON. Save after changes to refresh derived fields. Reading time comes from words, pauses and up to ten percent variation in speaking pace. Frame targets distribute the selected duration across lines. These are planning estimates. Real voice timing comes later.
5. Confirm Story freezes the reviewed revision. Changes create another revision. Accept for continuity is a separate deliberate lock that makes the next episode eligible. Story acceptance is distinct from video acceptance. There is no episode video render in Phase 3.
6. The existing animation proofs and character viewer are below the story controls. The underlying rig, audio, video and renderer files were left intact.

## Scope and persistence

The procedural composer combines a finite library of bilingual scenes, optional complications, character exchanges, alternative endings and previous-episode callbacks. It is not a local language model. The idea selects a topic and can appear in the dialogue. It cannot interpret every free-form constraint. Review the draft for tone, plot logic and semantic contradictions. Unknown themes and some requests for unavailable sets are rejected explicitly. The only staged background is lab-01. Other locations can be discussed in dialogue. The structured plans use actual action and expression names, pair and close-up camera presets, shot-local actor marks, desk, chair and laptop. They do not run the future full-episode director.

data/stories.sqlite3 holds characters, pair relationships, episode links, settings, ordered revisions, their SHA-256 digests, accepted event snapshots and handoffs. Revisions and acceptance are separate transactions. Stale edits and missing predecessors are rejected. The previous handoff is treated as resolved on acceptance of its successor. Exact duplicate lines in one script, reused titles or final lines, and excessive line overlap are blocked. Manual entry remains available when the finite incident bank runs out. Back up this database with the app stopped. Browser-only unsaved changes are separate.

## Optional online source

The optional adapter is off by default. Only the owner can opt in. Review [OpenRouter terms](https://openrouter.ai/terms), [free variant rules](https://openrouter.ai/docs/guides/routing/model-variants/free) and [rate and budget limits](https://openrouter.ai/docs/api/reference/limits). Use a free-tier account, an exact currently listed model ID ending in :free and a private server-side key. If you choose to enable it, set OPENROUTER_API_KEY, TC_FREE_MODEL and TC_FREE_OPT_IN=yes in the server environment before starting it. Never put the key in the web page or commit it. Generating online sends the idea, fictional cast and recent story context to the provider. Avoid confidential material.

The adapter validates the selected catalog entry and free-tier key before calling chat completions. It requests a zero price ceiling, no paid tools and no fallback. Rate limits can change. Service errors preserve the saved revision. Retry, choose offline explicitly, or edit manually. No live authentication or generation was attempted during development. Mocked free responses, missing credentials, price changes, quota errors and networking behavior do not establish live model quality or availability.

## Evidence

- [Tamil 1](episodes/ta-1.md), [Tamil 2](episodes/ta-2.md), [Tamil 3](episodes/ta-3.md), [English](episodes/en-1.md). Matching JSON files include instructions for each line. These are test fixtures, outside the owner's episode memory.
- [Controls](story-start.png), [review](story-review.png), [animation instructions](story-shots.png), [mobile](story-mobile.png).
- python -X utf8 tests/stories.py runs seven backend tests, including 66 combinations of topics, durations and languages, SQLite restart, manual edits, continuity, duplicate protection and provider fixtures.
- node tests/story-ui.cjs drives an isolated three-episode browser session and checks the action registry, read-only state, restoration, JSON and mobile width. python -X utf8 tests/examples.py generates fresh examples in docs/episodes using temporary databases.
- Additional local checks included 80 randomized three-episode sequences, 4,697 rig samples, 1,200 layout samples, planted contacts, deterministic seeks and all four previous MP4s in Chrome. No new speech or video generation was run.
