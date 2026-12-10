import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { App, Alert, Button, Input, Modal, Tooltip } from 'antd'
import { Icon, type IconName } from '../icons/Icon'
import { useThemeSettings } from '../theme/theme-context'
import { defaultSettings, parseSettings, type Mode } from '../theme/roles'
import './theme-studio.css'
import ThemeControls from './ThemeControls'
import { normalizePresetSettings } from '../theme/presets'
import ThemeCases from './ThemeCases'

const themeCases: { id: string; label: string; icon: IconName }[] = [{id:'projects',label:'科研管理平台',icon:'folder'},{id:'dashboard',label:'数据看板',icon:'number'},{id:'chat',label:'AI 对话',icon:'chat'},{id:'website',label:'官网',icon:'library'}]
export default function ThemeStudio({mode}:{mode:Mode}){
 const {settings,update,undo,redo,canUndo,canRedo}=useThemeSettings()
 const {message,modal}=App.useApp()
 const [importOpen,setImportOpen]=useState(false),[importText,setImportText]=useState(''),[importError,setImportError]=useState('')
 const layoutRef=useRef<HTMLDivElement>(null)
 const [panelWidth,setPanelWidth]=useState(350),[layoutWidth,setLayoutWidth]=useState(0),[dragging,setDragging]=useState(false)
 const maxPanelWidth=Math.max(300,Math.min(720,layoutWidth-380))
 const actualPanelWidth=Math.min(panelWidth,maxPanelWidth)
 useEffect(()=>{const element=layoutRef.current;if(!element)return;const observer=new ResizeObserver(([entry])=>setLayoutWidth(entry.contentRect.width));observer.observe(element);return()=>observer.disconnect()},[])
 function resizePanel(clientX:number){const left=layoutRef.current?.getBoundingClientRect().left??0;setPanelWidth(Math.max(300,Math.min(maxPanelWidth,clientX-left)))}
 const [previewKind,setPreviewKind]=useState('projects')
 function exportTheme(){const blob=new Blob([JSON.stringify(settings,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sage-theme-settings.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function importTheme(){try{const next=normalizePresetSettings(parseSettings(JSON.parse(importText)));update(()=>next);setImportOpen(false);setImportError('');message.success('配置已应用到全站')}catch(e){setImportError(e instanceof Error?e.message:'JSON 格式错误')}}
 function resetAll(){modal.confirm({title:'恢复 Sage Inkstone 默认主题？',icon:<Icon name="reset"/>,content:'亮暗颜色、字体、圆角和密度将恢复默认。之后可以通过撤销恢复本次修改。',okText:'恢复默认',cancelText:'取消',onOk:()=>update(()=>defaultSettings())})}
 return <div className="theme-studio">
  <header className="theme-bar"><h1>主题配置</h1><div className="theme-actions"><Tooltip title="撤销"><Button size="small" type="text" aria-label="撤销主题修改" disabled={!canUndo} icon={<Icon name="reset" size={15}/>} onClick={undo}/></Tooltip><Tooltip title="重做"><Button size="small" type="text" aria-label="重做主题修改" disabled={!canRedo} icon={<Icon name="reset" size={15} style={{transform:'scaleX(-1)'}}/>} onClick={redo}/></Tooltip><span className="theme-action-divider"/><Button size="small" onClick={()=>{setImportOpen(true);setImportError('')}}>导入</Button><Button size="small" onClick={exportTheme}>导出 JSON</Button></div></header>
  <div ref={layoutRef} className={'theme-layout theme-resizable'+(dragging?' is-resizing':'')} style={{'--theme-panel-width':`${actualPanelWidth}px`} as CSSProperties}><ThemeControls mode={mode} onReset={resetAll}/>
  <div className="theme-resize-handle" role="separator" aria-label="调整配置区宽度" aria-orientation="vertical" aria-valuemin={300} aria-valuemax={maxPanelWidth} aria-valuenow={actualPanelWidth} tabIndex={0} title="拖动调整宽度，双击恢复默认" onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);setDragging(true)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))resizePanel(e.clientX)}} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);setDragging(false)}} onPointerCancel={()=>setDragging(false)} onLostPointerCapture={()=>setDragging(false)} onDoubleClick={()=>setPanelWidth(350)} onKeyDown={e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();setPanelWidth(e.key==='Home'?300:e.key==='End'?maxPanelWidth:Math.max(300,Math.min(maxPanelWidth,actualPanelWidth+(e.key==='ArrowRight'?20:-20))))}}}><span/></div>
  <main className="theme-live"><div className="theme-preview-toolbar"><div className="theme-preview-tabs" role="group" aria-label="场景预览">{themeCases.map(item=><button key={item.id} aria-pressed={previewKind===item.id} onClick={()=>setPreviewKind(item.id)}><Icon name={item.icon} size={14}/>{item.label}</button>)}</div></div><div className="theme-preview-scroll" key={previewKind}><ThemeCases kind={previewKind} onNavigate={setPreviewKind}/></div></main></div>
  <Modal title="导入 Sage 主题配置" open={importOpen} onCancel={()=>setImportOpen(false)} onOk={importTheme} okText="应用到全站"><p>粘贴本配置器导出的 JSON，导入后可撤销。</p><Input.TextArea aria-label="主题配置 JSON" rows={12} value={importText} onChange={e=>setImportText(e.target.value)}/>{importError&&<Alert type="error" title={importError} style={{marginTop:12}}/>}</Modal>
 </div>
}

