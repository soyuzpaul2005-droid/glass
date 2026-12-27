import { useEffect, useRef, useState } from 'react'
import { GlassButton } from '../glass/Button'
import type { IconName } from '../glass/icons'
import { GlassAccordion } from '../glass/pro/Accordion'
import { GlassAvatars } from '../glass/pro/Avatars'
import { GlassCalendar } from '../glass/pro/Calendar'
import { GlassChart } from '../glass/pro/Chart'
import { GlassChimes } from '../glass/pro/Chimes'
import { GlassClock } from '../glass/pro/Clock'
import { GlassCode } from '../glass/pro/Code'
import { GlassCommand } from '../glass/pro/Command'
import { GlassCompare } from '../glass/pro/Compare'
import { GlassDial } from '../glass/pro/Dial'
import { GlassDialog } from '../glass/pro/Dialog'
import { GlassDock } from '../glass/pro/Dock'
import { GlassMagnifier } from '../glass/pro/Magnifier'
import { GlassMarquee } from '../glass/pro/Marquee'
import { GlassMenu } from '../glass/pro/Menu'
import { GlassNav, type NavItem } from '../glass/pro/Nav'
import { GlassPagination } from '../glass/pro/Pagination'
import { GlassPlayer } from '../glass/pro/Player'
import { GlassRange } from '../glass/pro/Range'
import { GlassRating } from '../glass/pro/Rating'
import { GlassSelect } from '../glass/pro/Select'
import { GlassSequencer } from '../glass/pro/Sequencer'
import { GlassSidebar, type SidebarItem } from '../glass/pro/Sidebar'
import { GlassTable } from '../glass/pro/Table'
import { GlassToasts, type Toast } from '../glass/pro/Toasts'
import { GlassToolbar } from '../glass/pro/Toolbar'
import { GlassUpload } from '../glass/pro/Upload'
import { whenSeen } from '../glass/seen'
import { cn } from '../glass/util'
import { prices } from './catalog'
import { Cell } from './Cell'
import { glideTo } from './scroll'
import { Heading, Tiles } from './Section'
import { skyline } from './skyline'
import { recordGymnopedie } from './tune'

// Each demo keeps its own state, so using one never redraws the others.

const goTo = (id: string) => () => glideTo(id)

function Commands() {
  return (
    <GlassCommand
      label="Commands for this page"
      commands={[
        { name: 'Browse icons', icon: 'sparkle', run: () => window.location.assign('/icons') },
        { name: 'View pricing', icon: 'card', run: () => window.location.assign('/pricing') },
        { name: 'Free components', icon: 'gift', run: goTo('free') },
        { name: 'Calendar', icon: 'calendar', run: goTo('calendar') },
        { name: 'Table', icon: 'database', run: goTo('table') },
        { name: 'Chart', icon: 'chart', run: goTo('chart') },
        { name: 'Music player', icon: 'music', run: goTo('player') },
        { name: 'Back to top', icon: 'home', run: goTo('top') },
      ]}
    />
  )
}

const menuBar: NavItem[] = [
  {
    name: 'Forms',
    links: [
      { name: 'Input', hint: 'Ripples as you type', icon: 'pencil', href: '#input' },
      { name: 'Calendar', hint: 'A range in one piece', icon: 'calendar', href: '#calendar' },
      { name: 'Select', hint: 'Unrolls where it is', icon: 'layers', href: '#select' },
      { name: 'Rating', hint: 'One to five stars', icon: 'star', href: '#rating' },
      { name: 'Slider', hint: 'A drop on a line', icon: 'sliders', href: '#slider' },
      { name: 'Checkbox', hint: 'A bead on every tick', icon: 'check', href: '#checkbox' },
    ],
  },
  {
    name: 'Data',
    links: [
      { name: 'Table', hint: 'Sorts under glass', icon: 'database', href: '#table' },
      { name: 'Chart', hint: 'Ink in glass tubes', icon: 'chart', href: '#chart' },
      { name: 'Compare', hint: 'Slide a rod across', icon: 'image', href: '#compare' },
      { name: 'Progress', hint: 'A tube that fills up', icon: 'flask', href: '#progress' },
    ],
  },
  {
    name: 'Media',
    links: [
      { name: 'Player', hint: 'A lens on the waveform', icon: 'play', href: '#player' },
      { name: 'Chimes', hint: 'Seven hanging bars', icon: 'bell', href: '#chimes' },
      { name: 'Sequencer', hint: 'Drops that play', icon: 'music', href: '#sequencer' },
    ],
  },
  { name: 'Pricing', href: '/pricing' },
]

const sheets = ['3 mm', '4 mm', '6 mm', '10 mm'] as const

function Sheets() {
  const [sheet, setSheet] = useState<(typeof sheets)[number]>('4 mm')
  return <GlassSelect className="max-w-[200px]" label="Thickness" options={sheets} value={sheet} onChange={setSheet} />
}

