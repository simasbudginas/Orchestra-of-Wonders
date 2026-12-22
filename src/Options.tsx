import { storyCount } from './places/storyCount'
import RecordBoard, { type Replay } from './village/RecordBoard'
import { trailWorlds } from './trail/melody'
import { carols } from './carols'
import { journey, route } from './village/path'
import type { Player } from './village/players'
import { asset } from './assets.ts'
import { useEffect, useState } from 'react'
import {
  Check,
  Ear,
  Tent,
  Piano,
  BookOpen,
  Map,
  House,
  GraduationCap,
  Hammer,
  MoonStar,
  Keyboard,
  Music,
  Sparkles,
  Trophy,
  Volume2,
  Mic,
  Award,
  Star,
  Headphones,
} from 'lucide-react'
import { defaultSettings } from './save'
import { levels, medals, Modal, Slider, Tabs, useGame } from './ui'
import { instruments } from './instruments'
import { chartVersion } from './rhythm'
import { songs } from './music'

function Bindings() {
  const { s, t, set } = useGame()
  const [level, choose] = useState(0)
  const [editing, bind] = useState<number>()
  useEffect(() => {
    if (editing == null) return
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        bind(undefined)
        return
      }
      if (e.altKey || e.ctrlKey || e.metaKey || !e.code.match(/^(Key[A-Z]|Digit[0-9])$/)) return
      e.preventDefault()
      const name = e.code.slice(-1)
      const keys = s.keys.map((a) => [...a])
      const row = keys[level]
      const other = row.indexOf(name)
      if (other >= 0) row[other] = row[editing!]
      row[editing!] = name
      set({ keys })
      bind(undefined)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [editing, level, s.keys])
  return (
    <>
      <Tabs
        label={t('Sunkumas', 'Difficulty')}
        options={levels.map((n) => n[s.lang])}
        index={level}
        select={(v) => {
          bind(undefined)
          choose(v)
        }}
      />
      <div className="row-center">
        {s.keys[level].map((k, i) => (
          <button
            className="keycap"
            aria-pressed={i === editing}
            key={i}
            onClick={() => bind(editing === i ? undefined : i)}
          >
            {i === editing ? '…' : k}
          </button>
        ))}
        <button
          className="textbtn"
          onClick={() => {
            set({ keys: defaultSettings.keys })
            bind(undefined)
          }}
        >
          {t('Atkurti', 'Reset')}
        </button>
      </div>
      <p>
        {editing == null
          ? t('Pasirink keičiamą klavišą.', 'Select a key to change it.')
          : t('Spausk A–Z arba 0–9. Esc atšaukia.', 'Press A–Z or 0–9. Esc cancels.')}
      </p>
    </>
  )
}
export function Settings({ academy = false }: { academy?: boolean }) {
  const { s, t, set } = useGame()
  const [tab, go] = useState(0)
  const names = [t('Muzika', 'Music'), t('Balsas', 'Voice'), t('Garso efektai', 'Sound effects')]
  const toggles = [t('Mažiau judesio', 'Reduced motion'), t('Vaizdo efektai', 'Visual effects')]
  return (
    <Modal title={t('Nustatymai', 'Settings')}>
      <div className="options">
        {!academy && (
          <Tabs
            options={[t('Bendri', 'General'), t('Klavišai ir ritmas', 'Keys & timing')]}
            index={tab}
            select={go}
            label={t('Skiltis', 'Section')}
          />
        )}
        {tab === 0 ? (
          <>
            <div className="setting">
              {t('Kalba', 'Language')}
              <Tabs
                options={['Lietuvių', 'English']}
                index={s.lang}
                select={(lang) => set({ lang: lang === 1 ? 1 : 0 })}
                label={t('Kalba', 'Language')}
              />
            </div>
            {(['volume', 'voice', 'effectsVolume'] as const).map((field, i) => {
              const Symbol = [Music, Mic, Volume2][i]
              return (
                <div key={field} className="volume-row">
                  <Symbol size={20} />
                  {names[i]}
                  <Slider
                    label={names[i]}
                    value={s[field]}
                    onChange={(v) => set({ [field]: v, mute: false })}
                  />
                  <small>{Math.round(s[field] * 100)}%</small>
                </div>
              )
            })}
            <div className="setting">
              {t('Grafika', 'Graphics')}
              <Tabs
                label={t('Grafika', 'Graphics')}
                options={[t('Žema', 'Low'), t('Vidutinė', 'Medium'), t('Aukšta', 'High')]}
                index={s.quality}
                select={(quality) => set({ quality })}
              />
            </div>
            {(['reduced', 'effects'] as const).map((field, i) => (
              <label className="setting" key={field}>
                {toggles[i]}
                <input
                  type="checkbox"
                  checked={s[field]}
                  onChange={(e) => set({ [field]: e.target.checked })}
                />
              </label>
            ))}
          </>
        ) : (
          <>
            <h3>
              <Keyboard /> {t('Ritmo klavišai', 'Rhythm keys')}
            </h3>
            <Bindings />
            <div className="setting">
              {t('Natų vėlinimas', 'Note delay')}
              <b>{s.delay} ms</b>
            </div>
            <Slider
              label={t('Natų vėlinimas', 'Note delay')}
              min={-250}
              max={250}
              step={5}
              value={s.delay}
              onChange={(delay) => set({ delay })}
            />
            <p>
              {t(
                'Jei garsą girdi po to, kai nata pasiekia liniją, padidink vėlinimą. Išbandyk treniruotėje.',
                'If the sound comes after a note reaches the line, increase the delay. Test it in practice mode.',
              )}
            </p>
            <button className="textbtn" onClick={() => set({ delay: 0 })}>
              {t('Atkurti 0 ms', 'Reset to 0 ms')}
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

export function Achievements({ player, play }: { player: Player & { stars: number }; play: Replay }) {
  const [page, go] = useState(0)
  const keys = Object.keys(player.earned)
  const count = (category: string) => keys.filter((key) => key.startsWith(category + ':')).length
  const {
    s: { lang: l },
    t,
    p,
  } = useGame()
  const results = Object.entries(p.scores)
  const prizes = [
    [Map, t('Mano kelias', 'My journey'), journey(player).count, route.length],
    [Music, t('Rasos tako melodija', 'Dewdrop melody'), Number(!!player.earned['trail:meadow']), 1],
    [
      Music,
      t('Tako melodijų rinkinys', 'Trail songbook'),
      trailWorlds.filter((w) => player.earned['trail:' + w.id]).length,
      trailWorlds.length,
    ],
    [
      BookOpen,
      t('Pelėdos bičiulis', 'Owl’s friend'),
      keys.filter((k) => k.startsWith('library:story-')).length,
      10,
    ],
    [
      BookOpen,
      t('Pelėdos pasakotojas', 'Owl storyteller'),
      keys.filter((k) => k.startsWith('library:story-')).length,
      storyCount,
    ],
    [
      BookOpen,
      t('Mįslių detektyvas', 'Riddle detective'),
      keys.filter((k) => k.startsWith('library:mystery-')).length,
      18,
    ],
    [Star, t('Slapta tako žvaigždė', 'Hidden trail star'), Number(!!player.earned['trail:star']), 1],
    [
      Headphones,
      t('Smalsi ausis', 'Curious ear'),
      keys.filter((key) => key.startsWith('library:listen-')).length,
      10,
    ],
    [
      Music,
      t('Pirmoji repeticija', 'First rehearsal'),
      keys.filter((key) => key.startsWith('beat:lesson-')).length,
      1,
    ],
    [Map, t('Septynios natos', 'Seven notes'), count('note'), 7],
    [Piano, t('Mano pirmas kūrinys', 'My first piece'), count('composer'), 1],
    [GraduationCap, t('Natų žinovas', 'Note expert'), count('academy'), 6],
    [
      BookOpen,
      t('Smalsus tyrinėtojas', 'Curious explorer'),
      ['library', 'workshop', 'lake'].filter((key) => count(key) > 0).length,
      3,
    ],
    [
      Hammer,
      t('Lyros meistras', 'Master luthier'),
      keys.filter((key) => key.startsWith('workshop:order-')).length,
      4,
    ],
    [
      MoonStar,
      t('Ežero vedlys', 'Lake navigator'),
      keys.filter((key) => key.startsWith('lake:crossing-')).length,
      3,
    ],
    [Mic, t('Kalėdų solistas', 'Christmas soloist'), count('karaoke'), 6],
    [Mic, t('Visa dainų knyga', 'Entire songbook'), count('karaoke'), carols.length],
    [Tent, t('Šeimos čempionas', 'Family champion'), count('family'), 7],
    [House, t('Namų taurė', 'Cottage trophy'), player.stars, 30],
    [Music, t('Pirmas koncertas', 'First concert'), p.concerts.length, 1],
    [Headphones, t('Instrumentų tyrinėtojas', 'Instrument explorer'), p.heard.length, 27],
    [Ear, t('Auksinė klausa', 'Golden ear'), p.quiz, 5],
    [Star, t('Ritmo meistras', 'Rhythm master'), Math.max(0, ...results.map(([, r]) => r.combo)), 25],
    [Award, t('Aukso medalis', 'Gold medal'), results.filter(([, r]) => r.medal === 3).length, 1],
    [Sparkles, t('Pasaulinis turas', 'World tour'), p.concerts.length, songs.length],
  ] as const
  return (
    <Modal title={t('Pasiekimai', 'Achievements')}>
      <Tabs
        options={[t('Rekordai', 'Records'), t('Ženkleliai', 'Badges')]}
        index={page}
        select={go}
        label={t('Skiltis', 'Section')}
      />
      {page === 0 ? (
        <RecordBoard play={play} />
      ) : (
        <div className="achievements" style={{ marginTop: 16 }}>
          {prizes.map(([Symbol, title, n, goal]) => (
            <div key={title} className={n >= goal ? 'won' : ''}>
              <Symbol />
              {title}
              <b>{n >= goal ? <Check /> : n + ' / ' + goal}</b>
            </div>
          ))}
        </div>
      )}
      {page === 0 && (
        <div className="medal-list">
          <h3>
            <Trophy size={20} /> {t('Ritmo rekordai', 'Rhythm records')}
          </h3>
          {!results.length && (
            <p>
              {t(
                'Užbaik ritmo kūrinį ir čia pamatysi savo rekordą.',
                'Finish a rhythm song to see your personal best here.',
              )}
            </p>
          )}
          {results.map(([key, r]) => {
            const [song, id, diff, version] = key.split(':')
            return (
              <div className="setting" key={key}>
                <div>
                  {songs.find((x) => x.id === song)?.title[l]}
                  <p>
                    {instruments[+id]?.name[l]} · {levels[+diff]?.[l]}
                    {Number(version) !== chartVersion && t(' · Ankstesnė versija', ' · Earlier version')}
                  </p>
                </div>
                <div>
                  {r.score} · {r.accuracy.toFixed(1)}%<p>{medals[r.medal][l]}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Modal>
  )
}

export function Help({ academy = false }: { academy?: boolean }) {
  const { t, open } = useGame()
  if (academy)
    return (
      <Modal title={t('Natų akademija', 'Note Academy')}>
        <div className="help">
          <h3>{t('Nuo ko pradėti?', 'Where do I start?')}</h3>
          <p>
            {t(
              'Natų sode paliesk gėlytę. Išgirsi natą ir jos pavadinimą, pamatysi vietą penklinėje ir fortepijono klavišą. Baltus klavišus nuo DO iki SI taip pat gali groti klavišais A, S, D, F, G, H, J.',
              'Tap a flower in the garden to hear a note and its name. Find it on the staff and the piano. A, S, D, F, G, H and J also play the white keys from DO to TI.',
            )}
          </p>
          <h3>{t('Klausa ir penklinė', 'Listening and reading')}</h3>
          <p>
            {t(
              'Veikloje „Kas skamba?“ išgirsi paslėptą natą. Pakartok ją arba palygink su DO. Pas pelytę perskaityk natą ir surask klavišą. Jei nori padainuoti ar pagroti tikru instrumentu, įjunk mikrofoną. Garsas lieka tavo įrenginyje. Gaudant drugelį galima išjungti laikmatį.',
              'In What’s Playing? listen to the mystery note. Replay it or compare it with DO. At Mouse’s Piano read the note and find the key. To sing or play a real instrument, turn on the microphone. Audio stays on this device. You can turn off the timer when catching the butterfly.',
            )}
          </p>
          <h3>{t('Melodijos ir žvaigždutės', 'Tunes and stars')}</h3>
          <p>
            {t(
              'Atkartok trumpas melodijas iš atminties. Mažajame koncerte pasirink „Mokausi“, kad orkestras tavęs palauktų. Įvaldęs melodiją išbandyk „Koncertą“. Žvaigždutės už geriausią kiekvieno lygio rezultatą atrakina naujus instrumentus, sukneles ir vietoves.',
              'Repeat short tunes from memory. In Little Concert choose Practice to make the orchestra wait for you. Once you know the tune, try Concert. Stars from your best score in each level unlock instruments, dresses and scenery.',
            )}
          </p>
          <small>
            {t(
              'Balsai susintetinti su „Reginute“ ir „Kokoro“.',
              'Voices synthesised with Reginutė and Kokoro.',
            )}{' '}
            <a href={asset('/music/CREDITS.txt')} target="_blank" rel="noreferrer">
              {t('Muzika', 'Music')}
            </a>{' '}
            ·{' '}
            <a href={asset('/voices/CREDITS.txt')} target="_blank" rel="noreferrer">
              {t('Balsai', 'Voices')}
            </a>{' '}
            ·{' '}
            <a href={asset('/NOTICES.txt')} target="_blank" rel="noreferrer">
              {t('Licencijos', 'Licenses')}
            </a>
          </small>
        </div>
      </Modal>
    )
  return (
    <Modal title={t('Pagalba', 'Help')}>
      <div className="help">
        <h3>{t('Mano kelias', 'My journey')}</h3>
        <p>
          {t(
            'Spausk „Paaiškink“ ir išgirsi, ką daryti. Pabaigus užduotį tavęs lauks kitas žingsnis. Paliesk „Mano kelias“, jei nori pats išsirinkti užduotį. Skiltyje „Vienam“ rasi žaidimus, pamokas, kūrybą ir sceną.',
            'Tap Explain to hear what to do. Finish one step to see the next. Tap My journey to pick any step. Open Solo to play, learn, create or perform.',
          )}
        </p>
        <h3>{t('Rekordai', 'Records')}</h3>
        <p>
          {t(
            'Spausk „Pasiekimai“. Prie žaidimo matysi savo geriausią rezultatą ir datą. Paliesk žaidimo pavadinimą, kad vėl pabandytum.',
            'Open Awards to see your personal records and dates. Tap a game to try again.',
          )}
        </p>
        <h3>{t('Rasos takas', 'Dewdrop trail')}</h3>
        <p>
          {t(
            'Pelytė bėga pati. Paliesk ekraną arba spausk rodyklę aukštyn, kad peršoktum akmenį. Pradedi su trimis gyvybėmis. Širdelė grąžina vieną gyvybę. Nuo penkto lygio prabėk po varpeliais. Kiekvienoje iš aštuonių vietų tavęs laukia nauja melodija namams.',
            'Mouse runs on her own. Tap the screen or press Up to jump over stones. You start with three lives. A heart gives one back. From level five, run under bells. Each of the eight places has a new tune for your home.',
          )}
        </p>
        <h3>{t('Istorijos', 'Stories')}</h3>
        <p>
          {t(
            'Pasirink Pelėdos istoriją. Pažiūrėk, kaip keičiasi scena, įsiklausyk į muziką ir paliesk atsakymą. Atverk visas istorijas ir rask nebaigtas pasakas ar atradimus.',
            'Choose an owl story. Watch the scene change, listen to the music, and tap your answer. Open All stories to find unfinished tales or discoveries.',
          )}
        </p>
        <p>
          {t(
            'Po istorija spausk „Diriguok šį kūrinį“. Liesk delną lėčiau ir greičiau, palygink fleitą su arfa. Skiltyje „Kūriniai“ rask naujų melodijų.',
            'Choose Conduct this piece below a story. Tap the hand slower or faster and compare flute and harp. Find more tunes in the Music tab.',
          )}
        </p>
        <h3>{t('Žemėlapis', 'Map')}</h3>
        <p>
          {t(
            'Paliesk pastatą arba spausk „Visos vietos“. Telefone žemėlapį brauk į šonus. Rask septynias auksines natas ir išgirsi slaptą melodiją. Jei užstrigai, spausk „Paslėptos natos“. Saulės arba mėnulio mygtuku keisk metų laiką ir orą.',
            'Tap a building or choose All places. On a phone, swipe sideways to explore. Find seven golden notes to hear the secret tune. Tap Hidden notes for a clue. Use the sun or moon to change the season and weather.',
          )}
        </p>
        <h3>{t('Muzikantai ir namai', 'Musicians and homes')}</h3>
        <p>
          {t(
            'Pradžioje paliesk savo portretą. Naujam žaidėjui spausk pliusą. Vardas nebūtinas. Pieštuku keisk vardą arba portretą. Kiekvienas turi savo kūrinius, rekordus ir namus šioje naršyklėje.',
            'Tap your portrait at the start. Use the plus for a new player and the pencil to edit a name or picture. A name is optional. Your music, records and home stay in this browser.',
          )}
        </p>
        <p>
          {t(
            'Namie paliesk draugą. Duok jam vardą, parink aprangą ir instrumentą. Spausk pliusą ir pakviesk dar vieną. Kartu gali groti iki aštuonių draugų.',
            'Tap a friend at home. Give them a name, choose clothes and pick an instrument. Tap the plus to invite another friend. Up to eight can play together.',
          )}
        </p>
        <p>
          {t(
            'Spausk „Mano muzika“ ir pasirink arba sukurk dainą. Kol orkestras groja, paliesk draugą, kad jį nutildytum. Paliesk dar kartą ir jis vėl gros! Išdidink vaizdą kampų mygtuku. Mygtukai grįš palietus ekraną.',
            'Choose or write a song in My music. While the orchestra plays, tap a friend to mute a part. Tap again to bring it back. Use Full screen to hide the buttons. Tap the screen to show them.',
          )}
        </p>
        <p>
          {t(
            'Paliesk mikrofoną ir paprašyk suaugusiojo leidimo. Suplok arba paleisk muziką per kolonėlę. Draugai judės tyliai. Mikrofonas veikia tik tavo įrenginyje. Įrašai nesaugomi.',
            'Tap the microphone and ask a grown-up for permission. Clap or play music on a speaker. Friends move silently. The microphone works locally and no recordings are kept.',
          )}
        </p>
        <p>
          {t(
            'Žvaigždutės atrakina naujus daiktus. Spausk fotelį, kad juos sudėliotum. Norint perkelti profilį, jo lange reikia spausti „Kopija“, o kitame įrenginyje – „Įkelti“. Bus sukurtas atskiras profilis.',
            'Stars unlock new items. Tap the armchair to arrange them. Choose Export in your profile and Import on the other device. You will get a separate profile.',
          )}
        </p>
        <h3>{t('Kompozitoriaus studija', 'Composer’s Studio')}</h3>
        <p>
          {t(
            'Grok klavišais ir klausykis savo melodijos su pritarimu. Pasirink kitą partiją, kad pridėtum antrą balsą. Išsaugotą kūrinį rasi savo namuose. Atsisiųsk garso įrašą (WAV), natas (PDF) ar MIDI failą.',
            'Play the keys to hear your own melody with backing. Choose another part to add a second voice. Saved pieces appear in your home. Download a recording (WAV), sheet music (PDF) or a MIDI file.',
          )}
        </p>
        <h3>{t('Šeimos žaidimai', 'Family Games')}</h3>
        <p>
          {t(
            'Vienu įrenginiu gali žaisti 2–4 žmonės. Kiekvienam parink profilį arba svečio vietą ir sunkumą. Duete grokite kartu, melodijų dvikovoje žaiskite paeiliui. Žvaigždutes išsaugo tik profiliai.',
            'Two to four people can play on one device. Choose a profile or guest slot and a level for each player. Play together in the duet or take turns in the melody duel. Only profiles keep stars.',
          )}
        </p>
        <p>
          {t(
            '„Ritmo aide“ atkartok ritmą, sukeisk garsus arba pradėk nuo galo. Pauzes palik tuščias. Jei sunku, klausykis lėčiau. „Ritmo mūšyje“ sukurk ritmą langeliuose arba mušk jį klavišais A ir D. Kitas žaidėjas jį atkartoja, pakeičia ir perduoda toliau. Pasirink ∞, jei norite žaisti be ratų limito.',
            'In Rhythm Echo, copy a beat, swap the sounds or play it backwards. Leave rests blank. Try a slower replay if needed. In Rhythm Battle, build a beat on the grid or tap it with A and D. The next player echoes it, changes it and passes it on. Choose ∞ to play as many rounds as you like.',
          )}
        </p>
        <p>
          {t(
            '„Šeimos duete“ pradėkite neskubėdami. Kai visi pagrosite paryškintas natas, pamatysite kitas. Vėliau įjunkite „Pagal tempą“, keiskitės partijomis ir pasiklausykite savo atlikimo.',
            'Start Family Duet at your own pace. Play the highlighted notes together to advance. Then try playing in time, switch parts and listen to your performance.',
          )}
        </p>
        <h3>{t('Lapino dirbtuvės', 'Fox’s Workshop')}</h3>
        <p>
          {t(
            'Pasirink užsakymą. Paklausyk trijų stygų ir įverk tinkamą. Stumdydamas atramą keisk skambančios stygos ilgį. Kuo ji trumpesnė, tuo garsas aukštesnis. Suderinęs lyrą pagrok melodiją liesdamas stygas arba klavišais A, S, D ir F.',
            'Choose an order. Listen to three strings and fit the right one. Move the bridge to change the vibrating length. A shorter string gives a higher note. Tune the lyre, then play the tune by touching the strings or pressing A, S, D and F.',
          )}
        </p>
        <h3>{t('Mėnulio ežeras', 'Moon Lake')}</h3>
        <p>
          {t(
            'Padėk kiškiui nuplaukti iki mėnulio. Spausk „Klausytis“ ir pasirink, kaip kinta garsų aukštis. Kiekvienas teisingas atsakymas įžiebia vieną iš keturių žvaigždžių. Pradėk nuo „Srovės“. Jei nori ramiai klausytis muzikos, pasirink „Poilsis“.',
            'Help the rabbit reach the moon. Tap Listen and choose how the pitch changes. Each correct answer lights one of four stars. Start with Current. Choose Relax to unwind with music and waves.',
          )}
        </p>
        <h3>{t('Magiškasis orkestras', 'Magical Orchestra')}</h3>
        <p>
          {t(
            'Pasirink kūrinį ir eik į sceną. Kol koncertas neprasidėjo, spustelėk muzikantą, kad išgirstum jo istoriją. Grojant spustelėk jį, kad nutildytum partiją, išgirstum solo arba atvertum pristatymą.',
            'Choose a song and go to the stage. Before the concert, click a musician to meet them. During the performance, click to mute, solo or open the introduction.',
          )}
        </p>
        <p>
          {t(
            'Garso pulte reguliuok instrumentų šeimas. Kamerą suk vilkdamas pele, artink ratuku.',
            'Adjust instrument families in the mixer. Drag to orbit and scroll to zoom.',
          )}
        </p>
        <h3>{t('Ritmo nuotykis', 'Rhythm Adventure')}</h3>
        <p>
          {t(
            'Pirmiausia pasirink vieną takelį ir pažiūrėk pavyzdį. Liesk skritulį arba spausk A. Visus kūrinius rasi po pratimais. Kai nata pasieks liniją, spausk jos klavišą. Sujungtas natas grok kartu, ilgas laikyk iki galo. Tarpas arba Esc pristabdo žaidimą.',
            'Start with one lane and watch the demo. Touch the circle or press A. Find full songs below the exercises. Press a note’s key as it reaches the line. Play linked notes together and hold long ones to the end. Space or Esc pauses the game.',
          )}
        </p>
        <p>
          {t(
            'Natos juda vis greičiau, o muzikos tempas nesikeičia. Praleidus natą, tavo instrumentas tyli iki kito pataikymo. Orkestras groja toliau.',
            'Notes move faster as you play. The orchestra keeps its tempo. If you miss a note, your instrument stays silent until the next hit.',
          )}
        </p>
        <p>
          {t(
            'Tikslus paspaudimas vertas 100 taškų, geras – 70. Surink 10, 25 ar 50 iš eilės ir taškai daugės 2, 3 ar 4 kartus. Medaliai už tikslumą: 60 % bronza, 80 % sidabras, 95 % auksas.',
            'A perfect hit earns 100 points and a good one earns 70. Streaks of 10, 25 and 50 earn ×2, ×3 and ×4. Reach 60% accuracy for bronze, 80% for silver or 95% for gold.',
          )}
        </p>
        <h3>{t('Natų akademija', 'Note Academy')}</h3>
        <p>
          {t(
            'Pradėk nuo Natų sodo. Klausos užduotyje gali išgirsti DO ir palyginti garsus. Fortepijonu grok liečiant klavišus arba kompiuterio klaviatūra. Jei nori padainuoti ar pagroti tikru instrumentu, pelytės pamokoje įjunk mikrofoną. Garsas lieka tavo įrenginyje.',
            'Start in the Note Garden. Listen to a reference DO in ear training. Play by touch or with the computer keyboard. To sing or play a real instrument, turn on the microphone in the mouse’s lesson. Sound stays on this device.',
          )}
        </p>
        <h3>{t('Šokių studija', 'Dance Studio')}</h3>
        <p>
          {t(
            'Stebėk baleriną ir paliesk mygtuką į ritmą. Skiltyje „Kurk“ sudėliok šokį, pasirink muziką ir pakviesk šeimą. 3D spektaklyje spausk „Mokytis judesio“, kad iš arčiau pamatytum, kaip šoka pagrindinė balerina. Skiltyje „Judesiai“ gali sulėtinti šokį, pasukti pelytę šonu ir slankikliu sustabdyti judesį bet kurioje vietoje. Spėlionėje atpažink devynis baleto judesius.',
            'Watch the dancer and tap along. Choose Create to plan your routine, pick a song and invite the family. During the 3D show, choose “Learn this move” for a close-up of the lead dancer. In Moves, slow down, switch to a side view or drag the slider to pause at any point. Test yourself on all nine ballet moves in the quiz.',
          )}
        </p>
        <h3>{t('Kalėdinė karaokė', 'Christmas Karaoke')}</h3>
        <p>
          {t(
            'Pasirink dainą ir žodžių kalbą. Dainuok, kai skiemenys nusidažo auksu. Vėžliuko mygtukas sulėtina dainą, o rodyklės su vienetu kartoja eilutę. Jei melodiją jau moki, išjunk ją ir palik tik pritarimą. Mikrofono nereikia.',
            'Choose a song and a lyrics language. Sing as the syllables turn gold. Tap the turtle to slow down or the arrows marked 1 to repeat a line. When you know the tune, switch the melody off to sing with the backing alone. No microphone needed.',
          )}
        </p>
        <button className="btn" onClick={() => open('quiz')}>
          <Ear />
          {t('Klausos iššūkis', 'Listening challenge')}
        </button>
        <small>
          {t(
            'Lietuvišką balsą sukūrė „Reginutė“, anglišką – „Kokoro“. Abu balsai sintezuoti dirbtiniu intelektu.',
            'AI-generated voices by Reginutė in Lithuanian and Kokoro in English.',
          )}{' '}
          <a href={asset('/music/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Muzika', 'Music credits')}
          </a>{' '}
          ·{' '}
          <a href={asset('/recordings/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Atlikėjai', 'Recordings')}
          </a>{' '}
          ·{' '}
          <a href={asset('/voices/CREDITS.txt')} target="_blank" rel="noreferrer">
            {t('Balsai', 'Voice credits')}
          </a>{' '}
          ·{' '}
          <a href={asset('/NOTICES.txt')} target="_blank" rel="noreferrer">
            {t('Licencijos', 'Licenses')}
          </a>
        </small>
      </div>
    </Modal>
  )
}
