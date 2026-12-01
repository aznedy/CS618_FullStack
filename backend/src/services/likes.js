import mongoose from 'mongoose'
import { Post } from '../db/models/post.js'

// Returns { likeCount, liked } or null when the post doesn't exist.
async function likeState(userId, postId) {
  const post = await Post.findById(postId, { likes: 1, likeCount: 1 })
  if (post === null) return null
  return {
    likeCount: post.likeCount ?? 0,
    liked: post.likes.some((id) => id.equals(userId)),
  }
}

export async function likePost(userId, postId) {
  if (!mongoose.isValidObjectId(postId)) return null
  // The filter only matches if this user hasn't liked the post yet, so a
  // second click (or a double click) changes nothing.
  await Post.updateOne(
    { _id: postId, likes: { $ne: userId } },
    { $push: { likes: userId }, $inc: { likeCount: 1 } },
    { timestamps: false }, // a like is not an edit, keep updatedAt
  )
  return await likeState(userId, postId)
}

export async function unlikePost(userId, postId) {
  if (!mongoose.isValidObjectId(postId)) return null
  await Post.updateOne(
    { _id: postId, likes: userId },
    { $pull: { likes: userId }, $inc: { likeCount: -1 } },
    { timestamps: false },
  )
  return await likeState(userId, postId)
}

// Aggregation: count likes from the array itself (the source of truth)
// and return the most liked posts.
export async function getTopPosts({ limit = 5 } = {}) {
  return await Post.aggregate([
    {
      $project: {
        title: 1,
        author: 1,
        imageUrl: 1,
        createdAt: 1,
        updatedAt: 1,
        likeCount: { $size: { $ifNull: ['$likes', []] } },
      },
    },
    { $match: { likeCount: { $gt: 0 } } },
    { $sort: { likeCount: -1, createdAt: -1 } },
    { $limit: Math.min(Math.max(Number(limit) || 5, 1), 20) },
  ])
}
