import { requireAuth } from '../middleware/jwt.js'
import { likePost, unlikePost, getTopPosts } from '../services/likes.js'

export function likeRoutes(app) {
  app.post('/api/v1/posts/:id/likes', requireAuth, async (req, res) => {
    try {
      const result = await likePost(req.auth.sub, req.params.id)
      if (result === null) return res.status(404).end()
      return res.json(result)
    } catch (err) {
      console.error('error liking post', err)
      return res.status(500).end()
    }
  })

  app.delete('/api/v1/posts/:id/likes', requireAuth, async (req, res) => {
    try {
      const result = await unlikePost(req.auth.sub, req.params.id)
      if (result === null) return res.status(404).end()
      return res.json(result)
    } catch (err) {
      console.error('error unliking post', err)
      return res.status(500).end()
    }
  })

  // Lives under /likes, not /posts, so it won't collide with /posts/:id.
  app.get('/api/v1/likes/topPosts', async (req, res) => {
    try {
      return res.json(await getTopPosts({ limit: req.query.limit }))
    } catch (err) {
      console.error('error getting top posts', err)
      return res.status(500).end()
    }
  })
}
