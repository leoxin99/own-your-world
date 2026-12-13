// Intentionally serves exactly one file. Never serve a user's working directory.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
const input = process.argv.includes('--site') ? '../dist/index.html' : '../index.html'
const target = new URL(input, import.meta.url)
const host = process.env.HOST || '127.0.0.1'
const port = Number(process.env.PORT || 3000)
await stat(target)
const server = http.createServer(async (req, res) => {
  const route = req.url.split('?')[0]
  if (!['GET', 'HEAD'].includes(req.method) || !['/', '/index.html'].includes(route)) {
    res.writeHead(404, { 'Content-Type': 'text/plain' })
    res.end('Not found')
    return
  }
  try {
    const html = await readFile(target)
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      'Content-Length': html.length
    })
    res.end(req.method === 'HEAD' ? null : html)
  } catch {
    res.writeHead(503)
    res.end()
  }
})
server.listen(port, host, () => console.log('Own Your World → http://' + host + ':' + server.address().port))
