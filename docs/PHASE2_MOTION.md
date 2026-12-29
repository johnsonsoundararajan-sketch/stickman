# Phase 2 · motion revision · owner review pending

The two new masters are outputs/2D-1080-edge-c6e234d3.mp4 and outputs/2.5D-1080-edge-8ca8dbbf.mp4. Their adjacent reports in docs record the frame count, input and output hashes, streams, loudness, jaw samples and voice timings. The original a8f13745 and ecc4f694 exports are retained. Run python compare.py to generate comparison.mp4, which places each original immediately left of its replacement. All four decoded audio streams matched byte for byte. No further speech requests.

## What changed

- The entrance uses five planted steps. World-space ankle anchors, a start and brake curve, cyclic pelvis height, opposing shoulder motion and foot rotation replace constant translation. Contact, load, passing and rise occur near 0%, 20%, 50% and 77% of each step. A raised far-side projection and shading separate overlapping legs. A small overlap is expected in a side view. The sampled maximum knee displacement dropped from 16.16 to 13.19 local units per frame between the first and final motion passes.
- John presents the laptop with an open hand on புராஜெக்ட் and dips his head on முடிச்சிட்டேன். Siva looks up, raises one brow, indicates the lid on லேப்டாப்பா and waits. John checks the laptop, recoils, then averts his gaze and scratches behind the ear. The original three takes retain their pauses. Jaw amplitude uses smoothed local RMS. The nine word times are measured provider events adjusted for the existing trim. Shape timing within each word is still an estimate.
- The entrance tracks right. The camera holds a paired view at 2.20 s, isolates Siva at 4.80 s, returns to the pair at 6.47 s and cuts to John at 7.20 s. No continuing dialogue zoom. The lab includes a recessed window, blinds and contact shadows. The layered version moves the background and foreground at separate rates.
- The runtime shares the Reference V1 cast, vector wardrobe and skeleton. The viewer offers 11 actions and 13 expressions. Motion functions take normalized time or word anchors and targets. The director chooses beats and scene-specific coordinates. The walk parameters are calibrated for this skeleton. Test new strides for reach.

## QA evidence

The 300-frame tests/check.cjs pass covers two aspect ratios and both styles. tests/motion.cjs checks planted ankle drift and the 14-frame pointing contact in world coordinates. Both measured zero error at sampled frames. tests/roster.cjs tested 4,697 samples across all seven cast members. tests/preview.cjs makes a walk and framing diagnostic. Encoded contact sheets and the four-way comparison were inspected. Initial issues included converging wrists, leg visibility, an unwanted partial face at the frame edge and double sleeve outlines. The final exports use revised arcs, depth separation, crop and sleeve paths.

Both 1080 × 1920 masters are H.264/AAC, 30 fps and ten seconds. Final capture times were 12.39 s and 17.83 s, excluding verification. The conservative working-set sample peaked at 1,839,988,736 bytes, including concurrent test processes. Playback tests include reverse seeks, so browser frame counters include replayed frames. FFprobe counted 300 decoded frames in each file.

## Skill traceability

The six local reference folders use the prefix references/skills/All Skils/video-. The aimkid-rubber-hose-cartoon guidance informs continuous cubic strokes and recovery. cgp-grey-stickman-essay informs word-triggered actions. mythic-shadow-puppet-theater informs two-link constraints and hand attachments. paint-explainer-comic-listicle informs the listener and reaction cut. rick-clips-3d-stickman informs contact shadows, and zelva-25d-parallax-story informs the three depth planes. See renderer/actions.js, rig.js, director.js, camera.js and lab.js.

## GitHub review

Reviewed README files, license files where available and relevant SKILL.md files. These are design references. No upstream runtime, artwork, source code or third-party scripts were added. No new npm or Python packages. MIT terms require retention of the copyright and permission notice for covered copies. Apache 2.0 distribution requires the license, preservation of applicable notices, marking changed files and any applicable NOTICE attribution. The audit identified these revisions.

|Repository and revision|License|Decision|
|---|---|---|
|[threejs-skills](https://github.com/CloudAI-X/threejs-skills/tree/9dd1234) 9dd1234|MIT|Use clip weighting and skeletal channels. Canvas remains sufficient.|
|[cinematic-skills](https://github.com/AustinZ21/cinematic-skills/tree/0e5b3fe) 0e5b3fe|MIT|Shot-director guidance on screen direction, holds and motivated cuts.|
|[HyperFrames](https://github.com/heygen-com/hyperframes/tree/83a24ae) 83a24ae|Apache 2.0|Absolute-time seekable composition and frame comparison. Retain existing browser capture.|
|[rea-video](https://github.com/JuneYaooo/rea-video/tree/b851b62) b851b62|Apache 2.0|Inspect cuts, pose changes and geometry over short intervals.|
|[claude-video](https://github.com/bradautomates/claude-video/tree/03ceb42) 03ceb42|MIT|Combine distributed sampling with dense crops of fast action. Local files only.|
|[Rhubarb](https://github.com/DanielSWolf/rhubarb-lip-sync/tree/9b9573c) 9b9573c|MIT with separate permissive dependency notices|Its language-independent phonetic option is available for non-English audio. No installed executable or verified Tamil precision advantage. Retain cached timing and measured energy.|
|[Motion Canvas](https://github.com/motion-canvas/motion-canvas/tree/7b91435) 7b91435|MIT|Reusable timed vector actions and scrub preview. No additional editor.|
|[IK2D](https://github.com/alan0201tw/IK2D/tree/27f9f0c) 27f9f0c|No repository license found|Reviewed CCD, Jacobian and FABRIK overview only. Kept the project's own analytic two-link solver.|

No Phase 3 changes. Review the original and revised motion, acting and approximate mouth timing before approval.
