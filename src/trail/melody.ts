// Original two-phrase call and answer. The same timing drives pickups,
// the finale and the performance in a musician's room.
export const trailMelody = {
  id: 'trail-meadow',
  title: 'Rasos takas',
  name: ['Rasos takas', 'Dewdrop trail'] as const,
  bpm: 104,
  notes: [60, 64, 67, 69, 67, 64, 62, 60].map((pitch, i) => ({
    pitch,
    at: i + (i >= 4 ? 1 : 0),
    beats: i % 4 === 3 ? 2 : 1,
  })),
}
