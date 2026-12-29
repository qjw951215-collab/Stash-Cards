# Stash 第三方服务磁贴 · V3

[项目与订阅总目录](https://github.com/qjw951215-collab/OpenClash-Loon-Rules#项目与订阅总目录) / 实用工具 · Stash

Stash dashboard tiles for service reachability, selected outbound node and exit IP region. Read-only checks do not change routing or prove service unlock.

**快速入口 / Quick links：** [V3 覆写订阅](https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/v3/Cards.stoverride)


1 张出口 IP 卡和 25 张服务卡。应用使用品牌图标，直连、代理和默认分流保留功能图标。卡片只检测，不切换节点。

## 唯一订阅地址

~~~
https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/v3/Cards.stoverride
~~~

已用 V3 的用户直接刷新覆写，再进入首页「第三方服务」刷新磁贴。旧版根目录订阅已停止维护并移除，请停用旧版，在 **覆写 → ＋ → 从 URL 添加** 导入上面的地址并启用。请勿同时启用两份。

## 钱包卡片

Bybit、Krak 和 Bitget Wallet 在 Crypto 后面，共用「钱包固定 · TW」策略组。请先在该组中确认节点。尚未建组的用户可参考[钱包分流设置](https://github.com/qjw951215-collab/stable-wallet-rules#stash)。官网响应无法验证账户或交易功能。

## 无法读取策略组时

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

修改 groups.txt 后运行 python3 generate.py（需要 PyYAML），运行 node test.js 验证模拟场景。应用图标来自各服务网站的 favicon（通过 Google S2 获取），随仓库托管。部分功能图标来自 [Simple Icons 13.20.0](https://github.com/simple-icons/simple-icons/tree/13.20.0)，商标归对应权利人所有。


## 支持项目 / Support this project

如果这个项目为你节省了时间、解决了实际问题，欢迎自愿请维护者喝杯咖啡，支持项目后续工作，包括服务检测磁贴维护与客户端兼容性核对。每一份鼓励都能让持续维护多一份动力。

| 支付宝 | 微信支付 |
| :---: | :---: |
| <a href="https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/alipay.jpg"><img src="https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/alipay.jpg" alt="支付宝自愿赞赏二维码" width="180"></a> | <a href="https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/wechat.jpg"><img src="https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/wechat.jpg" alt="微信自愿赞赏二维码" width="180"></a> |
| [查看原图](https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/alipay.jpg) | [查看原图](https://raw.githubusercontent.com/qjw951215-collab/Solar-Multi-Model-MCP/main/docs/assets/support/wechat.jpg) |

**赞赏完全自愿。** 本仓库现有免费功能和使用方式保持不变，是否赞赏不影响下载、订阅或更新，也不承诺额外服务。感谢每一位使用、反馈和支持此项目的朋友！

### 反馈与 Star / Feedback

如果项目对你有帮助，欢迎在仓库右上角点击 ⭐ Star，方便之后找到更新。If this project helps, consider starring it. [反馈问题 / Issues](https://github.com/qjw951215-collab/Stash-Cards/issues) 时请不要附上账号、密码或私有订阅地址。

**相关项目 / Related projects：** [Apple-ai](https://github.com/qjw951215-collab/Apple-ai) · [stable-wallet-rules](https://github.com/qjw951215-collab/stable-wallet-rules) · [Shadowrocket-Stash-AdBlock](https://github.com/qjw951215-collab/Shadowrocket-Stash-AdBlock)
