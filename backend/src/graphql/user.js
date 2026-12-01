import { getUserInfoById } from '../services/users.js'

export const postSchema = `#graphql
  type Quantity {
    amount: Float
  }

  type Ingredient {
    name: String!
    quantity: Quantity
    unit: String
  }

  type Post {
    id: ID!
    title: String!
    author: User
    contents: String
    tags: [String!]
    ingredients: [Ingredient!]
    imageUrl: String
    createdAt: Float
    updatedAt: Float
  }
`

export const postResolver = {
  Post: {
    author: async (post) => {
      return await getUserInfoById(post.author)
    },
  },
}
