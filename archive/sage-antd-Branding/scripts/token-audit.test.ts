import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { scan, repair } from './token-audit.ts'
test('repairs source, preserves expressions and rejects stale or unknown edits',()=>{
 const root=mkdtempSync(join(tmpdir(),'sage-audit-'))
 try{
 for(const file of ['src/theme/token-decisions.json','src/theme/theme.ts','src/components/Demo.tsx','src/components/CatalogPreview.tsx']){mkdirSync(join(root,file,'..'),{recursive:true});copyFileSync(file,join(root,file))}
 const theme=join(root,'src/theme/theme.ts');writeFileSync(theme,readFileSync(theme,'utf8').replace("String(value(mode,'Color Semantic/surface/White 纯白'))","'#ffffff'"))
 const demo=join(root,'src/components/Demo.tsx');writeFileSync(demo,readFileSync(demo,'utf8').replace('gap={token.paddingSM}','gap={12}').replace(' const {token}=A.theme.useToken()\n',''))
 const audited=scan(root);assert.ok(audited.findings.some(f=>f.component==='Card'&&f.property==='maxWidth'&&f.kind==='retained'))
 writeFileSync(demo,readFileSync(demo,'utf8').replace('maxWidth:360','maxWidth:361'))
 assert.ok(scan(root).findings.some(f=>f.expression==='361'&&f.kind==='review'))
 const before=scan(root);const white=before.findings.find(f=>f.component==='Segmented'&&f.kind==='fix')!;assert.ok(white)
 assert.equal(before.findings.find(f=>f.property==='colorBgSpotlight')?.component,'Tooltip')
 const after=repair(root,before.revision,[white.id]);assert.equal(after.findings.find(f=>f.component==='Segmented'&&f.property==='itemSelectedBg')?.expression,"mode==='light'?String(value(mode,'Color Semantic/surface/White 纯白')):r.selection")
 assert.throws(()=>repair(root,before.revision,[white.id]),/源码已变化/)
 assert.throws(()=>repair(root,after.revision,['unknown']),/明确替换项/)
 const gap=after.findings.find(f=>f.component==='Flex'&&f.kind==='fix')!;assert.ok(gap)
 const final=repair(root,after.revision,[gap.id]);assert.ok(final.findings.some(f=>f.component==='Flex'&&f.expression==='token.paddingSM'))
 assert.ok(readFileSync(join(root,'src/components/Demo.tsx'),'utf8').includes('const {token}=A.theme.useToken()'))
 }finally{rmSync(root,{recursive:true,force:true})}
})

