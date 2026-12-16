// Use the configured group, never retry over a different route.
(async () => {
  const group = 'Proxies'
  const fail = content => $done({title:'出口 IP',content,backgroundColor:'#707887'})
  // Read local policy data if available. Both callback and Promise APIs exist.
  const key = s => s.replace(/[\s\uFE0F\u200B]/g,'').toLowerCase()
  const choices = Object.create(null)
  function call(fn) {
    return new Promise((resolve,reject) => {
      const pending = fn((err,result) => {
        if (result !== undefined) return err ? reject(err) : resolve(result)
        if (err && !(err instanceof Error)) resolve(err)
        else reject(err)
      })
      if (pending !== undefined) resolve(pending)
      else if (typeof setTimeout === 'function') setTimeout(()=>resolve(null),800)
    })
  }
  function read(value) {
    const parse = x => typeof x === 'string' ? JSON.parse(x) : x
    let obj = parse(value)
    if (!obj) return
    obj = parse(obj.body || obj.data || obj)
    if (!obj || typeof obj !== 'object') return
    const groups = obj.groups || obj.proxies || obj
    const decisions = obj.decisions || {}
    for (const [k,v] of Object.entries(groups)) {
      const name = Array.isArray(groups) ? v && v.name : k
      if (!name || (!obj.groups && !(v && (v.all || v.now)))) continue
      const policy = decisions[name] || (v && (v.now || v.selected))
      choices[name] = typeof policy === 'string' ? policy : (policy && policy.name) || ''
    }
    for (const [k,v] of Object.entries(decisions)) if (typeof v === 'string') choices[k]=v
  }
  function lookup() {
    const names = Object.keys(choices)
    const plain = s => key(s).replace(/^[^a-z0-9]+/,'')
    const matches = names.filter(g=>g!=='DIRECT' && plain(g)===plain(group))
    return names.find(g=>key(g)===key(group)) || (matches.length===1 ? matches[0] : null)
  }
  try {
    if (typeof $stash !== 'undefined' && $stash.selectGroupDetails)
      read(await call(cb=>$stash.selectGroupDetails(cb)))
  } catch (_) {}
  try {
    if (!choices[lookup()] && typeof $httpAPI === 'function')
      read(await call(cb=>$httpAPI('GET','/proxies',cb)))
  } catch (_) {}
  const matched = lookup()
  const unavailable = Object.keys(choices).length===0
  if (!matched && !unavailable) return fail('未找到 Proxies')
  $httpClient.get({
    url:'https://www.cloudflare.com/cdn-cgi/trace',
    headers:{'X-Stash-Selected-Proxy':encodeURIComponent(matched || group),'Cache-Control':'no-cache'},
    timeout:5,'auto-cookie':false,'auto-redirect':false
  }, (err,res,text) => {
    if (err || !res || Number(res.status || res.statusCode)!==200) return fail('检测失败')
    const match = /^ip=([a-fA-F0-9:.]+)$/m.exec(text)
    const loc = /^loc=([A-Z]{2})$/m.exec(text)
    if (!match || !/[.:]/.test(match[1])) return fail('未获取 IP')
    const code = loc && loc[1]
    const region = code && code !== 'XX' ? ' · '+String.fromCodePoint(...code.split('').map(c=>127397+c.charCodeAt(0)))+' '+code : ''
    $done({title:(unavailable ? '按组 IP' : '出口 IP')+region,content:match[1],backgroundColor:'#087D93'})
  })
})().catch(()=>$done({title:'出口 IP',content:'策略读取失败',backgroundColor:'#707887'}))
