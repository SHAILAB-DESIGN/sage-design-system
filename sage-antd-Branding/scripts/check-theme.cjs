const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {createRequire,stripTypeScriptTypes}=require('node:module')
const root=path.resolve(__dirname,'..')
const cache=new Map()
function load(file){
 file=path.resolve(root,file);if(cache.has(file))return cache.get(file)
 const js=stripTypeScriptTypes(fs.readFileSync(file,'utf8'))
 const output=js.replace(/^import resolved from '([^']+)'/gm,"const resolved=require('$1')").replace(/^import \{([^}]+)\} from '([^']+)'/gm,"const {$1}=require('$2')").replace(/^export /gm,'')+';module.exports = '+(file.endsWith('roles.ts')?'{roleKeys,defaultSettings,defaultRoles,effectiveRoles,parseSettings}':file.endsWith('brand.ts')?'{applyBrand,brandState,brandPalette,onBrand,sourceBrandPalette,defaultBrand,defaultThemeName,mixColor}':file.endsWith('presets.ts')?'{themePresets,applyThemePreset,activeThemePreset,normalizePresetSettings,effectiveMode}':'{sageTheme}')
 const mod={exports:{}},req=createRequire(file)
 new Function('require','module','exports',output)(id=>id==='./roles'?load('src/theme/roles.ts'):id==='./brand'?load('src/theme/brand.ts'):req(id),mod,mod.exports)
 cache.set(file,mod.exports);return mod.exports
}
const {sageTheme}=load('src/theme/theme.ts')
const {roleKeys,defaultSettings,defaultRoles,effectiveRoles,parseSettings}=load('src/theme/roles.ts')
const {theme}=require('antd')
const probes={primary:'colorPrimary',primaryHover:'colorPrimaryHover',primaryActive:'colorPrimaryActive',primaryText:'colorTextLightSolid',link:'colorLink',linkHover:'colorLinkHover',linkActive:'colorLinkActive',selection:'controlItemBgActive',selectionHover:'controlItemBgActiveHover',selectionText:'colorPrimaryText',selectionBorder:'colorPrimaryBorder',inputBorder:'colorBorder',ring:'controlOutline',canvas:'colorBgLayout',surface:'colorBgContainer',elevated:'colorBgElevated',fill:'colorFillSecondary',hover:'controlItemBgHover',active:'colorBgTextActive',border:'colorBorderSecondary',separator:'colorSplit',overlay:'colorBgMask',disabledBg:'colorBgContainerDisabled',text:'colorText',textSecondary:'colorTextSecondary',textMuted:'colorTextTertiary',placeholder:'colorTextPlaceholder',disabledText:'colorTextDisabled',success:'colorSuccess',successBg:'colorSuccessBg',successBorder:'colorSuccessBorder',warning:'colorWarning',warningBg:'colorWarningBg',warningBorder:'colorWarningBorder',error:'colorError',errorHover:'colorErrorHover',errorActive:'colorErrorActive',errorBg:'colorErrorBg',errorBorder:'colorErrorBorder',info:'colorInfo',infoBg:'colorInfoBg',infoBorder:'colorInfoBorder'}
for(const mode of ['light','dark']){
 const defaults=defaultRoles(mode),base=defaultSettings()
 assert.equal(Object.keys(defaults).length,roleKeys.length)
 for(const [role,token] of Object.entries(probes)){
  assert.equal(theme.getDesignToken(sageTheme(mode,base))[token],defaults[role],mode+' default '+role)
  const next={...base,colors:{...base.colors,[mode]:{[role]:'#7b2c95'}}}
  assert.equal(theme.getDesignToken(sageTheme(mode,next))[token],'#7b2c95',mode+' custom '+role)
 }
 const s={...base,colors:{...base.colors,[mode]:{primary:'#702082',selection:'#e1ead0',selectionText:'#345612',inputActive:'#123456',inputHover:'#654321',selectionSolidText:'#eeeedd',disabledBorder:'#abcdab'}}}
 const config=sageTheme(mode,s),c=config.components
 assert.equal(theme.getDesignToken(config).colorLink,defaults.link,'primary does not change links')
 assert.equal(c.Select.optionSelectedBg,'#e1ead0')
 assert.equal(c.Table.rowSelectedBg,'#e1ead0')
 assert.equal(c.Menu.itemSelectedColor,'#345612')
 assert.equal(c.Checkbox.colorPrimary,'#345612')
 assert.equal(c.Checkbox.colorTextLightSolid,'#eeeedd')
 assert.equal(c.Input.activeBorderColor,'#123456')
 assert.equal(c.Select.hoverBorderColor,'#654321')
 assert.equal(c.Button.borderColorDisabled,'#abcdab')
 assert.deepEqual(effectiveRoles(mode==='light'?'dark':'light',s),defaultRoles(mode==='light'?'dark':'light'),'modes isolated')
}
assert.deepEqual(parseSettings(JSON.parse(JSON.stringify(defaultSettings()))),defaultSettings())
for(const invalid of [{...defaultSettings(),radius:-1},{...defaultSettings(),sans:'bad";color:red'},{...defaultSettings(),colors:{light:{primary:'url(x)'},dark:{}}},{...defaultSettings(),colors:{light:{unknown:'#ffffff'},dark:{}}}]){
 assert.throws(()=>parseSettings(invalid))
}
const custom={...defaultSettings(),radius:0,density:'compact',sans:'Arial',serif:'Georgia',motion:false}
const token=theme.getDesignToken(sageTheme('light',custom))
assert.equal(token.borderRadiusLG,0);assert.equal(token.controlHeight,28);assert.equal(token.motionDurationFast,'0s');assert.ok(token.fontFamily.startsWith('"Arial"'))
console.log('PASS: '+roleKeys.length+' source roles; exact light/dark values and edits; independent selection/input states; isolated modes; import validation; typography, density, radius, motion.')

