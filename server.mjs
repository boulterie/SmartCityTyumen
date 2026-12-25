import {createReadStream, existsSync, statSync} from 'node:fs'
import {createServer} from 'node:http'
import {dirname, extname, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chat} from './chat.mjs'
import {build} from 'vite'

const projectDir = dirname(fileURLToPath(import.meta.url))
const distDir = resolve(projectDir, 'dist')
const port = Number(process.env.PORT || 8787)

if (!existsSync(resolve(distDir, 'index.html'))) {
  console.log('Production build not found; building the website...')
  await build({root: projectDir})
}

const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
}

function sendFile(req, res, filePath) {
  res.writeHead(200, {
    'Content-Type': mimeTypes[extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=3600'
  })
  if (req.method === 'HEAD') {
    res.end()
    return
  }
  createReadStream(filePath).on('error', () => {
    res.writeHead(500).end('Ошибка чтения файла')
  }).pipe(res)
}

const server = createServer((req, res) => {
  chat(req, res, () => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(404).end()
      return
    }

    const url = new URL(req.url || '/', 'http://server.invalid')
    const pathname = decodeURIComponent(url.pathname)
    const requestedPath = resolve(distDir, `.${pathname}`)

    if (requestedPath !== distDir && !requestedPath.startsWith(distDir + sep)) {
      res.writeHead(403).end()
      return
    }

    if (existsSync(requestedPath) && statSync(requestedPath).isFile()) {
      sendFile(req, res, requestedPath)
      return
    }

    const indexPath = resolve(distDir, 'index.html')
    if (existsSync(indexPath)) {
      sendFile(req, res, indexPath)
      return
    }

    res.writeHead(503, {'Content-Type': 'text/plain; charset=utf-8'})
    res.end('Сайт не собран. Сначала выполните npm run build')
  })
})

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Only one application process may use this port.`)
    process.exit(1)
  }
  throw error
})

server.listen(port, '0.0.0.0', () => {
  console.log(`Smart City server listening on port ${port}`)
})
