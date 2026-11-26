import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { BoarderProvider } from './context/BoarderContext'
import { LandlordProvider } from './context/LandlordContext'
import { MessagesProvider } from './context/MessagesContext'
import { NotificationsProvider } from './context/NotificationsContext'
import { ProfileProvider } from './context/ProfileContext'
import { LguProvider } from './context/LguContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <BoarderProvider>
        <LandlordProvider>
          <MessagesProvider>
            <NotificationsProvider>
              <ProfileProvider>
                <LguProvider>
                  <App />
                </LguProvider>
              </ProfileProvider>
            </NotificationsProvider>
          </MessagesProvider>
        </LandlordProvider>
      </BoarderProvider>
    </BrowserRouter>
  </StrictMode>
)