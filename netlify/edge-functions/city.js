const upstream = 'https://tyumen-smart-city.slopedsnail512.chatgpt.site'
const paths = ['/api/chat', '/api/news_data.json', '/api/it_news_data.json']
export const config = { path: paths }

export default async function handle(request) {
  const { pathname, origin } = new URL(request.url)
  if (!paths.includes(pathname)) return new Response(null, {status: 404})
  const chat = pathname === '/api/chat'
  if (request.method !== (chat ? 'POST' : 'GET')) return new Response(null, {status: 405})
  if (chat && request.headers.get('origin') !== origin) return new Response(null, {status: 403})
  if (chat && request.headers.get('content-type')?.split(';')[0] !== 'application/json')
    return new Response(null, {status: 415})
  try {
    const result = await fetch(upstream + pathname, {
      method: request.method,
      redirect: 'error',
      headers: chat ? {'Content-Type': 'application/json', Origin: upstream} : {},
      body: chat ? request.body : undefined,
      duplex: 'half',
      signal: AbortSignal.timeout(chat ? 41000 : 10000)
    })
    if (!result.headers.get('content-type')?.includes('application/json'))
      return new Response(null, {status: 502})
    return new Response(result.body, {
      status: result.status,
      headers: {'Content-Type': 'application/json', 'Cache-Control': 'no-store'}
    })
  } catch {
    return new Response(null, {status: 502})
  }
}
