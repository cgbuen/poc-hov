import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import Fastify from 'fastify'
import { createServer as createViteServer } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function createServer() {
  const fastify = Fastify({
    logger: true
  })

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom'
  })

  // Register Vite middleware as a plugin
  await fastify.register(async (fastify, options) => {
    fastify.addHook('onRequest', async (request, reply) => {
      // Handle Vite middleware
      return new Promise((resolve, reject) => {
        vite.middlewares(request.raw, reply.raw, (err) => {
          if (err) {
            reject(err)
          } else {
            resolve()
          }
        })
      })
    })
  })

  fastify.get('*', async (request, reply) => {
    const url = request.url

    try {
      // Read index.html
      let template = fs.readFileSync(
        path.resolve(__dirname, 'index.html'),
        'utf-8'
      )

      // Apply Vite HTML transforms
      template = await vite.transformIndexHtml(url, template)

      // Load server entry
      const { render } = await vite.ssrLoadModule('/src/entry-server.js')

      // Render app HTML
      const appHtml = await render()

      // Inject app HTML into template
      const html = template.replace(`<div id="app"></div>`, `<div id="app">${appHtml}</div>`)

      // Send rendered HTML
      return reply.type('text/html').send(html)
    } catch (e) {
      vite.ssrFixStacktrace(e)
      console.error(e.stack)
      return reply.status(500).send(e.stack)
    }
  })

  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' })
    console.log('SSR Server running at http://localhost:3000')
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

createServer()
