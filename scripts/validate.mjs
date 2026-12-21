import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const digest = /^[a-f0-9]{64}$/;
export function validateRecord(record) {
 const issues = [];
 if (!record || typeof record !== 'object' || Array.isArray(record)) return ['record must be an object'];
 if (!slug.test(record.id ?? '')) issues.push('invalid id');
 if (typeof record.title !== 'string' || record.title.length < 8) issues.push('missing title');
 if (!['draft','review','approved','rejected'].includes(record.status)) issues.push('invalid status');
 if (typeof record.methodology_url !== 'string' || !record.methodology_url) issues.push('missing methodology_url');
 if (typeof record.protocol !== 'string' || record.protocol.length < 40) issues.push('protocol too short');
 if (typeof record.environment !== 'string' || record.environment.length < 12) issues.push('missing environment');
 if (!Array.isArray(record.limitations) || !record.limitations.length || record.limitations.some(x => typeof x !== 'string' || x.length < 10)) issues.push('missing limitations');
 if (!Array.isArray(record.evidence) || !record.evidence.length) issues.push('missing evidence');
 else for (const [i,e] of record.evidence.entries()) {
  if (!e || typeof e.path !== 'string' || !e.path || path.isAbsolute(e.path) || e.path.split(/[\\/]/).includes('..')) issues.push(`invalid evidence path #${i}`);
  if (!digest.test(e?.sha256 ?? '')) issues.push(`invalid sha256 #${i}`);
 }
 if (record.status === 'approved' && (!record.approved_by || !/^\\d{4}-\\d{2}-\\d{2}T/.test(record.approved_at ?? ''))) issues.push('approval attribution missing');
 return issues;
}
export async function inspectManifest(filename) {
 const manifestPath = path.resolve(filename);
 if (!manifestPath.startsWith(root + path.sep)) throw new Error('manifest must be inside repository');
 const records = JSON.parse(await readFile(manifestPath,'utf8'));
 if (!Array.isArray(records)) throw new Error('manifest must be an array');
 const errors = [], seen = new Set(), eligible = [];
 for (const [i,r] of records.entries()) {
  const issues = validateRecord(r);
  if (seen.has(r?.id)) issues.push('duplicate id');
  seen.add(r?.id);
  if (!issues.length) for (const e of r.evidence) {
   const file = path.resolve(root, e.path);
   if (!file.startsWith(root + path.sep)) { issues.push('evidence escapes repo'); continue; }
   try {
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    const actual = createHash('sha256').update(await readFile(file)).digest('hex');
    if (actual !== e.sha256) issues.push(`sha256 mismatch: ${e.path}`);
   } catch { issues.push(`missing or invalid evidence: ${e.path}`); }
  }
  if (issues.length) errors.push({index:i,id:r?.id,issues});
  else if (r.status === 'approved') eligible.push(r.id);
 }
 return {records:records.length,eligible,errors};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const filename=process.argv[2] ?? path.join(root,'data','benchmarks.json');
 try { const result=await inspectManifest(filename); console.log(JSON.stringify(result,null,2)); if (result.errors.length) process.exitCode=1; }
 catch(e){ console.error(e.message); process.exitCode=1; }
}
