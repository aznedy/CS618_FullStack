import { trackEvent } from '../services/events.js'
import { getPostById } from '../services/posts.js'

export function eventRoutes(app) {
  app.post('/api/v1/events', async (req, res) => {
    try {
      const { postId, action, session } = req.body
      const post = await getPostById(postId)
      if (post === null) return res.status(404).end()
      const event = await trackEvent({ postId, session, action })
      return res.json({ session: event.session })
    } catch (err) {
      console.error('Error tracking event:', err)
      res.status(500).json.end()
    }
  })
}
