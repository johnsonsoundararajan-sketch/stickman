---
name: character-consistency
description: Maintain identity across story shots in the local StoryCanvas pipeline.
---

## Implementation

Use Children.people keyed by stable ID. Apply emotion and head angle separately from palette and silhouette. Never randomize costume at a cut.

## Example

Keep Meena’s twin braids, red tunic and gold hair flowers through the exchange.

## Quality and acceptance

Compare head and costume landmarks at frames 152, 475 and 800. Reject swaps or recoloring.
Run node tests/book.cjs and node voice/render.cjs --book from the project root. Inspect the corresponding docs/StoryCanvas contact sheet and MP4.

