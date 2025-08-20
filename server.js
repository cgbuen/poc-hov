const fs = require('fs')
const path = require('path')
const Fastify = require('fastify')
const middie = require('@fastify/middie')

async function createServer() {
  const fastify = Fastify({
    logger: true
  })

  // Register middie plugin
  await fastify.register(middie)

  // Serve static files from dist/client
  fastify.use('/dist', (req, res, next) => {
    const filePath = path.join(__dirname, 'dist/client', req.url)
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath)
    } else {
      next()
    }
  })

  fastify.get('*', async (request, reply) => {
    const url = request.url

    try {
      // Read built index.html
      let template = fs.readFileSync(
        path.resolve(__dirname, 'dist/client/index.html'),
        'utf-8'
      )

      // Load server entry
      const { render } = require('./dist/server/entry-server.cjs')

      // Render app HTML
      const appHtml = await render()

      // Inject app HTML into template
      const html = template.replace(`<div id="app"></div>`, `<div id="app">${appHtml}</div>`)

      // Send rendered HTML
      return reply.type('text/html').send(html)
    } catch (e) {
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
