import { describe, expect, test, beforeAll } from '@jest/globals'
import { createUser } from '../services/users.js'
import { createPost, listAllPosts, updatePost } from '../services/posts.js'
import { likePost, unlikePost, getTopPosts } from '../services/likes.js'
import { Post } from '../db/models/post.js'

let alice = null
let bob = null

beforeAll(async () => {
  alice = await createUser({ username: 'alice-likes', password: 'pw1' })
  bob = await createUser({ username: 'bob-likes', password: 'pw2' })
})

describe('liking posts', () => {
  test('a new post starts with no likes', async () => {
    const post = await createPost(alice._id, { title: 'Pancakes' })
    expect(post.likeCount).toEqual(0)
    expect(post.likes).toEqual([])
  })

  test('liking adds the user once and counts it', async () => {
    const post = await createPost(alice._id, { title: 'Waffles' })
    expect(await likePost(bob._id, post._id)).toEqual({
      likeCount: 1,
      liked: true,
    })
    // second like by the same user changes nothing
    expect(await likePost(bob._id, post._id)).toEqual({
      likeCount: 1,
      liked: true,
    })
    const stored = await Post.findById(post._id)
    expect(stored.likes.length).toEqual(1)
  })

  test('two users give two likes', async () => {
    const post = await createPost(alice._id, { title: 'Crepes' })
    await likePost(alice._id, post._id)
    const result = await likePost(bob._id, post._id)
    expect(result.likeCount).toEqual(2)
  })

  test('unlike removes the like, and a second unlike is a no-op', async () => {
    const post = await createPost(alice._id, { title: 'French toast' })
    await likePost(bob._id, post._id)
    expect(await unlikePost(bob._id, post._id)).toEqual({
      likeCount: 0,
      liked: false,
    })
    expect(await unlikePost(bob._id, post._id)).toEqual({
      likeCount: 0,
      liked: false,
    })
  })

  test('a like does not change updatedAt', async () => {
    const post = await createPost(alice._id, { title: 'Omelette' })
    await likePost(bob._id, post._id)
    const stored = await Post.findById(post._id)
    expect(stored.updatedAt.getTime()).toEqual(post.updatedAt.getTime())
  })

  test('liking an unknown or invalid post returns null', async () => {
    expect(await likePost(bob._id, '000000000000000000000000')).toEqual(null)
    expect(await likePost(bob._id, 'not-an-id')).toEqual(null)
  })

  test('createPost and updatePost cannot set likes directly', async () => {
    const post = await createPost(alice._id, {
      title: 'Sneaky',
      likeCount: 999,
      likes: [bob._id],
    })
    expect(post.likeCount).toEqual(0)
    const updated = await updatePost(alice._id, post._id, { likeCount: 500 })
    expect(updated.likeCount).toEqual(0)
  })
})

describe('popularity', () => {
  test('posts can be sorted by likeCount', async () => {
    const posts = await listAllPosts({
      sortBy: 'likeCount',
      sortOrder: 'descending',
    })
    const counts = posts.map((post) => post.likeCount)
    expect(counts).toEqual([...counts].sort((a, b) => b - a))
  })

  test('an unknown sortBy falls back to createdAt', async () => {
    const posts = await listAllPosts({ sortBy: 'password' })
    const dates = posts.map((post) => post.createdAt.getTime())
    expect(dates).toEqual([...dates].sort((a, b) => b - a))
  })

  test('getTopPosts returns the most liked posts first', async () => {
    const top = await getTopPosts({ limit: 3 })
    expect(top.length).toBeLessThanOrEqual(3)
    expect(top[0].title).toEqual('Crepes')
    expect(top[0].likeCount).toEqual(2)
    for (let i = 1; i < top.length; i++) {
      expect(top[i - 1].likeCount).toBeGreaterThanOrEqual(top[i].likeCount)
    }
  })
})
