import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const root=process.argv[2]||'dist';
const projects=JSON.parse(readFileSync('src/data/projects.json','utf8'));
const routes=['/','/projects/','/lab/',...projects.map(p=>'/projects/'+p.slug+'/')];
for(const path of routes){
  const html=readFileSync(join(root,path,'index.html'),'utf8');
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
  assert.ok(html.includes('<link rel="canonical" href="https://pxn-ai.github.io'+path+'"'),path);
  for(const [,url] of html.matchAll(/(?:href|src|component-url|renderer-url)="(\/[^"]*)"/g)){
    const target=new URL(url,'https://pxn-ai.github.io').pathname;
    const filename=target.endsWith('/')?target+'index.html':target;
    assert.ok(existsSync(join(root,filename)),path+' references missing '+filename);
  }
}
console.log('Verified links and assets for',routes.length,'routes in',root);
