import { effectiveRoles, parseSettings, type Settings } from './roles'
import { applyBrand, mixColor, onBrand } from './brand'

const seeds=['canvas','surface','text','primary','brand','success','warning','error'] as const
export function tokenContext(base:Settings){return {colors:Object.fromEntries((['light','dark'] as const).map(mode=>{const r=effectiveRoles(mode,base);return [mode,{canvas:r.canvas,surface:r.surface,text:r.text,primary:r.primary,brand:r.link,success:r.success,warning:r.warning,error:r.error}]})),radius:base.radius,density:base.density,sans:base.sans,serif:base.serif}}
/** Merge a small variable patch into the current template; derive interaction states locally. */
export function mapTokenPatch(raw:string,base:Settings):Settings{
 const patch=JSON.parse(raw.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''))
 if(!patch||typeof patch!=='object'||Array.isArray(patch)||!Object.keys(patch).length)throw Error('模型未返回底层变量')
 if(Object.keys(patch).some(k=>!['colors','radius','density','sans','serif'].includes(k)))throw Error('模型返回了不支持的变量')
 let next:Settings={...base,colors:{light:{...base.colors.light},dark:{...base.colors.dark}}}
 for(const k of ['radius','density','sans','serif'] as const)if(k in patch)Object.assign(next,{[k]:patch[k]})
 if(patch.colors!==undefined){
  if(!patch.colors||typeof patch.colors!=='object'||Array.isArray(patch.colors)||Object.keys(patch.colors).some(k=>!['light','dark'].includes(k)))throw Error('颜色模式无效')
  for(const mode of ['light','dark'] as const){
   const p=patch.colors[mode];if(p===undefined)continue
   if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!seeds.includes(k as typeof seeds[number])))throw Error('底层颜色变量无效')
   for(const value of Object.values(p))if(typeof value!=='string'||!/^#[a-f\d]{6}$/i.test(value))throw Error('颜色变量必须使用六位 HEX')
   const old=effectiveRoles(mode,next),r=next.colors[mode]
   if(p.canvas)r.canvas=p.canvas
   if(p.surface)r.surface=r.elevated=p.surface
   const surface=p.surface??old.surface,text=p.text??old.text
   if(p.text||p.surface||p.canvas){
    r.text=text;r.textSecondary=mixColor(text,surface,.15);r.textMuted=mixColor(text,surface,.32);r.placeholder=mixColor(text,surface,.4);r.disabledText=mixColor(text,surface,.6)
    r.fill=r.disabledBg=mixColor(surface,text,.04);r.hover=r.selection=mixColor(surface,text,.08);r.active=r.selectionHover=mixColor(surface,text,.12)
    r.border=r.disabledBorder=mixColor(surface,text,.16);r.separator=mixColor(surface,text,.1);r.inputBorder=r.selectionBorder=mixColor(surface,text,.25);r.inputActive=r.inputHover=text
    r.selectionText=text;r.selectionSolidText=onBrand(text)
   }
   if(p.primary){r.primary=p.primary;r.primaryText=onBrand(p.primary);r.primaryHover=mixColor(p.primary,mode==='dark'?'#ffffff':'#000000',.12);r.primaryActive=mixColor(p.primary,mode==='dark'?'#ffffff':'#000000',.24)}
   for(const state of ['success','warning','error'] as const){if(p[state]||p.surface){const color=p[state]??old[state];r[state]=color;r[`${state}Bg`]=mixColor(surface,color,.08);r[`${state}Border`]=mixColor(surface,color,.35)}}
   if(p.error){r.errorHover=mixColor(p.error,text,.12);r.errorActive=mixColor(p.error,text,.24)}
   if(p.brand){next=applyBrand(next,mode,p.brand)}
  }
 }
 return parseSettings(next)
}

