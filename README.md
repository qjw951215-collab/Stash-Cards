# stash第三方服务订阅

在 Stash 的「第三方服务」面板显示 1 张出口 IP 卡和 22 个策略组的出口和入口连通状态。原生策略组列表保持不变。

复制到 Stash → 覆写 → ＋ → 从 URL 添加，启用后进入首页第三方服务面板刷新。需要支持 [tiles](https://stash.wiki/script/tile) 和 [脚本控制 API](https://stash.wiki/script/syntax-and-interface) 的版本。

~~~
https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/Cards.stoverride
~~~

## 出口 IP

首张卡每 15 分钟通过 Proxies 策略组查询 Cloudflare 的 [trace 接口](https://www.cloudflare.com/cdn-cgi/trace)，显示该次请求的 IPv4 或 IPv6 地址和国家或地区代码。Cloudflare 可看到该次出口 IP，脚本不保存查询记录。公开截图前请遮住 IP。

不同策略组可能使用不同出口。Proxies 如果选了直连，会显示本地网络的公网 IP。检测失败时不会自动切到直连重试。旧版用户请刷新远程覆写。

## 服务卡片

卡片显示「可达 · 节点名」。脚本只读本机策略选择，逐层解析嵌套选择组，不改节点。若组名不匹配，请对照 [groups.txt](groups.txt) 和当前配置。自动选择、负载均衡等策略可能无法提供稳定的单一出口。

每张服务卡按 15 分钟间隔配置，刷新会通过获取的出口发送一次 HTTPS HEAD 请求，超时 5 秒。检测地址见 groups.txt。AI 测试 ChatGPT，Crypto 测试 CoinGecko，Proxies 和 Final 使用 Google 的 204 检测地址，Direct 使用苹果中国网站。目标站会看到请求出口 IP。脚本不上传订阅或策略列表，不使用登录 Cookie。

- 彩色「可达」表示入口返回 2xx 或 3xx。重定向、地区限制页也可能返回这些状态，不能证明解锁或登录成功。
- 琥珀色显示 HTTP 状态码，部分站点会拒绝 HEAD 请求。
- 灰色表示未连通、策略组缺失或无法读取。长节点名可能因系统布局截断。

修改 groups.txt 后运行 python3 generate.py（需要 PyYAML），运行 node test.js 验证模拟场景。图标部分来自 [Simple Icons 13.20.0](https://github.com/simple-icons/simple-icons/tree/13.20.0)，商标归对应权利人所有。
