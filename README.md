# Triple Circuit · Video Engine V1

## Windows 10 and 11

Use the project folder containing server.cjs. Keep the project on a writable local disk and make OneDrive files available offline. Install desktop Google Chrome, Node.js 18+ with npm, Python 3.9–3.12 with pip, and FFmpeg with FFprobe. Add the executables to PATH and reopen PowerShell. Python 3.13 removed audioop. FFmpeg needs libx264, AAC, MJPEG, atempo, loudnorm and signalstats.

Open PowerShell in this folder. Run setup once, then use start for subsequent launches.

    powershell.exe -NoProfile -File .\setup.ps1
    powershell.exe -NoProfile -File .\doctor.ps1
    powershell.exe -NoProfile -File .\start.ps1

Setup checks Playwright Core against package.json, installs it if necessary, and initializes local folders without installing an online speech provider. Initial package installation may need internet. No dedicated GPU, paid subscription or model download is required. Rhubarb is optional. See [voice policy](docs/VOICE-POLICY.md).

Double-click **Start Triple Circuit.cmd** for normal use. Open http://127.0.0.1:7741/ if needed. The launcher reuses the local server. Use -NoBrowser for a headless start. When idle, use Stop-Process -Id with the PID printed at startup to shut down. Closing a tab alone leaves the server running.

## Make an episode

1. Select the next episode. Fresh stories default to Tamil. Saved work can reopen with its previous language. Choose a 60, 120 or 180 second story, 2D or 2.5D, portrait or landscape, and optionally add an idea.
2. Generate, read and edit the story. Keep the generated speaker and scene structure. Regenerate to try another draft. Confirm the complete script before rendering.
3. Expand Character voices. Check John, Ram, Siva, Priyanka and Aari. Preview and save any changes before rendering. Use your own commercially cleared recordings. Approve one profile per required speaker and attach an authorized recording to every dialogue line before rendering. Keep the tab open. Archived synthetic defaults are unavailable for new speech.
4. Choose 720p to rehearse or 1080p for final delivery. Generate Video and follow scene, frame and elapsed counts. Cancel if needed and retry after resolving any error. Wait for verification.
5. Play the preview, seek through cuts, check the voices and download the MP4. Accept Episode only when satisfied with the full-resolution film. Acceptance locks the episode and supplies history for the next story. Test samples are independent of your series.

## Recovery and storage

- If startup fails, run doctor and check port 7741. Reopen PowerShell after PATH changes. If preview fails, check that the matching file still exists in outputs and reload the confirmed revision in Chrome.
- For an invalid story or missing predecessor, correct the flagged line or complete and accept the previous episode first. Preserve all approved entries.
- For a missing voice, check the language, approve a recording and attach a take to the affected line. A missing rig requires restoring the matching project assets.
- For low space, free disk space on the project drive. Allow several GB for retained movies and cached audio. For an encoder or merge failure check doctor and data/episodes/<job>/worker.log, close file locks and retry. Keep verified scene checkpoints.
- Back up the whole project when idle, especially data/stories.sqlite3, data/voices, data/episodes and outputs together. Moving or renaming a single accepted movie can break its preview. Keep local recordings and database backups private.

[Release checks](docs/RELEASE.md) · [Performance](docs/PERFORMANCE.md) · [Skills](docs/SKILL_INTEGRATION.md) · [Cast](docs/CHARACTER_BIBLE.md)
