import { instruments } from '../instruments'
import type { Lang } from '../save'
import { flatKey, lengthOf, notation } from './library'
import { beatsOf, harmony, keyName, moods, type Piece, type Track } from './theory'

// Render the same spelling and barline ties as the editor. Each A4 page is
// drawn at 270 dpi, including the title in the user's own language.
const width = 1120,
  height = 1584,
  dpiScale = 2
const ink = '#201d33',
  accent = '#884615'
type Pen = CanvasRenderingContext2D

function rule(p: Pen, x1: number, y1: number, x2: number, y2: number, thickness = 1) {
  p.lineWidth = thickness
  p.beginPath()
  p.moveTo(x1, y1)
  p.lineTo(x2, y2)
  p.stroke()
}

function clef(p: Pen, bass: boolean) {
  p.save()
  p.translate(180, 0)
  p.scale(0.52, 0.52)
  if (bass) {
    p.fill(
      new Path2D(
        'M5 -20 C5 -49 48 -50 48 -18 C48 4 25 24 4 31 Q2 31 3 29 C22 19 36 4 36 -17 C36 -44 14 -43 9 -26 C17 -31 26 -21 19 -14 C13 -8 5 -12 5 -20Z',
      ),
    )
    for (const y of [-30, -10]) {
      p.beginPath()
      p.arc(56, y, 4, 0, Math.PI * 2)
      p.fill()
    }
  } else {
    p.fill(
      new Path2D(
        'M35 -77 C42 -68 48 -52 44 -36 C41 -22 31 -12 20 -1 C9 10 5 18 5 25 C5 37 15 47 29 47 C43 47 52 38 52 26 C52 15 44 8 33 8 C18 8 14 22 25 30 Q25 32 23 31 C6 24 9 -1 30 -3 C46 -5 57 7 57 22 C57 38 46 50 29 50 C11 50 -1 37 -1 20 C-1 5 8 -6 21 -19 C33 -31 42 -43 41 -52 C41 -59 38 -65 36 -66 C30 -63 24 -50 24 -35 L21 -35 C21 -53 25 -69 35 -77Z',
      ),
    )
    p.lineWidth = 3
    p.stroke(new Path2D('M22.5 -38 C23 -11 42 46 39 61 C35 81 7 75 9 61'))
    p.beginPath()
    p.arc(15.5, 61, 8, 0, Math.PI * 2)
    p.fill()
  }
  p.font = 'bold 48px serif'
  p.fillText('4', 72, -5)
  p.fillText('4', 72, 35)
  p.restore()
}

function symbol(p: Pen, y: number, beats: number, sign?: string) {
  const down = y <= 0
  p.save()
  p.translate(0, y)
  if (sign === undefined) {
    if (beats >= 2) p.fillRect(-10, beats === 4 ? -20 : -9, 20, 9)
    else
      p.fill(
        new Path2D(
          beats < 1
            ? 'M7 -10a6 6 0 1 1-3 -5q3 8 9 -5h3l-14 40h-4L9 -11Q2 -6 -3 -9Z'
            : 'M-5 -30L9 -11Q-5 0 10 14Q-9 4 -2 23Q-18 6 0 5L-9 -6Q6 -16 -5 -30Z',
        ),
      )
  } else {
    if (sign) {
      p.font = '32px serif'
      p.fillText(sign === 'flat' ? '♭' : sign === 'sharp' ? '♯' : '♮', -28, 10, 14)
    }
    p.beginPath()
    p.ellipse(0, 0, beats === 4 ? 15 : 11, 8.5, beats === 4 ? 0 : -0.4, 0, Math.PI * 2)
    if (beats >= 2) p.ellipse(0, 0, beats === 4 ? 5 : 8, beats === 4 ? 7 : 3, -0.4, 0, Math.PI * 2)
    p.fill('evenodd')
    if (beats < 4) {
      p.save()
      if (down) p.rotate(Math.PI)
      rule(p, 10, 0, 10, -57, 2.4)
      if (beats < 1) p.fill(new Path2D('M9 -57Q27 -41 16 -25Q19 -38 9 -40Z'))
      p.restore()
    }
  }
  if (beats === 1.5 || beats === 3) {
    p.beginPath()
    p.arc(19, y % 20 === 0 ? -8 : 0, 3.2, 0, Math.PI * 2)
    p.fill()
  }
  p.restore()
}

