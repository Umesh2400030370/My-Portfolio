# Cinematic portfolio — visual verification

The final production build ran locally at http://127.0.0.1:4173/. No deployment was performed.

## Reproduced failures

- The homepage now opens the galaxy on every load, including a reload after skipping or finishing the intro. Only the color theme is remembered. Direct project URLs still open the case study.
- With the browser's reduced-motion preference enabled, Get Started immediately closed the modal instead of playing a gentler sequence. The current version fades the same content into view and offers a separate camera motion option.
- The earlier standalone layout preview was static. Its page now points to the live app.
- The previous WebGL fallback showed the painted sky without a continuous camera flight. The new canvas trail layer runs independently of the WebGL renderer.
- Pointer entry previously left the keyboard skip link over the logo after the transition. Focus now follows keyboard entry only.

## Visual evidence

[Open the 36-frame gallery](review/index.html). Each screenshot links to the original PNG. The files were captured from the production site in fresh headless Chrome contexts. The gallery is separate from the portfolio build.

| Capture | Timeline length | Visible sequence |
| --- | --- | --- |
| Desktop, 1200 × 750 | 7.2 s | Galaxy, camera flight, greeting, partial and full lettering, portrait mask, halo, role, handoff and hero |
| Mobile, 390 × 844 | 7.2 s | Same sequence, with wrapped name and portrait below the hero text |

Reviewed frames 01–18 for each viewport. Compared the opening frames, the partial and completed text, the masked and illuminated portrait, and the hero before and after pointer movement. The moving wave lines, changing ring positions, morphing blue background, theme change, replay and scroll-triggered reveals are visible in the captures. The gallery pauses the film for each screenshot. The separate `node tests/opening.mjs` run measured uninterrupted playback at 7.42 seconds for 1440 × 900 and 7.30 seconds for 390 × 844.

Also inspected the [reduced motion choice](review/reduced.png), [animation opt-in](review/opt-in.png), [canvas-only replay](review/fallback-replay.png) and [resulting homepage](review/replayed.png).

## Cursor checks

Run `node tests/cursor.mjs` against the local production preview to exercise three successive reloads, hover states, theme adaptation, the click ripple, keyboard handoff and native pointer fallback for touch and reduced motion. [View the six Chrome screenshots](review/cursor/index.html). All three refreshes showed Get Started. No sustained frame-rate benchmark was performed.

## Regression checks

- npm run build and npm test completed successfully.
- node tests/visual.mjs captured desktop and mobile playback, a reload before starting, Replay Intro, Skip Intro mid-playback and a fresh opening after skipping.
- node tests/motion-access.mjs exercised explicit motion opt-in, Escape, full replay without WebGL and gallery availability.
- npm run test:browser -- http://127.0.0.1:4173/ completed at 1440, 1024, 768, 390 and 320 CSS pixels. Checks included keyboard focus, both themes, navigation, project carousel and case studies, technical skills, certifications and both resume downloads.

Chrome viewport emulation does not verify a physical phone, every graphics driver, or Safari and Firefox. The gallery contains real browser screenshots, not a continuous video.
