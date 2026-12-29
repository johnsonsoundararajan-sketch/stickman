# Triple Circuit · Voice Studio and commercial-use audit

## Release status

Only locally recorded or uploaded human takes with commercial permission are enabled for new production speech. The operator must hold rights to the performance, words and any material in the recording. The checkbox records a declaration. It cannot establish ownership. No provider fees, billing project, paid upgrades, speech network calls, quota retries or automatic voice substitutions are involved. No user recordings were collected for this test. Existing files and defaults are retained as historical references. No commercial clearance is implied for previously generated files.

## Existing system

Five Tamil Edge defaults, with no English defaults, were in the live database at audit. The inventory held 8 Tamil and 44 English Edge entries plus two Windows English entries. No eligible local neural model or configured Gemini key was found. The original Edge adapter used a fixed rate percentage and pitch offset in Hz for each actor. It obtained word timestamps without semantic emotion controls. The renderer checked speaker profiles, cached by profile and text and drove the mouth from aligned audio. It could not infer human delivery from those settings. The earlier Gemini path trusted configuration flags for billing. These production synthesis routes and online discovery were removed. Source and SQLite backup is in data/voice-backup-20261229123535.

| Character | Historical ID | Rate | Pitch |
|---|---|---:|---:|
| John | ta-SG-AnbuNeural | +3% | +3 Hz |
| Ram | ta-LK-KumarNeural | −3% | −4 Hz |
| Siva | ta-IN-ValluvarNeural | 0% | −7 Hz |
| Priyanka | ta-IN-PallaviNeural | 0% | 0 Hz |
| Aari | ta-MY-SuryaNeural | +2% | +1 Hz |

## Eligibility decisions

- [Edge Read Aloud](https://learn.microsoft.com/en-us/answers/questions/5925556/commercial-use-of-edge-read-aloud-voices-via-edge) through edge-tts has no verified commercial grant in the materials reviewed. The wrapper licence alone is insufficient. Windows desktop voices were also withheld for lack of verified redistribution rights.
- [Azure product terms](https://www.microsoft.com/licensing/terms/productoffering/MicrosoftAzureServices/OVOVS) restrict the prebuilt neural TTS output grant to paying customers. [ElevenLabs terms](https://elevenlabs.io/terms-of-use) restrict free users to noncommercial purposes. [Google Cloud TTS](https://cloud.google.com/text-to-speech/pricing) requires billing and charges overages. All are excluded.
- [Gemini speech](https://ai.google.dev/gemini-api/docs/speech-generation) supports expressive delivery, Tamil and English. [Pricing](https://ai.google.dev/gemini-api/docs/pricing) lists a free speech tier. [Billing](https://ai.google.dev/gemini-api/docs/billing) distinguishes unbilled projects, and [limits](https://ai.google.dev/gemini-api/docs/rate-limits) are project-specific. [Terms](https://ai.google.dev/gemini-api/terms) address business use, regional requirements and use of free inputs and outputs for improvement. No verified unbilled project here, no key used, no sample approved, no adapter enabled. Any future adapter must establish eligibility before requests, halt on quota or ambiguity and never fail over.
- [Piper Tamil candidates](https://huggingface.co/Jeyaram-K/piper-tamil-voices) have limited expressive and mixed-language support. Piper runtime rights alone cannot clear any individual model and training voice. No model downloaded.
- [eSpeak NG](https://github.com/espeak-ng/espeak-ng) is formant synthesis, licensed GPLv3 or later. [GPL section 2](https://opensource.org/license/gpl-3.0) distinguishes running the software and output containing a covered work. The supplied original dialogue with stock synthetic presets was tested offline only. Distribution of software or third-party material has separate obligations. A 9.4 MB Windows wheel was isolated under data/voice-audition. No required model installation.

## How to record

Open Character voices, select language and character, then choose a recording. Choose a delivery cue, set intensity and use Suggest delivery. Mark descriptive tags only when accurate. Record or upload a take that you can use commercially. Listen before saving. Keep A pins one take while previewing another using the same dialogue. Reset returns to saved settings. Select the confirmed episode, match character and line, and attach each take. Attachments are local to the current tab. Keep it open. Replace only the affected take if validation fails.

Voice Studio discovers all seven current registry entries. Only the existing leads are required in the story workflow. Direction is rule-based coaching with 20 styles and limited conversational Tamil suggestions. Notes are never spoken. Recording keys include speaker, language, text, profile, instructions, emotion, version and audio digest. FFmpeg checks input and processed speech, applies normalization and limits clips to 30 seconds. Frame timing follows the recording. Existing episode tempo fitting remains active when necessary. Human checks are required for identity, language, distortion, naturalness and meaning.

## Audition results

[Baseline](voice-audition/baseline.wav) and [directed](voice-audition/directed.wav) use the same seven supplied Tamil lines. Neither is Edge. The [video](../outputs/Cinema-2.5D-51369a5711cf.mp4) has 654 frames, 21.8 seconds, H.264 1080 × 1920 and 48 kHz AAC. [Directions](voice-audition/direction.json) and [decoded frames](voice-audition/frames.jpg) accompany it. The time difference from the WAV is frame padding. The actors are synthetic presets. Timing and pauses change, but the diction remains mechanical. Native emotional performance and natural code-switching were not demonstrated. Do not approve for production on this evidence.

Playwright checked upload, local preview, A/B, coaching, seven profiles, mobile fit and SQLite reload in a temporary database. Backend tests checked rejection of legacy providers, missing permissions, silence and clipping, cache changes, disk pressure, missing speaker and invalid requests. No full-length render was attempted under this policy.
