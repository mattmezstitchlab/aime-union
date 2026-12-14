// Pure list operations shared by the visual structure and property editors.
export function moveBlock<T>(blocks:readonly T[],selected:number|null,index:number,direction:-1|1){
 const target=index+direction;
 if(!Number.isInteger(index)||index<0||index>=blocks.length||target<0||target>=blocks.length)return {blocks:[...blocks],selected};
 const next=[...blocks];[next[index],next[target]]=[next[target],next[index]];
 return {blocks:next,selected:selected===index?target:selected===target?index:selected};
}
export function removeBlock<T>(blocks:readonly T[],selected:number|null,index:number){
 if(!Number.isInteger(index)||index<0||index>=blocks.length||blocks.length<=1)return {blocks:[...blocks],selected};
 const next=blocks.filter((_,i)=>i!==index);
 return {blocks:next,selected:selected===index?Math.min(index,next.length-1):selected!==null&&selected>index?selected-1:selected};
}
