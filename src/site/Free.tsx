import { useEffect, useRef, useState } from 'react'
import { GlassButton } from '../glass/Button'
import { GlassCheckbox } from '../glass/Checkbox'
import { Icon } from '../glass/Icon'
import { GlassInput } from '../glass/Input'
import { prefersStill } from '../glass/loop'
import { GlassProgress } from '../glass/Progress'
import { GlassRadio } from '../glass/Radio'
import { GlassSlider } from '../glass/Slider'
import { whenSeen } from '../glass/seen'
import { useSound } from '../glass/sound'
import { GlassSpinner } from '../glass/Spinner'
import { GlassStepper } from '../glass/Stepper'
import { GlassSwitch } from '../glass/Switch'
import { GlassTabs } from '../glass/Tabs'
import { GlassTags } from '../glass/Tags'
import { GlassTooltip } from '../glass/Tooltip'
import { free } from './catalog'
import { Cell } from './Cell'
import { Say } from './numbers'
import { Heading, Tiles } from './Section'

// Each demo keeps its own state, so using one never redraws the others.

function SoundSwitch() {
  const [on, setOn] = useSound()
  return (
    <div className="flex items-center gap-4 font-medium tracking-[-0.015em]">
      <span aria-hidden>Sound</span>
      <GlassSwitch label="Sound on this page" checked={on} onChange={(event) => setOn(event.target.checked)} />
    </div>
  )
}

const methods = ['Blown', 'Cast', 'Pressed'] as const

function Methods() {
  const [method, setMethod] = useState<(typeof methods)[number]>('Blown')
  return <GlassRadio label="How it is made" options={methods} value={method} onChange={setMethod} />
}

function Level() {
  const [level, setLevel] = useState(62)
  return (
    <div className="flex w-full max-w-[250px] items-center gap-5">
      <GlassSlider label="Example slider" value={level} onChange={setLevel} />
      <span aria-hidden className="w-8 text-right font-medium tabular-nums">
        {level}
      </span>
    </div>
  )
}

function Count() {
  const [count, setCount] = useState(3)
  return <GlassStepper label="Count" value={count} onChange={setCount} />
}

const uploads = [6, 14, 31, 38, 52, 60, 77, 84, 96, 100, 100, 100]

function Upload() {
  const host = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(5)
  useEffect(() => {
    if (prefersStill()) return
    let timer = 0
    const stopWatching = whenSeen(host.current!, (seen) => {
      clearInterval(timer)
      if (seen) timer = window.setInterval(() => setStep((now) => (now + 1) % uploads.length), 900)
    })
    return () => {
      stopWatching()
      clearInterval(timer)
    }
  }, [])
  return (
    <div ref={host} className="grid w-full max-w-[240px] gap-4">
      <div className="flex justify-between font-medium tracking-[-0.015em]">
        <span>{uploads[step] === 100 ? 'Uploaded' : 'Uploading'}</span>
        <span className="text-muted tabular-nums">{uploads[step]}%</span>
      </div>
      <GlassProgress label="Example upload" value={uploads[step]} />
    </div>
  )
}

const kinds = ['Clear', 'Frosted', 'Bevelled', 'Tempered']

function Kinds() {
  const [tags, setTags] = useState(kinds)
  return (
    <div className="grid w-full max-w-[250px] justify-items-center gap-4">
      <GlassTags label="Kinds of glass" tags={tags} onRemove={(tag) => setTags((now) => now.filter((other) => other !== tag))} className="min-h-22 justify-center" />
      <button type="button" className={`rounded-md px-2 py-1 text-[15px] text-muted transition-opacity hover:text-ink ${tags.length < kinds.length ? '' : 'invisible opacity-0'}`} onClick={() => setTags(kinds)}>
        Put them back
      </button>
    </div>
  )
}

const steps = [
  { name: 'Melt', content: 'Sand, soda ash and lime turn liquid in a furnace at about 1,500 °C.' },
  { name: 'Shape', content: 'It stays soft for minutes, long enough to blow, press or cast.' },
  { name: 'Cool', content: 'It cools slowly over hours. Cooled too fast, it cracks.' },
].map(({ name, content }) => ({ name, content: <p className="max-w-[26ch] text-center text-[15px] text-muted">{content}</p> }))

export function Free() {
  return (
    <>
      <Heading id="free" title={`${Say(free.length)} are free`}>
        Copy a command, run it in your project, and the source is yours to change.
      </Heading>
      <Tiles label="Free components">
        <Cell id="button" stage="flex-col gap-5">
          <GlassButton>Press me</GlassButton>
          <GlassButton>
            <Icon name="upload" className="size-6" />
            Upload
          </GlassButton>
        </Cell>
        <Cell id="input">
          <GlassInput label="Example input" icon="search" placeholder="Type something" className="max-w-[270px]" />
        </Cell>
        <Cell id="switch">
          <SoundSwitch />
        </Cell>
        <Cell id="checkbox">
          <div className="grid gap-4">
            <GlassCheckbox defaultChecked>Sand</GlassCheckbox>
            <GlassCheckbox defaultChecked>Soda ash</GlassCheckbox>
            <GlassCheckbox>Limestone</GlassCheckbox>
          </div>
        </Cell>
        <Cell id="radio">
          <Methods />
        </Cell>
        <Cell id="slider">
          <Level />
        </Cell>
        <Cell id="tabs">
          <GlassTabs label="How glass is made" tabs={steps} />
        </Cell>
        <Cell id="stepper">
          <Count />
        </Cell>
        <Cell id="tooltip" stage="gap-4 pt-16">
          <GlassTooltip icon="heart" label="Like" />
          <GlassTooltip icon="link" label="Copy link" defaultOpen />
          <GlassTooltip icon="bookmark" label="Save for later" />
        </Cell>
        <Cell id="progress">
          <Upload />
        </Cell>
        <Cell id="spinner">
          <GlassSpinner />
        </Cell>
        <Cell id="tags">
          <Kinds />
        </Cell>
      </Tiles>
    </>
  )
}
