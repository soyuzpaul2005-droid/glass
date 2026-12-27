# Glass

React components made of real glass, for the web.

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset=".github/images/header-still.webp">
    <img src=".github/images/header.webp" width="100%" alt="A round glass lens glides over the headline 'Components made of glass' and bends the letters under it.">
  </picture>
</p>

Glass is a library of 39 components and 60 icons. A WebGL shader follows a ray of light for every pixel, so text and shapes behind a component bend at its edges as they do behind a real lens. Touch one and it rings. Underneath are ordinary buttons, inputs and links, with keyboard support and names for screen readers.

- **Components:** 12 free and 27 Pro, written in TypeScript
- **Needs:** React 19 and Tailwind CSS 4, and no other packages
- **Size:** about 12 kB of gzipped JavaScript for a button and the glass engine, about 38 kB for everything
- **Browsers:** tested in Chrome, Safari and Firefox

[Components](#components) · [Getting started](#getting-started) · [Icons](#icons) · [Sound](#sound) · [How it works](#how-it-works) · [Make your own](#make-your-own) · [Accessibility](#accessibility) · [Browsers and servers](#browsers-and-servers)

## Components

### Free

<img src=".github/images/free.webp" width="100%" alt="The twelve free components: button, input, switch, checkbox, radio, slider, tabs, stepper, tooltip, progress, spinner and tags.">

### Some of Pro

<img src=".github/images/pro.webp" width="100%" alt="Nine Pro components: calendar, dial, clock, sidebar, dialog, chart, compare, rating and menu.">

### Full list

Each name links to its source, where the props are listed near the top.

| | Free | Pro |
| :-- | :-- | :-- |
| **Forms** | [Button](src/glass/Button.tsx), [Input](src/glass/Input.tsx), [Switch](src/glass/Switch.tsx), [Checkbox](src/glass/Checkbox.tsx), [Radio](src/glass/Radio.tsx), [Slider](src/glass/Slider.tsx), [Stepper](src/glass/Stepper.tsx) | [Select](src/glass/pro/Select.tsx), [Range](src/glass/pro/Range.tsx), [Dial](src/glass/pro/Dial.tsx), [Rating](src/glass/pro/Rating.tsx), [Calendar](src/glass/pro/Calendar.tsx), [Code input](src/glass/pro/Code.tsx), [Upload](src/glass/pro/Upload.tsx) |
| **Navigation** | [Tabs](src/glass/Tabs.tsx) | [Navigation](src/glass/pro/Nav.tsx), [Sidebar](src/glass/pro/Sidebar.tsx), [Command menu](src/glass/pro/Command.tsx), [Menu](src/glass/pro/Menu.tsx), [Toolbar](src/glass/pro/Toolbar.tsx), [Pagination](src/glass/pro/Pagination.tsx), [Dock](src/glass/pro/Dock.tsx) |
| **Feedback** | [Tooltip](src/glass/Tooltip.tsx), [Progress](src/glass/Progress.tsx), [Spinner](src/glass/Spinner.tsx) | [Dialog](src/glass/pro/Dialog.tsx), [Toasts](src/glass/pro/Toasts.tsx) |
| **Content and data** | [Tags](src/glass/Tags.tsx) | [Table](src/glass/pro/Table.tsx), [Chart](src/glass/pro/Chart.tsx), [Accordion](src/glass/pro/Accordion.tsx), [Avatars](src/glass/pro/Avatars.tsx), [Clock](src/glass/pro/Clock.tsx), [Compare](src/glass/pro/Compare.tsx), [Magnifier](src/glass/pro/Magnifier.tsx), [Marquee](src/glass/pro/Marquee.tsx) |
| **Sound** | | [Player](src/glass/pro/Player.tsx), [Sequencer](src/glass/pro/Sequencer.tsx), [Chimes](src/glass/pro/Chimes.tsx) |

## Getting started

### Use it in your project

You need a React 19 project with [Tailwind CSS 4](https://tailwindcss.com/docs/installation).

1. Copy the `src/glass` folder into your project. This command does it for you:

   ```sh
   npx giget@latest gh:soyuzpaul2005-droid/glass/src/glass src/glass
   ```

2. Add the two colours the components use to your main CSS file. Glass looks best on light grey, where its highlights can be brighter than the page around it:

   ```css
   @import 'tailwindcss';

   @theme {
     --color-ink: #0a0a0a;
     --color-muted: #595959;
   }

   body {
     background: #e4e4e4;
   }
   ```

3. Use the components like any others:

   ```tsx
   import { useState } from 'react'
   import { GlassButton } from './glass/Button'
   import { GlassSlider } from './glass/Slider'

   export default function App() {
     const [volume, setVolume] = useState(62)

     return (
       <main className="mx-auto grid max-w-xs justify-items-center gap-8 py-24">
         <GlassSlider label="Volume" value={volume} onChange={setVolume} />
         <GlassButton onClick={() => setVolume(0)}>Mute</GlassButton>
       </main>
     )
   }
   ```

Every component takes a `className`, and a size you set there wins over the default: `<GlassButton className="h-14 px-8 text-lg">` is a larger button.

### Put something behind the glass

Wrap part of a page in `GlassSurface`, and the glass inside it bends what is there: text marked with `data-ink`, and anything you draw on a canvas in the `paint` prop. The text stays real HTML, and the glass follows when it changes.

```tsx
import { GlassSurface } from './glass/glass'
import { GlassPane } from './glass/Pane'

export function Headline() {
  return (
    <GlassSurface className="grid h-96 place-items-center overflow-hidden">
      <h1 data-ink className="text-8xl font-medium">
        Drag me
      </h1>
      <GlassPane label="Sheet of glass" width={280} height={180} radius={48} />
    </GlassSurface>
  )
}
```

### See every component working

The landing page in this repository has all of them on one page. It needs Node.js 24 or newer.

```sh
git clone https://github.com/soyuzpaul2005-droid/glass.git
cd glass
npm install
npm run dev
```

Then open http://localhost:3000. The "Copy command" and "Buy" buttons on the page aren't connected yet, so copy components with the command above.

## Icons

<img src=".github/images/icons.webp" width="100%" alt="All 60 icons in clear glass over black ink, with a large flask next to them and four small flat versions of it.">

The icons were drawn for this library. Each one is clear glass over black ink, and has a flat version for small sizes and for use inside other glass.

```tsx
import { GlassIcon, Icon } from './glass/Icon'

<GlassIcon name="flask" size={96} label="Experiments" />
<Icon name="flask" className="size-5" />
```

The flat version takes the colour of the text around it. Set the CSS variable `--icon-soft` to change its grey part.

## Sound

Glass makes five sounds: `tick`, `tap`, `clink`, `thud` and `ring`. They are worked out in code from the overtones of struck glass, so there are no audio files to load.

Sound is on by default. Browsers keep a page silent until the visitor's first click or key press. Give people a way to turn it off, and their choice is remembered for the next visit:

```tsx
import { useSound } from './glass/sound'
import { GlassSwitch } from './glass/Switch'

export function SoundSwitch() {
  const [on, setOn] = useSound()
  return <GlassSwitch label="Sound" checked={on} onChange={(event) => setOn(event.target.checked)} />
}
```

Your own components can ring too, with `play('ring', { pitch: 0.75, force: 0.8 })` from the same file.

## How it works

<img src=".github/images/rays.webp" width="100%" alt="A slab of glass seen from the side, above the page. Rays from the eye go straight through its flat middle and bend inwards at its curved edges. Numbers from 1 to 5 mark the steps described below.">

You look straight down at a piece of glass that lies just above the page. For every pixel, the shader follows one ray:

1. It bends as it enters the curved top, by Snell's law.
2. It crosses the glass.
3. It bends again as it leaves the flat back.
4. It lands on the page and takes the colour it finds there.
5. At the very rim, a ray meets the back too steeply to get out. It stays inside and shows the room around the glass instead, which is why the edge of real glass looks dark.

Shadows, reflections and the bright patch where an edge gathers light come from the same shader. Icons work the same way, with their height worked out from an SVG path.

All glass on a page shares one WebGL context, however many components there are. Nothing is drawn while nothing moves, and glass far from the screen gives its memory back. On an Apple M5, the landing page with all 39 components scrolls at 60 frames a second at 1440 × 900 on a 2x screen, with a few dropped frames. Slower machines haven't been measured.

## Make your own

`useGlass` returns a canvas. Render it first inside a positioned element marked `data-glass`, and describe the glass in `frame`. Springs listed in `follows` redraw it while they move. This card rises when you point at it:

```tsx
import { useState, type ReactNode } from 'react'
import { useGlass } from './glass/glass'
import { useSpring } from './glass/spring'

export function GlassCard({ children }: { children: ReactNode }) {
  const [over, setOver] = useState(false)
  const lift = useSpring(over ? 1 : 0)

  const canvas = useGlass({
    follows: [lift],
    frame: ({ width, height }) => ({
      shapes: [{ x: width / 2, y: height / 2, width, height, radius: 32, bevel: 20, rise: 24 }],
      material: { gap: 10 + lift.value * 20 },
    }),
  })

  return (
    <div
      data-glass
      className="relative p-8"
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
    >
      {canvas}
      <div className="relative">{children}</div>
    </div>
  )
}
```

A shape has a centre, a size, a corner `radius`, the width of its curved edge (`bevel`) and its height (`rise`), all in CSS pixels. One piece of glass can have up to 16 shapes. These are the properties of the material:

| Property | Default | What it does |
| :-- | :-- | :-- |
| `gap` | `14` | Distance between the glass and the page. More distance bends more. |
| `ior` | `1.5` | How strongly the material bends light. Water is 1.33, window glass 1.52 and diamond 2.42. |
| `frost` | `0` | Blur of a sandblasted surface, in pixels. |
| `merge` | `0` | Distance at which neighbouring shapes start to flow together. |
| `profile` | `2` | Shape of the edge. 2 is round, and higher is flatter on top with a tighter turn. |
| `shadow` | `1` | Strength of the shadow. |

## Accessibility

- Every control is a native element or follows the matching [ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/), and works with a keyboard.
- With `prefers-reduced-motion`, glass moves to its place at once instead of springing there.
- In high contrast modes the glass and its text keep their own colours, so the text stays readable.
- An automated [axe](https://github.com/dequelabs/axe-core) scan of the landing page finds no problems.

## Browsers and servers

Glass is tested in the current engines of Chrome, Safari and Firefox. Tailwind CSS 4 sets the oldest versions that can work: Chrome 111, Safari 16.4 and Firefox 128. Without WebGL 2, components get a plain, flat look and keep working.

Components can be rendered on the server, and draw their glass once the browser takes over. In Next.js, import them from a file marked `'use client'`.

## Working on Glass

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Starts the landing page with live reload |
| `npm run build` | Checks the types and builds the page into `dist` |
| `npm start` | Serves the build |
| `npm run typecheck` | Checks the types only |

Set `PORT` to use another port than 3000, and `HOST` to choose the address the server listens on.

```
src/glass/       the library: free components, icons, sounds and the glass engine
src/glass/pro/   the Pro components
src/site/        the landing page
server/          the Node.js server for development and production
```

## License

[MIT](LICENSE). The landing page is set in [Geist](https://github.com/vercel/geist-font), under the SIL Open Font License.
