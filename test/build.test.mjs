import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build, renderPage } from '../scripts/build.mjs';
test('no approved evidence creates no publishable pages',async()=>{
 const out=await mkdtemp(join(tmpdir(),'deepsci-static-'));
 try{
  const result=await build({out});
  assert.equal(result.eligible,0);
  const sitemap=await readFile(join(out,'sitemap-generated.xml'),'utf8');
  assert.equal((sitemap.match(/<loc>/g)||[]).length,0);
  assert.match(sitemap,/urlset/);
 }finally{await rm(out,{recursive:true,force:true});}
});
test('escape untrusted editorial fields',()=>{
 const html=renderPage({id:'safe-study',title:'Title <script>bad</script>',primary_question:'Question <malicious>',analysis:'Observed <b> text',protocol:'Workload',environment:'Local',limitations:['One <limitation>'],evidence:[],methodology_url:'/methodology/'});
 assert.doesNotMatch(html,/<script>/);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/rel="canonical"/);
});