const {applyBrand,brandState,brandPalette,sourceBrandPalette,defaultBrand}=load('src/theme/brand.ts')
const original=defaultSettings(),branded=applyBrand(original,'light','#377c67')
assert.equal(brandState(original,'light').sync,true,'brand linkage is always enabled')
assert.equal(effectiveRoles('light',branded).primary,defaultRoles('light').primary,'brand edits preserve neutral primary')
assert.equal(brandState(branded,'light').color,'#377c67')
assert.equal(brandPalette('#377c67').length,7)
assert.equal(brandPalette('#377c67')[4],'#377c67')
const linked=applyBrand(branded,'light','#377c67')
assert.equal(effectiveRoles('light',linked).selectionText,defaultRoles('light').selectionText,'brand edits preserve neutral controls')
assert.equal(linked.colors.light.link,'#377c67')
assert.equal(linked.colors.light.ring,'#377c67')
assert.equal(effectiveRoles('light',linked).primaryText,defaultRoles('light').primaryText)
assert.deepEqual(linked.colors.dark,{})
assert.deepEqual(parseSettings(JSON.parse(JSON.stringify(linked))),linked,'brand roundtrip')
const legacy=parseSettings({...original,branding:{light:{color:'#377c67',sync:false},dark:{color:'#76a1da',sync:false}}})
assert.equal(legacy.branding.light.sync,true,'legacy disabled linkage is normalized')
assert.equal(applyBrand(legacy,'light','#2563a6').colors.light.link,'#2563a6','legacy imports cannot disable linkage')
const {themePresets,applyThemePreset,activeThemePreset,normalizePresetSettings,effectiveMode}=load('src/theme/presets.ts')
const preset=applyThemePreset({...linked,sans:'Arial'},'tide')
assert.equal(preset.colors.light.link,'#1c678c')
assert.deepEqual(preset.colors.dark,{},'light-only preset has no dark overrides')
assert.equal(preset.sans,'Arial')
assert.deepEqual(applyThemePreset(preset,'default').colors,{light:{},dark:{}})
assert.equal(applyThemePreset(preset,'default').sans,'Arial')
assert.throws(()=>parseSettings({...original,branding:{}}))
assert.throws(()=>parseSettings({...original,branding:{light:{color:'url(x)',sync:true},dark:{color:'#ffffff',sync:false}}}))
console.log('PASS: restored brand controls, always-on linkage, isolated modes, preset scope and backward-compatible import.')

const sourceTokens=JSON.parse(fs.readFileSync(path.join(root,'src/theme/resolved.json'),'utf8'))
assert.equal(defaultBrand,'#1554a8')
for(const mode of ['light','dark']){
 const sourcePalette=sourceTokens[mode].filter(t=>t.name.startsWith('Color Semantic/brand/blue-')).map(t=>t.value)
 assert.equal(sourcePalette.length,7)
 assert.deepEqual(sourceBrandPalette(mode),sourcePalette,'exact source palette '+mode)
 assert.equal(brandState(defaultSettings(),mode).color,sourcePalette[5],'default brand follows source mode')
}
assert.equal(brandState(defaultSettings(),'dark').color,'#76a1da')
console.log('PASS: Sage Inkstone default brand and seven-step palettes match the original light/dark source.')

for(const mode of ['light','dark']){
 const r=defaultRoles(mode),c=sageTheme(mode).components
 assert.equal(r.selectionText,r.primary,'default selected controls are neutral')
 assert.equal(r.selection,r.hover,'default selected surfaces are neutral')
 assert.notEqual(r.selectionText,r.link,'brand link and neutral control are separate')
 for(const name of ['Switch','Checkbox','Radio','Slider','Steps','Progress']){
  assert.equal(c[name].colorPrimary,r.primary,mode+' '+name+' neutral')
  assert.equal(c[name].colorPrimaryHover,r.primaryHover,mode+' '+name+' neutral hover')
 }
 assert.equal(c.Switch.handleBg,r.selectionSolidText,'switch handle contrasts in both modes')
 assert.equal(c.Button.defaultHoverColor,r.primaryHover)
 assert.equal(c.Button.defaultActiveColor,r.primaryActive)
 const custom={...defaultSettings(),colors:{light:{primary:'#123456',selectionText:'#456789'},dark:{}}}
 const branded=applyBrand(custom,mode,'#377c67')
 assert.equal(effectiveRoles(mode,branded).primary,effectiveRoles(mode,custom).primary,'brand retains independent action overrides')
 assert.equal(effectiveRoles(mode,branded).selectionText,effectiveRoles(mode,custom).selectionText,'brand retains independent selection overrides')
}
console.log('PASS: neutral controls and hover states in both modes; brand accents remain separate; manual control overrides preserved.')

