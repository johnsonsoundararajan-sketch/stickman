# Phase 5 · Tea by voice

In Cast voices select a confirmed episode, prepare audio and choose Render 2D or Render 2.5D. The existing lab proof stays available. The two Phase 5 links below the voice panel open the local proof directly.

## Local pipeline

- renderer/sets.js defines 17 locations with shared scenery, furniture, signage and animated elements. renderer/cinema.js turns location annotations, Tamil and English phrases, previous staging and existing shot metadata into a deterministic shot list. Explicit locations win. The original composer’s generic lab-01 default gives way to dialogue and story setting cues.
- The director uses one primary action per line, one or two visible actors, existing two-link limbs, gesture envelopes and hand attachments. It uses the voice timeline for accents and listener offsets. 2.5D separates scenery, furniture, actors and foreground by camera displacement. Depth is most visible during the campus walk and run.
- voice/cinematic.cjs renders sequentially in CPU Chrome with resumable JPEG frames under data/cinema. FFmpeg encodes H.264 and AAC. voice/effects.py adds deterministic local footsteps, key taps, notifications and prop sounds. No additional rendering engine is needed.
- Voice preparation can contact the selected provider. The two proof renders reuse the same cached audio. Keep voice/tea.py separate from normal rendering because running it can request new synthesis when the audio cache changes.

## Verification

Both f927c9d9596a outputs contain 1,273 frames at 30 fps, 1080 × 1920, 42.433333 seconds. The adjacent JSON reports contain hashes, stream details and shot plans. JPEG sheets sample each decoded movie at 1 fps. Reviewed the handoff separately at 6 fps. Corrected tracking composition, reverse-angle laptop continuity, embarrassed gesture, receiver timing and reaction framing.

- tests/cinema.cjs exercised 18 action types and 17 sets, checked hand contact and speech gating across the proof.
- tests/episode_direction.cjs planned and sampled 18 shots from the existing confirmed English episode using synthetic timing without contacting a voice provider.
- tests/stories.py passed seven tests. tests/motion.cjs reported zero support drift.
- Full FFmpeg decode passed for each film. tests/cinema_play.cjs checked muted Chrome playback, seeks and end of stream. tests/cinema_audio.py found zero sample offset in a high-energy window per line for all 13 lines in both files.

## Limits

The proof supplies three scene locations. Free-text inference is rule-based and can misread mentioned destinations or multiple actions. Some interiors share layouts. Only the three proof sets were reviewed in finished films. Rhubarb cues are approximate phonetic estimates. Pronunciation, acting quality and performance under a strict 8 GB cap remain unverified. Phase 6 has not started.
