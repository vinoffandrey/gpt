import {readdirSync,readFileSync,mkdirSync,copyFileSync,renameSync,mkdtempSync} from 'node:fs';
import {join,resolve,relative} from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
const archive=resolve(root,'../Версии IT-Studio');
const ignored=new Set(['_archive','node_modules','Заявки IT-Studio','AGENTS.md']);
function scan(dir,base=dir) {
  const paths=[];
  for(const entry of readdirSync(dir,{withFileTypes:true})) {
    if(entry.name.startsWith('.') || ignored.has(entry.name)) continue;
    const path=join(dir,entry.name);
    if(entry.isDirectory()) paths.push(...scan(path,base));
    else if(entry.isFile()) paths.push(relative(base,path));
    else throw new Error('Unsupported file: '+path);
  }
  return paths.sort();
}
function digest(dir) {
  const hash=createHash('sha256');
  for(const name of scan(dir)) {
    hash.update(JSON.stringify(name));
    hash.update(createHash('sha256').update(readFileSync(join(dir,name))).digest());
  }
  return hash.digest('hex');
}
mkdirSync(archive,{recursive:true});
const versions=readdirSync(archive,{withFileTypes:true}).filter(e=>e.isDirectory() && /^\d+ - /.test(e.name)).sort((a,b)=>parseInt(b.name)-parseInt(a.name));
const last=versions[0]?.name;
const original=digest(root);
if(last && digest(join(archive,last))===original) {
  console.log('Already saved:',last);
} else {
  const number=String(last?parseInt(last)+1:1).padStart(2,'0');
  const label=(process.argv[2]||new Date().toISOString().replace(/[:.]/g,'-')).replace(/[<>:"/\\|?*]/g,'-');
  const target=join(archive,number+' - '+label);
  const temp=mkdtempSync(join(archive,'.saving-'));
  for(const name of scan(root)) {
    const out=join(temp,name);
    mkdirSync(resolve(out,'..'),{recursive:true});
    copyFileSync(join(root,name),out);
  }
  if(digest(temp)!==original) throw new Error('Snapshot verification failed');
  renameSync(temp,target);
  console.log('Saved:',target);
}
