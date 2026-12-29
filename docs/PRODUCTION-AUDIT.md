# Triple Circuit V1 · Production validation

[Play சம்பளம் வந்தாச்சா?](../outputs/Episode-4748742187764ecab3dd24fcd8522b50.mp4) · [Final script](../data/auditV1/review.txt) · [40 shots](production-40.jpg) · [Walk](production-walk.jpg) · [Verification data](release-episode4.json)

**Passed the tested production workflow. Unattended production quality remains unproven.** The approved script was edited through the application and the rendered file reviewed. No user episode was accepted or replaced. Earlier render attempts are excluded from the deliverable.

## Final job

| Measure | Result |
|---|---|
| Format | 180.000 s video and audio, 1080 × 1920, 30 fps, 5,400 frames, H.264 yuv420p, AAC 48 kHz |
| Worker time | 393.091 seconds, including changed voice clips, cached compatible clips and final verification. Excludes prior attempts and subsequent review. |
| Peak sampled working set | 923.2 MiB across the worker and descendants, 182 readings. Excludes the test browser and system. Shared pages may be counted twice and transient peaks missed. A prior superseded run reached 1,044.8 MiB. |
| Sampled job folder | 348.0 MiB peak, excluding shared caches and final output |
| Cast | John Anbu, Ram Kumar, Siva Valluvar, Priyanka Pallavi, Aari Surya. Voice IDs, rates and pitches matched live SQLite at verification. |
| Timing | 1.02769× tempo. Strongest 100 ms audio segment in each of 40 lines matched the decoded final mix at zero measured sample offset. Rhubarb phonetic cues with energy gating are approximate for Tamil. |

## Audit by phase

1. Windows 11 with 8 GB, Node 22.12, Python 3.9.10, FFmpeg tools and Edge TTS detected. Startup reused the local service. No clean Windows 10 installation test.
2. Seven reference hashes and 4,697 pose samples passed. Motion tests reported zero support drift on the fixtures. Encoded inspection caught a crossed-leg stop. Corrected lead-leg parity, added checks for two through eight steps and verified the rerender.
3. Eight story tests passed. Live SQLite contained no accepted canon. A separate copy of three rehearsal episodes provided continuity. The mock interview and first-paycheck promise return in episode 4. A salary message and a mock meal order culminate in a mock repayment receipt. The initial offline draft mismatched the idea. Corrected theme matching and removed verbatim prompt insertion. The limited premise bank still required editorial rewriting.
4. Initial speech took 206.2 seconds. Removed seven exchanges in the editor to preserve the speech rate. A comparison against live SQLite rejected a rehearsal cast with outdated John and Siva profiles. Replaced those profiles in the test copy only and regenerated affected lines. All 40 final entries matched the reviewed script, actor and saved profile. Full audio reviewed in segments. Some pauses sound synthetic and regional diction varies.
5. Cinema tests covered 17 actions. Fixed canteen detection, recalled locations and repeated phone rings. Inspected the opening gait and one decoded frame from each shot. The canteen remains consistent. Six framing types, seven facial states and seven phone actions appear. Much of the episode is seated conversation. Repeated question and explanation gestures reduce variety. The tea purchase is described verbally. The preliminary storyboard can still show default lab metadata before the render director resolves locations.
6. Fresh render through the single-page application. Full FFmpeg decode and brightness checks passed. No duplicate one-second windows or frozen runs in the reduced-resolution center test. The worker checked speaker and listener mouth gates across the timeline. This cannot certify each phoneme or every hand contact. Cancellation, cache invalidation, permission refusal and retry exercised. Missing rig, low storage, missing voice, network and quota tests used controlled faults.
7. Playwright confirmed preview, volume, pause, seeks, native controls and matching download SHA-256. FFprobe checked the download. Fresh server and browser restored episode 4, exact script, language, style, ratio, resolution and live voices. The completed test film is available by the link above. It is separate from the live series. Fixed historical sample links remain separate from the active job.

## Recheck

From the project directory run powershell.exe -NoProfile -File .\start.ps1. With test evidence retained, run python -X utf8 tests/productionReview.py, python -X utf8 tests/quality7Production.py 4 and python -X utf8 tests/frames7Production.py 4. These checks compare the completed movie with local data. Changing saved voices later can intentionally cause a profile comparison failure.
