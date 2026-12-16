const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
async function check(group,decisions,code,expected,node,api=false){
  let output,selected
  const ctx={$argument:JSON.stringify({group,url:'https://example.com',color:'#123456'}),
    $done:x=>output=x,$httpClient:{head:(opt,cb)=>{
      selected=decodeURIComponent(opt.headers['X-Stash-Selected-Proxy'])
      cb(!code,{status:code})
    }}}
  if(api)ctx.$httpAPI=async()=>({proxies:{AI:{now:'Tokyo'}}})
  else ctx.$stash={selectGroupDetails:async()=>({groups:decisions,decisions})}
  await vm.runInNewContext(fs.readFileSync('card.js','utf8'),ctx)
  assert.equal(output.content,expected)
  assert.equal(selected,node)
}
;(async()=>{
  await check('Netflix',{Netflix:'Proxies',Proxies:'香港 A'},200,'可达 · 香港 A','香港 A')
  await check('🎯Direct',{'🎯 Direct':'DIRECT'},204,'可达 · DIRECT','DIRECT')
  await check('AI',{AI:'Tokyo'},0,'未连通 · Tokyo','Tokyo')
  await check('AI',{},403,'HTTP 403 · Tokyo','Tokyo',true)
  await check('AI',{Netflix:'A'},200,'未找到策略组')
  await check('AI',{AI:'AI'},200,'策略循环')
  await check('AI',{AI:'REJECT'},200,'已拒绝 · REJECT')
  console.log('7 checks passed')
})()
