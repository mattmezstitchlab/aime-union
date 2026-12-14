export type Frame={x:number;y:number;w:number;h:number};
export const GRID_WIDTH=960,GRID_HEIGHT=576,GRID_UNIT=8;
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export function snapValue(n:number,step:number){return Math.round(n/step)*step}
export function normalizeFrame(frame:Frame,columns:number,snap:boolean):Frame{
 const step=[4,8,12].includes(columns)?GRID_WIDTH/columns:80;
 const horizontal=snap?step:1,vertical=snap?GRID_UNIT:1;
 const w=clamp(snapValue(frame.w,horizontal),horizontal,GRID_WIDTH),h=clamp(snapValue(frame.h,vertical),vertical,GRID_HEIGHT);
 return {x:clamp(snapValue(frame.x,horizontal),0,GRID_WIDTH-w),y:clamp(snapValue(frame.y,vertical),0,GRID_HEIGHT-h),w,h};
}
