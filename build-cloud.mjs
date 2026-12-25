import fs from 'node:fs'
const root='hosted-site-public/'
const src=fs.readFileSync('chat.mjs','utf8')
const chat=src.slice(src.indexOf('const instruction'),src.indexOf('export async'))+
`async function chat(req,env){
  const send=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
  if(req.method!=='POST')return send(405)
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return send(415)
  const key=env.OPENROUTER_API_KEY
  if(!key)return send(503)
  let input
  try{
    let size=0,raw=''
    const decoder=new TextDecoder()
    for await(const part of req.body){
      if((size+=part.byteLength)>131072)return send(413)
      raw+=decoder.decode(part,{stream:true})
    }
    input=JSON.parse(raw+decoder.decode())
  }catch{return send(400)}
`+src.slice(src.indexOf('  const { question')).replace('    send(200','    return send(200').replace('    send(502)','    return send(502)')
const config=JSON.parse(fs.readFileSync(root+'.openai/hosting.json'))
delete config.static
config.r2='BUCKET'
for(const dir of ['dist/server','dist/.openai'])fs.mkdirSync(root+dir,{recursive:true})
for(const prefix of ['','dist/'])fs.writeFileSync(root+prefix+'.openai/hosting.json',JSON.stringify(config,null,2))
fs.writeFileSync(root+'dist/server/index.js',chat+'\n'+fs.readFileSync('city-worker.mjs','utf8'))

