import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../contexts/AuthContext.jsx'
import { useSocket } from '../contexts/SocketIOContext.jsx'
import { Status } from './Status.jsx'

export function ChatPanel() {
  const [token] = useAuth()
  const { socket } = useSocket()
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const listRef = useRef(null)

  // Listen for chat.message events from the server while this panel is shown.
  useEffect(() => {
    if (!socket) return
    const onMessage = (msg) => setMessages((prev) => [...prev, msg])
    socket.on('chat.message', onMessage)
    return () => socket.off('chat.message', onMessage)
  }, [socket])

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  const handleSubmit = (e) => {
    e.preventDefault() // pressing Enter in the input submits the form
    const text = message.trim()
    if (!text || !socket) return
    socket.emit('chat.message', text)
    setMessage('')
  }

  if (!token) {
    return (
      <section className='chat-panel'>
        <h2>Chat</h2>
        <p>Log in to chat.</p>
      </section>
    )
  }

  return (
    <section className='chat-panel'>
      <h2>Chat</h2>
      <Status />
      <ul className='chat-messages' ref={listRef} aria-label='Chat messages'>
        {messages.length === 0 && (
          <li className='chat-empty'>No messages yet.</li>
        )}
        {messages.map((msg, i) => (
          <li key={i} className='chat-message'>
            <b>{msg.username}:</b> {msg.message}
          </li>
        ))}
      </ul>
      <form className='chat-form' onSubmit={handleSubmit}>
        <input
          type='text'
          aria-label='Chat message'
          placeholder='Type a message and press Enter'
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <input
          type='submit'
          value='Send'
          disabled={!socket || !message.trim()}
        />
      </form>
    </section>
  )
}
