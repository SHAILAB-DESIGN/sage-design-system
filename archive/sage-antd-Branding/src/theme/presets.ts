import { defaultRoles, effectiveRoles, roleKeys, type Mode, type RoleColors, type Settings } from './roles'
import { defaultThemeName, mixColor } from './brand'
type Palette={canvas:string;surface:string;elevated:string;text:string;secondary:string;muted:string;border:string;fill:string;selection:string;primary:string;accent:string}
export type ThemePreset={neutral?:boolean;id:string;name:string;english:string;description:string;radius:number;density:Settings['density'];colors:{light:RoleColors;dark?:RoleColors}}
// Each art direction has its own neutral palette. Semantic states are derived
// within that palette, rather than tinting every control with the accent color.
function compose(p:Palette):RoleColors{
 const base=defaultRoles('light')
 const hover=mixColor(p.selection,p.text,.05),active=mixColor(p.selection,p.text,.09)
 const primaryText=p.surface
 const linkHover=mixColor(p.accent,'#000000',.12)
 const linkActive=mixColor(p.accent,'#000000',.24)
 const statusBg=(color:string)=>mixColor(p.surface,color,.07)
 const statusBorder=(color:string)=>mixColor(p.surface,color,.3)
 return {...base,
  canvas:p.canvas,surface:p.surface,elevated:p.elevated,fill:p.fill,hover,active,
  text:p.text,textSecondary:p.secondary,textMuted:p.muted,placeholder:p.muted,disabledText:mixColor(p.surface,p.text,.3),
  border:p.border,separator:mixColor(p.surface,p.border,.65),inputBorder:mixColor(p.border,p.text,.2),inputHover:p.muted,inputActive:p.secondary,
  overlay:'rgba(20, 20, 20, 0.28)',disabledBg:p.fill,disabledBorder:p.border,
  primary:p.primary,primaryHover:mixColor(p.primary,p.surface,.13),primaryActive:mixColor(p.primary,'#000000',.12),primaryText,
  selection:p.selection,selectionHover:active,selectionText:p.primary,selectionSolidText:primaryText,selectionBorder:mixColor(p.border,p.text,.2),
  link:p.accent,linkHover,linkActive,ring:p.accent,textSelection:mixColor(p.surface,p.accent,.2),
  info:p.accent,infoBg:statusBg(p.accent),infoBorder:statusBorder(p.accent),
  successBg:statusBg(base.success),successBorder:statusBorder(base.success),
  warningBg:statusBg(base.warning),warningBorder:statusBorder(base.warning),
  errorBg:statusBg(base.error),errorBorder:statusBorder(base.error),
 }
}
function preset(id:string,name:string,english:string,description:string,radius:number,density:Settings['density'],light:Palette):ThemePreset{
 return {id,name,english,description,radius,density,colors:{light:compose(light)}}
}
export const themePresets:ThemePreset[]=[
 {id:'default',name:defaultThemeName,english:'Original',description:'暖白与墨色，克制的科研工作台。',radius:6,density:'standard',colors:{light:defaultRoles('light'),dark:defaultRoles('dark')}},
 // Neutral additions: small luminance and temperature shifts; no full-page accent tint.
 {...preset('chalk','清白','Chalk','白底、炭灰文字，轻边界，清爽直接。',6,'standard',
  {canvas:'#fafafa',surface:'#ffffff',elevated:'#ffffff',text:'#202020',secondary:'#565656',muted:'#787878',border:'#e6e6e6',fill:'#f5f5f5',selection:'#ededed',primary:'#2a2a2a',accent:'#365e89'}),neutral:true},
 {...preset('mist','雾银','Mist','微冷浅灰，层次柔和，适合长时间工作。',6,'standard',
  {canvas:'#f3f4f5',surface:'#fcfcfd',elevated:'#ffffff',text:'#292c30',secondary:'#5b6066',muted:'#797f86',border:'#dfe2e5',fill:'#f0f1f3',selection:'#e7e9ec',primary:'#34383d',accent:'#466582'}),neutral:true},
 {...preset('linen','亚麻','Linen','近白的暖灰，轻微纸感，不偏黄。',6,'standard',
  {canvas:'#f6f5f2',surface:'#fdfcf9',elevated:'#fffefc',text:'#302f2c',secondary:'#605e58',muted:'#7e7b73',border:'#e4e1da',fill:'#f2f0eb',selection:'#eae7e0',primary:'#3c3a35',accent:'#52677e'}),neutral:true},
 {...preset('stone','岩灰','Stone','柔灰画布、清晰白卡片，紧凑而安静。',6,'compact',
  {canvas:'#eeefed',surface:'#fafbf9',elevated:'#ffffff',text:'#30322f',secondary:'#60635e',muted:'#7b7f78',border:'#daddd7',fill:'#eff1ed',selection:'#e2e5de',primary:'#3b3e38',accent:'#4c657e'}),neutral:true},
 preset('paper','纸笺','Paper','奶油纸面、棕墨与陶土色，留白更舒展。',6,'comfortable',
  {canvas:'#f3ecdf',surface:'#fffbf2',elevated:'#fffdf7',text:'#332b24',secondary:'#62554a',muted:'#827365',border:'#ded3c1',fill:'#f5eee2',selection:'#ebe1d1',primary:'#42362c',accent:'#985334'}),
 preset('graphite','石墨','Graphite','纯净灰阶、利落直角，专注高密度工作。',0,'compact',
  {canvas:'#f1f2f3',surface:'#ffffff',elevated:'#ffffff',text:'#191b1f',secondary:'#4b5058',muted:'#727883',border:'#d6d8dc',fill:'#f1f2f4',selection:'#e4e6e9',primary:'#25282d',accent:'#345b91'}),
 preset('tundra','苔原','Tundra','雾绿表面、深灰绿控件，柔和且安静。',12,'standard',
  {canvas:'#eaf0e8',surface:'#f8fbf5',elevated:'#ffffff',text:'#27372d',secondary:'#536359',muted:'#738174',border:'#cfdccc',fill:'#edf3e9',selection:'#dee8d9',primary:'#35493c',accent:'#32694f'}),
 preset('tide','潮汐','Tide','冷灰蓝画布、清晰边界，理性的工具感。',6,'compact',
  {canvas:'#eaf0f5',surface:'#f8fbff',elevated:'#ffffff',text:'#243443',secondary:'#4e6477',muted:'#6b8294',border:'#cbd8e2',fill:'#edf3f8',selection:'#dce7ef',primary:'#30485b',accent:'#1c678c'}),
 preset('dusk','暮紫','Dusk','紫灰与柔雾色，大圆角、舒展的节奏。',12,'comfortable',
  {canvas:'#eeeaf4',surface:'#fcf9ff',elevated:'#ffffff',text:'#352d43',secondary:'#665a77',muted:'#847592',border:'#dbd1e7',fill:'#f1ecf6',selection:'#e5dced',primary:'#4a3d59',accent:'#77529a'}),
]
export function applyThemePreset(settings:Settings,id:string):Settings{
 const p=themePresets.find(p=>p.id===id);if(!p)return settings
 const next:Settings={...settings,radius:p.radius,density:p.density,colors:p.id==='default'?{light:{},dark:{}}:{light:{...p.colors.light},dark:{}}}
 if(p.id==='default'){delete next.branding;delete next.lightOnly}
 else {next.lightOnly=true;next.branding={light:{color:p.colors.light.link,sync:true},dark:{color:defaultRoles('dark').link,sync:true}}}
 return next
}
export function activeThemePreset(settings:Settings):ThemePreset|undefined{
 const current={light:effectiveRoles('light',settings),dark:effectiveRoles('dark',settings)}
 return themePresets.find(p=>p.radius===settings.radius&&p.density===settings.density&&(p.id==='default'?!settings.lightOnly:settings.lightOnly===true)&&roleKeys.every(key=>p.colors.light[key]===current.light[key])&&(!p.colors.dark||roleKeys.every(key=>p.colors.dark![key]===current.dark[key])))
}

// Upgrade the previous paired presets without discarding manually edited themes.
export function normalizePresetSettings(settings:Settings):Settings{
 if(settings.lightOnly!==undefined)return settings
 const light=effectiveRoles('light',settings)
 const previous=themePresets.find(p=>p.id!=='default'&&p.radius===settings.radius&&p.density===settings.density&&roleKeys.every(key=>p.colors.light[key]===light[key]))
 return previous?applyThemePreset(settings,previous.id):settings
}
export function effectiveMode(requested:Mode,settings:Settings):Mode{return settings.lightOnly?'light':requested}

