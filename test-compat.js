const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict')
async function check(file,api,expected,content){
  let output
  const routes=[]
  const probe=(opts,cb)=>{
    routes.push(decodeURIComponent(opts.headers['X-Stash-Selected-Proxy']))
    cb(null,{status:200},'ip=192.0.2.1\nloc=JP\n')
  }
  await vm.runInNewContext(fs.readFileSync('v3/'+file+'.js','utf8'),{
    ...api,$argument:JSON.stringify({group:'AI',url:'https://chatgpt.com/',color:'#123456'}),
    $httpClient:{get:probe,head:probe},$done:v=>output=v
  })
  assert.deepEqual(routes,Array(file==='ip'?1:2).fill(expected))
  assert.equal(output.content,content)
}
;(async()=>{
  for(const api of [{},{$stash:{selectGroupDetails:async()=>({groups:{}})}},
      {$httpAPI:()=>{throw Error('disabled')}}]){
    await check('card',api,'AI','可达 · 按组检测')
    await check('ip',api,'Proxies','192.0.2.1')
  }
  await check('card',{$httpAPI:(m,p,cb)=>cb(null,{body:'{"proxies":{"AI":{"now":"A"}}}'})},'A','可达 · A')
  await check('card',{$stash:{selectGroupDetails:cb=>cb(null,{groups:{'🤖 AI':['A']},decisions:{'🤖 AI':'A'}})}},'A','可达 · A')
  console.log('8 compatibility checks passed')
})()
