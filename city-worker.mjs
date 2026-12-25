const feeds = new Map([
  ['/api/news_data.json', 'https://t-l.ru/rss.xml'],
  ['/api/it_news_data.json', 'https://habr.com/ru/rss/articles/']
])
function clean(raw){
  return raw.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
    .replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim()
}
function parse(xml,it){
  const rows=[]
  for(const [item] of xml.matchAll(/<item\b[^>]*>[\s\S]*?<\/item>/gi)){
    const field=name=>item.match(new RegExp('<'+name+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+name+'>','i'))?.[1]||''
    const title=clean(field('title')),link=clean(field('link')).replace(/^http:/,'https:')
    if(!title||!/^https:\/\/(?:habr\.com|t-l\.ru)\//i.test(link))continue
    const raw=field('content:encoded')||field('description')
    const body=clean(raw).slice(0,16000)
    const img=item.match(/<(?:enclosure|media:content)\b[^>]*?\burl=["']([^"']+)/i)?.[1]||raw.match(/<img\b[^>]*?\bsrc=["']([^"']+)/i)?.[1]||''
    const imageUrl=/^https?:\/\/(?:[\w.-]+\.)?(?:habrastorage.org|t-l.ru|habr.com)\//i.test(img)?img.replace(/^http:/,'https:').replace(/&amp;/g,'&'):''
    rows.push({id:rows.length+(it?101:1),title,link,date:clean(field('pubDate')),description:body.slice(0,200),full_text:body,imageUrl,tag:it?'Технологии':'Город'})
    if(rows.length===20)break
  }
  if(!rows.length)throw Error('empty feed')
  return rows
}
const pending=new Map()
async function news(path,env,ctx){
  const key='articles/'+path.slice(5)
  const cached=await env.BUCKET.get(key)
  const respond=(data,stamp)=>Response.json(data,{headers:{'X-Feed-Updated':stamp.toISOString(),'Cache-Control':'no-store'}})
  async function refresh(){
    const res=await fetch(feeds.get(path),{signal:AbortSignal.timeout(12000)})
    if(!res.ok)throw Error('RSS '+res.status)
    const rows=parse(await res.text(),path.includes('it_news'))
    const queue=rows.filter(row=>/^https:\/\/t-l\.ru\/\d+\.html$/.test(row.link))
    async function enrich(){
      while(queue.length){
        const row=queue.shift()
        try{
          const page=await fetch(row.link,{redirect:'error',signal:AbortSignal.timeout(3500)})
          if(!page.ok)continue
          const article=(await page.text()).match(/<article\b[\s\S]*?<\/article>/i)?.[0]||''
          const body=Array.from(article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi),m=>clean(m[1]))
            .filter(p=>p.length>20).join('\n\n').slice(0,16000)
          if(body.length>row.full_text.length){
            row.full_text=body
            row.description=body.slice(0,200)
          }
        }catch{}
        finally{
          if(!row.full_text)row.full_text=row.description='Полный текст доступен по ссылке на источник.'
        }
      }
    }
    await Promise.all(Array.from({length:4},enrich))
    await env.BUCKET.put(key,JSON.stringify(rows))
    return rows
  }
  if(!cached||Date.now()-cached.uploaded.getTime()>29*60000){
    if(!pending.has(path))pending.set(path,refresh().finally(()=>pending.delete(path)))
    const task=pending.get(path)
    if(!cached)return respond(await task,new Date())
    ctx.waitUntil(task.catch(e=>console.warn(path,e.message)))
  }
  return respond(await cached.json(),cached.uploaded)
}
export default {
  async fetch(req,env,ctx){
    const {pathname,origin}=new URL(req.url)
    if(pathname==='/api/chat'){
      if(req.headers.get('origin')!==origin)return new Response(null,{status:403})
      return chat(req,env)
    }
    if(feeds.has(pathname)&&req.method==='GET'){
      try{return await news(pathname,env,ctx)}
      catch(e){console.warn(pathname,e.message);return new Response(null,{status:503})}
    }
    return env.ASSETS.fetch(req)
  }
}
