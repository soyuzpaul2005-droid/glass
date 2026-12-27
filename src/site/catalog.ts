/** What is for sale. Names, counts and prices live only here. */
export const free = [
  { id: 'button', name: 'Button' },
  { id: 'input', name: 'Input' },
  { id: 'switch', name: 'Switch' },
  { id: 'checkbox', name: 'Checkbox' },
  { id: 'radio', name: 'Radio' },
  { id: 'slider', name: 'Slider' },
  { id: 'tabs', name: 'Tabs' },
  { id: 'stepper', name: 'Stepper' },
  { id: 'tooltip', name: 'Tooltip' },
  { id: 'progress', name: 'Progress' },
  { id: 'spinner', name: 'Spinner' },
  { id: 'tags', name: 'Tags' },
] as const

export const pro = [
  { id: 'command', name: 'Command menu' },
  { id: 'nav', name: 'Navigation' },
  { id: 'select', name: 'Select' },
  { id: 'menu', name: 'Menu' },
  { id: 'toasts', name: 'Toasts' },
  { id: 'rating', name: 'Rating' },
  { id: 'calendar', name: 'Calendar' },
  { id: 'table', name: 'Table' },
  { id: 'accordion', name: 'Accordion' },
  { id: 'dialog', name: 'Dialog' },
  { id: 'toolbar', name: 'Toolbar' },
  { id: 'pagination', name: 'Pagination' },
  { id: 'marquee', name: 'Marquee' },
  { id: 'code', name: 'Code input' },
  { id: 'sidebar', name: 'Sidebar' },
  { id: 'avatars', name: 'Avatars' },
  { id: 'chart', name: 'Chart' },
  { id: 'compare', name: 'Compare' },
  { id: 'dial', name: 'Dial' },
  { id: 'range', name: 'Range' },
  { id: 'dock', name: 'Dock' },
  { id: 'magnifier', name: 'Magnifier' },
  { id: 'clock', name: 'Clock' },
  { id: 'upload', name: 'Upload' },
  { id: 'player', name: 'Player' },
  { id: 'sequencer', name: 'Sequencer' },
  { id: 'chimes', name: 'Chimes' },
] as const

export const iconSet = { id: 'icons', name: 'Icon set' } as const

/** In US dollars, paid once. */
export const prices = { one: 9, all: 49 }

export type FreeId = (typeof free)[number]['id']
export type ProId = (typeof pro)[number]['id'] | typeof iconSet.id
export const nameOf = (id: FreeId | ProId) => [...free, ...pro, iconSet].find((item) => item.id === id)!.name
