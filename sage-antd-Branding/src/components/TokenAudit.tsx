import type { CSSProperties } from 'react'
import { useEffect, useState } from 'react'
import { Alert, Button, Space, Tag, theme } from 'antd'
import initial from 'virtual:token-audit'
import './token-audit.css'
function explainOther(property:string,expression:string){
 const names:Record<string,string>={maxWidth:'最大宽度',minWidth:'最小宽度',width:'宽度',height:'高度',padding:'内边距',marginTop:'上方间距',marginBottom:'下方间距',size:'尺寸',gap:'间距',gutter:'列间距'}
 const label=names[property]||property
 const value=/^\d+(\.\d+)?$/.test(expression)?`${expression}px`:expression
 return names[property]?`示例${label}设为 ${value}，可能只是展示布局，无需调整。若它需要跟随全站主题变化，再由开发者接入 Token。`:`${label} 使用 ${value}，尚未确定是否需要接入 Token；这不代表存在问题，由开发者核查用途。`
}
export default function TokenAudit({id}:{id:string}){
 const {token}=theme.useToken()
 const [expanded,setExpanded]=useState(false)
 const [report,setReport]=useState(initial),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 useEffect(()=>{if(!import.meta.env.DEV)return;let active=true;fetch('/__token-audit',{cache:'no-store'}).then(async response=>{if(!response.ok)throw Error('无法读取最新检查结果');return response.json()}).then(data=>{if(active)setReport(data)}).catch(()=>{if(active)setError('无法读取最新源码，当前显示构建快照，请重新检查。')});return()=>{active=false}},[id])
 const rows=report.findings.filter(f=>f.component===id),fixes=rows.filter(f=>f.kind==='fix'),reviews=rows.filter(f=>f.kind==='review'),refs=rows.filter(f=>f.kind==='reference'),retained=rows.filter(f=>f.kind==='retained')
 async function run(ids?:string[]){setExpanded(true);setBusy(true);setError('');setNotice('');try{
 const response=await fetch('/__token-audit',ids?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({revision:report.revision,ids})}:{cache:'no-store'})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('当前为静态预览，请在本地开发服务中检查和修改源码。')
 const data=await response.json();if(!response.ok)throw Error(data.error||'检查失败');setReport(data);setNotice(ids?'已修改源码并重新检查，预览会自动更新。':'检查完成。')
 }catch(e){setError(e instanceof Error?e.message:'检查失败')}finally{setBusy(false)}}
 function download(){const blob=new Blob([JSON.stringify({component:id,scope:'显式主题映射、详情示例、目录缩略图',...report,findings:rows},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${id}-token-check.json`;a.click();URL.revokeObjectURL(url)}
 return <section className="token-audit" style={{'--audit-gap':`${token.padding}px`,'--audit-gap-sm':`${token.paddingSM}px`,'--audit-code-y':`${token.paddingXXS}px`,'--audit-code-x':`${token.paddingXS}px`} as CSSProperties}><div className="audit-heading"><div><h3>查看与验收</h3><span className="audit-status">{fixes.length?`${fixes.length} 项可修复`:'未发现明确需修复项'}</span></div><Space><Button aria-expanded={expanded} aria-controls={`audit-details-${id}`} onClick={()=>setExpanded(!expanded)}>{expanded?'收起':'查看详情'}</Button><Button loading={busy} onClick={()=>run()} disabled={!import.meta.env.DEV}>检查 Token</Button></Space></div>
 {error&&!expanded&&<Alert type="error" title={error} showIcon/>}
 {expanded&&<div id={`audit-details-${id}`} className="audit-details">
 <p>检查当前组件的显式主题映射、详情示例与目录缩略图。Ant Design 内部派生样式、共享样式、图片及悬浮／禁用等状态仍需验收；此结果不代表全部样式已通过。</p>
 <Space wrap><Tag>已引用 {refs.length}</Tag><Tag color={fixes.length?'orange':undefined}>可修复 {fixes.length}</Tag></Space>
 <div className="audit-actions">{fixes.length>0&&<Button type="primary" loading={busy} disabled={!import.meta.env.DEV} onClick={()=>run(fixes.map(f=>f.id))}>修复可处理项（{fixes.length}）</Button>}<Button onClick={download}>导出检查结果</Button><Button href="#/theme">调整主题 Token</Button></div>
 {!import.meta.env.DEV&&<p>当前显示构建时的检查结果。修改源码需打开本地开发服务。</p>}
 {error&&<Alert type="error" title={error} showIcon/>}{notice&&<Alert type="success" title={notice} showIcon/>}
 <p>检查时间：{new Date(report.generatedAt).toLocaleString('zh-CN')}。应用替换会写入源码，影响所有使用该示例或映射的位置。</p>
 <div className="audit-rows">{fixes.map(f=><div className="audit-row" key={f.id}><div><strong>{f.property}</strong><Tag>可修复</Tag></div><code>{f.expression}</code><span>替换为</span><code>{f.replacement}</code><small>{f.file}:{f.line}</small>{f.replacement&&<Button size="small" disabled={!import.meta.env.DEV} loading={busy} onClick={()=>run([f.id])}>应用此项</Button>}</div>)}</div>
 {reviews.length>0&&<details><summary>其他检查项（{reviews.length}）</summary><p>以下项目不计入待修复项，无需你确认。开发者可按用途核查。</p>{reviews.map(f=><div className="audit-row" key={f.id}><p>{explainOther(f.property,f.expression)}</p><details><summary>查看代码位置</summary><code>{f.property}: {f.expression}</code><p>{f.file}:{f.line}</p></details></div>)}</details>}
 {retained.length>0&&<details><summary>已核查保留（{retained.length}）</summary>{retained.map(f=><div className="audit-row" key={f.id}><strong>{f.property}: {f.expression}</strong><p>{f.reason}</p><small>{f.file}:{f.line}</small></div>)}</details>}
 <details><summary>查看已引用的 Token（{refs.length}）</summary>{refs.map(f=><div className="audit-row" key={f.id}><strong>{f.property}</strong><code>{f.expression}</code><small>{f.file}:{f.line}</small></div>)}{!refs.length&&<p>未发现显式引用；组件可能通过全局主题继承，需结合主题配置与实际状态检查。</p>}</details>
 </div>}
 </section>
}

