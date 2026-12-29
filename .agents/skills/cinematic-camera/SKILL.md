---
name: cinematic-camera
description: Frame a story beat and direct a transition in the local StoryCanvas pipeline.
---

## Implementation

Select Book.shots by focal intent. Use an establishing view before the insert. Preserve the direction of the exchange and use a single eased move per cut.

## Example

Cut from the pot detail to both faces when Meena takes it.

## Quality and acceptance

Inspect every cut boundary and at least four distinct shot sizes. Keep eyes and relevant hands visible.
Run node tests/book.cjs and node voice/render.cjs --book from the project root. Inspect the corresponding docs/StoryCanvas contact sheet and MP4.

