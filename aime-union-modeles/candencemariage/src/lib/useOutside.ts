import { useEffect, type RefObject } from 'react';

export function useOutside(ref:RefObject<HTMLElement | null>, close:()=>void, open:boolean) {
  useEffect(()=>{
    if(!open) return;
    const outside=(e:Event)=>{if(!ref.current?.contains(e.target as Node)) close();};
    const esc=(e:KeyboardEvent)=>{if(e.key==='Escape') close();};
    document.addEventListener('pointerdown',outside);
    document.addEventListener('keydown',esc);
    return ()=>{
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('keydown',esc);
    };
  },[ref,open,close]);
}
