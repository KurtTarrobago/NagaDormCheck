import ChatPanel from '../../components/ChatPanel'
import { useBoarderMessages } from '../../context/BoarderMessagesContext'

const QUICK_REPLIES = [
  'Is a bed still available?',
  'Can I visit tomorrow?',
  'What are the house rules?',
]

export default function BoarderMessages() {
  const { conversations, sendMessage, markRead } = useBoarderMessages()

  return (
    <ChatPanel
      conversations={conversations}
      sendMessage={sendMessage}
      markRead={markRead}
      quickReplies={QUICK_REPLIES}
    />
  )
}