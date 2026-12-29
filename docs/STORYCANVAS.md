# A drink for a flower · பூவுக்குத் தண்ணீர்

[Watch the proof](../outputs/StoryCanvas-4c3b3f4e65cc83.mp4) · [Frame sheet](StoryCanvas-4c3b3f4e65cc83.jpg) · [Technical report](StoryCanvas-4c3b3f4e65cc83.json)

## Scope

The supplied Stickman folder contained the Triple Circuit application. The existing page now loads four additional renderer modules without changing its layout. The existing server serves the resulting MP4. The storybook path shares the Canvas context, motion helpers, hand and mouth drawing, Chrome harness and FFmpeg renderer. This is a short command-line production mode. The web story editor still produces Triple Circuit scripts. No YouTube integration was present here. No videos were published.

## Story and direction

Meena spots a thirsty riverside plant. Kavin arrives with a little water. He picks up the pot and gives it to her. She waters the plant and a yellow flower opens. They read the bloom as a thank you.

| Frames | Direction | Visual check |
|---|---|---|
| 0–151 | Establish the river and walk in from camera right | Kavin arrives at the stone as Meena watches the plant |
| 152–243 | Meena voices her concern | Eye line rises toward Kavin |
| 244–400 | Reverse angle and reply | Meena foreground, Kavin offers water |
| 401–533 | Insert and two-shot | Pot rises off the stone, both hands overlap, giver lets go |
| 534–672 | Medium and watering view | Grip rotates with the handle and the stream reaches the plant |
| 673–753 | Detail | Stem straightens and flower opens |
| 754–899 | Reaction and return to the wide | The children and flower share a final hold |

The three Tamil readings were synthesized with Edge. No music or external artwork was used. Mouth motion follows per-line speech energy at 30 Hz, with no phoneme-level guarantee. English and Tamil settings for the existing cast were left alone. The final stance check rejects crossed ankles after arrival. The narrator and Kavin speak with measured synthetic phrasing.

## Technical notes

- Garden supplies original paths and gradients for riverbank scenery, moving canopy, ripples, clouds, birds, layered light, plant and pot. Optional weather and indoor effects are separate flags. Rain, curtain and fire effects are basic and were excluded from this story.
- Children keeps colors and silhouettes keyed by ID. Joint reach is clamped in a two-link solver with a consistent bend side. This is a stylized rig, without a full anatomical angle constraint editor. The pose library exposes 18 samplers. The existing walk helper supplies support feet, weight and timing.
- Blocking interprets optional directed rows. Set direct to true, subject to a or b, and supply an action, shot and prop when the Tamil or English cue should be overridden. The camera follows the selected action. Read, chair, door and food gestures are development examples. The clay pot handoff is the fully choreographed interaction. Arbitrary stories still require blocking and review.
- Book uses absolute frame sampling, 10 camera presets and a seven-beat garden scene. This short test uses 2.5D parallax. A 2D setting removes background parallax. No long-form render was attempted.
- 14 sampled hand-to-handle distances rounded to zero design pixels. The validation checks listener jaws every five frames and seeks the exported file at six positions. Existing motion and seven story tests were run separately. The reference machine used CPU rendering with Chrome GPU disabled, two encoder threads and one frame at a time. A 900-frame JPEG cache takes about 330 MB on disk per revision. No hard 8 GB memory limit was simulated.

## Reproduce

Run commands from triple-circuit with the existing Python, Edge TTS, Node, Chrome, FFmpeg and FFprobe installation. The checked-in MP4 can be watched offline. Regenerating uncached speech requires network access and can change timing. The existing local data/book folder holds the proof WAV and measured beats. The generator targets the seven-line script and rejects overly long audio.

~~~powershell
python -X utf8 voice/book.py
node tests/book.cjs
node voice/render.cjs --book 2.5D
node tests/book-play.cjs outputs/StoryCanvas-4c3b3f4e65cc83.mp4
~~~

Use the new filename printed by the renderer when regenerating. Before export, review framing at each beat. On Windows the original streamed encode stalled. This export normalizes narration separately, writes numbered frames, then uses the fast AAC coder and CPU H.264. Output is only renamed after stream verification and full decode.

## Skills and library choices

Six project skills under .agents/skills passed the skill-creator validator. AGENTS.md maps development tasks to those files. Shot Director supplied the beat and geography review, Still-to-Film informed depth separation and contact sheets, and Webapp Testing guided browser checks. No external runtime or model installation was needed.

The [Lemo-Opuscar reference](https://github.com/lemomo-ai/lemo-opuscar) informed the treatment and look-test workflow. Its [licence map](https://github.com/lemomo-ai/lemo-opuscar/blob/main/LICENSE) separates documentation and code. No style packs, demos or guide text were incorporated. The [Remotion reference](https://github.com/remotion-dev/skills/tree/main/skills/remotion-best-practices) informed frame-derived animation. Neither library was installed.

[Anime.js](https://animejs.com/documentation/) and [GSAP](https://gsap.com/docs/v3/) overlap the current easing and timeline functions. [PixiJS](https://pixijs.com/8.x/guides/components/renderers) and [Konva](https://konvajs.org/docs/) would add another rendering or scene layer. [Rough.js](https://roughjs.com/) is useful for a sketch treatment but unnecessary for this illustrated palette. No dependency or licence changes were made.

