// Stash tile. Read-only local policy selection, parallel service and exit checks via the same selected policy.
(async () => {
  const {group, url, color, title = group} = JSON.parse($argument)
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
  const gray = '#707887'
  const show = (content, backgroundColor = gray) => $done({title, content, backgroundColor})
  try {
    let node = matched || (unavailable ? group : null)
    let byGroup = unavailable
    if (!node) return show('未找到策略组')
    const seen = new Set()
    while (Object.prototype.hasOwnProperty.call(choices,node)) {
      if (seen.has(node)) return show('策略循环')
      seen.add(node)
      if (!choices[node]) { byGroup = true; break }
      node = choices[node]
    }
    if (/^REJECT/i.test(node)) return show('已拒绝 · '+node)
    // Never retry a failed lookup through a different route.
    function probe(method, target) {
      return new Promise(resolve => {
        $httpClient[method]({
          url: target, timeout: 5, 'auto-cookie': false, 'auto-redirect': false,
          headers: {'X-Stash-Selected-Proxy': encodeURIComponent(node),
                    'Cache-Control': 'no-cache'}
        }, (err, res, body) => resolve({
          status: err || !res ? 0 : Number(res.status || res.statusCode),
          body: typeof body === 'string' ? body : ''
        }))
      }).catch(() => ({status:0,body:''}))
    }
    const [service, trace] = await Promise.all([
      probe('head',url), probe('get','https://www.cloudflare.com/cdn-cgi/trace')
    ])
    const loc = /^loc=([A-Z]{2})$/m.exec(trace.body)
    let region = '未知'
    if (trace.status === 200 && /^ip=[a-f0-9:.]+$/im.test(trace.body) && loc && loc[1] !== 'XX') {
      const code = loc[1]
      const names = {US:'美国',HK:'香港',TW:'台湾',CN:'中国',MO:'澳门',JP:'日本',
        SG:'新加坡',KR:'韩国',GB:'英国',DE:'德国',FR:'法国',CA:'加拿大',AU:'澳洲',
        NL:'荷兰',IN:'印度',MY:'马来西亚',TH:'泰国',VN:'越南',TR:'土耳其'}
      const flag = String.fromCodePoint(...code.split('').map(c=>127397+c.charCodeAt(0)))
      const label = names[code] || code
      region = flag + (Array.from(title).length + label.length*2 > 14 ? code : label)
    }
    const status = service.status
    const ok = status >= 200 && status < 400
    $done({
      title: title+' · '+region,
      content: (ok ? '可达' : status ? 'HTTP '+status : '未连通')+' · '+(byGroup ? '按组检测' : node),
      backgroundColor: ok ? color : status ? '#A96723' : gray
    })
  } catch (_) { show('读取或检测失败') }
})().catch(() => $done({content:'参数错误',backgroundColor:'#707887'}))
