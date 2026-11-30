import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
<<<<<<< HEAD
import App from './App.jsx'
=======

import App from './App.jsx'
import PWAUpdatePrompt from './components/PWAUpdatePrompt.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
>>>>>>> 37e1eabc769c4978f1fe1ae9d881592b0ecbc313
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
<<<<<<< HEAD
      <App />
=======
      <AuthProvider>
        <App />
        <PWAUpdatePrompt />
      </AuthProvider>
>>>>>>> 37e1eabc769c4978f1fe1ae9d881592b0ecbc313
    </BrowserRouter>
  </StrictMode>,
)
