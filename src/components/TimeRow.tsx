import type {ReactNode} from 'react';
import {MapPin} from 'lucide-react';
import {splitTimeLabel} from '../lib/timePresentation';
interface Props{
 time?:string|null; end?:string|null; date?:string; endDate?:string; title:string;
 description?:string|null; location?:string|null; category?:string|null;
 children?:ReactNode; actions?:ReactNode;
}
/** Common editorial time grid for public and private representations. */
export function TimeRow({time,end,date,endDate,title,description,location,category,children,actions}:Props){
 const start=splitTimeLabel(time),finish=end?splitTimeLabel(end):null;
 return <div className="union-time-row">
  <div className="union-time-axis">
   {(date||start.context)&&<p className="union-time-context">{[date,start.context].filter(Boolean).join(' · ')}</p>}
   <p className={start.clock?'union-time-clock':'union-time-label'}>{start.main}</p>
   {finish&&<p className="union-time-end">→ {finish.main}{finish.context?' · '+finish.context:''}{endDate&&endDate!==date?' · '+endDate:''}</p>}
  </div>
  <div className="union-time-content">
   <h3 className="union-time-title">{title}</h3>
   {category&&<p className="union-time-context union-time-category">{category}</p>}
   {description&&<p className="union-time-description">{description}</p>}
   {location&&<p className="union-time-location"><MapPin size={14} aria-hidden="true"/>{location}</p>}
   {children}
  </div>
  {actions&&<div className="union-time-actions">{actions}</div>}
 </div>;
}
