import { createContext, useContext, useEffect, useState } from 'react'
import { BOARDER_CONVERSATIONS } from '../data/boarderConversations'

const BoarderMessagesContext = createContext(null)
const KEY = 'ndc_boarder_conversations'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : BOARDER_CONVERSATIONS
  } catch {
    return BOARDER_CONVERSATIONS
  }
}

export function BoarderMessagesProvider({ children }) {
  const [conversations, setConversations] = useState(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(conversations))
    } catch {
      // storage unavailable, keep working in memory
    }
  }, [conversations])

  // TODO: replace with a Laravel API call once the backend is ready
  function sendMessage(id, text) {
    const message = { id: Date.now(), from: 'me', text, at: new Date().toISOString() }
    setConversations((list) =>
      list.map((c) => (c.id === id ? { ...c, messages: [...c.messages, message] } : c))
    )
  }

  function markRead(id) {
    setConversations((list) =>
      list.some((c) => c.id === id && c.unread > 0)
        ? list.map((c) => (c.id === id ? { ...c, unread: 0 } : c))
        : list
    )
  }

  const unreadTotal = conversations.reduce((sum, c) => sum + c.unread, 0)

  return (
    <BoarderMessagesContext.Provider
      value={{ conversations, sendMessage, markRead, unreadTotal }}
    >
      {children}
    </BoarderMessagesContext.Provider>
  )
}

export function useBoarderMessages() {
  return useContext(BoarderMessagesContext)
}