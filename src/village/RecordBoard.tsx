import { Play, Trophy, UsersRound } from 'lucide-react'
import { useGame } from '../ui'
import { formatDate, recordsFor } from './records'
import { route, type Entry } from './path'
import type { GameId } from '../family/games'
import { stops } from './destinations'
import './records.css'

export type Replay = (entry: Entry | 'quiz') => void
type Challenge = {
  key: string
  name: readonly [string, string]
  entry: Entry | 'quiz'
  streak?: boolean
}

const multiplayer = (game: GameId, solo: boolean, lt: string, en: string): Challenge => ({
  key: (solo ? 'solo.' : 'group.') + game,
  name: [lt, en],
  entry: { place: 'family', solo, game },
})
const challenges: Challenge[] = [
  { key: 'trail', name: route[8].title, entry: route[8].entry },
  {
    key: 'library',
    name: ['Pelėdos viktorina', 'Owl’s quiz'],
    entry: { place: 'library', libraryTab: 'quiz' },
  },
  {
    key: 'mystery',
    name: ['Pelėdos mįslės', 'Owl’s riddles'],
    entry: { place: 'library', libraryTab: 'mystery' },
    streak: true,
  },
  { key: 'lake', name: route[1].title, entry: route[1].entry, streak: true },
  { key: 'workshop', name: route[6].title, entry: route[6].entry },
  { key: 'instruments', name: ['Klausos iššūkis', 'Listening challenge'], entry: 'quiz', streak: true },
  { key: 'practice', name: ['Ritmo pratimai', 'Rhythm practice'], entry: route[9].entry },
  { key: 'rhythm', name: route[9].title, entry: route[9].entry },
  { key: 'academy.ear', name: route[2].title, entry: route[2].entry },
  { key: 'academy.memory', name: route[5].title, entry: route[5].entry },
  {
    key: 'academy.piano',
    name: ['Pelytės fortepijonas', 'Mouse’s piano'],
    entry: { place: 'academy', lesson: 2 },
  },
  { key: 'academy.catch', name: ['Pagauk natą', 'Catch a note'], entry: { place: 'academy', lesson: 3 } },
  multiplayer('guess', true, 'Atspėk kūrinį', 'Name that tune'),
  multiplayer('rhythm', true, 'Ritmo aidas', 'Rhythm echo'),
  multiplayer('melody', true, 'Melodijų aidas', 'Melody echo'),
  multiplayer('mistake', true, 'Surask klaidą', 'Spot the mistake'),
  multiplayer('rhythm', false, 'Ritmo mūšis', 'Rhythm battle'),
  multiplayer('guess', false, 'Atspėk kūrinį', 'Name that tune'),
  multiplayer('melody', false, 'Melodijų dvikova', 'Melody duel'),
  multiplayer('mistake', false, 'Surask klaidą', 'Spot the mistake'),
  multiplayer('duet', false, 'Šeimos duetas', 'Family duet'),
  multiplayer('telephone', false, 'Muzikinis telefonas', 'Musical telephone'),
]

export default function RecordBoard({ play }: { play: Replay }) {
  const { t, musician, s } = useGame()
  const records = recordsFor(musician)
  const won = challenges
    .filter(({ key }) => records[key])
    .sort((a, b) => records[b.key].at.localeCompare(records[a.key].at))
  function row({ key, name, entry, streak }: Challenge) {
    const best = records[key]
    const { color, icon: Icon } = stops[entry === 'quiz' ? 'orchestra' : entry.place]
    const together = key.startsWith('group.')
    return (
      <button key={key} data-challenge={key} onClick={() => play(entry)}>
        <span className="challenge-badge" style={{ backgroundColor: color }}>
          <Icon />
        </span>
        <span>
          <strong>{name[s.lang]}</strong>
          <small>
            {together && (
              <>
                <UsersRound size={14} /> {t('Su šeima', 'Together')} ·{' '}
              </>
            )}
            {best ? (
              <time dateTime={best.at}>{formatDate(best.at, s.lang)}</time>
            ) : streak ? (
              t('Atsakyk iš eilės', 'Build a streak')
            ) : (
              t('Rink taškus', 'Collect points')
            )}
            {best?.level && (
              <>
                {' '}
                · {key === 'trail' ? t('Lygis', 'Level') : t('Ratas', 'Round')} {best.level}
              </>
            )}
          </small>
        </span>
        {best && (
          <b>
            {best.score}
            <small>{streak ? t('iš eilės', 'in a row') : t('tšk.', 'pts')}</small>
          </b>
        )}
        <Play size={16} fill="currentColor" />
      </button>
    )
  }
  return (
    <section className="record-board">
      {won.length > 0 && (
        <>
          <h3>
            <Trophy size={20} /> {t('Mano rekordai', 'My best scores')}
          </h3>
          {won.map(row)}
        </>
      )}
      {won.length < challenges.length && (
        <>
          <h3>{t('Nauji iššūkiai', 'New challenges')}</h3>
          {challenges.filter(({ key }) => !records[key]).map(row)}
        </>
      )}
    </section>
  )
}
