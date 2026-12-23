import { createContext, useContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { io } from 'socket.io-client'
export const SocketIOContext = createContext({ socket: null })
export function SocketIOContextProvider({ children }) {
  // null on the server (SSR) and on the first browser render. The socket only
  // exists after the effect below has run, and effects never run during SSR.
  const [socket, setSocket] = useState(null)
  useEffect(() => {
    // Same fallback as the GraphQL URL: the Socket.IO server shares the
    // backend's origin, which we can read from VITE_BACKEND_URL.
    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (import.meta.env.VITE_BACKEND_URL &&
        new URL(import.meta.env.VITE_BACKEND_URL).origin)
    const newSocket = io(socketUrl)
    newSocket.on('connect', () => {
      console.log('connected to socket.io as', newSocket.id)
    })
    newSocket.on('connect_error', (err) => {
      console.error('socket.io connect error:', err.message)
    })
    setSocket(newSocket)
    // Runs when the provider unmounts (and between StrictMode's double render).
    return () => {
      newSocket.disconnect()
    }
  }, [])
  return (
    <SocketIOContext.Provider value={{ socket }}>
      {children}
    </SocketIOContext.Provider>
  )
}
SocketIOContextProvider.propTypes = {
  children: PropTypes.element.isRequired,
}
export function useSocket() {
  const { socket } = useContext(SocketIOContext)
  return socket
}
