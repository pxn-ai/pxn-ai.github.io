// The GitHub Pages source remains the repository root. Only overwrite the
// generated routes, and prune bundles previously recorded by this script.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const routes=['index.html','lab','projects','mark.svg','_astro'];
for(const entry of routes){
  if(!existsSync(join('dist',entry))) throw Error('Incomplete build. Run npm run build first.');
}
const manifest='.portfolio-bundles.json';
const old=existsSync(manifest)?JSON.parse(readFileSync(manifest,'utf8')):[];
const bundles=readdirSync('dist/_astro').sort();
for(const entry of routes)cpSync(join('dist',entry),entry,{recursive:true});
for(const name of old) {
  if(/^[\w.-]+\.(css|js)$/.test(name)&&!bundles.includes(name)){
    rmSync(join('_astro',name),{force:true});
  }
}
writeFileSync(manifest,JSON.stringify(bundles,null,2)+'\n');
console.log('Updated Pages files in the repository root.');
