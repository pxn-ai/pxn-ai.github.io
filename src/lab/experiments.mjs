// Reproducible random draws let the same experiment run at different noise levels.
function generator(seed) {
  let n=seed>>>0;
  return () => {
    n=(Math.imul(1664525,n)+1013904223)>>>0;
    return (n+.5)/4294967296;
  };
}

export function constellation(order,db,count=480){
  const side=order===2?2:Math.sqrt(order);
  const scale=order===2?1:Math.sqrt(2*(order-1)/3);
  const levels=Array.from({length:side},(_,i)=>(2*i-side+1)/scale);
  const ideal=levels.flatMap(x=>(order===2?[0]:levels).map(y=>[x,y]));
  const rand=generator(14589);
  const sigma=Math.sqrt(10**(-db/10)/2);
  const samples=[];
  let errors=0;
  for(let n=0;n<count;n++){
    const index=Math.floor(rand()*order);
    const r=sigma*Math.sqrt(-2*Math.log(rand())),theta=rand()*2*Math.PI;
    const x=ideal[index][0]+r*Math.cos(theta),y=ideal[index][1]+r*Math.sin(theta);
    let distance=Infinity,nearest=0;
    ideal.forEach(([u,v],i)=>{
      const d=(x-u)**2+(y-v)**2;
      if(d<distance){nearest=i;distance=d}
    });
    if(nearest!==index)errors++;
    samples.push([x,y,nearest!==index]);
  }
  return {ideal,samples,errors};
}

// Every opening is bidirectional. Carve a spanning tree, then open a few loops.
export function makeMaze(size,seed){
  const random=generator(seed);
  const start=size*(size-1),goal=Math.floor(size/2)*(size+1);
  /** @type {number[][]} */
  const edges=Array.from({length:size*size},()=>[]);
  const neighbors=n=>[n-size,n+size,n%size?n-1:-1,(n+1)%size?n+1:-1]
    .filter(i=>i>=0&&i<size*size);
  function connect(a,b){edges[a].push(b);edges[b].push(a)}
  const stack=[start];
  while(stack.length){
    const n=stack.at(-1);
    const options=neighbors(n).filter(i=>!edges[i].length);
    if(!options.length){stack.pop();continue}
    const next=options[Math.floor(random()*options.length)];
    connect(n,next);
    stack.push(next);
  }
  for(let i=0;i<edges.length;i++)for(const j of neighbors(i)){
    if(j>i&&!edges[i].includes(j)&&random()<.12)connect(i,j);
  }
  // A flood from the centre assigns each cell its distance in moves.
  const distance=Array(edges.length).fill(Infinity),queue=[goal];
  distance[goal]=0;
  for(const n of queue){
    for(const j of edges[n])if(!Number.isFinite(distance[j])){
      distance[j]=distance[n]+1;
      queue.push(j);
    }
  }
  const path=[start];
  while(path.at(-1)!==goal){
    const n=path.at(-1);
    path.push(edges[n].find(j=>distance[j]===distance[n]-1));
  }
  return {edges,path,goal,start,distance};
}