function layout(track: Track, measures: number, flat: boolean) {
  const notes = [...track.notes]
  // Empty measures on a shorter stave retain the horizontal alignment.
  for (let at = lengthOf(notes); at < measures * 4; ) {
    const beats = 4 - (at % 4)
    notes.push({ pitch: null, gain: 0, beats })
    at += beats
  }
  return { notes, ...notation(notes, flat), instrument: track.instrument }
}
function staff(
  p: Pen,
  row: ReturnType<typeof layout>,
  lang: Lang,
  start: number,
  bars: number,
  last: boolean,
) {
  const end = start + bars * 4
  const unit = 800 / (bars * 4)
  p.fillStyle = p.strokeStyle = ink
  p.font = 'bold 17px sans-serif'
  p.fillText(instruments[row.instrument].name[lang], 46, 6, 118)
  for (let i = -2; i <= 2; i++) rule(p, 176, i * 10.4, 1050, i * 10.4)
  clef(p, row.bass)
  rule(p, 176, -21, 176, 21)
  for (let b = 1; b <= bars; b++) rule(p, 250 + 4 * b * unit, -21, 250 + 4 * b * unit, 21)
  if (last) rule(p, 1055, -21, 1055, 21, 4)

  let dynamic = ''
  row.tiles.forEach((tile, i) => {
    if (tile.start < start || tile.start >= end) return
    const n = row.written[i]
    const x = 250 + (tile.start - start + (tile.pitch === null && tile.beats === 4 ? 2 : 0.3)) * unit
    p.save()
    p.translate(x, 0)
    p.scale(0.52, 0.52)
    n?.ledger.forEach((y) => rule(p, -18, y, 18, y, 2))
    symbol(p, n?.y ?? 0, tile.beats, n?.sign)
    p.restore()
    if (!n) return
    if (tile.tiedOut || (tile.tiedIn && tile.start === start)) {
      const tie = (x1: number, x2: number) => {
        const side = n.y <= 0 ? -1 : 1
        const y = n.y * 0.52 + side * 7
        p.beginPath()
        p.moveTo(x1, y)
        p.quadraticCurveTo((x1 + x2) / 2, y + side * 13, x2, y)
        p.quadraticCurveTo((x1 + x2) / 2, y + side * 9, x1, y)
        p.fill()
      }
      if (tile.tiedIn && tile.start === start) tie(245, x - 5)
      if (tile.tiedOut) tie(x + 4, Math.min(1049, x + tile.beats * unit - 5))
    }
    const gain = row.notes[tile.index].gain
    const next = gain < 0.42 ? 'p' : gain < 0.65 ? 'mp' : gain < 0.89 ? 'mf' : 'f'
    if (dynamic !== next && !tile.tiedIn) {
      dynamic = next
      p.font = 'bold italic 16px serif'
      p.fillText(next, x - 6, 87)
    }
  })
}

function page(
  p: Pen,
  piece: Piece,
  lang: Lang,
  rows: ReturnType<typeof layout>[],
  bars: number,
  perPage: number,
  num: number,
  total: number,
  chords: string[],
) {
  p.fillStyle = '#fff'
  p.fillRect(0, 0, width, height)
  p.fillStyle = accent
  p.font = 'bold 17px sans-serif'
  p.fillText(lang ? 'ORCHESTRA OF WONDERS' : 'STEBUKLŲ ORKESTRAS', 48, 75)
  p.textAlign = 'right'
  p.fillText(lang ? 'COMPOSER’S STUDIO' : 'KOMPOZITORIAUS STUDIJA', 1072, 75)
  p.strokeStyle = '#cd9b55'
  rule(p, 48, 96, 1072, 96, 1.8)
  p.fillStyle = ink
  p.textAlign = 'center'
  p.font = 'bold 57px serif'
  p.fillText(piece.title.trim() || (lang ? 'My music' : 'Mano muzika'), 560, 168, 1010)
  p.font = 'bold 22px sans-serif'
  p.fillText([keyName(piece), moods[piece.mood][lang], piece.tempo + ' BPM'].join('    ·    '), 560, 214)
  p.textAlign = 'left'
  // Stretch short scores across a full page, keeping whole bars on each system.
  const pageStart = num * perPage * 4
  const onPage = Math.min(bars - pageStart, 4 * perPage)
  const lines = Math.min(perPage, Math.ceil(onPage / 2))
  for (let line = 0; line < lines; line++) {
    const first = pageStart + Math.ceil((onPage * line) / lines)
    const count = pageStart + Math.ceil((onPage * (line + 1)) / lines) - first
    const top = 357 + line * (1200 / perPage)
    p.font = 'bold 16px sans-serif'
    p.fillStyle = accent
    p.fillText((lang ? 'Bar ' : 'Taktas ') + (first + 1), 46, top - 76)
    p.font = 'bold 23px serif'
    if (piece.auto)
      for (let b = 0; b < count; b++) p.fillText(chords[first + b], 250 + (800 * b) / count, top - 76)
    rows.forEach((row, i) => {
      p.save()
      p.translate(0, top + i * 163)
      staff(p, row, lang, first * 4, count, first + count === bars)
      p.restore()
    })
    p.strokeStyle = ink
    if (rows.length > 1) rule(p, 176, top - 21, 176, top + (rows.length - 1) * 163 + 21, 2.4)
  }
  p.strokeStyle = '#cd9b55'
  rule(p, 48, 1462, 1072, 1462, 1.8)
  p.fillStyle = ink
  p.font = '18px sans-serif'
  p.fillText(lang ? 'Concert pitch' : 'Natos užrašytos pagal tikrąjį garso aukštį', 48, 1505)
  p.textAlign = 'right'
  p.fillText(num + 1 + ' / ' + total, 1072, 1505)
}

