import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'

import { postsRoutes } from './routes/posts.js'
import { userRoutes } from './routes/users.js'
import { imageRoutes } from './routes/images.js'
import { eventRoutes } from './routes/events.js'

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

app.get('/', (req, res) => {
  res.send(
    'Fitter, happier, more productive<br>Comfortable, not drinking too much<br>Regular exercise at the gym three days a week<br>',
  )
})

export { app }

const apolloServer = new ApolloServer({
  typeDefs,
  resolvers,
})

apolloServer
  .start()
  .then(() => app.use('/graphql', expressMiddleware(apolloServer)))
