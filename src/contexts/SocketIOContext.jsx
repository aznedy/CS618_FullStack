import { createContext, useState, useContext, useEffect } from 'react'
import { io } from 'socket.io-client'
import PropTypes from 'prop-types'

import { useAuth } from './AuthContext.jsx'

export const SocketIOContext = createContext({
  socket: null,
  status: 'waiting',
  error: null,
})

export const SocketIOContextProvider = ({ children }) => {
  const [socket, setSocket] = useState(null)
  const [status, setStatus] = useState('waiting')
  const [error, setError] = useState(null)

  const [token] = useAuth()

  // Runs in the browser, on user action, and on page load / token change.
  useEffect(() => {
    if (!token) return

    const socket = io(
      import.meta.env.VITE_SOCKET_HOST ?? import.meta.env.VITE_SOCKET_URL,
      {
        query: window.location.search.substring(1),
        auth: { token },
      },
    )

    socket.on('connect', () => {
      setStatus('connected')
      setError(null)
    })
    socket.on('connect_error', (err) => {
      setStatus('error')
      setError(err)
    })
    socket.on('disconnect', () => setStatus('disconnected'))

    setSocket(socket)

    // close the old connection on logout
    return () => {
      socket.disconnect()
      setSocket(null)
      setStatus('waiting')
      setError(null)
    }
  }, [token])

  return (
    <SocketIOContext.Provider value={{ socket, status, error }}>
      {children}
    </SocketIOContext.Provider>
  )
}

SocketIOContextProvider.propTypes = {
  children: PropTypes.element.isRequired,
}

export function useSocket() {
  return useContext(SocketIOContext)
}
