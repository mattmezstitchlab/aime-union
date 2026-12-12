import { PROFESSIONS } from './professionRegistry.ts';

export function bookingTemplates(professionId: string): string[] {
  return PROFESSIONS.find(p => p.id === professionId)?.offers.slice() ?? [];
}
export function localBookingWindows(date: string, from: string, to: string, days: number) {
  if (![1,3,7].includes(days) || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !/^\d{2}:\d{2}$/.test(from) || !/^\d{2}:\d{2}$/.test(to) || to <= from)
    throw Error('Choisissez une date et une plage horaire valide.');
  const key = (d: Date) => d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const first = new Date(date+'T12:00');
  if (!Number.isFinite(+first) || key(first)!==date) throw Error('Date invalide.');
  const windows=[];
  for(let i=0;i<days;i++){
    const d=new Date(first);d.setDate(d.getDate()+i);
    const day=key(d), start=new Date(day+'T'+from), end=new Date(day+'T'+to);
    const clock=(v:Date)=>String(v.getHours()).padStart(2,'0')+':'+String(v.getMinutes()).padStart(2,'0');
    if(!Number.isFinite(+start)||!Number.isFinite(+end)||key(start)!==day||key(end)!==day||clock(start)!==from||clock(end)!==to||end<=start||+end-+start>86400000)
      throw Error('Plage horaire invalide dans ce fuseau. Vérifiez le changement d’heure.');
    windows.push({day,windowStart:start.toISOString(),windowEnd:end.toISOString()});
  }
  return windows;
}
