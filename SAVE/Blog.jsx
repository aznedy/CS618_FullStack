import { useState } from 'react'
// import { useQuery } from '@tanstack/react-query'
import { jwtDecode } from 'jwt-decode'
import { PostList } from '../components/PostList.jsx'
import { CreatePost } from '../components/CreatePost.jsx'
import { PostFilter } from '../components/PostFilter.jsx'
import { PostSorting } from '../components/PostSorting.jsx'
import { Header } from '../components/Header.jsx'
// import { getPosts } from '../api/posts.js'
// import { getUserInfo } from '../api/users.js'
import { useAuth } from '../contexts/AuthContext.jsx'
import { Helmet } from 'react-helmet-async'
import { useQuery as useGraphQLQuery } from '@apollo/client/react/index.js'
import { GET_POSTS, GET_POSTS_BY_AUTHOR } from '../api/graphql/posts.js'
import { GET_USER_BY_ID } from '../api/graphql/users.js'
import { TopPosts } from '../components/TopPosts.jsx'

export function Blog() {
  const [token] = useAuth()
  const [author, setAuthor] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [sortOrder, setSortOrder] = useState('descending')

  const postsQuery = useGraphQLQuery(author ? GET_POSTS_BY_AUTHOR : GET_POSTS, {
    variables: { author, options: { sortBy, sortOrder } },
    fetchPolicy: 'cache-and-network',
  })

  const posts = postsQuery.data?.postsByAuthor ?? postsQuery.data?.posts ?? []

  /*  const postsQuery = useQuery({
    queryKey: ['posts', { author, sortBy, sortOrder }],
    queryFn: () => getPosts({ author, sortBy, sortOrder }),
  })

  const posts = postsQuery.data ?? [] */

  // Same query key as the User component, so this reuses its cached result.
  const userId = token ? jwtDecode(token).sub : null
  const userInfoQuery = useGraphQLQuery(GET_USER_BY_ID, {
    variables: { id: userId },
    skip: !userId,
  })
  const myUsername = userInfoQuery.data?.userById?.username

  return (
    <div>
      <Helmet>
        <title>McDuck Recipes Blog!</title>
        <meta name='description' content='A blog for sharing recipes.' />
      </Helmet>
      <Header />
      <h1>Welcome to the McDuck Recipes Blog!</h1>
      <hr />
      <CreatePost />
      <hr />
      <TopPosts />
      <hr />
      Filter by:
      <PostFilter
        field='author'
        value={author}
        onChange={(value) => setAuthor(value)}
      />
      {myUsername && (
        <p>
          <button
            type='button'
            className='button-secondary'
            onClick={() => setAuthor(author === myUsername ? '' : myUsername)}
          >
            {author === myUsername ? 'Show all recipes' : 'Show my recipes'}
          </button>
        </p>
      )}
      <PostSorting
        fields={['createdAt', 'updatedAt', 'likeCount']}
        value={sortBy}
        onChange={(value) => setSortBy(value)}
        orderValue={sortOrder}
        onOrderChange={(orderValue) => setSortOrder(orderValue)}
      />
      <hr />
      <PostList posts={posts} />
    </div>
  )
}
