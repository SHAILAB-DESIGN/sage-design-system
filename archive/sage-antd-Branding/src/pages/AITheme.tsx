import { typographyFamilies } from '../theme/theme'
import { mapTokenPatch } from '../theme/ai-tokens'
import { Check, LoaderCircle, CircleAlert, ChevronDown, ArrowUp, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Dropdown, AutoComplete, Input, Modal, Space } from 'antd'
import { useThemeSettings } from '../theme/theme-context'
import { effectiveRoles, parseSettings, type Settings } from '../theme/roles'
import { requestModels, requestTheme, themePrompt, validateCandidate } from '../theme/ai-theme'
const storageKey='sage-personal-themes-v1'
const connectionAddressKey='sage-model-service-url'
const connectionStorageKey='sage-local-model-connection-v1'
const defaultServiceUrl='https://discovery-api.intern-ai.org.cn/v1'
function storedConnection(){try{const data=JSON.parse(localStorage.getItem(connectionStorageKey)||'null');if(data&&typeof data.url==='string'&&typeof data.model==='string'&&typeof data.key==='string')return data}catch{/* Report write failures in the UI. */}return {url:defaultServiceUrl,model:'',key:''}}

type ChatTurn={prompt:string;model:string;events:string[];seconds?:number;result?:Settings;error?:string}
const suggestions = [
  '主色换成松绿色，别太鲜艳',
  '做天文科普用，试试午夜蓝',
  '偏生命科学一点，试试蓝绿色',
  '背景用米白色，文字用深棕色',
]
function localThemePatch(input:string){
 const command=input.trim().replace(/[。！!]$/,'').trim()
 const radius=command.match(/^(?:请)?(?:把|将)?圆角\s*(?:改成|改为|设为|设置为|调整为|调到)?\s*(\d{1,2})\s*(?:px|像素)?$/i)
 if(radius && Number(radius[1])<=20)return {radius:Number(radius[1])}
 const density=command.match(/^(?:请)?(?:把|将)?密度\s*(?:改成|改为|设为|设置为|调整为|调到)?\s*(紧凑|标准|宽松|舒适)$/)
 if(density)return {density:({'紧凑':'compact','标准':'standard','宽松':'comfortable','舒适':'comfortable'})[density[1]]}
 return null
}
type Saved={name:string;settings:Settings}
function savedThemes():Saved[]{try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');if(!Array.isArray(data))return [];return data.slice(0,20).map(s=>({name:String(s.name).slice(0,40),settings:parseSettings(s.settings)}))}catch{return []}}
export default function AITheme(){
 const {settings,update}=useThemeSettings()
 const [open,setOpen]=useState(false),[url,setUrl]=useState(()=>storedConnection().url),[model,setModel]=useState(()=>storedConnection().model),[key,setKey]=useState(()=>storedConnection().key),[prompt,setPrompt]=useState(''),[candidate,setCandidate]=useState<Settings|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[name,setName]=useState('我的主题'),[saveTarget,setSaveTarget]=useState<Settings|null>(null)
 const [connectionSaveError,setConnectionSaveError]=useState('')
 useEffect(()=>{try{if(!model&&!key&&url===defaultServiceUrl)localStorage.removeItem(connectionStorageKey);else localStorage.setItem(connectionStorageKey,JSON.stringify({url,model,key}));queueMicrotask(()=>setConnectionSaveError(''))}catch{queueMicrotask(()=>setConnectionSaveError('浏览器未能保存连接配置，请检查是否禁用了网站存储。刷新后可能丢失。'))}},[url,model,key])
 function clearConnection(){try{localStorage.removeItem(connectionStorageKey);sessionStorage.removeItem(connectionAddressKey);setUrl(defaultServiceUrl);setModel('');setKey('');setModels([]);setError('');setNotice('已清除本浏览器的连接配置')}catch{setConnectionSaveError('清除失败，请在浏览器的网站设置中清除本站数据。')}}

 const [turns,setTurns]=useState<ChatTurn[]>([])
 const [elapsed,setElapsed]=useState(0)
 useEffect(()=>{if(!busy)return;const started=Date.now();const timer=setInterval(()=>setElapsed(Math.floor((Date.now()-started)/1000)),1000);return()=>clearInterval(timer)},[busy])
 const [models,setModels]=useState<string[]>([])

 const end=useRef<HTMLDivElement|null>(null)
 useEffect(()=>{if(turns.length)end.current?.scrollIntoView({block:'nearest'})},[turns,busy])
 const configured=!!(url.trim()&&model.trim()&&key.trim())
 const controller=useRef<AbortController|null>(null)
 useEffect(()=>()=>controller.current?.abort(),[])
 async function loadModels(){if(busy)return;setBusy(true);setError('');setNotice('');const abort=new AbortController();controller.current=abort;const timer=setTimeout(()=>abort.abort(),20000);try{const ids=await requestModels(url,key,abort.signal);setModels(ids);setNotice('已获取模型列表，请选择模型后测试连接')}catch(e){setError(abort.signal.aborted?'获取模型超时，请重试。':e instanceof TypeError?'无法连接模型服务，请检查网络或服务是否允许跨域访问。':e instanceof Error?e.message:'获取模型失败')}finally{clearTimeout(timer);controller.current=null;setBusy(false)}}
 async function run(test=false){
  if(busy)return
  if(!test&&!prompt.trim())return
  const input=prompt.trim()
  const patch=test?null:localThemePatch(input)
  if(!patch&&!configured){setOpen(true);return}
  const started=Date.now()
  const progress=(event:string)=>{if(!test)setTurns(t=>t.map((v,i)=>i===t.length-1?{...v,events:[...v.events,event]}:v))}
  if(!test){setTurns(t=>[...t,{prompt:input,model:patch?'本地调整':model,events:patch?['已识别明确的主题参数']:['已提取当前模板的基础变量','已发起模型请求，等待返回']}]);setPrompt('')}
  setBusy(true);setElapsed(0);setError('');setNotice('')
  const abort=new AbortController();controller.current=abort
  let timedOut=false
  const timer=setTimeout(()=>{timedOut=true;abort.abort()},test?60000:180000)
  try{
   const generationBase=candidate??settings
   const requestStarted=performance.now()
   const content=patch?JSON.stringify(patch):await requestTheme({url,model,key},test?[{role:'user',content:'Reply OK only.'}]:[{role:'system',content:themePrompt(generationBase)+'在当前模板的基础变量上创建新配色，不生成布局或业务内容。'},{role:'user',content:input}],abort.signal,progress)
   if(abort.signal.aborted)throw Error('请求已取消')
   if(test)setNotice('连接成功')
   else{const received=performance.now();if(!patch)progress('已收到变量补丁，正在本地推导状态并校验对比度');const mapped=mapTokenPatch(content,generationBase);const result=validateCandidate(JSON.stringify({...mapped,branding:undefined}));result.branding=mapped.branding;const localMs=Math.round(performance.now()-received);setCandidate(result);setTurns(t=>t.map((v,i)=>i===t.length-1?{...v,result,seconds:Math.ceil((Date.now()-started)/1000),events:[...v.events,...(patch?[]:[`模型请求耗时 ${((received-requestStarted)/1000).toFixed(1)} 秒`]),`本地处理 ${localMs} 毫秒`,'配置解析与校验通过','指定文字与背景组合的对比度均达到 4.5:1']}:v))}
  }catch(e){const reason=abort.signal.aborted?(timedOut?'模型未在等待时限内完成响应，请重试或切换更快的模型。':'已停止生成，需求已保留。'):e instanceof TypeError?'无法连接服务，请检查地址、网络和跨域设置。':e instanceof Error?e.message:'生成失败';if(test)setError(reason);else{setTurns(t=>t.map((v,i)=>i===t.length-1?{...v,error:reason,seconds:Math.ceil((Date.now()-started)/1000),events:[...v.events,reason]}:v));setPrompt(input)}}
  finally{clearTimeout(timer);controller.current=null;setBusy(false)}
 }
 function save(){if(!saveTarget)return;try{const next=[{name:name.trim()||'我的主题',settings:saveTarget},...savedThemes()].slice(0,20);localStorage.setItem(storageKey,JSON.stringify(next));window.dispatchEvent(new Event('sage-presets-changed'));setSaveTarget(null);setNotice('已保存到「主题预设」')}catch{setError('保存失败，请通过主题配置的导出功能备份')}}
 function newChat(){setTurns([]);setCandidate(null);setPrompt('');setError('');setNotice('')}
 return <>
 {connectionSaveError&&!open&&<Alert type="error" title={connectionSaveError} showIcon/>}
 <section className="theme-chat" aria-label="主题设计助手">
 <div className="theme-chat-content"><div className="theme-chat-thread" role="log" aria-label="主题设计对话" aria-live="polite">
 {turns.length===0&&<div className="theme-chat-start"><h3>想设计什么样的主题？</h3><div className="theme-chat-suggestions">{suggestions.map(text=><button key={text} disabled={busy} onClick={()=>setPrompt(text)}>{text}</button>)}</div></div>}
 {turns.map((turn,i)=><article className="theme-chat-turn" key={i}><div className="theme-chat-user">{turn.prompt}</div><div className="theme-chat-answer"><span className="theme-chat-speaker">主题助手</span><details className={'theme-chat-process dynamic-process '+(!turn.result&&!turn.error?'is-running':'')}><summary><span className="process-symbol">{turn.result?<Check size={14}/>:turn.error?<CircleAlert size={14}/>:<LoaderCircle size={14}/>}</span><span className="process-summary" key={turn.events.length}>{turn.result?'主题已生成':turn.error?'本次生成已结束':turn.events.length>2?turn.events[turn.events.length-1]:elapsed<30?'正在构思主题变量': '仍在等待模型返回'}{!turn.result&&!turn.error&&<span className="process-dots" aria-hidden="true"><i/><i/><i/></span>}</span><span className="process-time">{turn.seconds??elapsed}s</span><ChevronDown className="process-chevron" size={12}/></summary><div className="process-detail"><span className="process-model">{turn.model}</span><ul>{turn.events.map((event,j)=><li key={j} className={!turn.result&&!turn.error&&j===turn.events.length-1?'current':''}><span className="process-node"/>{event}</li>)}</ul></div></details>{turn.error?<><Alert type="error" title={turn.error}/><Button size="small" disabled={busy} onClick={()=>setPrompt(turn.prompt)}>重新编辑</Button></>:turn.result?<><div className="theme-chat-artifact"><strong>为你搭好了这套主题</strong><KeyTokens settings={turn.result}/><div className="theme-result-actions"><Button type="primary" disabled={busy} onClick={()=>{setCandidate(turn.result!);update(()=>turn.result!);setNotice('已全站预览，可用顶部撤销恢复')}}>预览效果</Button><Button disabled={busy} onClick={()=>{setSaveTarget(turn.result!);setName(turn.prompt.slice(0,24)||'我的主题')}}>保存主题</Button></div></div></>:null}</div></article>)}
 <div ref={end}/>
 </div>
 {notice&&<Alert type="success" title={notice} showIcon/>}
 {error&&<Alert type="error" title={error} showIcon/>}
 </div>
 <div className="theme-chat-compose">
 <Button className="theme-new-chat" size="small" disabled={busy} icon={<Plus size={14}/>} onClick={newChat}>新建对话</Button>
 <div className="theme-chat-input"><Input.TextArea aria-label="主题风格需求" autoSize={{minRows:2,maxRows:5}} value={prompt} disabled={busy} onChange={e=>setPrompt(e.target.value)} placeholder={candidate?'继续描述你想调整的地方…':'描述你想要的主题…'} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void run()}}}/><div className="theme-chat-send"><Dropdown trigger={['click']} placement="topLeft" disabled={busy} menu={{selectedKeys:[model],items:[...Array.from(new Set([...models,...(model?[model]:[])])).map(value=>({key:value,label:value})),{type:'divider' as const},{key:'__settings',label:'模型设置…'}],onClick:({key:selected})=>{if(selected==='__settings')setOpen(true);else setModel(selected)}}}><Button className="theme-chat-model" type="text" disabled={busy} aria-label="选择模型或打开模型设置"><span>{model||'选择模型'}</span><ChevronDown size={14}/></Button></Dropdown>{busy?<Button onClick={()=>controller.current?.abort()}>停止</Button>:<Button type="primary" aria-label={configured||localThemePatch(prompt)?'发送消息':'配置模型并继续'} title={configured||localThemePatch(prompt)?'发送消息':'配置模型并继续'} disabled={!prompt.trim()} icon={<ArrowUp size={18}/>} onClick={()=>run()}/>}</div></div>

 </div></section>
 <Modal title="保存到主题预设" open={!!saveTarget} onCancel={()=>setSaveTarget(null)} onOk={save} okText="保存" okButtonProps={{disabled:!name.trim()}}><Input aria-label="主题预设名称" value={name} maxLength={40} onChange={e=>setName(e.target.value)} placeholder="给主题起个名字"/></Modal>
 <Modal title="模型设置" open={open} onCancel={()=>setOpen(false)} footer={<Button type="primary" onClick={()=>setOpen(false)}>完成</Button>}><div className="ai-theme-form"><label>服务地址<Input aria-label="AI 服务地址" value={url} onChange={e=>{setUrl(e.target.value);setModels([]);setModel('');setError('');setNotice('')}} placeholder="https://服务地址/v1" disabled={busy}/></label><label>模型名称<AutoComplete aria-label="AI 模型名称" value={model} onChange={setModel} options={models.map(value=>({value}))} placeholder="选择或填写完整模型 ID" disabled={busy}/><Button onClick={loadModels} disabled={busy||!key.trim()||!url.trim()}>获取可用模型</Button></label><label>API Key<Input.Password aria-label="AI API Key" value={key} onChange={e=>setKey(e.target.value)} disabled={busy}/></label><p>连接配置自动保存在此浏览器，刷新后恢复。API Key 以明文保存在本机浏览器存储中，仅用于个人测试。{import.meta.env.DEV&&url.startsWith('https://discovery-api.intern-ai.org.cn/')?'端砚服务通过本机开发服务转发，包含密钥、你的描述与主题配置；本机转发服务不另行保存密钥。':'请求直接发送到上述服务，包含你的描述与主题配置。请使用兼容 Chat Completions 且允许跨域的服务。'}</p><Space wrap><Button onClick={()=>run(true)} disabled={busy||!key||!model||!url}>测试连接</Button><Button danger disabled={busy} onClick={clearConnection}>清除连接配置</Button></Space>{connectionSaveError&&<Alert type="error" title={connectionSaveError} showIcon/>}{error&&<Alert type="error" title={error} showIcon/>}{notice&&<Alert type="success" title={notice} showIcon/>}</div></Modal></>
}
function KeyTokens({settings}:{settings:Settings}){
 const r=effectiveRoles('light',settings)
 const shape=settings.radius<=3?'利落直角':settings.radius>=12?'柔和圆角':'经典圆角'
 const spacing={compact:'紧凑',standard:'舒适',comfortable:'宽松'}[settings.density]
 return <div className="theme-result-visual">
  <div className="theme-result-sample" style={{background:r.canvas,color:r.text,fontFamily:typographyFamilies('light',settings).sans}}>
   <div className="theme-result-type" style={{fontFamily:typographyFamilies('light',settings).serif}}>让灵感发生 <span>Aa</span></div>
   <div className="theme-result-sample-bottom"><span>{shape} · {spacing}布局</span><span className="theme-result-button-sample" style={{background:r.primary,color:r.primaryText,borderRadius:settings.radius}}>按钮效果</span></div>
  </div>
  <div className="theme-result-palette" aria-label="主题配色">{([['背景',r.canvas],['卡片',r.surface],['文字',r.text],['强调',r.link]]).map(([label,color])=><span key={label} title={label+' '+color}><i style={{background:color}}/>{label}</span>)}</div>
 </div>
}

