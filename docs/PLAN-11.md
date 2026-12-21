# Orchestra of Wonders 11 implementation plan

Family playtesting identified two points of friction. Changing a name or portrait looked like switching player even though it edited the same identity. The room offered one fixed performer with three instruments, even though the game already has orchestral samples and guitar. Several activities draw from the same few works. Preserve existing player data and the illustrated character of the game while making a short visit, an extended challenge and a living-room concert equally easy to start.

| Work | Scope | Acceptance and primary risks |
| --- | --- | --- |
| Household | High. Startup, profile editor, shared play, local saves, JSON transfer | Pick an existing portrait or add a player, return to that player's achievements, pieces, rooms and records. Exercise older exports and multiple switches. Editing a name must preserve identity. |
| Musicians | High. Room model, wardrobe and performer art | Each room remembers 1–8 members with independently selected animal, outfit, name, color and instrument. Preserve the bear alongside eight requested animals. A child can hear and recognize a choice before playing. |
| Living room | High. Ambient motion, instruments, input analysis and full-screen view | Stage movement follows the selected mode. Tap to restore controls. Use explicit microphone consent, local levels and onsets only. Stop capture on exit, interruption or hidden tab. Test small portrait, landscape and television layouts. |
| Ensemble | High. Shared sample bank and arrangement | Keep parts in time, listen to parts separately, play saved music and existing melodies. Avoid eight full length buffers on a phone. Keep preview sound separate from the silent listening mode. |
| Repertoire and play | High. Catalog, quizzes, family games and practice | Adding a short score once should feed compatible activities. Preserve canonical titles, unlocks and credits. Test identifiers, note ranges, duplicate avoidance, difficulty and scoring. Explicitly document where full scores, lyrics or recordings are required. |
| Publish | Medium. Web and both portable builds | Run regression tests, verify profile isolation and recoverability, check the project path, validate the archive against the local output and publish release notes with limitations. |

For a young child prioritize portrait choices, clear touch targets, first sounds, and mistakes that are safe to retry. Offer a teenager shorter clues, optional risk and personal records. Give adults and families a quiet room with controllable parts, a private shared-device experience and listening challenges with more context. Use testing evidence before claiming success on physical devices.
