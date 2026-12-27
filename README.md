# Glass

React components made of real glass, for the web.

<p>
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset=".github/images/header-still.webp">
    <img src=".github/images/header.webp" width="100%" alt="A round glass lens glides over the headline 'Components made of glass' and bends the letters under it.">
  </picture>
</p>

Glass is a library of 39 components and 60 icons. A WebGL shader follows a ray of light for every pixel, so text and shapes behind a component bend at its edges as they do behind a real lens. Touch one and it sounds like glass. Underneath are ordinary buttons, inputs and links, with keyboard support and names for screen readers.

- **Components:** 12 free and 27 Pro, written in TypeScript
- **Needs:** React 19 and Tailwind CSS 4, and no other packages
- **Size:** about 14 kB of gzipped JavaScript for a button and the glass engine, about 43 kB for everything
- **Browsers:** Chrome, Safari and Firefox

[Components](#components) · [Getting started](#getting-started) · [Icons](#icons) · [AI assistants](#ai-assistants) · [Sound](#sound) · [How it works](#how-it-works) · [Make your own](#make-your-own) · [Accessibility](#accessibility) · [Browsers and servers](#browsers-and-servers) · [Hosting the website](#hosting-the-website)

## Components

### Free

<img src=".github/images/free.webp" width="100%" alt="The twelve free components: button, input, switch, checkbox, radio, slider, tabs, stepper, tooltip, progress, spinner and tags.">

### Some of Pro

<img src=".github/images/pro.webp" width="100%" alt="Nine Pro components: calendar, dial, clock, command menu, sidebar, menu, compare, rating and toasts.">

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

The components are marked `'use client'`, so they work in Next.js as they are. There, `<GlassButton href="/about" as={Link}>` uses the link of Next.js.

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
        Hello
      </h1>
      <GlassPane label="Sheet of glass" width={280} height={180} radius={48} />
    </GlassSurface>
  )
}
```

### See every component working

The website in this repository shows all of them working. It is a [Next.js](https://nextjs.org) app and needs Node.js 20.9 or newer.

```sh
git clone https://github.com/soyuzpaul2005-droid/glass.git
cd glass
npm install
npm run dev
```

Then open http://localhost:3000. "Copy" next to a free component copies a command that installs it with the [shadcn](https://ui.shadcn.com/docs/cli) command line, together with everything it needs:

```sh
npx shadcn@latest add http://localhost:3000/r/button.json
```

Run it in a project that has a `components.json`. The "Get" buttons for Pro aren't connected to a checkout yet.

## Icons

<img src=".github/images/icons.webp" width="100%" alt="All 60 icons in clear glass over black ink, with a large flask next to them, three smaller ones, and its line version.">

The icons were drawn for this library. Each one is clear glass over black ink. Glass is too fine to read at small sizes, so each has a second version there: one line of even weight, for menus, buttons and use inside other glass.

```tsx
import { GlassIcon, Icon } from './glass/Icon'

<GlassIcon name="flask" size={96} label="Experiments" />
<Icon name="flask" className="size-5" />
```

The line version takes the colour of the text around it.

## AI assistants

The website is also an [MCP](https://modelcontextprotocol.io) server, at `/mcp`. An AI assistant that is connected to it can look through the components, install the free ones and use them correctly. With the website running on your computer, this connects Claude Code:

```sh
claude mcp add --transport http glass http://localhost:3000/mcp
```

Open http://localhost:3000/mcp for Cursor, VS Code and Codex.

| Tool | What it does |
| :-- | :-- |
| `list_components` | Finds components by name or by what they do |
| `get_component` | Gives the install command, an example and the source of a free component, and the price of a Pro one |
| `list_icons` | Finds the names of icons |
| `get_setup` | Explains what a project needs first |

It only reads, keeps nothing and needs no account.

## Sound

Glass makes five sounds:

| Sound | What it is |
| :-- | :-- |
| `tick` | A fingernail on a tumbler |
| `tap` | The same glass, touched lower and softer |
| `clink` | Two glasses touching |
| `thud` | A heavy glass put down on a table |
| `ring` | A glass bar that rings a note, for instruments |

The first four are recordings of real glass being struck. There are five of each, as no two taps are the same, and they play a little faster or slower to suit the size of the glass. They are part of the code, about 26 kB gzipped, and load when someone first moves the mouse or touches the page. `ring` is worked out in code, so instruments are always in tune.

Sound is on by default. Browsers keep a page silent until the visitor's first click or key press, and pointing at a control never makes a sound. Give people a way to turn it off:

```tsx
import { useState } from 'react'
import { isSoundOn, setSound } from './glass/sound'
import { GlassSwitch } from './glass/Switch'

