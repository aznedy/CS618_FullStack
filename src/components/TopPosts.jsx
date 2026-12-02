import { Link } from 'react-router-dom'
import slug from 'slug'
import { useQuery as useGraphQLQuery } from '@apollo/client/react/index.js'
import { GET_TOP_POSTS } from '../api/graphql/posts.js'

export function TopPosts() {
  const { data } = useGraphQLQuery(GET_TOP_POSTS, {
    variables: { limit: 5 },
    fetchPolicy: 'cache-and-network',
  })
  const topPosts = data?.topPosts ?? []
  if (topPosts.length === 0) return null

  return (
    <section>
      <h2>Top Recipes</h2>
      <ol>
        {topPosts.map((post) => (
          <li key={post.id}>
            <Link to={`/posts/${post.id}/${slug(post.title)}`}>
              {post.title}
            </Link>{' '}
            ({post.likeCount} {post.likeCount === 1 ? 'like' : 'likes'})
          </li>
        ))}
      </ol>
    </section>
  )
}
