# Triple Circuit · Reference V1

Each row of assets/cast.json records the permanent ID, original local filename, exact SHA-256 match to the uploaded sheet, version and role. Files under references/cast are provenance only. The runtime paints shapes from renderer/designs.js and renderer/rig.js. No image appears as a character layer. The same frozen roster and artwork run in both stage modes. Preserve version 1 for replay. Any future visual redesign should get a new version after owner approval.

|ID|Sheet|Distinguishing features|
|---|---|---|
|john|1|Dark swept hair, beard, white long sleeves, earphone cord, grey camouflage cargo shorts and slides|
|ram|7|Brown quiff, beard, glasses, orange tee, crossbody phone, navy cargo shorts, white shoes|
|siva|3|Loose curl, goatee, red plaid and rolled sleeves, earphones, sling bag, dark cargos|
|priyanka|6|Half bun and waves, floral cream dress with waist bow, headphones, backpack and trainers|
|aari|2|Dark high quiff, full beard, blue and white striped black pullover, light jeans|
|senior|5|Waves, bindi, gold earrings and pendant, burgundy flared dress with gold trim|
|meera|4|Side part and dark waves, silver jewelry, black sari with silver border and white blouse|

The first five are leads. Senior and Meera are separate supporting roles. These are stylized adaptations, subject to owner review. The turnaround uses simplified profile and back silhouettes. Sleeves and cargo layers follow joint chains. Skirts use separate seated and standing drapes without cloth physics.

## Coordinates and controls
Local ground (0,0), ankle y −18, pelvis −190 standing and −106 seated. Shoulders ±38,−111 relative to hip plus lean. Head center (lean,−226) relative to pelvis. Upper and lower arm lengths 79 each. Thigh and shin lengths 88 each. Ink #202034. Exact clothing, skin and hair palettes in designs.js. The viewer in renderer/studio.js samples eight reusable motions with 11 expressions, gaze, blink and nine mouth states. Use the pose slider to scrub. The gallery always plays the verified exports separately.

## Regression checks
Run node tests/roster.cjs to check photo hashes, roster consistency, all motion samples, set modes and selectors. Run node tests/sheets.cjs to regenerate turnarounds and acting sheets. The local source images are never sent to the speech service.
