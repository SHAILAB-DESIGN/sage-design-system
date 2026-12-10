import resolved from './resolved.json'
import { type Mode, type RoleColors, type Settings } from './roles'

// Ratios come from the original configurator's colorScale / applyBrand.
export const defaultThemeName='Sage Inkstone'
export function sourceBrandPalette(mode:Mode){return resolved[mode].filter(t=>t.name.startsWith('Color Semantic/brand/blue-')).map(t=>String(t.value))}
export const defaultBrand=sourceBrandPalette('light')[5]
export const brandState=(settings:Settings,mode:Mode)=>({color:settings.branding?.[mode].color??sourceBrandPalette(mode)[5],sync:true})
export function mixColor(a:string,b:string,amount:number){
 const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
 const ca=rgb(a),cb=rgb(b)
 return '#'+ca.map((v,i)=>Math.round(v+(cb[i]-v)*amount).toString(16).padStart(2,'0')).join('')
}
export function brandPalette(color:string){return [.89,.73,.54,.28,0,-.12,-.38].map(v=>mixColor(color,v>=0?'#ffffff':'#101010',Math.abs(v)))}
export function onBrand(color:string){
 const luminance=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
 const l=luminance(color),ink=luminance('#1a2332')
 return 1.05/(l+.05)>=(Math.max(l,ink)+.05)/(Math.min(l,ink)+.05)?'#ffffff':'#1a2332'
}
export function applyBrand(settings:Settings,mode:Mode,color:string):Settings{
 const branding={light:brandState(settings,'light'),dark:brandState(settings,'dark'),[mode]:{color,sync:true}}
 const dark=mode==='dark',main=dark?mixColor(color,'#ffffff',.38):color,target=dark?'#101010':'#ffffff'
 const hover=mixColor(main,dark?'#ffffff':'#101010',.12),active=mixColor(main,dark?'#ffffff':'#101010',.25)
 // Brand accents stay separate from everyday action and selection colors.
 const linked:Partial<RoleColors>={link:main,linkHover:hover,linkActive:active,ring:main,textSelection:mixColor(color,target,.7),info:main,infoBg:mixColor(color,target,dark?.77:.94),infoBorder:mixColor(color,target,.6)}
 return {...settings,branding,colors:{...settings.colors,[mode]:{...settings.colors[mode],...linked}}}
}

