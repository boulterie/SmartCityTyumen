import {createServer} from 'node:http'
import {chat} from './chat.mjs'

createServer((req, res) => chat(req, res, () => {
  res.writeHead(404).end()
})).listen(Number(process.env.PORT || 8787), '127.0.0.1')
