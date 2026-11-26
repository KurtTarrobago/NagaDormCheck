import { useEffect, useRef, useState } from 'react'
import { Building2, ChevronLeft, MessageCircle, Search, Send } from 'lucide-react'
import { useMessages } from '../../context/MessagesContext'

const QUICK_REPLIES = [
  'Yes, a bed is available.',
  'You may visit from 9 AM to 5 PM.',
  'I’ll send the details shortly.',
]

const last = (c) => c.messages[c.messages.length - 1]
const sameDay = (a, b) => a.toDateString() === b.toDateString()

function timeOf(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}

function listTime(iso) {
  const d = new Date(iso)
  return sameDay(d, new Date())
    ? timeOf(iso)
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function dayLabel(iso) {
  const d = new Date(iso)
  return sameDay(d, new Date())
    ? 'Today'
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function Avatar({ name, className = 'h-10 w-10 text-xs' }) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-white ${className}`}
    >
      {initials}
    </div>
  )
}

export default function Messages() {
  const { conversations, sendMessage, markRead } = useMessages()

  const sorted = [...conversations].sort(
    (a, b) => new Date(last(b).at) - new Date(last(a).at)
  )

  const [activeId, setActiveId] = useState(sorted[0]?.id ?? null)
  const [showChat, setShowChat] = useState(false)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const threadRef = useRef(null)
  const inputRef = useRef(null)

  const active = conversations.find((c) => c.id === activeId) ?? null
  const messageCount = active ? active.messages.length : 0

  useEffect(() => {
    if (activeId !== null) markRead(activeId)
  }, [activeId, conversations])

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [activeId, messageCount, showChat])

  const term = search.trim().toLowerCase()
  const visible = sorted.filter((c) => {
    if (!term) return true
    return `${c.name} ${c.property} ${last(c).text}`.toLowerCase().includes(term)
  })

  function openChat(id) {
    setActiveId(id)
    setShowChat(true)
    setDraft('')
  }

  function handleSend(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text || !active) return
    sendMessage(active.id, text)
    setDraft('')
  }

  function useQuickReply(text) {
    setDraft(text)
    inputRef.current?.focus()
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] min-h-[480px] max-w-6xl overflow-hidden rounded-2xl bg-white shadow-sm">
      {/* Chat list */}
      <section
        className={`w-full flex-col border-r border-slate-100 md:flex md:w-80 md:shrink-0 ${
          showChat ? 'hidden' : 'flex'
        }`}
      >
        <div className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase text-brand">Messages</p>
              <h1 className="text-xl font-bold text-slate-900">Chats</h1>
            </div>
            <div
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-brand"
            >
              <MessageCircle size={15} />
            </div>
          </div>

          <div className="relative mt-3">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats"
              aria-label="Search chats"
              className="w-full rounded-full bg-slate-100 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-brand"
            />
          </div>
        </div>

        <ul className="flex-1 overflow-y-auto px-2 pb-2">
          {visible.length === 0 && (
            <li className="px-3 py-6 text-center text-xs text-slate-500">No chats found.</li>
          )}
          {visible.map((c) => {
            const lastMessage = last(c)
            const isActive = c.id === activeId
            const unread = c.unread > 0
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => openChat(c.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${
                    isActive ? 'bg-brand-light' : 'hover:bg-slate-50'
                  }`}
                >
                  <Avatar name={c.name} className="h-11 w-11 text-sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={`truncate text-xs text-slate-900 ${
                          unread ? 'font-bold' : 'font-semibold'
                        }`}
                      >
                        {c.name}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {listTime(lastMessage.at)}
                      </span>
                    </div>
                    <p className="truncate text-[10px] text-brand">{c.property}</p>
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={`truncate text-[11px] ${
                          unread ? 'font-bold text-slate-900' : 'text-slate-500'
                        }`}
                      >
                        {lastMessage.from === 'me' ? 'You: ' : ''}
                        {lastMessage.text}
                      </p>
                      {unread && (
                        <span className="flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-brand px-1 text-[9px] font-semibold text-white">
                          {c.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Conversation */}
      <section
        className={`min-w-0 flex-1 flex-col md:flex ${showChat ? 'flex' : 'hidden'}`}
      >
        {!active ? (
          <div className="flex flex-1 items-center justify-center text-xs text-slate-500">
            Select a chat to start messaging.
          </div>
        ) : (
          <>
            <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => setShowChat(false)}
                aria-label="Back to chats"
                className="text-slate-600 md:hidden"
              >
                <ChevronLeft size={20} />
              </button>
              <Avatar name={active.name} className="h-10 w-10 text-sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">{active.name}</p>
                <p className="truncate text-[11px] text-slate-500">
                  {active.role} · {active.property}
                </p>
              </div>
            </header>

            <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50 px-4 py-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-navy text-white">
                <Building2 size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">{active.property}</p>
                <p className="text-[10px] text-slate-500">
                  ₱{active.price.toLocaleString()}/month · {active.bedsOpen} beds open
                </p>
              </div>
              {active.approved && (
                <span className="shrink-0 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                  LGU approved
                </span>
              )}
            </div>

            <div ref={threadRef} className="flex-1 overflow-y-auto px-4 py-4">
              {active.messages.map((m, index) => {
                const prev = active.messages[index - 1]
                const next = active.messages[index + 1]
                const mine = m.from === 'me'
                const newDay = !prev || !sameDay(new Date(prev.at), new Date(m.at))
                const startsGroup = newDay || prev.from !== m.from
                const endsGroup =
                  !next ||
                  next.from !== m.from ||
                  !sameDay(new Date(next.at), new Date(m.at))

                return (
                  <div key={m.id}>
                    {newDay && (
                      <p className="my-3 text-center text-[10px] text-slate-400">
                        {dayLabel(m.at)}
                      </p>
                    )}
                    <div
                      className={`flex items-end gap-2 ${mine ? 'justify-end' : ''} ${
                        startsGroup && !newDay ? 'mt-3' : 'mt-0.5'
                      }`}
                    >
                      {!mine && (
                        <div className="w-6 shrink-0">
                          {endsGroup && (
                            <Avatar name={active.name} className="h-6 w-6 text-[9px]" />
                          )}
                        </div>
                      )}
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2 ${
                          mine ? 'bg-brand text-white' : 'bg-slate-100 text-slate-900'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words text-xs">{m.text}</p>
                        <p
                          className={`mt-0.5 text-[9px] ${
                            mine ? 'text-white/70' : 'text-slate-400'
                          }`}
                        >
                          {timeOf(m.at)}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="border-t border-slate-100">
              <div className="flex gap-2 overflow-x-auto px-4 pt-3">
                {QUICK_REPLIES.map((reply) => (
                  <button
                    key={reply}
                    type="button"
                    onClick={() => useQuickReply(reply)}
                    className="shrink-0 rounded-full bg-brand-light px-3 py-1.5 text-[11px] font-medium text-brand hover:bg-blue-100"
                  >
                    {reply}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSend} className="flex items-center gap-2 p-4">
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Aa"
                  aria-label="Type a message"
                  autoComplete="off"
                  className="flex-1 rounded-full bg-slate-100 px-4 py-2.5 text-xs text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-brand"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          </>
        )}
      </section>
    </div>
  )
}