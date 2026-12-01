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
    likeCount: Int
    createdAt: Float
    updatedAt: Float
  }
`

export const postResolver = {
  Post: {
    // Mongoose documents have an id getter, aggregation results only have _id.
    id: (post) => post._id.toString(),
    likeCount: (post) => post.likeCount ?? 0,
    author: async (post) => {
      return await getUserInfoById(post.author)
    },
  },
}
