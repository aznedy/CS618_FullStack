import PropTypes from 'prop-types'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { likePost, unlikePost } from '../api/likes.js'

export function LikeButton({ postId, likeCount = 0, liked = false }) {
  const [token] = useAuth()
  const queryClient = useQueryClient()

  const likeMutation = useMutation({
    mutationFn: () =>
      liked ? unlikePost(token, postId) : likePost(token, postId),
    onSuccess: () => {
      // ViewPost reads the post through TanStack Query, so refetch it.
      // The Apollo lists on the Blog page refetch on their own when you go back.
      queryClient.invalidateQueries({ queryKey: ['post', postId] })
    },
  })

  const countText = `${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`

  if (!token) {
    return (
      <p>
        {countText}. <Link to='/login'>Log in</Link> to like this recipe.
      </p>
    )
  }

  return (
    <p>
      <button
        type='button'
        aria-pressed={liked}
        onClick={() => likeMutation.mutate()}
        disabled={likeMutation.isPending}
      >
        {liked ? 'Unlike' : 'Like'}
      </button>{' '}
      {countText}
      {likeMutation.isError && (
        <span className='form-error'> {likeMutation.error.message}</span>
      )}
    </p>
  )
}

LikeButton.propTypes = {
  postId: PropTypes.string.isRequired,
  likeCount: PropTypes.number,
  liked: PropTypes.bool,
}
