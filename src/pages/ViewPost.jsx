import PropTypes from 'prop-types'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { jwtDecode } from 'jwt-decode'
import { Header } from '../components/Header.jsx'
import { Post } from '../components/Post.jsx'
import { EditPost } from '../components/EditPost.jsx'
import { getPostById, deletePost } from '../api/posts.js'
import { useEffect, useState } from 'react'
import { postTrackEvent } from '../api/events.js'
import { useAuth } from '../contexts/AuthContext.jsx'
import { PostStats } from '../components/PostStats.jsx'
import { LikeButton } from '../components/LikeButton.jsx'

import { Helmet } from 'react-helmet-async'

import { getUserInfo } from '../api/users.js'

export function ViewPost({ postId }) {
  const [session, setSession] = useState()

  const trackEventMutation = useMutation({
    mutationFn: (action) => postTrackEvent({ postId, action, session }),
    onSuccess: (data) => setSession(data?.session),
  })

  useEffect(() => {
    let timeout = setTimeout(() => {
      trackEventMutation.mutate('startView')
      timeout = null
    }, 1000)
    return () => {
      if (timeout) clearTimeout(timeout)
      else trackEventMutation.mutate('endView')
    }
  }, [])

  const [token] = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  function truncate(str, max = 160) {
    if (!str) return str
    if (str.length > max) {
      return str.slice(0, max - 3) + '...'
    } else {
      return str
    }
  }

  const postQuery = useQuery({
    queryKey: ['post', postId],
    queryFn: () => getPostById(postId),
  })
  const post = postQuery.data

  const userInfoQuery = useQuery({
    queryKey: ['users', post?.author],
    queryFn: () => getUserInfo(post?.author),
    enabled: Boolean(post?.author),
  })
  const userInfo = userInfoQuery.data ?? {}

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(token, postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      navigate('/')
    },
  })

  // Showing the buttons is a convenience. The backend checks
  // ownership on PATCH and DELETE.
  const userId = token ? jwtDecode(token).sub : null
  const isOwner = Boolean(userId && post && userId === post.author)
  const liked = Boolean(userId && post?.likes?.includes(userId))

  const handleDelete = () => {
    if (window.confirm('Delete this recipe? This cannot be undone.')) {
      deletePostMutation.mutate()
    }
  }

  return (
    <div>
      <Header />
      <br />
      <hr />
      <Link to='/'>Back to main page</Link>
      <br />
      <hr />
      {postQuery.isLoading && <div>Loading recipe...</div>}
      {!postQuery.isLoading && !post && `Recipe with id ${postId} not found.`}
      {post && !isEditing && (
        <div>
          <Helmet>
            <title>{post.title} - McDuck Recipes Blog!</title>
            <meta name='description' content={truncate(post.contents)} />
            <meta property='og:type' content='article' />
            <meta property='og:title' content={post.title} />
            <meta
              property='og:article:published_time'
              content={post.createdAt}
            />
            <meta
              property='og:article:modified_time'
              content={post.updatedAt}
            />
            <meta property='og:article:author' content={userInfo.username} />
            {(post.tags ?? []).map((tag) => (
              <meta key={tag} property='og:article:tag' content={tag} />
            ))}
          </Helmet>
          <h1>Recipe</h1>
          <hr />
          <Post
            {...post}
            id={postId}
            author={userInfo.username ? userInfo : undefined}
            fullPost
          />
          <LikeButton
            postId={postId}
            likeCount={post.likeCount ?? 0}
            liked={liked}
          />
          {isOwner && (
            <p>
              <button type='button' onClick={() => setIsEditing(true)}>
                Edit recipe
              </button>{' '}
              <button
                type='button'
                className='button-danger'
                onClick={handleDelete}
                disabled={deletePostMutation.isPending}
              >
                {deletePostMutation.isPending ? 'Deleting...' : 'Delete recipe'}
              </button>
            </p>
          )}
          {deletePostMutation.isError && (
            <div className='form-error'>{deletePostMutation.error.message}</div>
          )}
          <hr />
          <PostStats postId={postId} />
        </div>
      )}
      {post && isEditing && (
        <EditPost post={post} onDone={() => setIsEditing(false)} />
      )}
    </div>
  )
}

ViewPost.propTypes = {
  postId: PropTypes.string.isRequired,
}
