import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'
export type Finding={id:string;component:string;file:string;line:number;kind:'reference'|'fix'|'review'|'retained';reason?:string;property:string;expression:string;replacement?:string;start:number;end:number}
export type Audit={revision:string;findings:Finding[];generatedAt:string}
const paths=['src/theme/theme.ts','src/components/Demo.tsx','src/components/CatalogPreview.tsx']
// Split only top-level fields; commas in calls, strings and nested objects stay intact.
function fields(text:string){
 const result:{text:string;offset:number}[]=[];let start=0,depth=0,quote=''
 for(let i=0;i<text.length;i++){const ch=text[i];if(quote){if(ch==='\\'){i++;continue}if(ch===quote)quote='';continue}if(ch==="'"||ch==='"'||ch==='`'){quote=ch;continue}if('({['.includes(ch))depth++;if(')}]'.includes(ch))depth--;if(ch===','&&depth===0){result.push({text:text.slice(start,i),offset:start});start=i+1}}
 result.push({text:text.slice(start),offset:start});return result
}
export function scan(root:string):Audit {
 const findings:Finding[]=[];const hash=createHash('sha256')
 const decisions=JSON.parse(readFileSync(resolve(root,'src/theme/token-decisions.json'),'utf8')) as {component:string;file:string;property:string;expression:string;reason:string}[]
 hash.update(JSON.stringify(decisions))
 for(const file of paths){const source=readFileSync(resolve(root,file),'utf8');hash.update(source)
 const add=(component:string,property:string,expression:string,start:number,replacement?:string)=>{
 const reference=/\br\.|\btoken\.|\bvalue\(|var\(--|\bgap\b/.test(expression)
 const decision=decisions.find(d=>d.component===component&&d.file===file&&d.property===property&&d.expression===expression)
 findings.push({reason:decision?.reason,id:`${file}:${start}`,component,file,line:source.slice(0,start).split('\n').length,kind:replacement?'fix':reference?'reference':decision?'retained':'review',property,expression,replacement,start,end:start+expression.length})}
 if(file.endsWith('theme.ts')){
 const prefix='return {algorithm,token:global,components:{',begin=source.indexOf(prefix)+prefix.length
 const block=source.slice(begin,source.lastIndexOf(' }}'))
 for(const component of fields(block)){
 const m=component.text.match(/^\s*(\w+):\{([\s\S]*)\}\s*$/);if(!m)continue
 const base=begin+component.offset+component.text.indexOf('{')+1
 for(const field of fields(m[2])){
 const p=field.text.match(/^(\w+):([\s\S]+)$/);if(!p)continue
 const expression=p[2],start=base+field.offset+p[1].length+1
 const replacement=m[1]==='Segmented'&&p[1]==='itemSelectedBg'&&expression===`mode==='light'?'#ffffff':r.selection`?`mode==='light'?String(value(mode,'Color Semantic/surface/White 纯白')):r.selection`:m[1]==='Card'&&p[1]==='headerFontSize'&&expression==='16'?`value(mode,'Typography/font-size/lg') as number`:undefined
 add(m[1],p[1],expression,start,replacement)
 }}
 }else{
 for(const c of source.matchAll(/case '([^']+)':([\s\S]*?)(?=\n case |\n default:)/g)){
 const body=c[2],offset=c.index!+c[0].indexOf(body)
 for(const style of body.matchAll(/style=\{\{([\s\S]*?)\}\}/g)){
 for(const part of fields(style[1])){
 const p=part.text.match(/^(\w+):([\s\S]+)$/);if(!p)continue
 if(!/^(color|background|backgroundColor|border|borderColor|borderRadius|fontSize|fontWeight|padding.*|margin.*|gap|width|height|minWidth|maxWidth|bottom|insetInlineEnd)$/.test(p[1]))continue
 const expression=p[2],start=offset+style.index!+style[0].indexOf(style[1])+part.offset+p[0].indexOf(':')+1
 const spacing:Record<string,string>={'12':'paddingSM','16':'padding','24':'paddingLG'}
 const replacement=/^(padding.*|margin.*|gap)$/.test(p[1])&&spacing[expression]?`token.${spacing[expression]}`:undefined
 add(c[1],p[1],expression,start,replacement)
 }}
 for(const p of body.matchAll(/\b(gap|gutter|size)=\{([^{}]+)\}/g)){
 const start=offset+p.index!+p[0].indexOf('{')+1
 const key:Record<string,string>={'12':'paddingSM','16':'padding','24':'paddingLG'}
 add(c[1],p[1],p[2],start,p[1]!=='size'&&key[p[2]]?`token.${key[p[2]]}`:undefined)
 }
 }}
 }
 return {revision:hash.digest('hex'),findings,generatedAt:new Date().toISOString()}
}
export function repair(root:string,revision:string,ids:string[]){
 const report=scan(root);if(report.revision!==revision)throw Error('源码已变化，请重新检查后再调整。')
 const selected=ids.map(id=>report.findings.find(f=>f.id===id));if(!selected.length||selected.some(f=>!f?.replacement))throw Error('只能应用检查报告中的明确替换项。')
 const edits=new Map<string,Finding[]>();for(const f of selected as Finding[]){edits.set(f.file,[...(edits.get(f.file)||[]),f])}
 for(const [file,rows] of edits){let source=readFileSync(resolve(root,file),'utf8');for(const row of rows.sort((a,b)=>b.start-a.start))source=source.slice(0,row.start)+row.replacement+source.slice(row.end)
 if(file.endsWith('Demo.tsx')&&!source.includes('const {token}=A.theme.useToken()'))source=source.replace(' const {message,notification}', ' const {token}=A.theme.useToken()\n const {message,notification}')
 writeFileSync(resolve(root,file),source)}
 return scan(root)
}
export function tokenAuditPlugin():Plugin {
 let root='';return {name:'sage-token-audit',configResolved(c){root=c.root},resolveId(id){if(id==='virtual:token-audit')return '\0virtual:token-audit'},load(id){if(id==='\0virtual:token-audit')return `export default ${JSON.stringify(scan(root))}`},configureServer(server){server.middlewares.use('/__token-audit',(req,res,next)=>{
 if(!['GET','POST'].includes(req.method||'')){next();return}
 const host=req.headers.host||'';if(!/^(127\.0\.0\.1|localhost):\d+$/.test(host)||(req.headers.origin&&req.headers.origin!==`http://${host}`)){res.statusCode=403;res.end();return}
 res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store')
 if(req.method==='GET'){res.end(JSON.stringify(scan(root)));return}
 if(req.headers['content-type']!=='application/json'){res.statusCode=415;res.end();return}
 let body='';req.on('data',chunk=>{body+=chunk;if(body.length>16000)req.destroy()});req.on('end',()=>{try{const data=JSON.parse(body);if(!Array.isArray(data.ids)||new Set(data.ids).size!==data.ids.length)throw Error('检查项无效');res.end(JSON.stringify(repair(root,data.revision,data.ids)))}catch(e){res.statusCode=409;res.end(JSON.stringify({error:e instanceof Error?e.message:'调整失败'}))}})
 })}}
}

