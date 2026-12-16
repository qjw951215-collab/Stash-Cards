# stash第三方服务订阅

在 Stash 的「第三方服务」面板显示 1 张出口 IP 卡和 25 张服务卡，展示出口地区与连通状态。原生策略组列表保持不变。

复制到 Stash → 覆写 → ＋ → 从 URL 添加，启用后进入首页第三方服务面板刷新。需要支持 [tiles](https://stash.wiki/script/tile) 和 [脚本控制 API](https://stash.wiki/script/syntax-and-interface) 的版本。

~~~
https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/Cards.stoverride
~~~

## Bybit、Krak、Bitget Wallet

三张卡排在 Crypto 后面，分别检测 www.bybit.com、krak.app 和 web3.bitget.com。已订阅本仓库的用户刷新原覆写即可获取新卡。

三张卡共用「钱包固定 · TW」。请同时启用下方通用钱包覆写，或使用已有的同名策略组。旧版指定 Taiwan 01 的钱包覆写不会创建此组，请勿与通用版同时启用。

~~~
https://raw.githubusercontent.com/qjw951215-collab/stable-wallet-rules/main/wallet-auto.stoverride
~~~

首次使用请在策略组确认节点。卡片本身不更改分流。若显示「按组检测」，请在连接记录核对实际出口，尤其是在未配置该组时。官网响应仅表示入口连通，无法验证账户或交易功能。

## 无法读取策略组时

如果旧卡片全部显示「未找到策略组」，请停用旧覆写，再从下方地址导入同一套新版卡片。不要同时启用两份。

~~~
https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/v3/Cards.stoverride
~~~

新版支持回调与 Promise。策略列表不可用时，直接向 Stash 指定配置里的策略组名，显示「按组检测」或「按组 IP」。此时无法确认节点名，也无法验证客户端是否按指定组转发。请核对策略组拼写与连接记录。若列表可读但找不到对应组，卡片会提示缺失并停止请求。无需提供机场订阅、令牌或开放局域网控制端口。

## 出口 IP

首张卡每 15 分钟通过 Proxies 策略组查询 Cloudflare 的 [trace 接口](https://www.cloudflare.com/cdn-cgi/trace)，显示该次请求的 IPv4 或 IPv6 地址和国家或地区代码。Cloudflare 可看到该次出口 IP，脚本不保存查询记录。公开截图前请遮住 IP。

不同策略组可能使用不同出口。Proxies 如果选了直连，会显示本地网络的公网 IP。检测失败时不会自动切到直连重试。旧版用户请刷新远程覆写。

## 每组出口归属地

刷新远程覆写后，卡片第一行显示策略组和实测出口国家或地区，例如 **Netflix · 🇭🇰香港**，第二行保留连通状态和节点名。长标题或未收录中文名的地区使用两位地区代码。

每组并行请求服务入口和 Cloudflare trace，均指定该组解析出的同一节点。地区来自 trace 返回的 loc，未使用节点名称推断。查询失败显示「未知」，不自动改走其他出口。该地区只代表本次检测出口，不保证与应用实际请求、服务账号或流媒体解锁地区相同。

每轮最多额外发起 25 次 HTTPS 查询。直连组会让 Cloudflare 看到本地公网 IP，代理组会显示对应出口。脚本不记录 IP，策略组卡上仅显示国家或地区。首张出口 IP 卡仍单独显示 Proxies 的完整地址。

## 服务卡片

卡片显示「可达 · 节点名」。脚本只读本机策略选择，逐层解析嵌套选择组，不改节点。若组名不匹配，请对照 [groups.txt](groups.txt) 和当前配置。自动选择、负载均衡等策略可能无法提供稳定的单一出口。

每张服务卡按 15 分钟间隔配置，刷新会通过获取的出口发送一次 HTTPS HEAD 请求，超时 5 秒。检测地址见 groups.txt。AI 测试 ChatGPT，Crypto 测试 CoinGecko，Proxies 和 Final 使用 Google 的 204 检测地址，Direct 使用苹果中国网站。目标站会看到请求出口 IP。脚本不上传订阅或策略列表，不使用登录 Cookie。

- 彩色「可达」表示入口返回 2xx 或 3xx。重定向、地区限制页也可能返回这些状态，不能证明解锁或登录成功。
- 琥珀色显示 HTTP 状态码，部分站点会拒绝 HEAD 请求。
- 灰色表示未连通、策略组缺失或无法读取。长节点名可能因系统布局截断。

修改 groups.txt 后运行 python3 generate.py（需要 PyYAML），运行 node test.js 验证模拟场景。图标部分来自 [Simple Icons 13.20.0](https://github.com/simple-icons/simple-icons/tree/13.20.0)，商标归对应权利人所有。
