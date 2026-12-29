# Triple Circuit · Video Engine V1
Windows PowerShell from this folder

    .\setup.ps1
    node tests/sheets.cjs
    .\start.ps1

Open http://127.0.0.1:7741/ and stop with Ctrl+C. Uses your installed Chrome, Node, Python, FFmpeg and FFprobe. The default offline composer requires no account, key or model. See [Phase 3 Story studio](docs/PHASE3.md) for controls, SQLite storage, optional provider configuration and test scripts. Keep references outside the served allowlist.

## Proof workflow
The gallery includes verified 720p and 1080p files. The four current proofs have Tamil dialogue. See docs/VOICE.md. Earlier effects-only clips remain in outputs. Run these checks from the project root.

    python edge_mix.py
    node tests/roster.cjs
    node tests/check.cjs
    python tests/timing.py
    node tests/play.cjs

For new takes, create data and put three approved mono WAVs there. Use john1.wav (2.6 s maximum), siva.wav (2.4 s) and john2.wav (2.0 s). Each clip starts at its caption. The manual Tamil shape sequences only apply to the exact three lab lines. The mixer rejects missing or oversized inputs. Use python sound.py foley explicitly for a nonverbal test.

    New-Item -ItemType Directory -Force data
    python sound.py recordings
    .\capture.ps1
    .\capture.ps1 -HD
    python gallery.py

Stop on any error. Capture rejects already exported hashes. Run one capture at a time. Reload the review page after rebuilding the gallery. Playback and capture are local. The separate proof_voice.py script contacts Edge TTS only for uncached proof lines. Node serves local static files only. See docs/QUALITY_GATE.md for unresolved checks.

See [Phase 2 motion review](docs/PHASE2_MOTION.md) for the updated exports, repository audit and synchronized comparison. Run node tests/motion.cjs after the offline mix, then python compare.py to rebuild the four-panel review from verified files.
