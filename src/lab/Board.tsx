import { useEffect, useRef, useState } from 'react';
import type { mountBoard } from './BoardModel';

const views=[
  {label:'Bottom',image:'bottom',alt:'Endurance 3.0 underside showing the sensing, power and motor control circuits.',parts:[
    [40.2,15.5,'2S LiPo input','The battery terminal feeds the drive and regulator circuits.'],
    [81,35,'Motor driver','One of two DRV8874 drivers controls each motor.'],
    [53.4,52.6,'RP2354B','The main microcontroller handles real-time sensing and control.'],
    [86.2,56.5,'Optical flow','The sensor port connects a module that measures movement over the floor.'],
    [63.7,72.7,'IMU','The ICM-42688-P measures acceleration and angular velocity on three axes each.'],
  ]},
  {label:'Top',image:'top',alt:'Endurance 3.0 top side with controls and expansion header.',parts:[
    [21,16.7,'Power switch','Switch the controller on or off.'],
    [35,35.7,'Raspberry Pi','The 40-pin header connects the optional companion computer.'],
    [85,46.2,'Start button','Trigger the start of a run.'],
    [88,69,'USB-C','Connect the programming cable here.'],
  ]},
  {label:'Copper',image:'copper',alt:'Top copper artwork from Altium Designer. Red is copper and yellow is silkscreen.',parts:[]}
] as const;

function Model(){
  const host=useRef<HTMLDivElement>(null);
  const model=useRef<ReturnType<typeof mountBoard>|null>(null);
  const [status,setStatus]=useState('Loading 3D model…');
  const [spread,setSpread]=useState(0);
  useEffect(()=>{
    let active=true;
    import('./BoardModel').then(({mountBoard})=>{
      if(!active||!host.current)return;
      model.current=mountBoard(host.current);setStatus('');
    }).catch(()=>{if(active)setStatus('3D needs WebGL 2. Use Bottom, Top or Copper to inspect the real board renders.')});
    return ()=>{active=false;model.current?.dispose();model.current=null};
  },[]);
  return <>
    <div className="model">
      {/* Keep React's status text separate from the canvas owned by Three.js. */}
      <div ref={host} style={{position:'absolute',inset:0}} role="img" aria-label="Rotatable six-layer board illustration"/>
      {status&&<span role="status">{status}</span>}
    </div>
    {!status&&<div className="tools3d">
      <div className="controlrow">
        <button aria-label="Rotate left" onClick={()=>model.current?.rotate(-Math.PI/6)}>↶</button>
        <button aria-label="Rotate right" onClick={()=>model.current?.rotate(Math.PI/6)}>↷</button>
        <button onClick={()=>{setSpread(0);model.current?.spread(0);model.current?.reset()}}>Reset view</button>
      </div>
      <label htmlFor="layers">Separate layers</label>
      <input id="layers" min="0" max="100" type="range" value={spread} onChange={e=>{setSpread(+e.target.value);model.current?.spread(+e.target.value)}}/>
    </div>}
    <p className="hint">Drag to rotate. Pinch or scroll to zoom. This reconstruction illustrates the six layers. See Altium 365 for exact geometry and routing.</p>
  </>;
}

export default function Board({url}:{url:string}){
  const [side,setSide]=useState(0);
  const [part,setPart]=useState(2);
  const view=views[side];
  const selected=view?.parts[part];
  return <div className="board-tool">
    <div className="controlrow" role="group" aria-label="Board view">
      {['Bottom','Top','Copper','3D'].map((name,i)=><button key={name} aria-pressed={side===i} onClick={()=>{setSide(i);setPart(i===0?2:0)}}>{name}</button>)}
    </div>
    {view?<div className="board-visual">
      <div className={'render '+view.image}>
        <img src={'/assets/img/mm-'+view.image+'.webp'} alt={view.alt}/>
        {view.parts.map(([x,y,name],i)=><button key={name} className="pin" aria-label={name} aria-pressed={part===i}
          onClick={()=>setPart(i)} style={{left:x+'%',top:y+'%'}}>{i+1}</button>)}
      </div>
      {selected?<div className="parts">
        <div className="part-list">{view.parts.map(([,,name],i)=><button key={name} aria-pressed={part===i} onClick={()=>setPart(i)}><span>{i+1}</span>{name}</button>)}</div>
        <p aria-live="polite">{selected[3]}</p>
      </div>:<div className="parts"><h3>Top copper</h3><p>Red shows copper. Yellow marks the silkscreen. This is the top layer of six.</p></div>}
    </div>:<Model/>}
    <a href={url} className="source" target="_blank" rel="noopener">Open the original in Altium 365 ↗</a>
  </div>
}
