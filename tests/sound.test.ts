import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { songs } from '../src/music/scores'
import { samplePitches } from '../src/music/bank'
import recordings from '../src/music/waves.json'

test('each arrangement has a playable separate performance with a waveform', () => {
  expect(Object.keys(recordings).sort()).toEqual(songs.map((song) => song.id).sort())
  for (const [id, { duration, wave }] of Object.entries(recordings)) {
    const file = readFileSync('public/recordings/' + id + '.mp3')
    const offset = Math.max(file.indexOf('Xing'), file.indexOf('Info'))
    expect(offset).toBeGreaterThan(0)
    expect(file.readUInt32BE(offset + 12)).toBeLessThanOrEqual(file.length)
    // MPEG-1 Layer III. 32 bytes of side information for stereo, 17 for mono.
    const frame = offset - (file[offset - 36] === 255 ? 36 : 21)
    expect(file.readUInt16BE(frame)).toBe(0xfffb)
    const hz = [44100, 48000, 32000][(file[frame + 2] >> 2) & 3]
    expect(Math.abs((file.readUInt32BE(offset + 8) * 1152) / hz - duration)).toBeLessThan(0.1)
    expect(wave).toHaveLength(110)
    expect(new Set(wave).size).toBeGreaterThan(10)
    expect(Math.max(...wave)).toBe(100)
  }
})

test('the actual two-microphone impulse has a quiet pre-delay followed by distinct reflections', () => {
  const ir = readFileSync('public/music/hall.wav')
  expect(ir.toString('ascii', 0, 4)).toBe('RIFF')
  expect(ir.readUInt16LE(22)).toBe(2)
  expect(ir.readUInt32LE(24)).toBe(48000)
  const data = ir.subarray(ir.indexOf('data') + 8)
  expect(data.subarray(0, 480 * 4).every((byte) => !byte)).toBe(true)
  let different = 0
  for (let i = 0; i < data.length; i += 4) if (data.readInt16LE(i) !== data.readInt16LE(i + 2)) different++
  expect(different).toBeGreaterThan(30000)
})

test('real stereo layers are available for the concert instruments, including both celesta dynamics', () => {
  const stereo = Object.keys(samplePitches).filter((id) => {
    const audio = readFileSync('public/music/' + id + '.mp3')
    // Stereo MPEG-1 frames have 32 bytes of side information before Xing.
    const frame = audio.indexOf('Xing') - 36
    return frame >= 0 && audio[frame] === 255 && audio[frame + 3] >> 6 !== 3
  })
  expect(stereo.length).toBeGreaterThanOrEqual(24)
  expect(stereo).toContain('26')
  expect(samplePitches[26].soft?.length).toBe(samplePitches[26].main.length)
})
