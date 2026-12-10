import { useEffect, useState, type CSSProperties } from 'react'
import { App, Button } from 'antd'
import { Trash2 } from 'lucide-react'
import { Icon } from '../icons/Icon'
import { useThemeSettings } from '../theme/theme-context'
import { activeThemePreset, applyThemePreset, themePresets, type ThemePreset } from '../theme/presets'
import { effectiveRoles, parseSettings, type Settings, type Mode } from '../theme/roles'
const savedKey='sage-personal-themes-v1'
function readSaved():{name:string;settings:Settings}[]{try{return JSON.parse(localStorage.getItem(savedKey)||'[]').slice(0,20).map((v:{name:string;settings:unknown})=>({name:String(v.name),settings:parseSettings(v.settings)}))}catch{return []}}
const densityLabels={compact:'紧凑',standard:'标准',comfortable:'舒展'}
function MiniTheme({preset,mode}:{preset:Pick<ThemePreset,'colors'|'radius'>;mode:Mode}){
 const r=preset.colors[mode]??preset.colors.light
 const style={'--p-canvas':r.canvas,'--p-surface':r.surface,'--p-text':r.text,'--p-muted':r.textMuted,'--p-border':r.border,'--p-selection':r.selection,'--p-primary':r.primary,'--p-on-primary':r.primaryText,'--p-accent':r.link,'--p-radius':`${Math.min(6,preset.radius)}px`} as CSSProperties
 return <span className="preset-mini" style={style} aria-hidden="true"><span className="preset-mini-top"><i/><i/><i/><small>{mode==='light'?'亮色':'暗色'}</small></span><span className="preset-mini-layout"><span className="preset-mini-rail"><i/><i/><i/></span><span className="preset-mini-content"><b>Aa</b><span className="preset-mini-line"/><span className="preset-mini-input"/><span className="preset-mini-actions"><i>开始</i><em>详情</em></span></span></span></span>
}
export default function ThemePresets(){
 const {settings,update}=useThemeSettings(),{message}=App.useApp()
 const [saved,setSaved]=useState(readSaved)
 useEffect(()=>{const sync=()=>setSaved(readSaved());window.addEventListener('sage-presets-changed',sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener('sage-presets-changed',sync);window.removeEventListener('storage',sync)}},[])
 const selected=activeThemePreset(settings)
 function card(p:ThemePreset){return <button type="button" className="theme-preset-card" key={p.id} title={p.description} aria-label={'应用'+p.name+'主题'} aria-pressed={selected?.id===p.id} onClick={()=>{update(s=>applyThemePreset(s,p.id));message.success('已应用「'+p.name+'」，可撤销')}}><span className="theme-preset-thumbnail"><MiniTheme preset={p} mode="light"/></span><span className="theme-preset-copy"><span className="theme-preset-name"><strong>{p.name}</strong></span><span className="theme-preset-meta">{p.radius===0?'直角':`${p.radius} px 圆角`} · {densityLabels[p.density]} · {p.colors.dark?'亮 / 暗':'仅亮色'}</span></span><span className="theme-preset-selected" aria-hidden="true">{selected?.id===p.id&&<Icon name="check" size={14}/>}</span></button>}

 return <div className="theme-presets"><div className="theme-preset-list">{themePresets.map(card)}{saved.map((item,i)=><div className="saved-theme-row" key={i}><button className="theme-preset-card" aria-label={'应用'+item.name+'主题'} onClick={()=>{update(()=>item.settings);message.success('已应用「'+item.name+'」，可撤销')}}><span className="theme-preset-thumbnail"><MiniTheme preset={{radius:item.settings.radius,colors:{light:effectiveRoles('light',item.settings),dark:effectiveRoles('dark',item.settings)}}} mode="light"/></span><span className="theme-preset-copy"><span className="theme-preset-name"><strong>{item.name}</strong></span><span className="theme-preset-meta">{item.settings.radius===0?'直角':`${item.settings.radius} px 圆角`} · {densityLabels[item.settings.density]} · {item.settings.lightOnly?'仅亮色':'亮 / 暗'}</span></span><span className="theme-preset-selected" aria-hidden="true"/></button><Button className="saved-theme-delete" type="text" size="small" icon={<Trash2 size={14}/>} title="删除主题" aria-label={'删除预设 '+item.name} onClick={()=>{try{const next=saved.filter((_,n)=>n!==i);localStorage.setItem(savedKey,JSON.stringify(next));setSaved(next);window.dispatchEvent(new Event('sage-presets-changed'))}catch{message.error('删除失败')}}}/></div>)}</div></div>
}

