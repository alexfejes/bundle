// Standard React 19 entry point: mount <App /> into <div id="root">.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
// The app's own layout styles (Button styles come from @repo/ui).
import './app.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
