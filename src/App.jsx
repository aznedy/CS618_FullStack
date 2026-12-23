import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PropTypes from 'prop-types'
import { AuthContextProvider } from './contexts/AuthContext.jsx'
import { SocketIOContextProvider } from './contexts/SocketIOContext.jsx'
import { HelmetProvider } from 'react-helmet-async'
import { ApolloProvider } from '@apollo/client/react/index.js'
import { ApolloClient, InMemoryCache } from '@apollo/client/core/index.js'

const queryClient = new QueryClient()

export function App({ children }) {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ApolloProvider client={apolloClient}>
          <AuthContextProvider>
            <SocketIOContextProvider>{children}</SocketIOContextProvider>
          </AuthContextProvider>
        </ApolloProvider>
      </QueryClientProvider>
    </HelmetProvider>
  )
}

// Use VITE_GRAPHQL_URL when it is set (local .env). The production image only
// gets VITE_BACKEND_URL (https://<backend>/api/v1), so fall back to the
// backend's /graphql on the same origin.
const graphqlUrl =
  import.meta.env.VITE_GRAPHQL_URL ||
  (import.meta.env.VITE_BACKEND_URL &&
    new URL('/graphql', import.meta.env.VITE_BACKEND_URL).href)

const apolloClient = new ApolloClient({
  uri: graphqlUrl,
  cache: new InMemoryCache(),
})

App.propTypes = {
  children: PropTypes.element.isRequired,
}