export function SoundSwitch() {
  const [on, setOn] = useState(isSoundOn)
  return (
    <GlassSwitch
      label="Sound"
      checked={on}
      onChange={(event) => {
        setSound(event.target.checked)
        setOn(event.target.checked)
      }}
    />
  )
}
```

The choice lasts until the page is reloaded, so save it yourself if it should be remembered. The player, the sequencer and a chime you click make sound either way.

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

All glass on a page shares one WebGL context, however many components there are. Nothing is drawn while nothing moves, and glass far from the screen gives its memory back. On a laptop with an RTX 3050 and a 144 Hz screen, moving the mouse over the landing page at 1440 × 900 holds 144 frames a second. The first scroll of a first visit can drop a few frames while the browser prepares its graphics.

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
- An automated [axe](https://github.com/dequelabs/axe-core) scan of every page finds no problems.

## Browsers and servers

Glass is made for the current versions of Chrome, Safari and Firefox. Tailwind CSS 4 sets the oldest versions that can work: Chrome 111, Safari 16.4 and Firefox 128. Without WebGL 2, components get a plain, flat look and keep working.

Components can be rendered on the server, and draw their glass once the browser takes over.

## Working on Glass

| Command | What it does |
| :-- | :-- |
| `npm run dev` | Starts the website with live reload |
| `npm run build` | Checks the types and builds the website |
| `npm start` | Serves the build |
| `npm run typecheck` | Checks the types only |
| `npm run preview` | Builds the website and runs it the way Cloudflare does |
| `npm run deploy` | Builds the website and puts it on Cloudflare |

Set `PORT` to use another port than 3000.

```
src/glass/       the library: free components, icons, sounds and the glass engine
src/glass/pro/   the Pro components
src/app/         the pages and addresses of the website
src/site/        what the pages are made of
src/server/      the MCP server, the install files and the sign-ups
```

## Hosting the website

Set `SITE_URL` to the public address when building, for example with the line `SITE_URL=https://example.com` in a file named `.env`. Search engines, link previews and the install commands use it.

### On Cloudflare

The website is ready for [Cloudflare Workers](https://developers.cloudflare.com/workers/), through [OpenNext](https://opennext.js.org/cloudflare). The settings are in [`wrangler.jsonc`](wrangler.jsonc). With Node.js 22.19 or newer, and on Windows preferably in [WSL](https://learn.microsoft.com/windows/wsl/), sign in and publish it:

```bash
npx wrangler login
npm run deploy
```

The first time, this also makes the database that keeps the email addresses sent to `/api/signups`, and shows the free address of the website, `https://glass.<your-account>.workers.dev`. Set `SITE_URL` to that address or to your own domain, then deploy once more.

From then on, Cloudflare can publish every push to `main`. Open the Worker in the [dashboard](https://dash.cloudflare.com), connect this repository under **Settings → Builds** and fill in:

| Setting | Value |
| :-- | :-- |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Build variable | `SITE_URL` with the public address |

By default these builds are not allowed to make a database, so the first deploy has to come from a computer.

To read the email addresses, run `npx wrangler d1 execute DB --remote --command "SELECT * FROM signups"`.

### Anywhere else

Any host that runs Next.js will do. On Vercel `SITE_URL` is set for you. The email addresses go to the file `data/signups.jsonl`, or to the folder in `DATA_DIR`, so they need a host with a disk that keeps its files.

## Made by

<a href="https://github.com/pradhan-not-found"><img src="https://github.com/pradhan-not-found.png?size=96" width="48" alt="Souradeep"></a>
<a href="https://github.com/soyuzpaul2005-droid"><img src="https://github.com/soyuzpaul2005-droid.png?size=96" width="48" alt="Soyuz"></a>

[Souradeep](https://github.com/pradhan-not-found) and [Soyuz](https://github.com/soyuzpaul2005-droid)

## License

[MIT](LICENSE). The website is set in [Geist](https://github.com/vercel/geist-font), under the SIL Open Font License. The glass sounds come from [Impact Sounds](https://kenney.nl/assets/impact-sounds) by Kenney, in the public domain (CC0). The logos of AI clients belong to their owners.
