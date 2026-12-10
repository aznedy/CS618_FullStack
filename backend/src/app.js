import { createServer } from 'node:http'
import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import { Server } from 'socket.io'

import { postsRoutes } from './routes/posts.js'
import { userRoutes } from './routes/users.js'
import { imageRoutes } from './routes/images.js'
import { eventRoutes } from './routes/events.js'
import { likeRoutes } from './routes/likes.js'
import { optionalAuth } from './middleware/jwt.js'
import { handleSocket } from './socket.js'

import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@apollo/server/express4'
import { typeDefs, resolvers } from './graphql/index.js'

const app = express()
app.use(cors())
app.use(bodyParser.json())

postsRoutes(app)
userRoutes(app)
imageRoutes(app)
eventRoutes(app)
likeRoutes(app)

app.get('/', (req, res) => {
  res.send(
    'Fitter, happier, more productive<br>Comfortable, not drinking too much<br>Regular exercise at the gym three days a week<br>',
  )
})

const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
  },
})
handleSocket(io)

// index.js does `import { app }` and `app.listen(PORT)`, express & socket.io share a port
export { server as app }

const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
})

// optionalAuth reads token if there is one and puts the user in req.auth, otherwise it does nothing
apolloServer.start().then(() =>
  app.use(
    '/graphql',
    optionalAuth,
    expressMiddleware(apolloServer, {
      context: async ({ req }) => ({ auth: req.auth }),
    }),
  ),
)
