import { gql } from '@apollo/client/core/index.js'

export const POST_FIELDS = gql`
  fragment PostFields on Post {
    id
    title
    contents
    tags
    imageUrl
    ingredients {
      name
      quantity {
        amount
      }
      unit
    }
    likeCount
    updatedAt
    createdAt
    author {
      username
    }
  }
`

export const GET_POSTS = gql`
  ${POST_FIELDS}
  query getPosts($options: PostsOptions) {
    posts(options: $options) {
      ...PostFields
    }
  }
`

export const GET_POSTS_BY_AUTHOR = gql`
  ${POST_FIELDS}
  query getPostsByAuthor($author: String!, $options: PostsOptions) {
    postsByAuthor(username: $author, options: $options) {
      ...PostFields
    }
  }
`

export const CREATE_POST = gql`
  mutation createPost(
    $title: String!
    $contents: String
    $tags: [String!]
    $ingredients: [IngredientInput!]
    $imageUrl: String
  ) {
    createPost(
      title: $title
      contents: $contents
      tags: $tags
      ingredients: $ingredients
      imageUrl: $imageUrl
    ) {
      id
      title
    }
  }
`

export const GET_TOP_POSTS = gql`
  query getTopPosts($limit: Int) {
    topPosts(limit: $limit) {
      id
      title
      likeCount
      author {
        username
      }
    }
  }
`
