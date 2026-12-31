import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/anek-latin'
import '@fontsource-variable/anek-telugu'
import '@fontsource-variable/anek-kannada'
import '@fontsource-variable/anek-tamil'
import '@fontsource-variable/anek-devanagari'
import './styles/global.css'
import { I18nProvider } from './i18n'
import App from './App'
createRoot(document.getElementById('root')!).render(
  <StrictMode><BrowserRouter><I18nProvider><App /></I18nProvider></BrowserRouter></StrictMode>,
)
