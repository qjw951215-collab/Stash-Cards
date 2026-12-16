const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict')
const script=fs.readFileSync('card.js','utf8')
async function run(group,node,loc,status=200,title=group){
  let result
  const routes=[]
  function handler(method){
    return (opt,cb)=>{
      routes.push(decodeURIComponent(opt.headers['X-Stash-Selected-Proxy']))
      if(method==='get') cb(!loc,{status:200},'ip=2001:db8::1\nloc='+loc+'\n')
      else cb(null,{status})
    }
  }
  const decisions={Proxies:node,[group]:group==='Proxies'?node:'Proxies'}
  await vm.runInNewContext(script,{$argument:JSON.stringify({group,title,url:'https://example.com',color:'#123456'}),
    $stash:{selectGroupDetails:async()=>({groups:decisions,decisions})},
    $httpClient:{get:handler('get'),head:handler('head')},$done:x=>result=x})
  assert.deepEqual(routes,[node,node])
  assert.ok(result.content.endsWith(node))
  return result
}
;(async()=>{
  for (const title of ['Bybit','Krak','Bitget Wallet']) {
    const card=await run('钱包固定 · TW','Taiwan 01','TW',200,title)
    assert.ok(card.title.startsWith(title+' · 🇹🇼'))
  }
  const groups=fs.readFileSync('groups.txt','utf8').trim().split('\n').map(x=>x.split(' ')[0])
  for (const group of groups) {
    const r=await run(group,'🇺🇸 USA Seattle 03','HK')
    assert.ok(r.title.startsWith(group+' · 🇭🇰'))
  }
  assert.equal((await run('AI','DIRECT','CN',403)).title,'AI · 🇨🇳中国')
  assert.equal((await run('AI','A',null)).title,'AI · 未知')
  assert.equal((await run('AI','B','JP')).title,'AI · 🇯🇵日本')
  console.log(groups.length,'groups and 3 additional cases passed')
})()
