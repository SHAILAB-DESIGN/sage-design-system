import { titleFonts } from './title-fonts'
import { theme, type ThemeConfig } from 'antd'
import resolved from './resolved.json'
import { defaultSettings, effectiveRoles, type Settings } from './roles'
export type Mode = 'light' | 'dark'
export const tokens = resolved
export const mapping = {
 colorPrimary: 'Color Semantic/action/Strong 强调',
 colorPrimaryHover: 'Color Semantic/action/Default 默认',
 colorPrimaryActive: 'Color Semantic/action/Strong 强调',
 colorTextLightSolid: 'Color Semantic/action/Invert 反色',
 colorLink: 'Color Semantic/brand/blue-6 常规',
 colorLinkHover: 'Color Semantic/brand/blue-5 悬浮',
 colorLinkActive: 'Color Semantic/brand/blue-7 加重',
 colorInfo: 'Color Semantic/brand/blue-6 常规',
 colorText: 'Color Semantic/text/Strong 强调',
 colorTextSecondary: 'Color Semantic/text/Default 默认',
 colorTextTertiary: 'Color Semantic/text/Mute 次要',
 colorTextPlaceholder: 'Color Semantic/text/Faint 占位',
 colorTextDisabled: 'Color Semantic/text/Disabled 置灰',
 colorBgLayout: 'Color Semantic/surface/Background 大面积填充',
 colorBgContainer: 'Color Semantic/surface/White 纯白',
 colorBgElevated: 'Color Semantic/surface/White 纯白',
 colorBgMask: 'Color Semantic/surface/Overlay 蒙层',
 colorFillSecondary: 'Color Semantic/surface/Fill 小面积填充',
 colorBorder: 'Color Semantic/line/Deep 加深',
 colorBorderSecondary: 'Color Semantic/line/Default 默认',
 colorSuccess: 'Color Semantic/state/success/default',
 colorSuccessBg: 'Color Semantic/state/success/bg',
 colorWarning: 'Color Semantic/state/warning/default',
 colorWarningBg: 'Color Semantic/state/warning/bg',
 colorError: 'Color Semantic/state/error/default',
 colorErrorBg: 'Color Semantic/state/error/bg',
 borderRadius: 'Radius/radius/md - button',
 borderRadiusLG: 'Radius/radius/xl - card overlay',
 borderRadiusSM: 'Radius/radius/sm',
 fontSize: 'Typography/font-size/md',
 fontSizeSM: 'Typography/font-size/xs',
 fontSizeLG: 'Typography/font-size/lg',
 fontWeightStrong: 'Typography/typography/weight/medium',
 controlHeight: 'Sizing/control-height/medium',
 controlHeightSM: 'Sizing/control-height/small',
 controlHeightLG: 'Sizing/control-height/large',
 padding: 'Spacing/spacing/16',
 paddingLG: 'Spacing/spacing/24',
 paddingSM: 'Spacing/spacing/12',
 lineWidth: 'Stroke/stroke/default',
} as const
export function value(mode:Mode,name:string){const row=tokens[mode].find(t=>t.name===name);if(!row)throw Error(`Missing token: ${name}`);return row.value}
// User-defined usage: serif for brand, promotional areas and page-level titles;
// sans remains the default for navigation, forms, dialogue and ordinary content.
export function typographyFamilies(_mode:Mode,settings:Settings=defaultSettings()) {
 const serif=settings.serif
 return {
  sans: `"${settings.sans}", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`,
  serif: serif==='Source Han Serif CN'?`"Sage Source Han Serif", "${serif}", "Source Han Serif CN VF", "Songti SC", serif`:`"${serif}", ${titleFonts.find(font=>font.value===serif)?.fallback??'"Songti SC", serif'}`,
 }
}
// One density definition for AntD controls and application layout spacing.
export function densityMetrics(density:Settings['density']) {
 const gap=density==='compact'?12:density==='comfortable'?20:16
 const height=density==='compact'?28:density==='comfortable'?40:32
 return {gap,height,scale:gap/16}
}
export function sageTheme(mode:Mode,settings:Settings=defaultSettings()):ThemeConfig {
 const r=effectiveRoles(mode,settings),family=typographyFamilies(mode,settings)
 const base=Object.fromEntries(Object.entries(mapping).map(([key,path])=>[key,value(mode,path)]))
 const {gap,height}=densityMetrics(settings.density)
 const global={...base,
  colorPrimary:r.primary,colorPrimaryHover:r.primaryHover,colorPrimaryActive:r.primaryActive,
  colorPrimaryBg:r.selection,colorPrimaryBgHover:r.selectionHover,colorPrimaryBorder:r.selectionBorder,colorPrimaryBorderHover:r.selectionText,
  colorPrimaryText:r.selectionText,colorPrimaryTextHover:r.primaryHover,colorPrimaryTextActive:r.primaryActive,
  colorBgSolid:r.primary,colorBgSolidHover:r.primaryHover,colorBgSolidActive:r.primaryActive,colorTextLightSolid:r.primaryText,
  colorLink:r.link,colorLinkHover:r.linkHover,colorLinkActive:r.linkActive,
  colorText:r.text,colorTextSecondary:r.textSecondary,colorTextTertiary:r.textMuted,colorTextQuaternary:r.placeholder,
  colorTextPlaceholder:r.placeholder,colorTextDisabled:r.disabledText,colorTextHeading:r.text,colorTextLabel:r.textSecondary,colorTextDescription:r.textMuted,
  colorBgLayout:r.canvas,colorBgContainer:r.surface,colorBgElevated:r.elevated,colorBgMask:r.overlay,
  colorFill:r.active,colorFillSecondary:r.fill,colorFillTertiary:r.hover,colorFillQuaternary:r.canvas,
  colorFillContent:r.fill,colorFillContentHover:r.hover,colorFillAlter:r.canvas,
  colorBgTextHover:r.hover,colorBgTextActive:r.active,colorBgContainerDisabled:r.disabledBg,
  colorBorder:r.inputBorder,colorBorderSecondary:r.border,colorSplit:r.separator,
  controlItemBgHover:r.hover,controlItemBgActive:r.selection,controlItemBgActiveHover:r.selectionHover,
  controlOutline:r.ring,controlOutlineWidth:2,colorIcon:r.textMuted,colorIconHover:r.text,
  colorSuccess:r.success,colorSuccessText:r.success,colorSuccessBg:r.successBg,colorSuccessBgHover:r.successBg,colorSuccessBorder:r.successBorder,
  colorWarning:r.warning,colorWarningText:r.warning,colorWarningBg:r.warningBg,colorWarningBgHover:r.warningBg,colorWarningBorder:r.warningBorder,
  colorError:r.error,colorErrorText:r.error,colorErrorHover:r.errorHover,colorErrorActive:r.errorActive,colorErrorBg:r.errorBg,colorErrorBgHover:r.errorBg,colorErrorBorder:r.errorBorder,
  colorInfo:r.info,colorInfoText:r.info,colorInfoBg:r.infoBg,colorInfoBgHover:r.infoBg,colorInfoBorder:r.infoBorder,
  fontFamily:family.sans,borderRadius:settings.radius,borderRadiusSM:Math.max(0,settings.radius-2),borderRadiusLG:settings.radius===0?0:settings.radius+6,
  controlHeight:height,controlHeightSM:height-8,controlHeightLG:height+8,
  padding:gap,paddingSM:gap-4,paddingLG:gap+8,margin:gap,marginSM:gap-4,marginLG:gap+8,motion:settings.motion,
 }
 const baseAlgorithm=mode==='dark'?theme.darkAlgorithm:theme.defaultAlgorithm
 // Set exact semantic values after derivation as well as in token overrides.
 // AntD dark algorithms may transform seed colors even when explicitly supplied.
 const algorithm:NonNullable<ThemeConfig['algorithm']>=(seed,map)=>({...baseAlgorithm(seed,map),...global})
 const selected={colorPrimary:r.selectionText,colorPrimaryHover:r.primaryHover,colorPrimaryActive:r.primaryActive,colorTextLightSolid:r.selectionSolidText,colorPrimaryBg:r.selection,colorPrimaryBgHover:r.selectionHover,colorPrimaryBorder:r.selectionBorder}
 const input={hoverBorderColor:r.inputHover,activeBorderColor:r.inputActive,activeShadow:`0 0 0 2px color-mix(in srgb, ${r.ring} 18%, transparent)`}
 return {algorithm,token:global,components:{
  Button:{primaryShadow:'none',primaryColor:r.primaryText,defaultBg:r.surface,defaultColor:r.text,defaultBorderColor:r.inputBorder,defaultHoverColor:r.primaryHover,defaultHoverBorderColor:r.inputHover,defaultActiveColor:r.primaryActive,defaultActiveBorderColor:r.inputActive,borderColorDisabled:r.disabledBorder},
  Input:{...input},InputNumber:{...input},Mentions:{...input},
  Select:{...input,...selected,optionSelectedBg:r.selection,optionSelectedColor:r.selectionText,optionActiveBg:r.selectionHover,selectorBg:r.surface},
  TreeSelect:{...selected,nodeSelectedBg:r.selection,nodeSelectedColor:r.selectionText},
  Cascader:{...selected,optionSelectedBg:r.selection,optionSelectedColor:r.selectionText},
  DatePicker:{...input,...selected,cellActiveWithRangeBg:r.selection,cellHoverWithRangeBg:r.selectionHover,cellRangeBorderColor:r.selectionBorder},
  Checkbox:selected,Radio:{...selected,buttonSolidCheckedBg:r.selectionText,buttonSolidCheckedColor:r.selectionSolidText,buttonSolidCheckedHoverBg:r.primaryHover,buttonSolidCheckedActiveBg:r.primaryActive},
  Switch:{...selected,handleBg:r.selectionSolidText},Slider:selected,Steps:selected,Progress:selected,
  Menu:{itemBg:r.surface,subMenuItemBg:r.canvas,itemHoverBg:r.hover,itemSelectedBg:r.selection,itemSelectedColor:r.selectionText,itemActiveBg:r.selectionHover,darkItemBg:r.surface,darkSubMenuItemBg:r.canvas,darkItemSelectedBg:r.selection,darkItemSelectedColor:r.selectionText,darkItemColor:r.text,darkItemHoverBg:r.hover,darkItemHoverColor:r.text},
  Tabs:{inkBarColor:r.selectionText,itemSelectedColor:r.selectionText,itemHoverColor:r.primaryHover,itemActiveColor:r.primaryActive},
  Segmented:{itemSelectedBg:mode==='light'?String(value(mode,'Color Semantic/surface/White 纯白')):r.selection,itemSelectedColor:r.selectionText,itemHoverBg:r.hover,itemActiveBg:r.selectionHover,trackBg:r.fill},
  Tree:{...selected,nodeSelectedBg:r.selection,nodeSelectedColor:r.selectionText,nodeHoverBg:r.hover,directoryNodeSelectedBg:r.selectionText,directoryNodeSelectedColor:r.selectionSolidText},
  Table:{rowSelectedBg:r.selection,rowSelectedHoverBg:r.selectionHover,rowHoverBg:r.hover,headerBg:r.fill,headerColor:r.text,cellPaddingBlock:gap,cellPaddingBlockMD:gap-4,cellPaddingBlockSM:Math.max(4,gap-8)},
  Pagination:{...selected,itemActiveBg:r.selection,itemActiveColor:r.selectionText,itemActiveColorHover:r.primaryHover},
  Dropdown:{controlItemBgActive:r.selection,controlItemBgActiveHover:r.selectionHover},
  Card:{headerFontSize:value(mode,'Typography/font-size/lg') as number},Tooltip:{colorBgSpotlight:r.text,colorTextLightSolid:r.surface},
  Skeleton:{gradientFromColor:r.fill,gradientToColor:r.hover},
 }}
}

