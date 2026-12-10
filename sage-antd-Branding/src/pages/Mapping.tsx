import { useState } from 'react'
import { Button, Input, Table, Tag } from 'antd'
import { defaultRoles, effectiveRoles, roleKeys, roleRules, type Mode } from '../theme/roles'
import { useThemeSettings } from '../theme/theme-context'
import sourceMeta from '../../docs/configurator-source-meta.json'
export default function Mapping({mode}:{mode:Mode}){
 const {settings}=useThemeSettings(),[query,setQuery]=useState(''),[source,setSource]=useState(false)
 const base=defaultRoles(mode),current=effectiveRoles(mode,settings)
 const rows=roleKeys.filter(key=>(key+' '+roleRules[key].label+' '+roleRules[key].source).toLowerCase().includes(query.toLowerCase())).map(key=>({key,...roleRules[key],base:base[key],current:current[key],modified:settings.colors[mode][key]!==undefined}))
 return <><div className="page-heading"><div><h1>规则与映射</h1></div><Button type="primary" href="#/theme">主题配置</Button></div>

 <div style={{display:'flex',gap:12,margin:'20px 0'}}><Input aria-label="搜索规则映射" placeholder="搜索角色、名称或源 Token" value={query} onChange={e=>setQuery(e.target.value)}/><Button onClick={()=>setSource(!source)}>{source?'收起来源':'查看来源'}</Button></div>
 {source&&<section style={{padding:20,background:'var(--soft)',marginBottom:20,borderRadius:'var(--radius)'}}><h3>主题配置器_副本.html → shared/js/theme-data.js → themeData.meta</h3><p>以下为原文件中的说明摘录；palette 字段可能与初始实际值不一致，未用作当前颜色值。</p><pre style={{maxHeight:320,overflow:'auto',fontSize:12}}>{JSON.stringify(sourceMeta,null,2)}</pre><p>按钮：.button-primary / :hover / :active；链接：.link-button；选中：selection / selection-foreground；输入边框：input；键盘焦点：ring。</p><p>原文件 applyBrand 的 sync 默认关闭。当前配置器修改品牌色时自动联动链接、焦点环与信息强调，常规按钮和选中控件保持独立；单独编辑颜色规则时只修改该项。</p></section>}
 <Table rowKey="key" size="small" pagination={false} scroll={{x:1050}} dataSource={rows} expandable={{expandedRowRender:r=><div style={{lineHeight:1.9}}><p>{r.description}</p><p>来源位置：{r.origin}</p><p>应用范围：{r.targets.join(' · ')}</p></div>}} columns={[{title:'用途规则',dataIndex:'label',width:140,render:(v,r)=><><strong>{v}</strong><br/><code>{r.key}</code></>},{title:'Sage 源 Token',dataIndex:'source',width:300},{title:'原始值',dataIndex:'base',render:v=><code>{v}</code>},{title:'当前生效值',dataIndex:'current',render:(v,r)=><><i className="mini-swatch" style={{display:'inline-block',background:v,verticalAlign:'middle',marginRight:8}}/><code>{v}</code>{r.modified&&<Tag style={{marginLeft:8}}>已覆盖</Tag>}</>},{title:'影响范围',dataIndex:'targets',width:230,render:v=>(v as string[]).join(' · ')}]}/>
</>
}

