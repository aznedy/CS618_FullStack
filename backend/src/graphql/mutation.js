import { GraphQLError } from 'graphql'
import { createUser, loginUser } from '../services/users.js'
import { createPost } from '../services/posts.js'

export const mutationSchema = `#graphql
  input QuantityInput {
    amount: Float
  }

  input IngredientInput {
    name: String!
    quantity: QuantityInput
    unit: String
  }

  type Mutation {
    signupUser(username: String!, password: String!): User
    loginUser(username: String!, password: String!): String
    createPost(
      title: String!
      contents: String
      tags: [String]
      ingredients: [IngredientInput!]
      imageUrl: String
    ): Post
  }
`

function requireAuth(auth) {
  if (!auth) {
    throw new GraphQLError(
      'You need to be authenticated to perform this action.',
      { extensions: { code: 'UNAUTHORIZED' } },
    )
  }
}

export const mutationResolver = {
  Mutation: {
    signupUser: async (parent, { username, password }) => {
      return await createUser({ username, password })
    },
    loginUser: async (parent, { username, password }) => {
      return await loginUser({ username, password })
    },
    createPost: async (
      parent,
      { title, contents, tags, ingredients, imageUrl },
      { auth },
    ) => {
      requireAuth(auth)
      return await createPost(auth.sub, {
        title,
        contents,
        tags,
        ingredients,
        imageUrl,
      })
    },
  },
}
