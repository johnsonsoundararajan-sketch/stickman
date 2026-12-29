# Phase 4 · The lie detector

[Play the Tamil proof](../outputs/Phase4-d4ad5a974e600d.mp4) · [Decoded frames](Phase4-d4ad5a974e600d.jpg) · [Measurements and timings](Phase4-d4ad5a974e600d.json)

John claims the detector was his idea. It buzzes. Aari and Siva try their luck. The first statement the machine believes is Siva’s explanation that he attended class in a dream.

## Review

The horizontal composition keeps the five friends and detector in one lab. Earlier shots cropped Ram’s shrug and hair and hid Aari’s hand. The final pass adds headroom, shortens Siva’s reach and draws Aari’s gesture in front of the display. The first buzz prompts John’s embarrassed look. The reveal has a longer pause and no buzzer.

| Speaker | Edge Tamil cast | Speed | Pitch |
|---|---|---:|---:|
| John | Valluvar · India | +3% | +3 Hz |
| Ram | Kumar · Sri Lanka | −3% | −4 Hz |
| Siva | Anbu · Singapore | +6% | +5 Hz |
| Priyanka | Pallavi · India | 0% | 0 Hz |
| Aari | Surya · Malaysia | +2% | +1 Hz |

Each actor uses the same voice for both turns. I listened to the full second-pass AAC soundtrack. The final visual revision used the identical master. Priyanka’s question and final surprise read clearly. Aari’s study claim and Siva’s explanation still sound measured. Regional pronunciation and English loanwords need the owner’s ear.

## Verification

- Full FFmpeg decode passed. H.264, 1920 × 1080, 30 fps, 900 frames, 30.000 seconds on both streams. AAC 48 kHz mono, −15.9 LUFS integrated, −1.9 dB true peak. Final render and checks took about 40 seconds.
- Cross-correlation of decoded AAC and master PCM in six 5-second windows found zero samples of lag and correlation of 0.99998 or higher. This measures encoding drift only.
- [Rhubarb 1.14](https://github.com/DanielSWolf/rhubarb-lip-sync) ran locally with the language-independent phonetic recognizer on all ten lines. Tamil alignment is approximate. The rig supports rest, closed lips, open A, spread vowels, rounded vowels, teeth on lip, tongue, small opening and smile. Eight speech/rest states were used with expression curves for smiles. Adjacent open shapes blend. A 30 Hz energy gate closes quiet frames. Frame assertions reject listener speech and motion outside speech bounds. Visual checks included the buzzer frames and speaking close-ups.
- Chromium played the proof, saved and reloaded an English Windows default, previewed an upload and captured a simulated microphone. Physical microphone quality remains untested.
- Two isolated Windows English tests prepared six scenes sequentially. Repeating with synthesis disabled verified cache reuse. The approved story was unchanged. Motion tests, seven story tests and the three-episode browser regression passed.
- This machine exposed eight Tamil Edge voices and two English Windows SAPI voices. No Windows Tamil voice or Piper model was available. Piper and Gemini were not tested with real models or credentials. No billing, Gemini requests or model downloads were used.

## Operation

Run node server.cjs from the project root and open [Cast voices](http://127.0.0.1:7741/#voices). Select a character, choose a discovered voice, adjust speed and pitch, preview and save. Settings persist per language in SQLite. Edge pitch uses Hz. Other adapters use tenths of a semitone. An unavailable choice returns an error without switching.

For manual voices, preview and save Manual recording and attach a separate take to each applicable line. Uploads are limited to 10 MB and processed speech to 30 seconds per line. Recordings and cache persist in data/voices. Keep this directory and the story database private. Line attachments and pronunciation edits are session inputs included in prepared jobs.

After confirming an episode, reload voices and episodes. Prepare audio exports a master and timeline with measured speech, gesture and listener frames. Only the lab proof has video rendering in this phase. It rejects overlong readings. Older exports remain historical snapshots. Cache keys account for voice, language, reading, take, settings and renderer inputs.

This installation uses Python 3.9 with audioop, edge-tts 7.3.1, FFmpeg, FFprobe, Node, playwright-core and Chrome. Tests also use NumPy. Rhubarb with licenses stays under data/Rhubarb. Alternatively set TC_RHUBARB to the executable. Without it choose approximate word and energy alignment explicitly. Piper requires an installed piper executable and licensed .onnx and .onnx.json pairs in models/piper with language metadata.

Optional Gemini remains disabled unless the operator verifies a project without billing and sets TC_GEMINI_NO_BILLING to verified, TC_GEMINI_KEY, TC_GEMINI_TTS and comma-separated TC_GEMINI_VOICES from the [speech guide](https://ai.google.dev/gemini-api/docs/speech-generation). Check [pricing and free quota](https://ai.google.dev/gemini-api/docs/pricing) first. The model check cannot independently verify billing. Preview is required before saving.

~~~powershell
node tests/voice-ui.cjs
python -X utf8 tests/voices.py outputs/Phase4-d4ad5a974e600d.mp4
node tests/motion.cjs
python -X utf8 tests/stories.py
node tests/story-ui.cjs
~~~

