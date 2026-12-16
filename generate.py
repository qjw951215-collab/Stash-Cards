import json
from pathlib import Path
import yaml
root='https://raw.githubusercontent.com/qjw951215-collab/Stash-Cards/main/'
Path('v3').mkdir(exist_ok=True)
tiles=[]
scripts={}
for line in Path('groups.txt').read_text().splitlines():
    group,color,icon,target=line.split()
    wallet = icon in ('bybit', 'krak', 'bitget')
    title = {'openai':'ChatGPT','tv':'myTV SUPER','epicgames':'Epic Games',
             'tiktok':'TikTok','disney':'Disney+','googlescholar':'Google 学术',
             'bahamut':'巴哈姆特','bilibili':'哔哩哔哩','route':'代理节点',
             'direct':'直连','final':'默认分流'}.get(icon, group.replace('_', ' '))
    image = Path('v3/icons', icon+'.png')
    if not image.exists():
        image = Path('icons', icon+'.png')
    assert image.is_file(), image
    if wallet:
        group = '钱包固定 · TW'
    name='sc3-'+icon
    scripts[name]={'url':root+('v3/wallet.js' if wallet else 'v3/card.js'),'interval':86400}
    tiles.append(dict(name=name,title=title,content='正在检测',collapsed=True,interval=900,
      icon=root+image.as_posix(),backgroundColor='#707887',
      argument=json.dumps(dict(group=group,color='#'+color,url='https://'+target,title=title),ensure_ascii=False)))
scripts['sc3-ip']={'url':root+'v3/ip.js','interval':86400}
tiles.insert(0,dict(name='sc3-ip',title='出口 IP',content='正在检测',collapsed=True,
    interval=900,icon='globe',backgroundColor='#087D93'))
config=dict(name='stash第三方服务订阅',desc='逐组检测出口归属地、当前节点与服务连通状态',category='网络工具',icon=root+'icons/cards.png',tiles=tiles)
config['script-providers']=scripts
Path('v3/Cards.stoverride').write_text(yaml.safe_dump(config,allow_unicode=True,sort_keys=False,width=500))

Path('v3/wallet.js').write_bytes(Path('card.js').read_bytes())
for f in ('card.js','ip.js'):
    Path('v3',f).write_bytes(Path(f).read_bytes())
