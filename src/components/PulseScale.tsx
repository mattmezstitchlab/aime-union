import {useId} from 'react';
export type PulseBar={h:number;color:string};
export function PulseWave({bars,contrast=false,className='h-12 w-full'}:{bars:PulseBar[];contrast?:boolean;className?:string}){
 const step=480/Math.max(1,bars.length);
 return <svg aria-hidden="true" focusable="false" viewBox="0 0 480 52" preserveAspectRatio="none" className={className}>{bars.map((b,i)=>{const h=Math.max(2,Math.min(48,b.h));return <rect key={i} x={i*step+step*.2} y={26-h/2} width={step*.6} height={h} rx={Math.min(2,step*.3)} fill={contrast?'#fff':b.color}/>})}</svg>
}
export function PulseScale({labels,index,onChange,label,contrast=false,bare=false,minimal=false}:{labels:string[];index:number;onChange:(i:number)=>void;label:string;contrast?:boolean;bare?:boolean;minimal?:boolean}){
 const id=useId();if(!labels.length)return null;const current=Math.max(0,Math.min(index,labels.length-1));const format=(v:number)=>String(v).padStart(2,'0');
 return <div className={bare?"py-1":"rounded-2xl border border-white/35 bg-black/50 px-3 py-2 sm:px-5"} data-pulse-scale><PulseWave contrast={contrast} bars={labels.map((_,i)=>({h:i===current?42:i%5===0?28:12,color:i===current?'#fff':i<current?'#8fbbc9':'#b8b8b8'}))}/><label className="sr-only" htmlFor={id}>{label}</label><input id={id} type="range" min={0} max={labels.length-1} step={1} value={current} disabled={labels.length<2} aria-valuetext={labels[current]+' — '+(current+1)+' sur '+labels.length} onChange={e=>onChange(Number(e.target.value))} className={bare?"block h-11 w-full cursor-pointer accent-white aime-hero-range":"block h-11 w-full cursor-pointer accent-white"}/>{!minimal&&<div className="flex justify-between gap-2 text-xs tabular-nums text-white/90"><span>01</span><span className="text-center">{format(current+1)} / {format(labels.length)}</span><span>{format(labels.length)}</span></div>}</div>
}
