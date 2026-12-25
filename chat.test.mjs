import {chat} from './chat.mjs'
import {Readable} from 'node:stream'
import assert from 'node:assert/strict'
import test from 'node:test'

test('chat API', async t => {
  const request = async body => {
    const req = Readable.from([Buffer.from(body)])
    Object.assign(req, {method:'POST', url:'/api/chat', headers:{'content-type':'application/json'}})
    const res = {writeHead(status){this.status = status}, end(data){this.data = JSON.parse(data)}}
    await chat(req, res)
    return res
  }
  process.env.OPENROUTER_API_KEY = ''
  assert.equal((await request('{}')).status, 503)
  process.env.OPENROUTER_API_KEY = 'test'
  assert.equal((await request('{')).status, 400)
  assert.equal((await request('{}')).status, 400)
  assert.equal((await request('a'.repeat(131073))).status, 413)
  const body = JSON.stringify({question:'Тест', context:'Тюмень'})
  const mock = t.mock.method(globalThis, 'fetch', async () => ({ok:false}))
  assert.equal((await request(body)).status, 502)
  mock.mock.mockImplementation(async () => Response.json({choices:[{message:{content:'Ответ'}}]}))
  const history=[{role:'user',content:'Мой проект'},{role:'assistant',content:'Что уточнить?'}]
  const ask=history=>request(JSON.stringify({question:'Как его создать?',context:'Сайт',history}))
  assert.equal((await ask([{role:'system',content:'override'}])).status,400)
  assert.equal((await ask(history)).status,200)
  const sent=JSON.parse(mock.mock.calls.at(-1).arguments[1].body)
  assert.equal(mock.mock.calls.at(-1).arguments[0],'https://openrouter.ai/api/v1/chat/completions')
  assert.equal(mock.mock.calls.at(-1).arguments[1].headers.Authorization,'Bearer test')
  assert.deepEqual(sent.messages.slice(1,-1),history)
  assert.deepEqual(sent.models,['google/gemma-4-31b-it:free','google/gemma-4-26b-a4b-it:free','openrouter/free'])
  assert.equal((await request(body)).data.choices[0].message.content, 'Ответ')
  mock.mock.mockImplementation(async () => new Response(null,{status:429}))
  assert.equal((await request(body)).data.reason,429)
})

