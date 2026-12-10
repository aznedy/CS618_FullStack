import { Post } from '../db/models/post.js'
import { User } from '../db/models/user.js'
import { broadcast } from '../socket.js'

export async function createPost(
  userId,
  { title, contents, tags, ingredients, imageUrl },
) {
  const post = new Post({
    title,
    author: userId,
    contents,
    tags,
    ingredients,
    imageUrl,
  })
  const savedPost = await post.save()
  // Broadcast new recipe to all connected clients (REST & GraphQL mutations)
  broadcast('post.created', {
    id: savedPost._id.toString(),
    title: savedPost.title,
  })
  return savedPost
}

export const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'likeCount', 'title']

async function listPosts(
  query = {},
  { sortBy = 'createdAt', sortOrder = 'descending' } = {},
) {
  const field = SORTABLE_FIELDS.includes(sortBy) ? sortBy : 'createdAt'
  const order = sortOrder === 'ascending' ? 'ascending' : 'descending'
  // Newest first breaks ties, so posts with equal like counts keep a stable order.
  return await Post.find(query).sort({ [field]: order, createdAt: -1 })
}

export async function listAllPosts(options) {
  return await listPosts({}, options)
}

export async function listPostsByAuthor(authorUsername, options) {
  const user = await User.findOne({ username: authorUsername })
  if (!user) return []
  return await listPosts({ author: user._id }, options)
}

export async function listPostsByTag(tags, options) {
  return await listPosts({ tags }, options)
}

export async function getPostById(postId) {
  return await Post.findById(postId)
}

export async function updatePost(
  userId,
  postId,
  { title, contents, tags, ingredients, imageUrl },
) {
  return await Post.findOneAndUpdate(
    { _id: postId, author: userId },
    { $set: { title, contents, tags, ingredients, imageUrl } },
    { new: true, runValidators: true },
  )
}

export async function deletePost(userId, postId) {
  return await Post.deleteOne({ _id: postId, author: userId })
}
