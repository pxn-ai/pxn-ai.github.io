import { useState, useMemo, useEffect } from 'react';
import { makeMaze } from './experiments.mjs';

const size=11;
const xy=(cell:number)=>[cell%size*30+15,Math.floor(cell/size)*30+15];

export default function Maze(){
  const [seed,setSeed]=useState(36);
  const [step,setStep]=useState(0);
  const [running,setRunning]=useState(false);
  const [speed,setSpeed]=useState(6);
  const [show,setShow]=useState(false);
  const {edges,path,goal,distance}=useMemo(()=>makeMaze(size,seed),[seed]);
  const end=path.length-1;
  const [x,y]=xy(path[step]), [gx,gy]=xy(goal);
  useEffect(()=>{
    if(!running)return;
    if(step===end){setRunning(false);return}
    const id=setTimeout(()=>setStep(s=>Math.min(end,s+1)),1000/speed);
    return ()=>clearTimeout(id);
  },[running,step,end,speed]);
  function reset(fresh=false){setRunning(false);setStep(0);if(fresh)setSeed(n=>n+1)}
  return <div className="experiment">
    <div className="instrument">
      <svg viewBox="-4 -4 338 338" className="maze" role="img" aria-label={'Maze. Robot at column '+(path[step]%size+1)+', row '+(1+Math.floor(path[step]/size))}>
        <rect width="330" height="330" fill="none" stroke="#84d5ff" strokeWidth="2"/>
        <rect x={gx-13} y={gy-13} width="26" height="26" fill="#3fe4bd" rx="5"/>
        <polyline points={path.slice(0,step+1).map(n=>xy(n).join(',')).join(' ')} fill="none" stroke="#3e99f6" strokeWidth="6" strokeLinejoin="round"/>
        {edges.map((list,n)=>{
          const [cx,cy]=xy(n);
          return <g key={n}>
            {!list.includes(n+1)&&<path d={'M'+(cx+15)+' '+(cy-15)+'v30'} stroke="#84d5ff" strokeWidth="2"/>}
            {!list.includes(n+size)&&<path d={'M'+(cx-15)+' '+(cy+15)+'h30'} stroke="#84d5ff" strokeWidth="2"/>}
            {show&&<text x={cx} y={cy+4} fontSize="11" fill={n===goal?'#001423':'white'} textAnchor="middle">{distance[n]}</text>}
          </g>
        })}
        <circle cx={x} cy={y} r="9" fill="#ffb661" stroke="#261301" strokeWidth="2"/>
      </svg>
      <p className="key"><em>●</em> Robot &nbsp; <b>■</b> Goal &nbsp; · &nbsp; {step===end?'Goal reached':step+' / '+end+' moves'}</p>
    </div>
    <div className="settings">
      <div className="controlrow">
        <button className="run" onClick={()=>{if(step===end)setStep(0);setRunning(!running)}}>{running?'Pause':step===end?'Replay':'Run maze'}</button>
        <button disabled={step===end||running} onClick={()=>setStep(n=>n+1)}>Step</button>
        <button onClick={()=>reset()}>Reset</button>
        <button onClick={()=>reset(true)}>New maze</button>
      </div>
      <label htmlFor="speed">Speed <strong>{speed} moves/s</strong></label>
      <input id="speed" type="range" min="1" max="20" value={speed} onChange={e=>setSpeed(+e.target.value)}/>
      <label className="check"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Show distances</label>
      <p>Flood fill starts at the centre and counts how many moves each cell is from the goal. The robot follows decreasing numbers until it reaches zero.</p>
      <small>This teaching model knows the full maze. A physical micromouse would first have to discover the walls.</small>
    </div>
  </div>;
}
