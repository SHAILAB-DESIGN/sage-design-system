import { titleFonts } from '../theme/title-fonts'
import { useState } from 'react'
import ThemePresets from './ThemePresets'
import AITheme from './AITheme'
import { App, Alert, Button, Checkbox, ColorPicker, Input, Slider, Popover, Segmented, Select, Switch, Tooltip } from 'antd'
import { Icon } from '../icons/Icon'
import { useThemeSettings } from '../theme/theme-context'
import { defaultRoles, effectiveRoles, isColor, roleGroups, roleKeys, roleRules, type Mode, type RoleKey } from '../theme/roles'
import { applyBrand, brandPalette, brandState, sourceBrandPalette } from '../theme/brand'

const basicGroups: {name:string;en:string;keys:RoleKey[]}[]=[
 {name:'背景与表面',en:'SURFACES',keys:['canvas','surface','elevated','fill']},
 {name:'文字与边框',en:'TEXT & BORDER',keys:['text','textSecondary','textMuted','border','inputBorder']},
 {name:'操作与交互',en:'INTERACTIONS',keys:['primary','primaryHover','primaryText','link','selection','ring']},
 {name:'语义色',en:'SEMANTIC COLORS',keys:['success','warning','error','info']},
]
const radiusMarks={0:'方角',6:'标准',12:'圆润',20:'大圆'}
const quickColors=['#1554a8','#8c40bf','#359b8b','#6e8a49','#c58d3d','#c96b68','#667085']
function ColorRow({name,mode}:{name:RoleKey;mode:Mode}){
 const {settings,setRole}=useThemeSettings(),{message}=App.useApp()
 const value=effectiveRoles(mode,settings)[name],rule=roleRules[name],modified=settings.colors[mode][name]!==undefined
 return <div className={'restore-token-row'+(modified?' modified':'')}>
  <Popover placement="right" trigger="click" title={rule.label} content={<div className="restore-rule-info"><p>{rule.description}</p><p>源 Token：{rule.source}</p><p>默认值：{defaultRoles(mode)[name]}</p><p>影响范围：{rule.targets.join(' · ')}</p><a href="#/mapping">查看完整规则与映射</a></div>}><button className="restore-token-label" aria-label={'查看规则 '+rule.label}><span>{rule.label}{modified&&<i/>}</span></button></Popover>
  <div className="restore-token-input"><ColorPicker size="small" styles={{root:{display:'inline-flex',alignItems:'center',justifyContent:'center',flex:'0 0 16px',width:16,height:16,minWidth:16,minHeight:16,padding:0,border:0,background:'none'},body:{width:16,height:16,borderRadius:3},content:{width:'100%',height:'100%',borderRadius:'inherit'}}} aria-label={'选择'+rule.label} value={value} onChangeComplete={color=>setRole(mode,name,color.toHexString())}/><Input variant="borderless" key={value} aria-label={rule.label+'颜色'} defaultValue={value} onPressEnter={e=>e.currentTarget.blur()} onBlur={e=>{const v=e.target.value.trim();if(v===value)return;if(isColor(v))setRole(mode,name,v);else{e.target.value=value;message.error('请输入 HEX 或 RGB / RGBA 颜色')}}}/></div>
  <Tooltip title="恢复源 Token"><Button className="restore-reset" disabled={!modified} size="small" type="text" aria-label={'重置'+rule.label} icon={<Icon name="reset" size={12}/>} onClick={()=>setRole(mode,name)}/></Tooltip>
 </div>
}
export default function ThemeControls({mode,onReset}:{mode:Mode;onReset:()=>void}){
 const {settings,update,saveError}=useThemeSettings(),{message}=App.useApp()
 const [panel,setPanel]=useState('basic'),[advanced,setAdvanced]=useState(false),[query,setQuery]=useState(''),[group,setGroup]=useState('全部'),[modifiedOnly,setModifiedOnly]=useState(false)
 const brand=brandState(settings,mode),palette=brand.color.toLowerCase()===sourceBrandPalette(mode)[5].toLowerCase()?sourceBrandPalette(mode):brandPalette(brand.color)
 const rows=roleKeys.filter(key=>(group==='全部'||roleRules[key].group===group)&&(!modifiedOnly||settings.colors[mode][key]!==undefined)&&(key+' '+roleRules[key].label+' '+roleRules[key].description).toLowerCase().includes(query.trim().toLowerCase()))
 function setBrand(color:string){update(s=>applyBrand(s,mode,color))}
 async function copyColor(color:string){try{await navigator.clipboard.writeText(color);message.success('已复制 '+color)}catch{message.error('复制不可用，请手动复制色值')}}
 return <aside className="theme-settings-panel restored-controls" aria-label="主题编辑面板">
  <div className="restore-tabs" role="group" aria-label="配置类型">{[['basic','基础配置'],['presets','主题预设'],['ai','AI 定制']].map(([key,label])=><button key={key} aria-pressed={panel===key} onClick={()=>setPanel(key)}>{key==='ai'&&<Icon name="sparkles" size={14} style={{verticalAlign:'middle',marginRight:4}}/>}{label}</button>)}<Tooltip title="恢复默认"><Button className="restore-default-button" type="text" size="small" aria-label="恢复默认主题" icon={<Icon name="reset" size={15}/>} onClick={onReset}/></Tooltip></div>
  <div className={"theme-editor restore-scroll"+(panel==='ai'?' theme-editor-chat':'')}>
   {saveError&&<Alert type="error" showIcon title="保存失败，请导出备份"/>}
   <div hidden={panel==='ai'}>{panel==='basic'?<>
    <div className="restore-advanced-toggle"><span id="advanced-config-label">高级配置</span><Switch size="small" aria-labelledby="advanced-config-label" checked={advanced} onChange={setAdvanced}/></div>
    <section className="restore-section restore-brand-section"><div className="restore-section-title"><h3>品牌色</h3></div>
     <div className="restore-brand-editor"><ColorPicker aria-label="品牌颜色" value={brand.color} onChangeComplete={color=>setBrand(color.toHexString())}/><div className="restore-brand-value"><div><Input id="sage-brand-hex" aria-label="品牌颜色值" variant="borderless" key={brand.color} defaultValue={brand.color} onPressEnter={e=>e.currentTarget.blur()} onBlur={e=>{const value=e.target.value.trim();if(/^#[a-f\d]{6}$/i.test(value))setBrand(value);else{e.target.value=brand.color;message.error('品牌色请输入六位 HEX 色值')}}}/><small>HEX</small></div></div></div>
     <div className="restore-quick-colors" role="group" aria-label="快捷品牌色">{quickColors.map(color=><Tooltip key={color} title={color}><button style={{background:color}} aria-label={'使用品牌色 '+color} aria-pressed={brand.color.toLowerCase()===color} onClick={()=>setBrand(color)}/></Tooltip>)}</div>
     <div className="restore-palette" role="group" aria-label="品牌色阶">{palette.map((color,i)=><Tooltip key={i} title={color}><button aria-label={'复制品牌色阶 '+(i+1)} style={{background:color}} onClick={()=>copyColor(color)}/></Tooltip>)}</div>

    </section>
    {advanced?<>

    <div className="restore-token-tools"><Input aria-label="搜索主题规则" prefix={<Icon name="search" size={14}/>} placeholder="搜索变量名称或用途" value={query} onChange={e=>setQuery(e.target.value)}/><div><Select aria-label="颜色规则分类" value={group} onChange={setGroup} options={['全部',...roleGroups].map(value=>({value,label:value==='全部'?'全部颜色变量':value}))}/><Checkbox checked={modifiedOnly} onChange={e=>setModifiedOnly(e.target.checked)}>仅看已修改</Checkbox></div></div>
    {roleGroups.map(g=>{const keys=rows.filter(key=>roleRules[key].group===g);return keys.length>0&&<section className="restore-section restore-all-group" key={g}><div className="restore-section-title"><h3>{g}</h3><span>{keys.length}</span></div>{keys.map(key=><ColorRow key={key} name={key} mode={mode}/>)}</section>})}
    {!rows.length&&<p className="theme-empty">未找到相关变量，请调整关键词或筛选。</p>}
   </>:basicGroups.map(g=><section className="restore-section" key={g.name}><div className="restore-section-title"><h3>{g.name}</h3></div>{g.keys.map(key=><ColorRow key={key} name={key} mode={mode}/>)}</section>)}

    <section className="restore-section restore-foundation-section"><div className="restore-section-title"><h3>字体与尺寸</h3></div>
<div className="theme-foundations"><label>正文字体<Input aria-label="界面正文字体" key={settings.sans} defaultValue={settings.sans} onBlur={e=>{try{update(s=>({...s,sans:e.target.value}))}catch{e.target.value=settings.sans;message.error('请输入有效字体名称')}}}/></label><label>标题字体<Select aria-label="标题字体" value={settings.serif} options={titleFonts} onChange={serif=>update(s=>({...s,serif}))}/><small>默认保留思源宋体；其他字体需本机安装，缺失时使用备用字体。英文字体的中文使用备用字体。</small></label><div className="theme-radius-control"><div className="theme-radius-heading"><span id="sage-radius-label">控件圆角</span><output aria-live="polite">{settings.radius} px</output></div><Slider ariaLabelledByForHandle="sage-radius-label" ariaValueTextFormatterForHandle={value=>`${value} 像素圆角`} min={0} max={20} step={null} marks={Object.hasOwn(radiusMarks,settings.radius)?radiusMarks:{...radiusMarks,[settings.radius]:''}} value={settings.radius} onChange={radius=>update(s=>({...s,radius}))} tooltip={{formatter:value=>`${value} px`}}/></div><label>界面密度<Segmented block value={settings.density} options={[{value:'compact',label:'紧凑'},{value:'standard',label:'标准'},{value:'comfortable',label:'宽松'}]} onChange={density=>update(s=>({...s,density:density as typeof s.density}))}/></label><div className="theme-motion"><div>标准动效<small>关闭后减少组件和加载动画。</small></div><Switch aria-label="标准动效" checked={settings.motion} onChange={motion=>update(s=>({...s,motion}))}/></div></div>    </section></>:<ThemePresets/>}</div><div className="ai-theme-panel" hidden={panel!=='ai'}><AITheme/></div>
  </div>
 </aside>
}

