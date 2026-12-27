import { Icon } from '../glass/Icon'
import { play, useSound } from '../glass/sound'
import { cn } from '../glass/util'

export function SoundToggle() {
  const [on, setOn] = useSound()
  return (
    <button
      type="button"
      aria-label="Sound"
      aria-pressed={on}
      title={on ? 'Turn sound off' : 'Turn sound on'}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-[max(1rem,env(safe-area-inset-left))] z-50 grid size-11 place-items-center rounded-full bg-white shadow-[0_2px_14px_rgb(0_0_0/0.1)] sm:right-[max(1rem,env(safe-area-inset-right))] sm:left-auto"
      onClick={() => {
        setOn(!on)
        play('clink', { force: 0.45 })
      }}
    >
      <Icon name="volume" className="size-6" />
      <svg viewBox="0 0 24 24" aria-hidden className={cn('absolute size-6 transition-opacity', on && 'opacity-0')}>
        <path d="M4 4 20 20" stroke="white" strokeWidth="5" />
        <path d="M4 4 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  )
}
