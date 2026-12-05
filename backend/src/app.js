import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { handleSocket } from './socket.js'

import { postsRoutes } from './routes/posts.js'
import { userRoutes } from './routes/users.js'
import { imageRoutes } from './routes/images.js'
import { eventRoutes } from './routes/events.js'
import { likeRoutes } from './routes/likes.js'
import { optionalAuth } from './middleware/jwt.js'

import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@apollo/server/express4'
import { typeDefs, resolvers } from './graphql/index.js'

const app = express()
app.use(cors())
app.use(bodyParser.json())

const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
  },
})
handleSocket(io)

/*io.on('connection', (socket) => {
  console.log('user connected:', socket.id)

  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id)
  })
}) */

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

export { server as app }

const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
})

// optionalAuth reads "Authorization: Bearer <token>" if there is one and puts
// the decoded token on req.auth. The context function hands it to every
// resolver as the third argument, { auth }.
apolloServer.start().then(() =>
  app.use(
    '/graphql',
    optionalAuth,
    expressMiddleware(apolloServer, {
      context: async ({ req }) => ({ auth: req.auth }),
    }),
  ),
)
