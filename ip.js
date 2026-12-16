// Use the configured group, never retry over a different route.
(async () => {
  const group = 'Proxies'
  const fail = content => $done({title:'出口 IP',content,backgroundColor:'#707887'})
  let groups
  try { groups = (await $stash.selectGroupDetails()).groups } catch (_) {}
  if (!groups || !groups[group]) {
    const data = await $httpAPI('GET','/proxies')
    groups = data.proxies || data
  }
  if (!groups[group]) return fail('未找到 Proxies')
  $httpClient.get({
    url:'https://www.cloudflare.com/cdn-cgi/trace',
    headers:{'X-Stash-Selected-Proxy':encodeURIComponent(group),'Cache-Control':'no-cache'},
    timeout:5,'auto-cookie':false,'auto-redirect':false
  }, (err,res,text) => {
    if (err || !res || Number(res.status || res.statusCode)!==200) return fail('检测失败')
    const match = /^ip=([a-fA-F0-9:.]+)$/m.exec(text)
    const loc = /^loc=([A-Z]{2})$/m.exec(text)
    if (!match || !/[.:]/.test(match[1])) return fail('未获取 IP')
    const code = loc && loc[1]
    const region = code && code !== 'XX' ? ' · '+String.fromCodePoint(...code.split('').map(c=>127397+c.charCodeAt(0)))+' '+code : ''
    $done({title:'出口 IP'+region,content:match[1],backgroundColor:'#087D93'})
  })
})().catch(()=>$done({title:'出口 IP',content:'策略读取失败',backgroundColor:'#707887'}))
