const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
async function test(text,expected,exists=true,status=200){
 let result,called=false
 await vm.runInNewContext(fs.readFileSync('ip.js','utf8'),{
   $done:d=>result=d,
   $stash:{selectGroupDetails:async()=>({groups:exists?{Proxies:['A']}:{Netflix:['A']}})},
   $httpAPI:async()=>({proxies:{}}),
   $httpClient:{get:(opt,cb)=>{
     called=true
     assert.equal(opt.headers['X-Stash-Selected-Proxy'],'Proxies')
     cb(null,{status},text)
   }}
 })
 assert.equal(called,exists)
 assert.equal(result.content,expected)
 if(text.includes('loc=US'))assert.equal(result.title,'出口 IP · 🇺🇸 US')
}
;(async()=>{
 await test('ip=192.0.2.5\nloc=US\n','192.0.2.5')
 await test('ip=2001:db8::2\nloc=HK','2001:db8::2')
 await test('','未找到 Proxies',false)
 await test('','检测失败',true,503)
 await test('no ip','未获取 IP')
 console.log('5 IP tests passed')
})()
