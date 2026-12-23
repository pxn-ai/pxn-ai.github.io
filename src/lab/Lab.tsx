import { useEffect,useState } from 'react';
import Board from './Board';
import Radio from './Radio';
import Maze from './Maze';

const items=[
  {id:'board',name:'Endurance 3.0',title:'PCB explorer',intro:'Inspect a six-layer micromouse board. Select a numbered component to see what it does.',slug:'endurance'},
  {id:'radio',name:'WaveLink',title:'Radio simulator',intro:'Change the modulation and noise to see how a receiver can mistake one symbol for another.',slug:'wavelink'},
  {id:'maze',name:'Micromouse',title:'Maze solver',intro:'Watch a virtual robot take a shortest path from the bottom left to the centre.',slug:'endurance'}
];
export default function Lab({url}:{url:string}){
  const [id,setId]=useState('board');
  useEffect(()=>{
    const read=()=>setId(items.find(item=>'#'+item.id===location.hash)?.id||'board');
    read();
    window.addEventListener('hashchange',read);
    return ()=>window.removeEventListener('hashchange',read);
  },[]);
  const current=items.find(item=>item.id===id)!;
  return <div className="workbench">
    <div className="bench-info">
      <p className="label">Interactive lab</p>
      <h1>{current.name}</h1>
      <p>{current.intro}</p>
      <div className="choices" role="group" aria-label="Experiments">{items.map(({id:key,title},i)=>
        <a key={key} aria-current={key===id?'true':undefined} href={'#'+key}>
          <small>0{i+1}</small>{title}<span aria-hidden="true">→</span>
        </a>)}
      </div>
      <a className="btn" href={'/projects/'+current.slug+'/'}>View case study ↗</a>
    </div>
    <div className="lab-view">
      {id==='board'?<Board url={url}/>:id==='radio'?<Radio/>:<Maze/>}
    </div>
  </div>
}
