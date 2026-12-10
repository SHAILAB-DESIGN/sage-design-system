import { theme } from 'antd'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { defaultSettings, effectiveRoles, parseSettings, type Mode, type Settings } from './roles'
import { normalizePresetSettings } from './presets'
import { onBrand } from './brand'
import { typographyFamilies, densityMetrics } from './theme'
import { ThemeSettingsContext as Context, useThemeSettings } from './theme-context'
const key='sage-theme-settings-v1'
function initial(){try{const text=localStorage.getItem(key);return text?normalizePresetSettings(parseSettings(JSON.parse(text))):defaultSettings()}catch{return defaultSettings()}}
export function ThemeSettingsProvider({children}:{children:ReactNode}){
 const [settings,setSettings]=useState(initial),[saveError,setSaveError]=useState(false),[history,setHistory]=useState({canUndo:false,canRedo:false})
 const current=useRef(settings),past=useRef<Settings[]>([]),future=useRef<Settings[]>([])
 function commit(next:Settings){current.current=next;setSettings(next);try{localStorage.setItem(key,JSON.stringify(next));setSaveError(false)}catch{setSaveError(true)}}
 function update(change:(s:Settings)=>Settings){const next=parseSettings(change(current.current));if(JSON.stringify(next)===JSON.stringify(current.current))return;past.current=[...past.current.slice(-29),current.current];future.current=[];commit(next);setHistory({canUndo:past.current.length>0,canRedo:future.current.length>0})}
 function undo(){const previous=past.current.pop();if(!previous)return;future.current.push(current.current);commit(previous);setHistory({canUndo:past.current.length>0,canRedo:future.current.length>0})}
 function redo(){const next=future.current.pop();if(!next)return;past.current.push(current.current);commit(next);setHistory({canUndo:past.current.length>0,canRedo:future.current.length>0})}
 useEffect(()=>{function sync(event:StorageEvent){if(event.key!==key)return;try{const next=event.newValue?normalizePresetSettings(parseSettings(JSON.parse(event.newValue))):defaultSettings();current.current=next;setSettings(next);past.current=[];future.current=[];setHistory({canUndo:past.current.length>0,canRedo:future.current.length>0});setSaveError(false)}catch{setSaveError(true)}}window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync)},[])
 return <Context.Provider value={{settings,update,undo,redo,...history,saveError,setRole:(mode,role,value)=>update(s=>{const colors={...s.colors[mode]};if(value===undefined)delete colors[role];else colors[role]=value;return {...s,colors:{...s.colors,[mode]:colors}}})}}>{children}</Context.Provider>
}
export function ThemeVariables({mode}:{mode:Mode}){
 const {token}=theme.useToken()
 const {settings}=useThemeSettings()
 useEffect(()=>{const r=effectiveRoles(mode,settings),f=typographyFamilies(mode,settings);const radius=settings.radius===0?0:settings.radius+6
  const vars:Record<string,string>={'--layout-density':String(densityMetrics(settings.density).scale),'--chart-violet':mode==='dark'?'#be9bd5':'#8c40bf','--chart-blue':mode==='dark'?'#88addd':'#3f7dcf','--chart-teal':mode==='dark'?'#71beb0':'#359b8b','--chart-amber':r.warning,'--chart-success':r.success,'--chart-error':r.error,'--chart-neutral':r.textMuted,'--brand-mark':settings.branding?.[mode].color??r.text,'--brand-on-mark':settings.branding?onBrand(settings.branding[mode].color):r.surface,'--font-sans':f.sans,'--font-serif':f.serif,'--canvas':r.canvas,'--catalog-canvas':mode==='light'?'#ffffff':r.canvas,'--surface':r.surface,'--ink':r.text,'--text-secondary':r.textSecondary,'--muted':r.textMuted,'--line':r.border,'--soft':r.fill,'--accent':r.link,'--radius':`${radius}px`,'--radius-control':`${settings.radius}px`,'--selection':r.selection,'--selection-text':r.selectionText,'--selection-border':r.selectionBorder,'--selection-hover':r.selectionHover,'--hover':r.hover,'--focus-ring':r.ring,'--input-active':r.inputActive,'--disabled-border':r.disabledBorder,'--text-selection':r.textSelection}
  for(const key of ['paddingXXS','paddingXS','paddingSM','padding','paddingLG','marginXXS','marginXS','marginSM','margin','marginLG','fontSizeSM','fontSize','fontWeightStrong','borderRadiusSM','lineWidth','motionDurationMid','boxShadowSecondary'] as const){const v=token[key];vars[`--ui-${key}`]=typeof v==='number'&&key!=='fontWeightStrong'?`${v}px`:String(v)}
  for(const [k,v] of Object.entries(vars))document.documentElement.style.setProperty(k,v)
  document.documentElement.dataset.sageMotion=settings.motion?'on':'off'
  return()=>{for(const k of Object.keys(vars))document.documentElement.style.removeProperty(k);delete document.documentElement.dataset.sageMotion}
 },[mode,settings,token]);return null
}

