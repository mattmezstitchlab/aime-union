/** Local UI demonstration only: no API, no persistent storage, no real participants. */
export type DemoStatus='draft'|'requested'|'confirmed'|'cancelled';
export type DemoState={status:DemoStatus;accepted:[boolean,boolean];conflict:boolean};
export type DemoAction={type:'request'}|{type:'accept';provider:0|1}|{type:'conflict';value:boolean}|{type:'cancel'}|{type:'reset'};
export const initialCollectiveDemo=():DemoState=>({status:'draft',accepted:[false,false],conflict:false});
export function collectiveDemoReducer(state:DemoState,action:DemoAction):DemoState{
 switch(action.type){
  case 'reset':return initialCollectiveDemo();
  case 'request':return state.status==='draft'?{...state,status:'requested'}:state;
  case 'conflict':return state.status==='draft'||state.status==='requested'?{...state,conflict:action.value}:state;
  case 'accept':{
   if(state.status!=='requested'||state.accepted[action.provider])return state;
   const accepted:[boolean,boolean]=[...state.accepted];
   accepted[action.provider]=true;
   // The final acceptance rolls back if any required capacity conflicts.
   if(accepted.every(Boolean)&&state.conflict)return state;
   return {...state,accepted,status:accepted.every(Boolean)?'confirmed':'requested'};
  }
  case 'cancel':return state.status==='requested'||state.status==='confirmed'?{...state,status:'cancelled'}:state;
 }
}
export function collectiveAgenda(state:DemoState){return state.status==='confirmed'?[0,1] as const:[]}
