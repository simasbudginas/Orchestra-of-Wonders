# Household profiles in version 11

## Plan and audit

The earlier home page opened the last profile directly. The initial unnamed portrait opened an editor, so changing the portrait or nickname kept the same player ID and saves. Most games already keyed their progress by ID. The map stored one shared weather setting, and the family lobby assigned saved profiles to vacant seats without an explicit choice.

1. Add a portrait chooser before the first full-game destination. Give each new musician a separate ID and keep edits tied to the existing ID. Reuse the legacy solo ID on first creation.
2. Reset transient routes and round state between players. Preserve the active language, device settings, existing player IDs and older keys. Separate map preferences and require an explicit choice for additional saved family seats.
3. Exercise first launch, adding and renaming, switching, returning after reload, existing solo data, browser history and profile import. Check portrait and landscape layouts with touch and keyboard.

## Implemented behavior

- A new installation opens the portrait form. A returning household sees **Who’s playing?**. Select the portrait to play or the plus sign to add someone. The pencil edits an existing profile in the in-game list. Name matching ignores excess spaces, casing and Unicode composition.
- Each ID owns its progress, concert stars, note discoveries, room ensembles, favorite tunes, compositions, dated records, library history, map weather and saved game checkpoints. Phone and desktop settings such as volume, accessibility, language and input calibration are shared. Profile selection is local and provides no authentication.
- A shared-device game fills spare seats with guests until a player explicitly selects a saved profile. Separate tabs can keep different active players. A profile change exits an active game and resets its temporary playback state. Opening a profile dialog pauses a rhythm exercise so typing never hits a lane.
- Existing saves and exports retain their identifiers and earned progress. Importing makes a copy under a fresh identifier. An empty installation importing a player skips the unused starter slot. The installation checks for old data before treating an unnamed slot as empty. A household that previously shared one ID keeps that history together. There is no reliable way to assign individual historical actions to different family members retroactively.

The transfer checks cover old exports without weather or quiz history, imported custom outfits, names and instruments, lesson stars, compositions, trial checkpoints, score dates and rollback on storage quota failure. To transfer devices use [the player guide](../README.md#save-and-transfer-a-profile).
