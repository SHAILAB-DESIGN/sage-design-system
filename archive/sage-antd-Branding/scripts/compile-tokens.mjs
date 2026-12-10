import fs from 'node:fs'
const source=JSON.parse(fs.readFileSync(new URL('../src/theme/sage-design-tokens.light-dark.json',import.meta.url),'utf8'))
const flat={}
function walk(node,path=[]){if('$value' in node){flat[path.join('.')]=node;return}for(const [k,v] of Object.entries(node))if(!k.startsWith('$'))walk(v,[...path,k])}
for(const mode of ['light','dark'])walk(source[mode],[mode])
function resolve(key,seen=[]){if(seen.includes(key)||!flat[key])throw Error('Invalid reference: '+key);const v=flat[key].$value;return typeof v==='string'&&v.startsWith('{')?resolve(v.slice(1,-1),[...seen,key]):v}
const result={light:[],dark:[]}
for(const [key,node] of Object.entries(flat)){const [mode,...parts]=key.split('.');let value=resolve(key);if(node.$type==='color'){const rgb=value.components.map(n=>Math.round(n*255));value=value.alpha===1?'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join(''):`rgba(${rgb.join(', ')}, ${Number(value.alpha.toFixed(3))})`}result[mode].push({name:parts.map(decodeURIComponent).join('/'),group:decodeURIComponent(parts[0]),type:node.$type,value,reference:typeof node.$value==='string'&&node.$value.startsWith('{')?node.$value:null})}
fs.writeFileSync(new URL('../src/theme/resolved.json',import.meta.url),JSON.stringify(result,null,2)+'\n')
console.log(`Resolved ${result.light.length} light and ${result.dark.length} dark tokens`)