// Minimal A4 PDF with one high-resolution JPEG per page. Keeping the artwork
// local avoids any network font dependency, including for Lithuanian glyphs.
function toPDF(images: Uint8Array<ArrayBuffer>[]) {
  const chunks: BlobPart[] = []
  const offsets = [0]
  let size = 0
  function append(text: string) {
    chunks.push(text)
    size += text.length // PDF syntax below is ASCII
  }
  function object(id: number, body: string) {
    offsets[id] = size
    append(id + ' 0 obj\n' + body + '\n')
  }
  append('%PDF-1.4\n')
  object(1, '<< /Type /Catalog /Pages 2 0 R >>\nendobj')
  object(
    2,
    '<< /Type /Pages /Count ' +
      images.length +
      ' /Kids [' +
      images.map((_, i) => i * 3 + 3 + ' 0 R').join(' ') +
      '] >>\nendobj',
  )
  images.forEach((image, i) => {
    const id = i * 3 + 3
    object(
      id,
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Score ' +
        (id + 1) +
        ' 0 R >> >> /Contents ' +
        (id + 2) +
        ' 0 R >>\nendobj',
    )
    object(
      id + 1,
      '<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width ' +
        width * dpiScale +
        ' /Height ' +
        height * dpiScale +
        ' /Filter /DCTDecode /Length ' +
        image.length +
        ' >>\nstream',
    )
    chunks.push(image)
    size += image.length
    append('\nendstream\nendobj\n')
    const draw = 'q\n595 0 0 842 0 0 cm\n/Score Do\nQ\n'
    object(id + 2, '<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream\nendobj')
  })
  const xref = size
  append('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n')
  for (const offset of offsets.slice(1)) append(String(offset).padStart(10, '0') + ' 00000 n \n')
  append('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n')
  return new Blob(chunks, { type: 'application/pdf' })
}

export function makeSheet(piece: Piece, lang: Lang) {
  const bars = Math.max(1, Math.ceil(beatsOf(piece) / 4))
  const rows = piece.tracks.filter((t) => t.notes.length > 0).map((t) => layout(t, bars, flatKey(piece)))
  const perPage = rows.length === 3 ? 2 : rows.length === 2 ? 3 : 4
  const total = Math.ceil(bars / (perPage * 4))
  const canvas = document.createElement('canvas')
  canvas.width = width * dpiScale
  canvas.height = height * dpiScale
  const p = canvas.getContext('2d')!
  p.scale(dpiScale, dpiScale)
  const chords = harmony(piece)
  const images = Array.from({ length: total }, (_, num) => {
    p.save()
    page(p, piece, lang, rows, bars, perPage, num, total, chords)
    p.restore()
    const bytes = atob(canvas.toDataURL('image/jpeg', 0.97).split(',')[1])
    return Uint8Array.from(bytes, (c) => c.charCodeAt(0))
  })
  return toPDF(images)
}
