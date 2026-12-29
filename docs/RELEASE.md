# Triple Circuit V1 release review

## Rendered evidence

| Tamil film | Format | Lines | Review |
|---|---|---:|---|
| [கை தட்டாதீங்க!](../outputs/Episode-40cadd77c9ea453ea7afecd5c44cb4a7.mp4) | 60 s · 1080 × 1920 · 2D | 15 | [Frames](release-episode1.jpg) · [Job](release-episode1.json) |
| [கடைசி ஃபைல் எது?](../outputs/Episode-3e0cd8c9c1c440c2bf1ab0b50b3a1093.mp4) | 120 s · 1920 × 1080 · 2.5D | 30 | [Frames](release-episode2.jpg) · [Job](release-episode2.json) |
| [ஒரு பலவீனம்](../outputs/Episode-31375eeefb28415d96d1e9726ee12a44.mp4) | 180 s · 1080 × 1920 · 2D | 44 | [Frames](release-episode3.jpg) · [Job](release-episode3.json) |

The Playwright rehearsal used a separate SQLite database. After generating drafts it inserted the reviewed Phase 6 Tamil scripts through the editor, allowing reuse of cached dialogue for the five saved voices. All three movies were newly rendered. The microphone, file-version mix-up and interview are distinct plots. The test exercised history callbacks, acceptance, a fresh server opening on episode 4 and read-only access to episode 1. Test approvals have no effect on the owner's series.

## Results

- FFprobe and FFmpeg verified 30 fps H.264 yuv420p, AAC 48 kHz, exact frame totals and full decode. Browser playback was muted. Play, pause, volume, seeking and downloads were exercised. Download hashes matched the rendered files. The live sample links entered fullscreen in headless Chrome.
- Decoded sheets show consistent cast and clothing through paired, shoulder and reaction framing. No critical overlap or clipping stood out in the samples. Seated dialogue dominates the first two stories. Low-resolution frame checks found no blank or sustained frozen runs or duplicated one-second windows. This cannot rule out isolated hand, gait or contact errors.
- The strongest 100 ms audio window per line matched the reference at zero measured offset across 89 lines. Pitch-preserving tempo factors were approximately 1.125, 1.137 and 1.116. This verifies placement, not Tamil phoneme precision. Mouth cues remain approximate. Diction, emotional timing and naturalness need a listening review.
- Voice settings fit at 375, 768 and 1260 px. Changing style invalidated the old movie. Missing Edge authorization blocked rendering. Cancellation and a fresh [720p retry](../outputs/Episode-0bb7c6839b4c4f779a0addd8991c1c61.mp4) passed. Draft acceptance was hidden. The retry fixed a one-millisecond concat discrepancy by deriving cut durations from cumulative frame boundaries. The three full files already passed the strict frame-rate check before this fix.
- Progress writes retry transient Windows file locks following an interrupted rehearsal. Failure tests covered network errors, quota, storage, missing speaker, predecessor and rig, and invalid story. See tests/failures7.py, tests/guards7.cjs and tests/stories.py.
- [English Windows voice sample](english-preview.wav) used Microsoft David. No five-voice English episode was rendered. English profiles require user selection. No live Edge requests were made for these release tests. Offline composition and automatic action selection use rules and can miss indirect references or repeat patterns over a long series.

## Recheck

With the server running, use node tests/live7.cjs for read-only sample playback. Run python -X utf8 tests/frames7.py 1 2 3 and python -X utf8 tests/quality7.py 1 2 3 from this project with the release test artifacts present. Keep acceptance tests isolated from production.

[Windows guide](../README.md) · [Measured resource use](PERFORMANCE.md) · [Skills](SKILL_INTEGRATION.md)
