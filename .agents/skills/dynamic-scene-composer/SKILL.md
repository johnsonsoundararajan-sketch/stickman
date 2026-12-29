---
name: dynamic-scene-composer
description: Adapt approved narration into story actions and scene layers in the local StoryCanvas pipeline.
---

## Implementation

Use measured beat starts and per-line energy in Book.draw. Keep environment flags local to the setting. Do not infer missing props or voices silently.

## Example

Water flows after the pot tilts. Grow the flower only after watering.

## Quality and acceptance

Seek out of order. Assert identical pixels and silent listener mouths. Check narration against action order.
Run node tests/book.cjs and node voice/render.cjs --book from the project root. Inspect the corresponding docs/StoryCanvas contact sheet and MP4.

