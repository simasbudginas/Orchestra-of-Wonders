# Version 9 implementation plan and validation record

[Product specification](STEBUKLU_ORKESTRAS_IMPROVEMENT_SPEC.md)

## Audit of 22cb207

The React application switches views by component state in main.tsx. The map query survives refresh, but activity changes have no history entries. The entry screen already has an eight-step optional path with recorded prompts, four solo groups and a family gallery. The map has eleven places and seven secret notes. Academy lessons, family bests, composer pieces, rooms and instrument results use different localStorage records, including unqualified keys for the original solo player. There is no account service. Existing quiz and score identifiers must remain stable.

The activity audit found six Academy activities, seven family games, four solo adaptations, ten stage arrangements with six playable parts each, three rhythm difficulties starting at three inputs, fourteen Academy melodies, twenty-five recognition themes, six illustrated stories, six carols, 27 orchestral instrument banks and nine ballet demonstrations. The lake ends after a short crossing. The owner reported unsatisfying violin timbre and 3D dancers. Human listening and child usability require separate review. The mobile instrument quiz overflow was reproduced at 360 × 640 with 714 px of content in 505 px of available height.

GitHub reports Pages built from the root of gh-pages. The runtime network returned HTTP 403 for the public site. Testing therefore uses the exact branch files under the project prefix on localhost. A cold Chromium run with a 360 × 640 touch viewport, 3× CPU throttling, 120 ms latency and 500,000 bytes/s down transferred 2,919,037 body bytes before idle on a local server without HTTP compression. Largest contentful paint was 5.86 s. The map thumbnail requested a 961,476 byte background, the Academy sprite 625,098 bytes. Target a smaller initial transfer and earlier paint than this baseline. Measure again with the same configuration. These are synthetic observations, not field data.

## Planned increments

| Scope | Dependencies and risks | Verification |
| --- | --- | --- |
| A · Large | Add route history, persistent exits, small shell artwork, scene readiness and recovered errors in the app shell. Retain profile keys. Address quiz layout and instrument fidelity. Existing fixed layouts and delayed audio callbacks need checks. | Baseline 175 passing tests. Exercise back/forward, cold and failed assets, touch and keyboard at small sizes, compare sample sources. |
| B · Large | Extend journey, stage practice and lake progression. Share repertoire and unlocks, improve singing and instrument lessons. Keep score and recording IDs intact. | Check both locales, pack counts, replay, permissions, playback readiness and persisted awards. |
| C · Large | Build a new mouse adventure, music rooms and a 2D choreography alternative. Reuse the sampler, composer, per-player achievements and existing art. Keep the 3D production for comparison. | Complete a touch level, hear its melody in another room after reload, perform a dance and replay. |
| D · Medium | Add optional microphone echo and experimental conducting or arrangement controls, with equally usable non-sensor paths. | Emulate granted, denied and absent APIs. Check capture cleanup, movement alternatives and mute. |
| E · Medium | Versioned profile transfer. Validate before copying records, retain prior profiles and avoid server accounts. | Round-trip, reject invalid inputs and exercise independent profiles. Check both distribution formats. |
