import { useState } from 'react'
import { Link } from 'react-router-dom'
import slug from 'slug'
import { useMutation as useGraphQLMutation } from '@apollo/client/react/index.js'
import {
  CREATE_POST,
  GET_POSTS,
  GET_POSTS_BY_AUTHOR,
} from '../api/graphql/posts.js'
import { useAuth } from '../contexts/AuthContext.jsx'
import { PostForm } from './PostForm.jsx'

export function CreatePost() {
  const [token] = useAuth()
  // Changing the key remounts PostForm, which resets it to empty.
  const [formKey, setFormKey] = useState(0)

  const [createPost, { loading, data, error }] = useGraphQLMutation(
    CREATE_POST,
    {
      context: { headers: { Authorization: `Bearer ${token}` } },
      refetchQueries: [GET_POSTS, GET_POSTS_BY_AUTHOR],
      onCompleted: () => setFormKey((key) => key + 1),
    },
  )

  if (!token) return <div>Please log in to create new recipes.</div>

  const created = data?.createPost

  return (
    <div>
      <h2>Add a recipe</h2>
      <PostForm
        key={formKey}
        idPrefix='create'
        submitLabel='Create'
        pendingLabel='Creating...'
        isPending={loading}
        onSubmit={(post) => createPost({ variables: post })}
      />
      {created && (
        <div>
          Recipe created successfully!{' '}
          <Link to={`/posts/${created.id}/${slug(created.title)}`}>
            View recipe
          </Link>
        </div>
      )}
      {error && <div className='form-error'>{error.message}</div>}
    </div>
  )
}
