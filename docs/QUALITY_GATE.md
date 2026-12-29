# Phase 7 review

See [release evidence](RELEASE.md) for actual movie checks. Require matching revision, cast, job ID and settings. Verify full decode, exact frame rate, stream durations, audio alignment, visible action, usable framing, browser controls and downloaded bytes. Review speech, acting and continuity before accepting. Encoding alone cannot approve an episode.


---

## Historical notes from earlier phases

# Phase 2 · open
Owner review pending. The review page lists four voiced exports. Each adjacent JSON with rosterVersion 1 records the actual word events, voice IDs, input digest, MP4 digest, frame cues, probes and measured loudness. Prior foley and test exports remain separate. See VOICE.md. The voiced 720p sample measured −16.4 LUFS and −1.4 dB true peak. An encoded audio preview was inspected along with the decoded contact sheets. The engineering tests do not grade Tamil performance.

## Review notes
- Frame 0–65, lab geography and five steps. Horizontal follow and reframing, screen direction left to right. Fixed a closing step discontinuity and unreachable knee. tests/check.cjs checks the stance position within 3 canvas units between grounded samples.
- 66–143, boast and one presentation gesture. desk/chair intersections and over-bent knees in before.png corrected. Wide-before.png shows the prior caption conflict, wide.png the reframed result.
- 144–215, listener turns, points and holds contact. Contact target (402,−269) within 3 units. Changed prop order so the lid no longer hides the pointing finger. Forearm projects in front of the table edge.
- 215–299, cut on recoil and settle to an embarrassed hold. Widened portrait close-up for head clearance. The flat stage gives the clearest silhouette. Layered Canvas adds rear-board drift, warm light and a separate foreground electronics bench. No GPU renderer.
- Full-range JPEG input initially produced yuvj420p. Rejected and converted to limited range before encode. Draft.jpg shows the earlier staging.
- Check harness samples all frames across both modes and ratios, checks reach, head margins and speaker isolation, then compares PNG data after reversed seeking. Browser test plays muted, exercises range seeks and waits for ended. FFmpeg decodes both streams and samples the actual encoded frames. These checks cannot assess natural speech or substitute for owner review.

## Approval required
For each voiced proof record the SHA-256, date and owner scores from 0 to 5 for design, walk and contacts, gesture transitions, speech and sync, comic timing, and composition. Target at least 4 each with no critical issue. No signed acceptance until the voiced files exist and the owner agrees. No Phase 3 work.
