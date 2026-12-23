import { test } from 'node:test';
import assert from 'node:assert/strict';
import { constellation,makeMaze } from '../src/lab/experiments.mjs';
import {readFileSync,existsSync} from 'node:fs';

test('All project URLs are unique and assets are present',()=>{
  const data=JSON.parse(readFileSync('src/data/projects.json','utf8'));
  assert.equal(new Set(data.map(p=>p.slug)).size,data.length);
  assert.equal(data.length,16);
  for(const p of data)for(const img of p.images)assert.ok(existsSync('.'+img.src),img.src);
});
test('Normalised symbol power, unique ideal coordinates and noise response',()=>{
  for(const order of [2,4,16,64]){
    const {ideal,errors}=constellation(order,32);
    assert.equal(new Set(ideal.map(String)).size,order);
    assert.ok(Math.abs(ideal.reduce((sum,[x,y])=>sum+x*x+y*y,0)/order-1)<1e-10);
    assert.equal(errors,0);
    assert.ok(constellation(order,0).errors>0);
  }
});
test('100 mazes have a continuous path to the centre through open walls',()=>{
  for(let seed=1;seed<=100;seed++){
    const {start,goal,edges,distance,path}=makeMaze(11,seed);
    assert.ok(distance.every(Number.isFinite));
    assert.equal(path[0],start);assert.equal(path.at(-1),goal);
    assert.equal(distance[start],path.length-1);
    for(const [n,list] of edges.entries()){
      for(const j of list){
        assert.ok(edges[j].includes(n));
        assert.equal(Math.abs(n%11-j%11)+Math.abs(Math.floor(n/11)-Math.floor(j/11)),1);
        assert.ok(Math.abs(distance[j]-distance[n])<=1);
      }
    }
    path.slice(1).forEach((v,i)=>assert.ok(edges[v].includes(path[i])));
  }
});
