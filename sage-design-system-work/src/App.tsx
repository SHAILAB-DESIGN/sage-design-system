import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { App as AntApp, Button, ConfigProvider, Skeleton, Tooltip } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { sageTheme, type Mode } from './theme/theme'
import './index.css'
import { ThemeSettingsProvider, ThemeVariables } from './theme/ThemeSettings'
import { useThemeSettings } from './theme/theme-context'
import { antdIcons } from './icons/antdIcons'
import { Icon, type IconName } from './icons/Icon'
import { effectiveMode } from './theme/presets'
import { ModeSwitch } from './components/ModeSwitch'
const BrandGuidelines=lazy(()=>import('./brand/BrandGuidelines'))
const Components=lazy(()=>import('./pages/Components'))
const TokenStudio=lazy(()=>import('./pages/TokenStudio'))
const Icons=lazy(()=>import('./pages/Icons'))
const ThemeStudio=lazy(()=>import('./pages/ThemeStudio'))
const Mapping=lazy(()=>import('./pages/Mapping'))
function route(){return location.hash.slice(1)||'/components'}
const ruleLinks: {key:string;label:string;icon:IconName}[] = [
 {key:'brand',label:'品牌规范',icon:'book'},
 {key:'components',label:'组件',icon:'library'},
 {key:'tokens',label:'颜色与 Token',icon:'color'},
 {key:'icons',label:'图标',icon:'pending'},
 {key:'mapping',label:'规则与映射',icon:'reference'},
]
function RulesNavigation({section}:{section:string}){
 return <nav className="rules-navigation" aria-label="整体规则"><div className="rules-nav-label">整体规则</div>{ruleLinks.map(({key,label,icon})=><a href={`#/${key}`} key={key} aria-current={section===key?'page':undefined} className={section===key?'active':''}><Icon name={icon} size={16}/><span>{label}</span></a>)}</nav>
}
function Shell({mode,onMode,allowDark}:{mode:Mode;onMode:(m:Mode)=>void;allowDark:boolean}){
 const [path,setPath]=useState(route)
 const lastRulesPath=useRef('/components')
 useEffect(()=>{const update=()=>setPath(route());window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[])
 const section=path.startsWith('/brand')?'brand':path.startsWith('/theme')?'theme':path.startsWith('/icons')?'icons':path.startsWith('/tokens')?'tokens':path.startsWith('/mapping')?'mapping':'components'
 useEffect(()=>{if(section!=='theme')lastRulesPath.current=path},[path,section])
 const navigation=<RulesNavigation section={section}/>
 return <div className="site"><header className="app-header"><a className="brand" href="#/components"><span className="brand-mark"><span>s</span></span><span className="brand-copy"><strong>Sage</strong><span className="brand-sub">Design System</span></span></a><div className="header-end">{section==='theme'?<Button type="text" icon={<Icon name="library" size={16}/>} onClick={()=>{location.hash=lastRulesPath.current}}>返回规则</Button>:<Tooltip title="调整全站主题"><Button type="text" href="#/theme" icon={<Icon name="color" size={16}/>}>主题配置</Button></Tooltip>}{allowDark&&<><span className="header-divider"/><ModeSwitch mode={mode} onMode={onMode}/></>}</div></header><Suspense fallback={<div style={{padding:40}}><Skeleton active/></div>}>{section==='brand'?<BrandGuidelines mode={mode} path={path} onMode={onMode} onNavigate={nextPath=>{location.hash=nextPath}}/>:section==='theme'?<ThemeStudio mode={mode}/>:section==='icons'?<Icons navigation={navigation}/>:section==='tokens'?<TokenStudio mode={mode} navigation={navigation}/>:section==='mapping'?<div className="rules-workspace"><aside className="rules-rail">{navigation}</aside><main className="mapping-page"><Mapping mode={mode}/></main></div>:<Components navigation={navigation} id={decodeURIComponent(path.split('/')[2]||'')} onNavigate={id=>{location.hash='/components'+(id?'/'+id:'')}}/>}</Suspense></div>
}

function ThemedApp(){const {settings}=useThemeSettings();const [requestedMode,setMode]=useState<Mode>(()=>{try{return localStorage.getItem('sage-mode')==='dark'?'dark':'light'}catch{return 'light'}});const mode=effectiveMode(requestedMode,settings);function changeMode(m:Mode){setMode(m);try{localStorage.setItem('sage-mode',m)}catch{/* storage is optional */}}return <ConfigProvider {...antdIcons} locale={zhCN} theme={sageTheme(mode,settings)}><AntApp><ThemeVariables mode={mode}/><Shell mode={mode} onMode={changeMode} allowDark={!settings.lightOnly}/></AntApp></ConfigProvider>}

export default function App(){return <ThemeSettingsProvider><ThemedApp/></ThemeSettingsProvider>}
