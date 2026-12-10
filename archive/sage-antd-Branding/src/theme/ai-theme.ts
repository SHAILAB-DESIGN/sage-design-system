import { titleFonts } from './title-fonts'
import { tokenContext } from './ai-tokens'
import { effectiveRoles, parseSettings, roleKeys, roleRules, type Settings } from './roles'
export type Connection={url:string;model:string;key:string}
export function endpoint(raw:string){const url=new URL(raw.trim());if(url.username||url.password||url.search||url.hash)throw Error('服务地址不能包含账号、参数或片段');if(url.protocol!=='https:'&&!(url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)))throw Error('请使用 HTTPS 地址，本地服务可使用 HTTP');return url.href.replace(/\/$/,'').replace(/\/chat\/completions$/,'')+'/chat/completions'}
export function requestUrl(raw:string){
 const target=endpoint(raw)
 return import.meta.env.DEV && target==='https://discovery-api.intern-ai.org.cn/v1/chat/completions' ? '/__model_api/chat/completions' : target
}
export function contrast(a:string,b:string){const luminance=(s:string)=>{if(!/^#[a-f\d]{6}$/i.test(s))throw Error('AI 颜色必须使用六位 HEX');const c=[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
export function validateCandidate(raw:string){const data=JSON.parse(raw.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,''));if(!data||typeof data!=='object')throw Error('模型未返回主题对象');const allowed=['version','lightOnly','colors','sans','serif','radius','density','motion'];if(Object.keys(data).some(k=>!allowed.includes(k)))throw Error('模型返回了不支持的配置项');const settings=parseSettings(data);for(const mode of settings.lightOnly?['light'] as const:['light','dark'] as const){const r=effectiveRoles(mode,settings);for(const key of roleKeys)if(!/^#[a-f\d]{6}$/i.test(r[key])&&key!=='overlay')throw Error(`${mode} ${key} 不是六位 HEX 颜色`);for(const [fg,bg] of [['text','surface'],['text','canvas'],['textSecondary','surface'],['primaryText','primary'],['selectionText','selection'],['link','surface']] as const)if(contrast(r[fg],r[bg])<4.5)throw Error(`${mode} 的「${roleRules[fg].label}」与背景对比不足，请要求 AI 提高文字对比度`)}return settings}
export async function requestTheme(c:Connection,messages:{role:string;content:string}[],signal:AbortSignal,onProgress?:(event:string)=>void){if(!c.key.trim()||!c.model.trim())throw Error('请填写模型名称和 API Key');const response=await fetch(requestUrl(c.url),{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${c.key.trim()}`},body:JSON.stringify({model:c.model.trim(),messages,stream:false}),credentials:'omit',redirect:'error',signal});if(!response.ok)throw Error(response.status===404?'未找到接口或模型（404）。请核对服务地址，并从服务商模型列表复制完整模型 ID。':response.status===401?'密钥无效或已过期（401），请检查 API Key。':response.status===403?'此密钥无权访问该模型（403）。':response.status===429?'请求超出频率或额度限制（429），请稍后重试或检查额度。':`服务返回 HTTP ${response.status}，请稍后重试或联系服务商。`);onProgress?.('服务已响应，正在接收主题配置');const result=await response.json();const content=result?.choices?.[0]?.message?.content;if(typeof content!=='string'||!content.trim())throw Error('服务未返回可读取的文本，请使用兼容 Chat Completions 的模型');if(content.length>60000)throw Error('模型返回内容过长');return content}
export function themePrompt(base:Settings){return `你是设计 token 配置器。只返回一个紧凑 JSON 变量补丁，不生成 UI、HTML、CSS、组件、业务场景或解释。只输出需要变化的字段，未返回字段由本地保留。允许字段：colors:{light?:{canvas?,surface?,text?,primary?,brand?,success?,warning?,error?},dark?:{同上}},radius(0-20),density(compact|standard|comfortable),sans,serif。颜色为六位 HEX。canvas=页面底色，surface=内容底色，text=正文色，primary=主按钮色，brand=链接强调色。状态色、边框、文字层级、悬浮按下状态由本地推导，不输出。正文对 canvas/surface 对比度至少4.5，品牌色对 surface 至少4.5。不改变未要求的字体与尺寸。用户明确要求按风格匹配标题字体时，serif 可从这些选项选择：${titleFonts.map(f=>f.value+"="+f.label).join("；")}。默认风格保持现有字体。当前变量：${JSON.stringify(tokenContext(base))}`}


export async function requestModels(url:string,key:string,signal:AbortSignal):Promise<string[]>{
 const response=await fetch(requestUrl(url).replace(/chat\/completions$/,'models'),{headers:{Authorization:`Bearer ${key.trim()}`},credentials:'omit',redirect:'error',signal})
 if(!response.ok)throw Error(response.status===401?'鉴权失败（401）：请确认 API Key 与服务地址属于同一平台，且密钥有效。端砚密钥不能用于 OpenAI 地址。':response.status===403?'无权读取模型列表（403），请检查此密钥的访问权限。':response.status===429?'请求过于频繁或额度受限（429），请稍后重试。':`无法读取模型列表（HTTP ${response.status}），请检查服务是否提供模型列表接口。`)
 const data=await response.json()
 const ids=Array.isArray(data.data)?data.data.map((item:{id?:unknown})=>item.id).filter((id:unknown):id is string=>typeof id==='string'&&!!id.trim()):[]
 if(!ids.length)throw Error('服务未返回可用模型，请从服务商控制台复制完整模型 ID。')
 return ids
}

