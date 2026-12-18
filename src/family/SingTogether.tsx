import { useEffect, useMemo, useState } from 'react'
import { MicVocal, Music2, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { carols, lyrics, lineAt, countIn, carolTrack } from '../carols'
import { asset } from '../assets'
import { time, useGame } from '../ui'
import { blankScores, type RoundProps } from './games'
import { singers } from './partyRounds'
import { usePartyTrack } from './usePartyTrack'

type SingingProps = RoundProps & {
  song: (typeof carols)[number]
  guide: boolean
  lang: 0 | 1
  duet: boolean
  onMix: () => void
  onLanguage: (lang: 0 | 1) => void
  onMode: (duet: boolean) => void
  onSong: (index: number) => void
}

function Singing({
  players,
  blocked,
  onScores,
  onFinish,
  song,
  guide,
  lang,
  duet,
  onMix,
  onLanguage,
  onMode,
  onSong,
}: SingingProps) {
  const { s, t, set } = useGame()
  const intro = countIn(song)
  const { media, source, position, phase, play, stop, running } = usePartyTrack(
    carolTrack(song, guide),
    0,
    song.duration + intro,
    blocked,
  )
  const lines = useMemo(() => lyrics(song, lang), [song, lang])
  const now = position - intro - s.delay / 1000
  const index = lineAt(lines, now)
  const active = lines[index]
  const next = lines[index + 1]
  const countdown = position < intro && running ? Math.ceil((3 * (intro - position)) / intro) : 0
  const finished = phase === 'finished'
  const canConfigure = phase === 'idle' || phase === 'error'
  const team = (i: number) => singers(i, lines.length, players.length, duet)
  const current = team(index)
  const label = (i: number) =>
    team(i)
      .map((n) => players[n].name)
      .join(' + ')
  const turn = finished || current.length > 1 ? -1 : current[0]
  const scores = useMemo(
    () => blankScores(players.length).map(() => (finished ? 200 : 0)),
    [players.length, finished],
  )
  useEffect(() => onScores(scores, turn), [turn, scores, onScores])
  return (
    <section className="fm-panel party-panel party-karaoke">
      <audio ref={media} src={source} preload="auto" />
      <div className="fm-flow party-toggles">
        <div className="tabs" role="group" aria-label={t('Daina', 'Song')}>
          {carols.map((c, i) => (
            <button
              key={c.id}
              lang={lang ? 'en' : 'lt'}
              aria-pressed={c === song}
              disabled={!canConfigure && c !== song}
              onClick={() => onSong(i)}
            >
              {c.title[lang]}
            </button>
          ))}
        </div>
        <div className="tabs" role="group" aria-label={t('Dainavimo būdas', 'Singing mode')}>
          <button aria-pressed={!duet} disabled={!canConfigure && duet} onClick={() => onMode(false)}>
            {t('Paeiliui', 'Take turns')}
          </button>
          <button aria-pressed={duet} disabled={!canConfigure && !duet} onClick={() => onMode(true)}>
            {t('Duetai', 'Duets')}
          </button>
        </div>
        <div className="tabs" role="group" aria-label={t('Žodžių kalba', 'Lyrics language')}>
          {([0, 1] as const).map((i) => (
            <button key={i} aria-pressed={lang === i} onClick={() => onLanguage(i)}>
              {i ? 'EN' : 'LT'}
            </button>
          ))}
        </div>
      </div>
      <div
        className="party-stage"
        style={{
          backgroundImage:
            'linear-gradient(#130b3190,#110828cc),url(' + asset('/worlds/' + song.id + '.webp') + ')',
        }}
      >
        <strong role="status">
          <MicVocal />
          {finished ? t('Bravo! +200 kiekvienam', 'Bravo! +200 each') : label(index)}
        </strong>
        <h2 lang={lang ? 'en' : 'lt'} aria-label={finished ? song.title[lang] : active.text}>
          {finished
            ? song.title[lang]
            : active.syllables.map((syllable, i) => (
                <span
                  key={i}
                  className={
                    now < syllable.start
                      ? ''
                      : now < (active.syllables[i + 1]?.start ?? song.duration)
                        ? 'hot'
                        : 'past'
                  }
                >
                  {syllable.text}
                </span>
              ))}
        </h2>
        <p>
          {!finished && next ? (
            <>
              <b>{label(index + 1)}</b> · <span lang={lang ? 'en' : 'lt'}>{next.text}</span>
            </>
          ) : (
            <Music2 />
          )}
        </p>
        <div className="party-track">
          <span>{time(Math.max(0, position - intro))}</span>
          <progress
            value={Math.max(0, position - intro)}
            max={song.duration}
            aria-label={t('Dainos eiga', 'Song progress')}
          />
          <span>{time(song.duration)}</span>
        </div>
      </div>
      <div className="fm-flow party-k-controls">
        <button
          className="btn"
          aria-label={t('Į pradžią', 'Restart')}
          disabled={blocked || (canConfigure && phase !== 'error')}
          onClick={() => stop('idle')}
        >
          <RotateCcw />
        </button>
        {finished ? (
          <button className="btn primary" onClick={() => onFinish(scores)} disabled={blocked}>
            <Trophy />
            {t('Rezultatai', 'Results')}
          </button>
        ) : (
          <button
            className="btn primary"
            disabled={!source || blocked}
            onClick={() => {
              if (running) stop()
              else {
                if (s.mute || !s.volume) set({ mute: false, volume: s.volume || 0.78 })
                play(phase === 'paused' ? position : 0)
              }
            }}
          >
            {running ? (
              <>
                <Pause />
                {t('Pristabdyti', 'Pause')}
              </>
            ) : (
              <>
                <Play />
                {phase === 'paused'
                  ? t('Tęsti', 'Resume')
                  : phase === 'error'
                    ? t('Bandyti dar kartą', 'Retry')
                    : t('Dainuoti', 'Sing')}
              </>
            )}
          </button>
        )}
        <button
          className={'btn' + (guide ? ' active' : '')}
          aria-pressed={guide}
          disabled={!canConfigure}
          onClick={onMix}
        >
          <Music2 />
          {t('Melodija', 'Melody')}
        </button>
      </div>
      <p>
        {phase === 'error' ? (
          t('Nepavyko paleisti dainos. Bandyk dar kartą.', 'Could not play the song. Try again.')
        ) : phase === 'waiting' || !source ? (
          t('Ruošiama daina…', 'Preparing the song…')
        ) : countdown ? (
          <b className="party-count">{countdown}</b>
        ) : finished ? (
          t('Šaunus ansamblis!', 'What a team!')
        ) : !canConfigure ? (
          t('Norėdami pakeisti dainą ar režimą, grįžkite į pradžią.', 'Restart to change the song or mode.')
        ) : (
          t(
            'Dainuokite po dvi eilutes. Už visą dainą visi gaus po 200 taškų. Mikrofono nereikia.',
            'Sing two lines at a time. Everyone earns 200 points for finishing. No microphone needed.',
          )
        )}
      </p>
    </section>
  )
}

export default function SingTogether(props: RoundProps) {
  const { s } = useGame()
  const [lang, setLang] = useState(s.lang)
  const [index, choose] = useState(0)
  const [guide, setGuide] = useState(true)
  const [duet, setDuet] = useState(false)
  const song = carols[index]
  return (
    <Singing
      {...props}
      key={carolTrack(song, guide)}
      {...{ lang, guide, duet, song }}
      onMix={() => setGuide(!guide)}
      onLanguage={setLang}
      onMode={setDuet}
      onSong={choose}
    />
  )
}
