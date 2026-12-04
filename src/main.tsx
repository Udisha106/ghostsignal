import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ContactsProvider } from './context/ContactsProvider'
import { IdentityProvider } from './context/IdentityProvider'
import { MessagesProvider } from './context/MessagesProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <IdentityProvider>
        <ContactsProvider>
          <MessagesProvider>
            <App />
          </MessagesProvider>
        </ContactsProvider>
      </IdentityProvider>
    </BrowserRouter>
  </StrictMode>,
)