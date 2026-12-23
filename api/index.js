// Vercel runs this file as a Vercel Function. vercel.json sends every
// /api/... request here, and the same Express router as in local
// development answers it.
import express from 'express'
import { api } from '../server/api.js'

const app = express()
app.disable('x-powered-by')

// The rewrite passes the original path in ?__path= ; put it back so the
// router sees /api/login and not /api.
app.use((req, res, next) => {
  const url = new URL(req.url, 'http://x')
  const path = url.searchParams.get('__path')
  if (path !== null && !url.pathname.startsWith('/api/')) {
    url.searchParams.delete('__path')
    req.url = `/api/${path}${url.search}`
  }
  next()
})
app.use('/api', api)

export default app
