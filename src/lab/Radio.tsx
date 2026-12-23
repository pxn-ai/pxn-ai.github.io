import { useMemo, useState } from 'react';
import { constellation } from './experiments.mjs';

export default function Radio(){
  const [order,setOrder]=useState(4);
  const [db,setDb]=useState(18);
  const {ideal,samples,errors}=useMemo(()=>constellation(order,db),[order,db]);
  const labels=['BPSK','QPSK','16-QAM','64-QAM'];
  return <div className="experiment">
    <div className="instrument">
      <div className="controlrow" role="group" aria-label="Modulation">
        {[2,4,16,64].map((m,i)=><button key={m} aria-pressed={order===m} onClick={()=>setOrder(m)}>{labels[i]}</button>)}
      </div>
      <svg className="scope" viewBox="-174 -174 348 348" role="img" aria-label={'Simulated constellation with '+order+' symbols and '+errors+' incorrect decisions out of '+samples.length}>
        {[-120,-80,-40,0,40,80,120].map(n=><path key={n} d={'M-156 '+n+'H156M'+n+' -156V156'} stroke={n?'#18405c':'#4984a3'} strokeWidth=".65"/>)}
        {samples.map(([x,y,wrong],i)=><circle key={i} cx={+x*86} cy={-Number(y)*86} r="1.45" fill={wrong?'#ffac73':'#64edff'} opacity=".8"/>)}
        {ideal.map(([x,y],i)=><circle key={i} cx={x*86} cy={-y*86} r="3.6" fill="none" stroke="#fff" strokeWidth="1"/>)}
        <g fill="#cddbea" fontSize="11"><text y="-160" x="6">Q</text><text y="-5" x="158">I</text></g>
      </svg>
      <p className="key">○ Ideal &nbsp; <b>●</b> Received &nbsp; <em>●</em> Misclassified</p>
    </div>
    <div className="settings">
      <label htmlFor="snr">Signal-to-noise ratio <strong>{db} dB</strong></label>
      <input type="range" id="snr" min="0" max="32" value={db} onChange={e=>setDb(+e.target.value)}/>
      <div className="metrics"><span><b>{Math.log2(order)}</b> bits / symbol</span><span><b>{errors} / {samples.length}</b> symbol errors</span></div>
      <p>Try 64-QAM, then turn down the signal-to-noise ratio. Each point carries more bits, but noise can push it closer to a neighbouring symbol.</p>
      <small>This simulation uses additive white Gaussian noise and nearest-symbol decoding without error correction. It does not measure a live radio.</small>
    </div>
  </div>;
}
