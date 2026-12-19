# Dance Studio · illustrated prototype

The `studio` destination opens an interactive Canvas 2D stage. Its **3D** button keeps the earlier performance, lessons and quiz available for comparison. No character production pipeline or external illustration pack is required.

## Try it

1. **Learn** shows a movement loop, French name, local meaning and a small safe action. Choose one of nine illustrated moves. Pause to study the pose or use the turtle button to remove motion. Reduced motion starts from the game setting.
2. **Tap the beat** plays two eight-count demonstrations after four visual preparation counts. Touch the large hand button or press Space on the pulse. Taps within 0.44 of a beat in either direction count at most once per beat. Calibration follows the game's delay setting. The result describes input timing only.
3. **Create** starts with two gestures. Add movements in any order, repeat a favourite, tap a numbered slot to remove it or undo the last one. Up to eight movements fit. Pick one of six arrangements and start the recital. The latest sequence and score ID persist per profile under `personal('dance', musician)` and pass through `readDance` on load.
4. **Family** lets two or more people watch the central dancer for eight counts, then join all three dancers for the same eight counts. Every move gets its own demonstration and response. There is no competitive ranking, camera, microphone or body analysis. The jump and turn prompts offer simple arm motions so nobody needs to spin, jump or attempt a technical ballet pose.

## Rendering and audio

- `src/Studio.tsx` contains the localized controls. `src/ballet/Dancers.tsx` draws a soloist or trio from the joint positions in `motion.ts`. Miniatures and still mode use a representative frame of each phrase. A routine containing a jump reserves extra space throughout, avoiding scale jumps between steps.
- The original Canvas artwork in `canvas.ts` was extended with continuous tapered limbs, ballet slippers and bows, expressive details and three costume colours. The same renderer supplies the fallback for the older WebGL ballet. All theatre artwork comes from the existing project. There are no new third-party dance assets.
- `dance.ts` selects six existing game arrangements suitable for eight-count phrases. `useRecital.ts` prepares all six instrumental parts for only the excerpt needed. These are stage arrangements, with recording sources in [the sampler credits](../public/music/CREDITS.txt). Each family performance fits the source score even at the eight-movement limit. The performance, count indicator and tap scoring use the Web Audio clock. Leaving the page stops the transport, backgrounding pauses it, and a failed preparation allows retry.
- The fully produced older ballet remains in `src/ballet/Original.tsx`. Use the 3D option to watch the original full show or test recognition of the movement names.

## Review

The tests in `tests/dance.test.ts` cover save validation, coverage of the movements and cues, eight-count timing, late and early taps and excerpt availability for each song. `tests/ballet-motion.test.ts` covers the rig, limb lengths, support feet and transitions. Child playtesting, review by a ballet teacher and owner approval of the new art are still open. Keep the 3D option while gathering feedback.