const messages: { text: string; icon: IconName }[] = [
  { text: 'Invite sent', icon: 'send' },
  { text: 'File uploaded', icon: 'upload' },
  { text: 'Moved to trash', icon: 'trash' },
  { text: 'Link copied', icon: 'link' },
  { text: 'Changes saved', icon: 'check' },
]

function Messages() {
  const [toasts, setToasts] = useState<Toast[]>([
    { id: 1, text: 'Link copied', icon: 'link', stays: true },
    { id: 2, text: 'Changes saved', icon: 'check', stays: true },
  ])
  const last = useRef(2)
  const send = () => {
    const id = ++last.current
    setToasts((now) => [...now.slice(-2), { id, ...messages[id % messages.length] }])
  }
  return (
    <>
      <GlassToasts className="h-40 w-full" toasts={toasts} onDismiss={(id) => setToasts((now) => now.filter((toast) => toast.id !== id))} />
      <GlassButton onClick={send}>Send one</GlassButton>
    </>
  )
}

function Stars() {
  const [stars, setStars] = useState(4)
  return (
    <div className="grid justify-items-center gap-4">
      <GlassRating label="Your rating" value={stars} onChange={setStars} />
      <p aria-hidden className="text-[15px] text-muted">
        {stars} out of 5
      </p>
    </div>
  )
}

function Dates() {
  const [range, setRange] = useState(() => {
    const now = new Date()
    const at = (day: number) => new Date(now.getFullYear(), now.getMonth(), day)
    return { from: at(9), to: at(18) }
  })
  return <GlassCalendar label="Example dates" value={range} onChange={setRange} />
}

// Refractive index and density of the real materials.
const materials = [
  { name: 'Ice', index: 1.31, density: 0.92 },
  { name: 'Water', index: 1.33, density: 1 },
  { name: 'Quartz glass', index: 1.46, density: 2.2 },
  { name: 'Window glass', index: 1.52, density: 2.5 },
  { name: 'Lead crystal', index: 1.56, density: 3 },
  { name: 'Sapphire', index: 1.77, density: 3.98 },
  { name: 'Diamond', index: 2.42, density: 3.51 },
]

const questions = [
  { title: 'Is it a picture of glass?', content: 'No. Every pixel follows its own ray of light, live, in WebGL.' },
  { title: 'What if WebGL is off?', content: 'You get a plain, flat look, and everything still works.' },
  { title: 'What does it need?', content: 'React and Tailwind. No other packages.' },
]

const ghost = 'h-11 rounded-full px-5 text-[15px] font-medium transition-colors'

function Confirm() {
  const [open, setOpen] = useState(true)
  return (
    <>
      <div className="flex flex-col items-start gap-5">
        <p data-ink className="text-[26px] leading-[1.12] font-medium tracking-[-0.04em] text-[#8a8a8a]">
          Glass remembers how it was cooled. Heat it, let it rest, and the strain inside fades away. Rush it and it will tell you later, all at once.
        </p>
      </div>
      <button type="button" className="absolute inset-0 grid place-items-center" onClick={() => setOpen(true)}>
        <span className={cn(ghost, 'grid place-items-center bg-ink text-white')}>Open it again</span>
      </button>
      <GlassDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete this page?"
        actions={
          <>
            <button type="button" className={cn(ghost, 'hover:bg-black/8')} onClick={() => setOpen(false)}>
              Keep it
            </button>
            <button type="button" className={cn(ghost, 'bg-ink text-white hover:bg-[#333]')} onClick={() => setOpen(false)}>
              Delete
            </button>
          </>
        }
      >
        You can get it back for 30 days.
      </GlassDialog>
    </>
  )
}

const tools = [
  { id: 'bold', label: 'Bold', glyph: <span className="font-extrabold">B</span> },
  { id: 'italic', label: 'Italic', glyph: <span className="font-serif text-xl italic">I</span> },
  { id: 'underline', label: 'Underline', glyph: <span className="underline underline-offset-3">U</span> },
  { id: 'strike', label: 'Strikethrough', glyph: <span className="line-through">S</span> },
  { id: 'big', label: 'Large text', glyph: <span className="text-xl">Aa</span> },
]

function Format() {
  const [on, setOn] = useState(['bold', 'italic'])
  const has = (id: string) => on.includes(id)
  return (
    <div className="grid justify-items-center gap-7">
      <p
        className={cn('flex h-16 items-center tracking-[-0.04em] transition-[font-size,font-weight] duration-200', has('big') ? 'text-6xl' : 'text-[40px]', has('bold') ? 'font-bold' : 'font-normal')}
        style={{ fontStyle: has('italic') ? 'italic' : undefined, textDecorationLine: [has('underline') && 'underline', has('strike') && 'line-through'].filter(Boolean).join(' ') || undefined, textDecorationThickness: 3 }}
      >
        Glass
      </p>
      <GlassToolbar label="Text style" tools={tools} value={on} onChange={setOn} />
    </div>
  )
}

