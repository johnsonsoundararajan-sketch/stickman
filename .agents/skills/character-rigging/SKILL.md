---
name: character-rigging
description: Animate jointed characters or hand-held props in the local StoryCanvas pipeline.
---

## Implementation

Use Children.poses and the constrained two-link chain in renderer/children.js. Compute feet in world space and solve hands against transformed handles. Blend reach before parenting.

## Example

At the transfer, release Kavin only after Meena grips the opposite handle.

## Quality and acceptance

Sample every contact frame. Check grip error under 4 design pixels, feet on the path and no missing limb.
Run node tests/book.cjs and node voice/render.cjs --book from the project root. Inspect the corresponding docs/StoryCanvas contact sheet and MP4.

