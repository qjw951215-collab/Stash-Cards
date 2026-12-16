// Stash tile. Read-only local policy selection, one HTTPS HEAD per refresh.
(async () => {
  const {group, url, color} = JSON.parse($argument)
  const key = s => s.replace(/[\s\uFE0F]/g, '').toLowerCase()
  const gray = '#707887'
  const show = (content, backgroundColor = gray) => $done({content, backgroundColor})
  try {
    let choices = {}
    if (typeof $stash !== 'undefined' && $stash.selectGroupDetails) {
      try {
        const {groups, decisions} = await $stash.selectGroupDetails()
        for (const g of Object.keys(groups)) choices[g] = decisions[g] || ''
      } catch (_) {}
    }
    function lookup() {
      return Object.keys(choices).find(g => key(g) === key(group)) ||
        Object.keys(choices).find(g => g.replace(/^[^a-z0-9]+/i,'').toLowerCase() === group.toLowerCase() && g !== 'DIRECT')
    }
    if (!lookup() && typeof $httpAPI === 'function') {
      const result = await $httpAPI('GET','/proxies')
      const proxies = result.proxies || result
      for (const [g, p] of Object.entries(proxies)) {
        if (p && (p.all || p.now)) choices[g] = p.now || ''
      }
    }
    let node = lookup()
    if (!node) return show('未找到策略组')
    const seen = new Set()
    while (Object.prototype.hasOwnProperty.call(choices,node)) {
      if (seen.has(node)) return show('策略循环')
      seen.add(node)
      if (!choices[node]) return show('尚未选择节点')
      node = choices[node]
    }
    if (/^REJECT/i.test(node)) return show('已拒绝 · '+node)
    const status = await new Promise(resolve => $httpClient.head({
      url, timeout: 5, 'auto-cookie': false, 'auto-redirect': false,
      headers: {'X-Stash-Selected-Proxy': encodeURIComponent(node)}
    }, (err, res) => resolve(err || !res ? 0 : Number(res.status || res.statusCode))))
    const ok = status >= 200 && status < 400
    show((ok ? '可达' : status ? 'HTTP '+status : '未连通')+' · '+node,
         ok ? color : status ? '#A96723' : gray)
  } catch (_) { show('读取或检测失败') }
})().catch(() => $done({content:'参数错误',backgroundColor:'#707887'}))
