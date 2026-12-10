import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import slug from 'slug'
import { useSocket } from '../contexts/SocketIOContext.jsx'

const AUTO_HIDE_MS = 10000

export function NewPostToast() {
  const socket = useSocket()
  // Each toast is { id, title } straight from the server's 'post.created' event.
  const [toasts, setToasts] = useState([])

  const dismiss = (id) =>
    setToasts((current) => current.filter((toast) => toast.id !== id))

  useEffect(() => {
    if (!socket) return
    const onPostCreated = ({ id, title }) => {
      setToasts((current) => [
        ...current.filter((toast) => toast.id !== id),
        { id, title },
      ])
      setTimeout(() => dismiss(id), AUTO_HIDE_MS)
    }
    socket.on('post.created', onPostCreated)
    return () => {
      socket.off('post.created', onPostCreated)
    }
  }, [socket])

  if (toasts.length === 0) return null

  return (
    <div className='toast-container' role='status' aria-live='polite'>
      {toasts.map(({ id, title }) => (
        <div className='toast' key={id}>
          <div className='toast__body'>
            <strong>New recipe added!</strong>
            <br />
            <Link
              to={`/posts/${id}/${slug(title)}`}
              onClick={() => dismiss(id)}
            >
              {title}
            </Link>
          </div>
          <button
            type='button'
            className='toast__close button-secondary'
            aria-label='Dismiss notification'
            onClick={() => dismiss(id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