function Pages() {
  const [page, setPage] = useState(2)
  return <GlassPagination count={12} page={page} onChange={setPage} />
}

function SignIn() {
  const [code, setCode] = useState('407')
  return (
    <div className="grid w-full justify-items-center gap-6">
      <GlassCode label="Example code, six digits" value={code} onChange={setCode} />
      <div className="flex h-8 items-center text-[15px] text-muted">
        {code.length < 6 ? (
          'Type or paste six digits.'
        ) : (
          <button type="button" className="rounded-md px-2 py-1 hover:text-ink" onClick={() => setCode('')}>
            Try another one
          </button>
        )}
      </div>
    </div>
  )
}

const pages: SidebarItem[] = [
  { id: 'home', name: 'Home', icon: 'home' },
  { id: 'projects', name: 'Projects', icon: 'folder' },
  { id: 'messages', name: 'Messages', icon: 'chat', count: 3 },
  { id: 'calendar', name: 'Calendar', icon: 'calendar' },
  { id: 'settings', name: 'Settings', icon: 'settings' },
]

function Places() {
  const [page, setPage] = useState('projects')
  return <GlassSidebar label="Example sidebar" items={pages} value={page} onChange={setPage} />
}

// They worked out how glass bends light, or how to make it better.
const people = ['Willebrord Snell', 'Isaac Newton', 'Christiaan Huygens', 'Augustin Fresnel', 'Joseph Fraunhofer', 'Carl Zeiss', 'Ernst Abbe', 'Otto Schott'].map((name) => ({ name }))

function Files() {
  const [files, setFiles] = useState<File[]>([])
  if (!files.length) return <GlassUpload label="Drop files here" hint="or click to choose" onFiles={setFiles} />
  return <GlassUpload label={files.length > 1 ? `${files.length} files` : files[0].name} hint="Nothing leaves this page." onFiles={setFiles} />
}

function Music() {
  const host = useRef<HTMLDivElement>(null)
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    let gone = false
    let made = ''
    // The tune is played on our own glass, into a file, when the player comes near.
    const stopWatching = whenSeen(
      host.current!,
      async (near) => {
        if (!near) return
        stopWatching()
        const file = await recordGymnopedie()
        if (gone) return URL.revokeObjectURL(file)
        made = file
        setSrc(file)
      },
      '800px',
    )
    return () => {
      gone = true
      stopWatching()
      if (made) URL.revokeObjectURL(made)
    }
  }, [])
  return (
    <div ref={host} className="w-full">
      <GlassPlayer src={src} title="Gymnopédie No. 1" artist="Erik Satie, played on glass" />
    </div>
  )
}

// Hours from sunrise to sunset in London on the 15th of each month.
const daylight = [8.3, 10, 11.8, 13.8, 15.6, 16.6, 16.2, 14.7, 12.7, 10.8, 8.9, 7.9].map((value, i) => ({
  name: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  value,
}))

const day = skyline('day')
const night = skyline('night')

function Volume() {
  const [turn, setTurn] = useState(42)
  return <GlassDial label="Example dial" value={turn} onChange={setTurn} />
}

function Budget() {
  const [range, setRange] = useState<[number, number]>([30, 70])
  return (
    <div className="grid w-full max-w-[260px] gap-5">
      <p aria-hidden className="text-center text-2xl font-medium tracking-[-0.035em] tabular-nums">
        ${range[0]} to ${range[1]}
      </p>
      <GlassRange label="Price" value={range} onChange={setRange} />
    </div>
  )
}

const apps = (['folder', 'mail', 'calendar', 'camera', 'music', 'globe', 'settings'] as const).map((icon) => ({
  label: { folder: 'Files', mail: 'Mail', calendar: 'Calendar', camera: 'Camera', music: 'Music', globe: 'Browser', settings: 'Settings' }[icon],
  icon,
}))

const tune = ['....x...', 'x......x', '..x.....', '.....x..', 'x..x..x.']

function Tune() {
  const [beat, setBeat] = useState(tune)
  return <GlassSequencer label="Example sequencer" value={beat} onChange={setBeat} />
}

const options = [
  { label: 'Duplicate', icon: 'layers' },
  { label: 'Share', icon: 'send' },
  { label: 'Archive', icon: 'folder' },
  { label: 'Delete', icon: 'trash' },
] as const

