import resolved from './resolved.json'
export type Mode = 'light' | 'dark'
export type Rule = {label:string; group:string; source:string; description:string; targets:string[]; origin?:string}
const rule=(label:string,group:string,source:string,description:string,targets:string[],origin='themeData.meta')=>({label,group,source,description,targets,origin})
export const roleRules = {
 primary:rule('主操作背景','主操作','Color Semantic/action/Strong 强调','主要按钮的默认实底。独立于链接和选中状态。',['Button / colorPrimary'],'meta.primary + .button-primary'),
 primaryHover:rule('主操作悬浮','主操作','Color Semantic/action/Default 默认','鼠标悬浮在主要按钮时的背景。',['Button / colorPrimaryHover'],'meta.primary-hover + .button-primary:hover'),
 primaryActive:rule('主操作按下','主操作','Color Semantic/action/Strong 强调','按住主要按钮时的背景。',['Button / colorPrimaryActive'],'preview .button-primary:active'),
 primaryText:rule('主操作文字','主操作','Color Semantic/action/Invert 反色','主要按钮实底上的文字与图标。',['Button.primaryColor'],'meta.primary-foreground'),
 link:rule('链接默认','链接','Color Semantic/brand/blue-6 常规','链接文字、文字链接按钮。',['colorLink','Button link'],'meta.link'),
 linkHover:rule('链接悬浮','链接','Color Semantic/brand/blue-5 悬浮','链接悬浮色。',['colorLinkHover'],'meta.link-hover'),
 linkActive:rule('链接按下','链接','Color Semantic/brand/blue-7 加重','链接按下色。',['colorLinkActive'],'meta.link-active'),
 selection:rule('选中背景','选中','Color Semantic/surface/Focus 强调','常规导航与列表选中项使用中性浅背景，品牌蓝保留给链接与核心强调。',['Menu','Select','Tree','Table','Segmented'],'meta.selection + adaptAnt'),
 selectionHover:rule('选中项悬浮','选中','Color Semantic/surface/Deep 加深','已选中项目再次悬浮的背景。',['Table.rowSelectedHoverBg','Select.optionActiveBg'],'preview selection-hover + adaptAnt'),
 selectionText:rule('选中文字 / 实底','选中','Color Semantic/action/Strong 强调','常规选中项文字及勾选框、单选、开关的实底，默认使用中性色。',['Menu.itemSelectedColor','Select.optionSelectedColor','Checkbox','Radio','Switch'],'meta.selection-foreground'),
 selectionBorder:rule('选中边框','选中','Color Semantic/line/Deep 加深','选中项边界。',['Pagination','Radio button','自定义导航'],'meta.selection-border'),
 selectionSolidText:rule('选中实底文字','选中','Color Semantic/text/Invert 反色','勾选符号、日期实底选中项的反色文字。',['Checkbox','Radio solid','DatePicker selected'],'Sage 对实底选中控件的补充规则'),
 textSelection:rule('文字选区','选中','Color Semantic/brand/blue-2 极弱','鼠标拖动选择文字时的底色。',['::selection'],'meta.text-selection'),
 inputBorder:rule('输入默认边框','输入与焦点','Color Semantic/line/Deep 加深','输入框未激活时的边框。',['Input','InputNumber','Select','DatePicker'],'Sage 默认边框规则'),
 inputHover:rule('输入悬浮边框','输入与焦点','Color Semantic/line/Active 激活','悬浮和激活输入控件的边界。',['Input.hoverBorderColor','Select.hoverBorderColor'],'meta.input'),
 inputActive:rule('输入激活边框','输入与焦点','Color Semantic/line/Active 激活','输入焦点边框，与外侧键盘焦点环分开设置。',['Input.activeBorderColor','Select.activeBorderColor','DatePicker.activeBorderColor'],'meta.input'),
 ring:rule('键盘焦点环','输入与焦点','Color Semantic/brand/blue-6 常规','Tab 聚焦时的提示轮廓。',['controlOutline','focus-visible'],'meta.ring'),
 canvas:rule('页面背景','表面与边框','Color Semantic/surface/Background 大面积填充','最底层画布和侧栏。',['colorBgLayout','页面 CSS'],'meta.background'),
 surface:rule('内容表面','表面与边框','Color Semantic/surface/White 纯白','卡片、内容区和输入框表面。',['colorBgContainer'],'meta.card'),
 elevated:rule('浮层表面','表面与边框','Color Semantic/surface/White 纯白','弹窗、抽屉、下拉和消息表面。',['colorBgElevated'],'meta.popover'),
 fill:rule('弱化填充','表面与边框','Color Semantic/surface/Fill 小面积填充','弱背景、骨架与控件衬底。',['colorFillSecondary'],'meta.muted'),
 hover:rule('交互悬浮','表面与边框','Color Semantic/surface/Focus 强调','未选中项目的瞬时悬浮背景。',['controlItemBgHover','Menu','Table'],'meta.accent'),
 active:rule('交互按下','表面与边框','Color Semantic/surface/Deep 加深','普通交互元素按下时的背景。',['colorBgTextActive'],'meta.accent-active'),
 border:rule('容器边框','表面与边框','Color Semantic/line/Default 默认','卡片、列表和面板的边界。',['colorBorderSecondary'],'meta.border'),
 separator:rule('分隔线','表面与边框','Color Semantic/line/Light 分割线','内容之间的细分隔线。',['colorSplit'],'meta.separator'),
 overlay:rule('遮罩','表面与边框','Color Semantic/surface/Overlay 蒙层','弹窗和抽屉背后的遮罩。',['colorBgMask'],'meta.overlay'),
 disabledBg:rule('禁用背景','表面与边框','Color Semantic/surface/Fill 小面积填充','禁用控件的底色。',['colorBgContainerDisabled'],'adaptAnt control-disabled'),
 disabledBorder:rule('禁用边框','表面与边框','Color Semantic/line/Default 默认','禁用控件的边界。',['Button','Input disabled CSS'],'adaptAnt control-disabled-border'),
 text:rule('主要文字','文字','Color Semantic/text/Strong 强调','主要正文、标题和继承文字色的图标。',['colorText'],'meta.foreground'),
 textSecondary:rule('说明文字','文字','Color Semantic/text/Default 默认','次级正文和说明。',['colorTextSecondary'],'adaptAnt text-default'),
 textMuted:rule('辅助文字','文字','Color Semantic/text/Mute 次要','时间、元信息等弱辅助内容。',['colorTextTertiary'],'meta.muted-foreground'),
 placeholder:rule('占位文字','文字','Color Semantic/text/Faint 占位','输入占位与空缺提示。',['colorTextPlaceholder'],'Sage text/Faint'),
 disabledText:rule('禁用文字','文字','Color Semantic/text/Disabled 置灰','禁用控件上的文字和图标。',['colorTextDisabled'],'meta.disabled-foreground'),
 success:rule('成功主色','状态','Color Semantic/state/success/default','成功图标、标签、进度和提示。',['colorSuccess'],'meta.status-success-foreground'),
 successBg:rule('成功背景','状态','Color Semantic/state/success/bg','成功提示的浅背景。',['colorSuccessBg'],'meta.status-success-surface'),
 successBorder:rule('成功边框','状态','Color Semantic/state/success/soft','成功提示边框。',['colorSuccessBorder'],'meta.status-success-border'),
 warning:rule('警告主色','状态','Color Semantic/state/warning/default','警告图标、标签和表单状态。',['colorWarning'],'meta.status-warning-foreground'),
 warningBg:rule('警告背景','状态','Color Semantic/state/warning/bg','警告提示的浅背景。',['colorWarningBg'],'meta.status-warning-surface'),
 warningBorder:rule('警告边框','状态','Color Semantic/state/warning/soft','警告状态边框。',['colorWarningBorder'],'meta.status-warning-border'),
 error:rule('错误主色','状态','Color Semantic/state/error/default','错误图标、危险操作和表单状态。',['colorError'],'meta.error'),
 errorHover:rule('危险操作悬浮','状态','Color Semantic/state/error/hover','危险按钮悬浮色。',['colorErrorHover'],'Sage state/error/hover'),
 errorActive:rule('危险操作按下','状态','Color Semantic/state/error/deep','危险按钮按下色。',['colorErrorActive'],'meta.error-active'),
 errorBg:rule('错误背景','状态','Color Semantic/state/error/bg','错误提示的浅背景。',['colorErrorBg'],'meta.error-surface'),
 errorBorder:rule('错误边框','状态','Color Semantic/state/error/soft','错误输入框和提示边界。',['colorErrorBorder'],'meta.error-border'),
 info:rule('信息主色','状态','Color Semantic/brand/blue-6 常规','信息图标和通知状态，不跟随主按钮改变。',['colorInfo'],'meta.status-info-foreground'),
 infoBg:rule('信息背景','状态','Color Semantic/brand/blue-1 浅色悬浮','信息提示的浅背景。',['colorInfoBg'],'meta.status-info-surface'),
 infoBorder:rule('信息边框','状态','Color Semantic/brand/blue-3 背景','信息提示边界。',['colorInfoBorder'],'meta.status-info-border'),
} satisfies Record<string,Rule>
export type RoleKey=keyof typeof roleRules
export type RoleColors=Record<RoleKey,string>
export const roleKeys=Object.keys(roleRules) as RoleKey[]
export const roleGroups=[...new Set(Object.values(roleRules).map(r=>r.group))]
export function defaultRoles(mode:Mode):RoleColors {
 return Object.fromEntries(roleKeys.map(key=>{const path=roleRules[key].source;const token=resolved[mode].find(t=>t.name===path);if(!token)throw Error(`Missing Sage token: ${path}`);return [key,String(token.value)]})) as RoleColors
}
export type Settings={version:1; lightOnly?:boolean; colors:Record<Mode,Partial<RoleColors>>; sans:string; serif:string; radius:number; density:'compact'|'standard'|'comfortable'; motion:boolean; branding?:Record<Mode,{color:string;sync:boolean}>}
export function defaultSettings():Settings{return {version:1,colors:{light:{},dark:{}},sans:'PingFang SC',serif:'Source Han Serif CN',radius:6,density:'standard',motion:true}}
export function effectiveRoles(mode:Mode,settings:Settings):RoleColors{return {...defaultRoles(mode),...settings.colors[mode]}}
export function isColor(value:string){
 if(/^#(?:[a-f\d]{3}|[a-f\d]{6}|[a-f\d]{8})$/i.test(value))return true
 const m=value.match(/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(0(?:\.\d+)?|1(?:\.0+)?))?\s*\)$/)
 return !!m&&m.slice(1,4).every(n=>Number(n)<=255)
}
export function parseSettings(input:unknown):Settings {
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('配置必须是 JSON 对象')
 const s=input as Record<string,unknown>;if(s.version!==1)throw Error('不支持的配置版本')
 if(s.lightOnly!==undefined&&typeof s.lightOnly!=='boolean')throw Error('主题模式配置无效')
 const result=defaultSettings();if(s.lightOnly!==undefined)result.lightOnly=s.lightOnly as boolean;const colors=s.colors as Record<string,unknown>
 if(!colors||typeof colors!=='object')throw Error('缺少亮暗颜色配置')
 for(const mode of ['light','dark'] as const){const values=colors[mode];if(!values||typeof values!=='object'||Array.isArray(values))throw Error(`缺少 ${mode} 颜色配置`);for(const [key,value] of Object.entries(values)){if(!roleKeys.includes(key as RoleKey)||typeof value!=='string'||!isColor(value))throw Error(`无效的颜色规则：${mode}.${key}`);result.colors[mode][key as RoleKey]=value}}
 for(const key of ['sans','serif'] as const){const v=s[key];if(typeof v!=='string'||!v.trim()||v.length>80||/["'<>;{}\\]/.test(v))throw Error('字体名称无效');result[key]=v.trim()}
 if(typeof s.radius!=='number'||!Number.isFinite(s.radius)||s.radius<0||s.radius>20)throw Error('圆角应在 0–20 之间');result.radius=s.radius
 if(!['compact','standard','comfortable'].includes(String(s.density)))throw Error('界面密度无效');result.density=s.density as Settings['density']
 if(typeof s.motion!=='boolean')throw Error('动效设置无效');result.motion=s.motion
 if(s.branding!==undefined){
  if(!s.branding||typeof s.branding!=='object'||Array.isArray(s.branding))throw Error('品牌配置无效')
  const branding=s.branding as Record<string,unknown>;result.branding={light:{color:'',sync:true},dark:{color:'',sync:true}}
  for(const mode of ['light','dark'] as const){const b=branding[mode] as Record<string,unknown>;if(!b||typeof b.color!=='string'||!/^#[a-f\d]{6}$/i.test(b.color)||typeof b.sync!=='boolean')throw Error('品牌色需使用六位 HEX，且包含联动开关');result.branding[mode]={color:b.color,sync:true}}
 }
 return result
}

