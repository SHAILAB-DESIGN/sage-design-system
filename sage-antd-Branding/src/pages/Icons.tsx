import type { ReactNode } from 'react'
import { useState } from 'react'
import { App, Button, Empty, Input, Pagination, Segmented, Slider, Tag } from 'antd'
import { icons } from 'lucide-react'
import { Icon, type IconName } from '../icons/Icon'
import { iconCatalog } from '../icons/catalog'
import './icons.css'

const allNames = Object.keys(icons) as (keyof typeof icons)[]
const sageEntries = Object.entries(iconCatalog) as [IconName, typeof iconCatalog[IconName]][]
const sizePerPage = 80
const findSage = (name:string) => sageEntries.find(([,entry])=>entry.lucide===name)

export default function Icons({navigation}:{navigation:ReactNode}){
 const {message}=App.useApp()
 const [scope,setScope]=useState<'sage'|'all'>('sage'),[query,setQuery]=useState(''),[page,setPage]=useState(1)
 const [selected,setSelected]=useState<keyof typeof icons>('Plus'),[size,setSize]=useState(24),[stroke,setStroke]=useState(1.75)
 const [tone,setTone]=useState('default')
 const names=scope==='sage'?sageEntries.map(([,entry])=>entry.lucide as keyof typeof icons):allNames
 const results=names.filter(name=>{const entry=findSage(name);return `${name} ${entry?.[0]||''} ${entry?.[1].label||''} ${entry?.[1].usage||''}`.toLowerCase().includes(query.trim().toLowerCase())})
 const Selected=icons[selected],sage=findSage(selected)
 const color=tone==='accent'?'var(--accent)':tone==='muted'?'var(--muted)':'var(--ink)'
 const code=sage?`import { Icon } from './icons/Icon';\n\n<Icon name="${sage[0]}" size={${size}} strokeWidth={${stroke}} />`:`import { ${selected} } from 'lucide-react';\n\n<${selected} size={${size}} strokeWidth={${stroke}} />`
 async function copy(text:string){try{await navigator.clipboard.writeText(text);message.open({type:'success',content:'已复制',icon:<Icon name="success"/>})}catch{message.open({type:'error',content:'复制失败，请选择代码手动复制',icon:<Icon name="error"/>})}}
 function filter(next:'sage'|'all'){setScope(next);setPage(1)}
 return <div className="icon-workspace">
  <aside className="icon-rail">{navigation}<div className="rail-heading">图标集合 <Icon name="library" size={15}/></div>
   <button aria-pressed={scope==='sage'} className={scope==='sage'?'active':''} onClick={()=>filter('sage')}><span>Sage 已接入</span><b>{sageEntries.length}</b></button>
   <button aria-pressed={scope==='all'} className={scope==='all'?'active':''} onClick={()=>filter('all')}><span>Lucide 全部</span><b>{allNames.length}</b></button>
   <details className="icon-rule"><summary>使用规范</summary><p>默认 18px · 线宽 1.75<br/>颜色跟随文字与主题</p><p>只含图标的按钮需要提供可读名称。</p><a href="https://lucide.dev/guide/react" target="_blank" rel="noreferrer">Lucide 官方说明 ↗</a></details>
  </aside>
  <main className="icon-main"><div className="icon-heading"><div><h1>图标</h1></div><Tag>Lucide</Tag></div>
   <div className="icon-tools"><Input aria-label="搜索图标" prefix={<Icon name="search" size={16}/>} placeholder="搜索名称；Sage 图标也支持中文用途…" value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} allowClear={{clearIcon:<Icon name="close" size={14}/>}}/><span>{results.length} 个图标</span></div>
   <div className="icon-grid-scroll"><div className="icon-grid">{results.slice((page-1)*sizePerPage,page*sizePerPage).map(name=>{const Component=icons[name],entry=findSage(name);return <button key={name} aria-label={`查看 ${name}`} aria-pressed={selected===name} className={selected===name?'selected':''} onClick={()=>setSelected(name)}><span className="icon-grid-preview" style={{color}}><Component size={size} strokeWidth={stroke} aria-hidden="true"/></span><strong>{name}</strong><small>{entry?.[1].label||'Lucide'}{entry&&<i title="已接入 Sage"/>}</small></button>})}</div>{!results.length&&<Empty image={<Icon name="search" size={36}/>} description="没有找到图标，试试英文名称或切换集合"/>}</div>
   <footer className="icon-footer"><span>{scope==='sage'?'Sage 统一入口':'完整目录 · 英文名称搜索'}</span><Pagination itemRender={(_,type,original)=>type==='prev'?<button type="button" className="ant-pagination-item-link" aria-label="上一页"><icons.ChevronLeft size={14} aria-hidden="true"/></button>:type==='next'?<button type="button" className="ant-pagination-item-link" aria-label="下一页"><icons.ChevronRight size={14} aria-hidden="true"/></button>:original} simple current={page} total={results.length} pageSize={sizePerPage} showSizeChanger={false} hideOnSinglePage onChange={setPage}/></footer>
  </main>
  <aside className="icon-inspector"><div className="rail-heading">图标检查器 <Button type="text" size="small" onClick={()=>{setSize(24);setStroke(1.75);setTone('default')}}>重置</Button></div>
   <div className="icon-inspector-body"><div className="icon-large-preview" style={{color}}><Selected size={Math.max(40,size*2)} strokeWidth={stroke} aria-hidden="true"/></div><h2>{selected}</h2><p className="icon-description">{sage?.[1].usage||'可作为新图标引入，建议先加入 Sage 统一入口。'}</p><Tag>{sage?'已接入 Sage':'Lucide 目录'}</Tag>
   <div className="icon-setting"><label>尺寸 <code>{size}px</code></label><Slider ariaLabelForHandle="图标尺寸" min={16} max={40} step={2} value={size} onChange={setSize}/></div>
   <div className="icon-setting"><label>线宽 <code>{stroke}</code></label><Slider ariaLabelForHandle="图标线宽" min={1} max={3} step={0.25} value={stroke} onChange={setStroke}/></div>
   <div className="icon-setting"><label>预览颜色</label><Segmented block value={tone} onChange={setTone} options={[{value:'default',label:'正文'},{value:'muted',label:'次要'},{value:'accent',label:'强调'}]}/></div>
   <div className="icon-code-heading"><strong>React 用法</strong><Button size="small" type="text" aria-label="复制图标用法" icon={<Icon name="copy" size={14}/>} onClick={()=>copy(code)}>复制</Button></div><pre tabIndex={0}>{code}</pre><p className="icon-caption">{sage?'导入路径按页面位置调整。':'此图标尚未加入 Sage 名称映射，上方代码可直接使用。'}预览调节不会修改全站规范。</p><Button block onClick={()=>copy(selected)}>复制图标名称</Button>
   </div>
  </aside>
 </div>
}

