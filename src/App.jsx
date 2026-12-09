import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { AuthContextProvider } from './contexts/AuthContext.jsx'
import { HelmetProvider } from 'react-helmet-async'
// import { ApolloProvider } from '@apollo/client/react/index.js'
// import { ApolloClient, InMemoryCache } from '@apollo/client/core/index.js'
// import { io } from 'socket.io-client'
import { SocketIOContextProvider } from './contexts/SocketIOContext.jsx'
// import { Chat } from './components/Chat.jsx'

const queryClient = new QueryClient()

export function App({ children }) {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <SocketIOContextProvider>
          <AuthContextProvider>{children}</AuthContextProvider>
        </SocketIOContextProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}

/* // SOCKET.IO TESTING
const socket = io(import.meta.env.VITE_SOCKET_HOST, {
  query: window.location.search.substring(1),
  auth: {
    token: window.localStorage.getItem('token'),
  }
})

socket.on('connect', () => {
  console.log('Connected to server via socket.io', socket.id)
})

socket.on('connect_error', (err) => {
  console.error('socket.io connect error:', err)
})

socket.on('connect', async () => {
  console.log('Connected to socket.io as ', socket.id)
  socket.emit('chat message', 'Hello from the client!')
  const userInfo = await socket.emitWithAck('user.info', socket.id)
  console.log('user info', userInfo)
})

socket.on('chat.message', (msg) => {
  console.log(`${msg.username}: ${msg.message}`)
})



const apolloClient = new ApolloClient({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  cache: new InMemoryCache(),
})

*/

App.propTypes = {
  children: PropTypes.element.isRequired,
}
