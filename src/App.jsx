import { useState } from 'react'
import Home from './pages/Home.jsx'
import LandingPage from './pages/LandingPage.jsx'
import Creator from './pages/Creator.jsx'
import { THEMES } from './data/themes.js'
import { DEMO_EVENTS } from './data/demoEvents.js'

export default function App() {
  const [view, setView] = useState('home') // 'home' | 'landing' | 'create'
  const [themeId, setThemeId] = useState('mariage')
  const [customEvent, setCustomEvent] = useState(null)

  const theme = THEMES[themeId] || THEMES.mariage
  const event = customEvent && customEvent.themeId === themeId
    ? customEvent
    : (DEMO_EVENTS[themeId] || DEMO_EVENTS.mariage)

  const openTheme = (id) => {
    setThemeId(id)
    setCustomEvent(null)
    setView('landing')
    window.scrollTo(0, 0)
  }

  const changeTheme = (id) => {
    setThemeId(id)
    setCustomEvent(null)
    window.scrollTo(0, 0)
  }

  const publish = (ev) => {
    setCustomEvent(ev)
    setThemeId(ev.themeId)
    setView('landing')
    window.scrollTo(0, 0)
  }

  if (view === 'create') {
    return <Creator onBack={() => setView('home')} onPublish={publish} />
  }
  if (view === 'landing') {
    return (
      <LandingPage
        event={event}
        theme={theme}
        onThemeChange={changeTheme}
        onHome={() => setView('home')}
        onCreate={() => setView('create')}
      />
    )
  }
  return <Home onOpenTheme={openTheme} onCreate={() => setView('create')} />
}