const optics = [
  { title: 'Refraction', text: 'Light travels more slowly through glass than through air. When a beam meets the surface at an angle, one side of it slows down first and the whole beam turns. How far it turns is written as a number: 1.33 for water, about 1.5 for window glass, 2.42 for diamond.' },
  { title: 'Curvature', text: 'A curved surface meets light at a different angle everywhere, so every point bends by a different amount. That is why a straight line looks broken behind the rim of a glass, and why a lens makes small print large enough to read.' },
  { title: 'Reflection', text: 'Light that reaches the far side at too shallow an angle can’t leave the glass at all. It stays inside, and near the edge you see the room instead of the page. This is what gives real glass its dark, defined rim.' },
]

export function Pro() {
  return (
    <>
      <Heading id="pro" title="Pro components">
        ${prices.one} each, or ${prices.all} for all of them with the icon set. Every demo below is live.
      </Heading>
      <Tiles label="Pro components">
        <Cell id="command" className="sm:col-span-2" stage="items-start px-7 pt-8">
          <Commands />
        </Cell>
        <Cell id="select">
          <Sheets />
        </Cell>

        <Cell id="menu">
          <GlassMenu label="Example menu" items={[...options]} defaultOpen />
        </Cell>
        <Cell id="nav" className="sm:col-span-2" stage="min-h-[500px] items-start px-3 pt-8 sm:min-h-[340px] sm:px-7">
          <GlassNav
            label="Example navigation"
            items={menuBar}
            defaultOpen={0}
            action={
              <a href="/pricing" className="hidden h-10 shrink-0 place-items-center rounded-full bg-ink px-5 text-[15px] font-medium text-white outline-offset-2 transition-colors hover:bg-[#333] sm:grid">
                Buy
              </a>
            }
          />
        </Cell>

        <Cell id="calendar" className="sm:col-span-2">
          <Dates />
        </Cell>
        <Cell id="toasts" stage="flex-col gap-5 pt-6">
          <Messages />
        </Cell>

        <Cell id="rating">
          <Stars />
        </Cell>
        <Cell id="table" className="sm:col-span-2" stage="px-4 sm:px-9">
          <GlassTable
            label="How strongly materials bend light"
            columns={[
              { key: 'name', name: 'Material' },
              { key: 'index', name: 'Bends light', digits: 2 },
              { key: 'density', name: 'g/cm³', digits: 2 },
            ]}
            rows={materials}
            materialFor={({ index }) => ({ ior: index })}
          />
        </Cell>

        <Cell id="accordion" stage="items-start px-5">
          <GlassAccordion items={questions} defaultOpen={0} />
        </Cell>
        <Cell id="dialog" stage="items-start">
          <Confirm />
        </Cell>
        <Cell id="toolbar">
          <Format />
        </Cell>

        <Cell id="marquee" className="sm:col-span-2 xl:col-span-3" stage="px-0 pt-14 pb-10">
          <GlassMarquee text="Sand, soda ash, limestone and a very hot furnace." />
        </Cell>

        <Cell id="code" className="sm:col-span-2">
          <SignIn />
        </Cell>
        <Cell id="pagination">
          <Pages />
        </Cell>

        <Cell id="sidebar">
          <Places />
        </Cell>
        <Cell id="chart" className="sm:col-span-2" stage="px-7">
          <GlassChart label="Daylight in London" unit="hours" data={daylight} max={18} marks={[0, 6, 12, 18]} />
        </Cell>

        <Cell id="compare" className="sm:col-span-2" stage="px-7 pt-7">
          <GlassCompare className="h-[300px]" label="Day and night" before={day} after={night} />
        </Cell>
        <Cell id="avatars" stage="pt-16">
          <GlassAvatars label="People who worked with glass" people={people} max={5} size={56} />
        </Cell>

        <Cell id="dial">
          <Volume />
        </Cell>
        <Cell id="dock" className="sm:col-span-2">
          <GlassDock label="Example dock" items={apps} />
        </Cell>

        <Cell id="magnifier" className="sm:col-span-2 xl:col-span-3" stage="items-stretch p-0">
          <GlassMagnifier className="w-full px-6 py-14 sm:px-14 sm:py-20">
            <div className="grid gap-x-16 gap-y-8 text-[13px] leading-[1.75] text-ink sm:grid-cols-3">
              {optics.map(({ title, text }) => (
                <div key={title}>
                  <p className="mb-2 font-medium">{title}</p>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </GlassMagnifier>
        </Cell>

        <Cell id="player" className="sm:col-span-2" stage="px-7">
          <Music />
        </Cell>
        <Cell id="range">
          <Budget />
        </Cell>

        <Cell id="clock">
          <GlassClock label="Your time" />
        </Cell>
        <Cell id="sequencer" className="sm:col-span-2">
          <Tune />
        </Cell>

        <Cell id="chimes" className="sm:col-span-2">
          <GlassChimes label="Example chimes" />
        </Cell>
        <Cell id="upload">
          <Files />
        </Cell>
      </Tiles>
    </>
  )
}
