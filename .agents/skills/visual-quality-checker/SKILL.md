---
name: visual-quality-checker
description: Audit a rendered storybook export before approval in the local StoryCanvas pipeline.
---

## Implementation

Use the shared FFmpeg export and Playwright tests. Compare the actual decoded film to the beat list and inspect frames around contacts and cuts. Record defects and re-render.

## Example

Check the pot at pickup, handoff and tilt, then listen for the final response.

## Quality and acceptance

Require exactly 900 decoded frames at 30 fps, AAC and H.264 streams of 30 seconds, clean decode and browser seek. No long renders before review.
Run node tests/book.cjs and node voice/render.cjs --book from the project root. Inspect the corresponding docs/StoryCanvas contact sheet and MP4.