function luminance(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
const personalized={...defaultSettings(),sans:'Arial',serif:'Georgia',motion:false,colors:{light:{error:'#123456'},dark:{canvas:'#abcdef'}}}
for(const p of themePresets){
 const s=applyThemePreset(personalized,p.id)
 assert.equal(activeThemePreset(s).id,p.id,'correct preset recognition')
 assert.equal(s.sans,'Arial');assert.equal(s.serif,'Georgia');assert.equal(s.motion,false)
 assert.equal(s.radius,p.radius);assert.equal(s.density,p.density)
 assert.deepEqual(parseSettings(JSON.parse(JSON.stringify(s))),s,'preset import/export roundtrip')
 for(const mode of Object.keys(p.colors)){
  const r=effectiveRoles(mode,s),config=sageTheme(mode,s),t=theme.getDesignToken(config)
  assert.equal(Object.keys(p.colors[mode]).length,roleKeys.length,'complete semantic palette')
  assert.deepEqual(r,p.colors[mode],'previous overrides replaced')
  assert.equal(t.colorBgLayout,r.canvas);assert.equal(t.colorBgContainer,r.surface)
  assert.equal(config.components.Switch.colorPrimary,r.primary,'neutral switch')
  for(const [fg,bg] of [['text','surface'],['text','canvas'],['textSecondary','surface'],['link','surface'],['primaryText','primary'],['selectionText','selection']]){
   assert.ok(contrast(r[fg],r[bg])>=4.5,`${p.id} ${mode}: ${fg}/${bg} contrast ${contrast(r[fg],r[bg])}`)
  }
  if(p.id!=='default'){
   const defaults=defaultRoles(mode)
   assert.ok(['canvas','surface','text','border','primary','selection'].filter(key=>r[key]!==defaults[key]).length>=5,'full style rather than accent-only')
  }
 }
 const edited={...s,colors:{...s.colors,light:{...s.colors.light,canvas:'#abcdef'}}}
 assert.equal(activeThemePreset(edited),undefined,'manual changes are custom')
}
assert.deepEqual(applyThemePreset(applyThemePreset(personalized,'paper'),'default').colors,{light:{},dark:{}})
console.log('PASS: all styles, one dark palette, readable text, neutral controls, replacement semantics, custom detection, and import/export.')

assert.equal(themePresets.filter(p=>p.colors.dark).length,1,'only default has a dark variant')
for(const p of themePresets){
 const s=applyThemePreset(defaultSettings(),p.id)
 assert.equal(effectiveMode('dark',s),p.id==='default'?'dark':'light','mode switch policy')
 assert.equal(effectiveMode('light',s),'light')
 assert.equal(effectiveMode('dark',parseSettings(JSON.parse(JSON.stringify(s)))) ,p.id==='default'?'dark':'light','policy persists in export')
 if(p.id!=='default'){
  const old={...s,colors:{...s.colors,dark:{canvas:'#201928'}}};delete old.lightOnly
  const upgraded=normalizePresetSettings(old)
  assert.equal(upgraded.lightOnly,true,'previous preset upgraded')
  assert.deepEqual(upgraded.colors.dark,{},'previous preset dark variant removed')
  assert.equal(activeThemePreset(upgraded).id,p.id)
  const edited={...s,colors:{...s.colors,light:{...s.colors.light,primary:'#123456'}}}
  assert.equal(effectiveMode('dark',edited),'light','manual edits retain light-only policy')
 }
 const restored=applyThemePreset(s,'default')
 assert.equal(effectiveMode('dark',restored),'dark','default restores dark mode')
}
assert.throws(()=>parseSettings({...defaultSettings(),lightOnly:'yes'}))
console.log('PASS: light-only persistence, legacy preset migration, edits, and returning to default dark mode.')

const neutralPresets=themePresets.filter(p=>p.neutral)
assert.equal(neutralPresets.length,4)
for(const p of neutralPresets){
 for(const key of ['canvas','surface','border','fill','selection','primary','text']){
  const hex=p.colors.light[key],channels=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
  assert.ok(Math.max(...channels)-Math.min(...channels)<=10,`${p.id} ${key} remains near-neutral`)
 }
 assert.equal(p.colors.dark,undefined)
}
console.log('PASS: four low-chroma neutral palettes, no additional dark variants.')

