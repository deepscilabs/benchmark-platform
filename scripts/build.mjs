import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inspectManifest } from './validate.mjs';

const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
const escape=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const xmlEscape=escape;
export function renderPage(r){
 const canonical='https://deepscilabs.com/vs/'+r.id+'/';
 const list=r.limitations.map(x=>'<li>'+escape(x)+'</li>').join('');
 const evidence=r.evidence.map(x=>'<li><code>'+escape(x.path)+'</code> — SHA-256 <code>'+escape(x.sha256)+'</code></li>').join('');
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><link rel="canonical" href="'+canonical+'"><title>'+escape(r.title)+' | DeepSci Labs</title></head><body><main><p><a href="/vs/">Benchmarks</a></p><h1>'+escape(r.title)+'</h1><p>Question: '+escape(r.primary_question)+'</p><h2>Results and interpretation</h2>'+r.analysis.split(/\n\n+/).map(p=>'<p>'+escape(p)+'</p>').join('')+'<h2>Protocol</h2><p>'+escape(r.protocol)+'</p><h2>Test environment</h2><p>'+escape(r.environment)+'</p><h2>Evidence files</h2><ul>'+evidence+'</ul><h2>Limitations</h2><ul>'+list+'</ul><p><a href="'+escape(r.methodology_url)+'">Methodology</a></p></main></body></html>';
}
export async function build({manifest=join(root,'data/benchmarks.json'),out=join(root,'out-generated')}={}){
 const inspected=await inspectManifest(manifest);
 if(inspected.errors.length) throw Error('Evidence validation failed: '+JSON.stringify(inspected.errors));
 const records=JSON.parse(await readFile(manifest,'utf8'));
 const publishable=records.filter(r=>r.status==='approved');
 for(const r of publishable){
  if(typeof r.primary_question!=='string'||r.primary_question.length<25||typeof r.analysis!=='string'||r.analysis.length<500||typeof r.distinctness!=='string'||r.distinctness.length<40) throw Error('Editorial approval incomplete: '+r.id);
 }
 await rm(out,{recursive:true,force:true});
 await mkdir(out,{recursive:true});
 for(const r of publishable){
  const dir=join(out,'vs',r.id);
  await mkdir(dir,{recursive:true});
  await writeFile(join(dir,'index.html'),renderPage(r));
 }
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+publishable.map(r=>'  <url><loc>'+xmlEscape('https://deepscilabs.com/vs/'+r.id+'/')+'</loc></url>').join('\n')+'\n</urlset>\n';
 await writeFile(join(out,'sitemap-generated.xml'),sitemap);
 await writeFile(join(out,'publication-report.json'),JSON.stringify({eligible:publishable.length,slugs:publishable.map(r=>r.id),productionDeployment:false},null,2));
 return {eligible:publishable.length,out};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{console.log(await build());}catch(e){console.error(e.message);process.exitCode=1;}
}
