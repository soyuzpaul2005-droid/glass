import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import './index.css'
import { IconsPage } from './site/IconsPage'
import { smoothScroll } from './site/scroll'

smoothScroll()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <IconsPage />
  </StrictMode>,
)
