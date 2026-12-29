# Phase 6 verification

The three linked Tamil films use the existing five character rigs and saved Edge voices. The tests used an isolated rehearsal SQLite database, with earlier confirmed scripts available as context. Production canon remains unchanged. Neither the rehearsal nor the live database received an approval.

| Film | Format | Frames | Successful worker time | Peak sampled working set | Sampled job folder peak |
|---|---|---:|---:|---:|---:|
| [கை தட்டாதீங்க!](../outputs/Episode-c08d2984a3ec448084a6c0bb9143c826.mp4) | 2D, 1080 × 1920 | 1800 | 192.3 s | 988 MiB | 53 MiB |
| [கடைசி ஃபைல் எது?](../outputs/Episode-cfdedbc4c7e54e1f834a3210b4e7c445.mp4) | 2.5D, 1920 × 1080 | 3600 | 592.8 s | 1028 MiB | 226 MiB |
| [ஒரு பலவீனம்](../outputs/Episode-8076caac3234428f96fa936c89de5a1c.mp4) | 2D, 1080 × 1920 | 5400 | 299.8 s | 1072 MiB | 313 MiB |

Windows reported 8,269,565,952 bytes of installed physical memory. The benchmark sampled the worker process tree about every three seconds. Shared pages can be counted twice, and short peaks can be missed. Disk estimates exclude the voice cache and published files. Timings include the successful run through verification, excluding failed attempts, the initial network cache fill and subsequent QA. The landscape pass used a busier system. The last pass used a leaner browser page with at most two JPEG buffers. These are observed times, not controlled comparisons.

## Findings

- All six beats per episode were rendered sequentially. All three MP4s passed full decoding, Chrome playback and seeking, H.264/yuv420p, 30 fps and AAC 48 kHz checks. Duration matched 60, 120 and 180 seconds. All files also returned HTTP 206 on a byte range request from the live server.
- The 89 unique spoken lines match the scripts and cast. Each high-energy dialogue window aligned with the master at zero samples of measured lag. Phonetic mouth shapes remain approximate. Pitch-preserving tempo factors after trimming boundary silence were 1.12522, 1.13652 and 1.11641. Voice profiles remained unchanged. Tamil diction and subjective performance still need owner review.
- Every frame passed a luminance check. No duplicated one-second windows were found in the downsampled center regions within any movie. The longest near-static sequence was one frame. The speaker and listener mouth gates were checked for each frame. Manual inspection used sampled images from the actual movies and selected close sequences, not continuous real-time viewing. No severe actor overlap was seen in those samples. There is no universal pixel-level occlusion guarantee.
- The first two stories use the computer lab. The first involves an audio feedback loop. The second recalls the demo while the friends hunt down the correct assignment. The mock interview references both earlier incidents. The original 48-line third script ran too long, so a short exchange was removed and the final line revised before rendering. No scenes were looped. Camera framing was corrected and the horizontal movie rendered again.
- Eight story tests passed. The browser workflow restored a verified preview, cleared it when settings changed, rejected unauthorized use of Edge, cancelled a job, retried under a fresh ID, and completed a [720 × 1280 draft](../outputs/Episode-e71c43f1432b49b1883628f17a52ff50.mp4) in 60.9 seconds. The draft had a matching download link and could not be approved. Mid-render cancellation also stopped the horizontal pass. Reuse of a matching scene after interruption has not been benchmarked.
- [Episode 1 frames](episode1.jpg) · [Episode 2 frames](episode2.jpg) · [Episode 3 frames](episode3.jpg). Per-film JSON files include probe data, hashes, scene plans, timings and benchmark samples. Adjacent text files contain the actual scripts.

## Using the app

Select episode, duration, language, style and aspect ratio. Generate, edit and confirm. Check that all five voices are saved in the chosen language. For manually recorded lines, attach the takes under Cast voices for the same revision. Permit Edge only if using it. Select Generate Video. A draft is optional. Cancel stops processing at a safe boundary. Retry assigns a new identity and checks matching scene hashes. Reusable speech and completed scene checkpoints are retained on cancellation. The job folder contains timing and verification metadata. Successful renders discard intermediate scene files.

Only approval of the completed full-resolution video locks an episode and releases the next number. The server checks the revision, profile snapshot and video digest. The three rehearsals are linked separately for review. English requires saved English profiles. No English full movie was commissioned or tested. The bilingual director uses explicit locations and language rules, so indirect cues may need script edits. If the recorded material is too short or long for the bounded tempo range, the app requests a script adjustment. Phase 7 remains pending.
