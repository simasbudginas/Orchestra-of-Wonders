import { useEffect, useMemo, useState } from 'react'
import { MicVocal, Music2, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { carols, lyrics, lineAt, countIn, carolTrack, languages, type LyricLanguage } from '../carols'
import Songbook, { LyricPicker, useSongScene } from '../Songbook'
import { time, useGame } from '../ui'
import { blankScores, type RoundProps } from './games'
import { singers } from './partyRounds'
import { usePartyTrack } from './usePartyTrack'
import './singing.css'

type SingingProps = RoundProps & {
  song: (typeof carols)[number]
  guide: boolean
  lang: LyricLanguage
  duet: boolean
  onMix: () => void
  onLanguage: (lang: LyricLanguage) => void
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
  const scene = useSongScene(song)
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
    team(i).length === players.length
      ? t('Visi kartu', 'All together')
      : team(i)
          .map((n) => players[n].name)
          .join(' + ')
  const turn = finished || current.length > 1 ? -1 : current[0]
  const scores = useMemo(
    () => blankScores(players.length).map(() => (finished ? 200 : 0)),
    [players.length, finished],
  )
  useEffect(() => onScores(scores, turn), [turn, scores, onScores])
  return (
    <section className={'fm-panel party-panel party-karaoke' + (canConfigure ? '' : ' performing')}>
      <audio ref={media} src={source} preload="auto" />
      {canConfigure && <Songbook song={song} choose={onSong} />}
      <div className="fm-flow party-toggles">
        {!canConfigure && <strong lang={languages[song.original]}>{song.name}</strong>}
        {canConfigure && (
          <div className="tabs" role="group" aria-label={t('Dainavimo būdas', 'Singing mode')}>
            <button aria-pressed={!duet} disabled={blocked} onClick={() => onMode(false)}>
              {t('Paeiliui', 'Take turns')}
            </button>
            <button aria-pressed={duet} disabled={blocked} onClick={() => onMode(true)}>
              {t('Duetai', 'Duets')}
            </button>
          </div>
        )}
        <LyricPicker song={song} lang={lang} choose={onLanguage} />
      </div>
      <div
        className="party-stage"
        style={{
          backgroundImage: scene ? 'linear-gradient(#130b3190,#110828cc),url(' + scene + ')' : undefined,
        }}
      >
        <strong role="status">
          {countdown ? <b className="party-count">{countdown}</b> : <MicVocal />}
          {finished ? t('Bravo! +200 kiekvienam', 'Bravo! +200 each') : label(index)}
        </strong>
        <h2 lang={languages[lang]} aria-label={finished ? song.name : active.text}>
          {finished
            ? song.name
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
        <p className="party-upcoming">
          {!finished && next ? (
            <>
              <b>
                {t('Toliau', 'Next')} · {label(index + 1)}
              </b>
              <span lang={languages[lang]}>{next.text}</span>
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
          <button
            className="btn primary"
            onClick={() =>
              onFinish(scores, {
                singing: { index: (carols.indexOf(song) + 1) % carols.length, guide, duet },
              })
            }
            disabled={blocked}
          >
            <Trophy />
            {t('Rezultatai', 'Results')}
          </button>
        ) : (
          <button
            className="btn primary"
            disabled={!source || !scene || blocked}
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
      <p className={'party-k-help' + (!canConfigure && phase !== 'waiting' ? ' skip-small' : '')}>
        {phase === 'error'
          ? t('Nepavyko paleisti dainos. Bandyk dar kartą.', 'Could not play the song. Try again.')
          : phase === 'waiting' || !source || !scene
            ? t('Ruošiama daina…', 'Preparing the song…')
            : finished
              ? t('Šaunus ansamblis!', 'What a team!')
              : !canConfigure
                ? t(
                    'Norėdami pakeisti dainą ar režimą, grįžkite į pradžią.',
                    'Restart to change the song or mode.',
                  )
                : t(
                    'Dainuokite po dvi eilutes. Už visą dainą visi gaus po 200 taškų. Mikrofono nereikia.',
                    'Sing two lines at a time. Everyone earns 200 points for finishing. No microphone needed.',
                  )}
      </p>
    </section>
  )
}

export default function SingTogether(props: RoundProps) {
  const prior = props.series.carry.singing
  const [index, choose] = useState(prior?.index ?? 0)
  const [lang, setLang] = useState(carols[index].original)
  const [guide, setGuide] = useState(prior?.guide ?? true)
  const [duet, setDuet] = useState(prior?.duet ?? false)
  const song = carols[index]
  return (
    <Singing
      {...props}
      key={carolTrack(song, guide)}
      {...{ lang, guide, duet, song }}
      onMix={() => setGuide(!guide)}
      onLanguage={setLang}
      onMode={setDuet}
      onSong={(i) => {
        setLang(carols[i].original)
        choose(i)
      }}
    />
  )
}
