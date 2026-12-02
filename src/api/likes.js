// Like or unlike a post. Both return { likeCount, liked }.
const likeRequest = async (method, token, postId) => {
  const res = await fetch(
    `${import.meta.env.VITE_BACKEND_URL}/posts/${postId}/likes`,
    {
      method,
      headers: { Authorization: `Bearer ${token}` },
    },
  )
  if (!res.ok) throw new Error('failed to update like')
  return await res.json()
}

export const likePost = (token, postId) => likeRequest('POST', token, postId)
export const unlikePost = (token, postId) =>
  likeRequest('DELETE', token, postId)
