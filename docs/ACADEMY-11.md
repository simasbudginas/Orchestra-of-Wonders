# Little Concert and the shared collection

In **Note Academy → Little Concert**, open **Choose a song**. The first group keeps the 14 original classroom pieces. **Excerpts from Owl’s Library** starts with Garnys, Старинная французская песенка and Menuet in G. The fully unlocked collection offers 22 excerpts, for **36 playable choices** across both groups.

Use the demonstration to hear a phrase. In **Practice** the game waits for each note. In **Concert** the accompaniment continues and a missed melody note stays silent. Look for the next suggested excerpt to try one without stars. Older classroom awards keep their original numbers. New awards use `5-work-<id>` so adding another piece preserves existing stars.

## How a score becomes a lesson

The [excerpt selector](../src/academy/excerpts.ts) reads unlocked [anthology](../src/catalog/anthology.ts) entries and sorts suitable lessons by note count. It tries four full bars, then two. It skips an opening pickup and stops at a rest, a meter mismatch or an unsupported note duration. An eligible phrase has 5–18 notes, a span of at most one octave, and a single transposition that puts every pitch on the available white keys. Relative intervals stay intact.

The lesson caps the tempo at 82 beats per minute. It derives a simple cello and harp accompaniment from pitches in each bar. These are short classroom reductions. The library and room can still use the longer source melody when a phrase exceeds the teaching keyboard’s range.

For a new lesson, follow [the catalog guide](catalog.md#adding-a-short-score) and mark every bar with `|`. Verify the displayed notes, playback, keyboard range and star retention in both languages.
