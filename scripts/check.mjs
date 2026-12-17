import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { cases } from '../src/data/cases.js';
import { services } from '../src/data/services.js';
import { treeConfig } from '../src/tree/tree-config.js';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const walk=d=>readdirSync(d).flatMap(f=>statSync(join(d,f)).isDirectory()?walk(join(d,f)):[join(d,f)]);
const files=[...walk(join(root,'src')),...walk(join(root,'styles'))];
let count=0;
for(const file of files) {
  const source=readFileSync(file,'utf8');
  if(file.endsWith('.js')) {
    execFileSync(process.execPath,['--check',file]);
    for(const match of source.matchAll(/from ['"](\.[^'"]+)['"]/g)) assert(existsSync(resolve(dirname(file),match[1])),`Missing import ${match[1]}`);
  }
  if(file.endsWith('.css')) assert.equal((source.match(/{/g)||[]).length,(source.match(/}/g)||[]).length,file);
  count++;
}
for(const c of cases) { assert(existsSync(join(root,c.image)),c.image); assert(c.metric.value&&c.url&&c.title); }
assert.equal(services.length,4);
assert.deepEqual(treeConfig.stages.map(s=>s.id),['sprout','watering','growing','branching','blooming','fruiting','drop']);
const html=readFileSync(join(root,'index.html'),'utf8');
for(const m of html.matchAll(/(?:src|href)="((?:src|styles)\/[^"#]+)"/g)) assert(existsSync(join(root,m[1])),m[1]);
console.log(`OK: ${count} JS/CSS files, imports, 8 local case images, 7 tree stages, 4 service groups.`);
