import express from 'express'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { api } from './api.js'
import { pruneSessions } from './auth.js'
import { DB_LOCATION } from './db.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const production = process.argv.includes('--prod')
const port = Number(process.env.PORT) || (production ? 8080 : 5173)

const app = express()
app.disable('x-powered-by')
app.use('/api', api)

if (production) {
  const dist = resolve(root, 'dist')
  if (!existsSync(dist)) {
    console.error('No dist folder. Run "npm run build" first.')
    process.exit(1)
  }
  app.use(express.static(dist, { index: 'index.html' }))
  app.get('/{*path}', (req, res) => res.sendFile(resolve(dist, 'index.html')))
} else {
  // In development Vite runs inside this server, so one address serves both
  // the site (with instant reload) and the API.
  const { createServer } = await import('vite')
  const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'spa' })
  app.use(vite.middlewares)
}

pruneSessions().catch((err) => console.error('Could not open the database:', err.message))
app.listen(port, () => {
  console.log(`ElectroEnglish B1 is running at http://localhost:${port}`)
  console.log(`Accounts are saved in ${DB_LOCATION}`)
})
