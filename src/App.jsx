import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { AuthContextProvider } from './contexts/AuthContext.jsx'
import { HelmetProvider } from 'react-helmet-async'
import { ApolloProvider } from '@apollo/client/react/index.js'
import { ApolloClient, InMemoryCache } from '@apollo/client/core/index.js'
import { io } from 'socket.io-client'

const queryClient = new QueryClient()

export function App({ children }) {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={apolloClient}>
          <AuthContextProvider>{children}</AuthContextProvider>
        </ApolloProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}

const socket = io(import.meta.env.VITE_SOCKET_URL)

socket.on('connect', () => {
  console.log('Connected to server via socket.io', socket.id)
})

socket.on('connect_error', (err) => {
  console.error('socket.io connect error:', err)
})

const apolloClient = new ApolloClient({
  uri: import.meta.env.VITE_GRAPHQL_URL,
  cache: new InMemoryCache(),
})

App.propTypes = {
  children: PropTypes.element.isRequired,
}
