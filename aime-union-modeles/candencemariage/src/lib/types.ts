import type { Visual } from './atelier';

export interface Details { first:string; second:string; date:string; venue:string; address:string; cover:string }
export interface Settings {
  welcome:string; dress:string; transport:string; lodging:string;
  visual?:Visual; project?:string; protected?:boolean; password?:string;
  sections:{welcome:boolean; ceremony:boolean; reception:boolean; schedule:boolean; practical:boolean; music:boolean};
}
export interface PublicMoment {
  id:string; name:string; kind:'ceremony'|'reception'|'other'; time:string; venue:string; address:string; description:string;
}
export interface Moment extends PublicMoment {atVenue:boolean; visible:boolean; note:string}
export interface Draft {details:Details; settings:Settings; moments:Moment[]}
export interface SiteData extends Pick<Details,'first'|'second'|'date'|'cover'> {
  welcome:string; dress:string; transport:string; lodging:string; music:boolean; schedule:boolean; events:PublicMoment[];
  visual?:Visual;
}
export interface Access { all:boolean; moments:string[]; welcome:boolean; dress:boolean; transport:boolean; lodging:boolean; music:boolean }
export interface Answer { name:string; status:'yes'|'no'|'pending'; diet:string; song:string; extra?:{adults?:number;kids?:number;brunch?:boolean;message?:string} }
export interface Guest extends Answer {id:string; email:string; phone:string; access:Access; responded_at?:string|null; sampleEmail?:boolean; samplePhone?:boolean}
export interface Vendor {id:string; name:string; job:string; email:string; phone:string; note:string; booked:boolean}
export interface Expense {id:string; name:string; amount:number; paid:boolean}
export interface Task {id:string; name:string; due:string; phase:'before'|'during'|'after'; done:boolean}
export interface Planning {cap:number; tasks:Task[]; vendors:Vendor[]; expenses:Expense[]}
export interface Wedding extends Draft {
  planning:Planning; guests:Guest[]; revision:number; example:boolean;
  publication:{at:string|null; protected:boolean; dirty:boolean; ids:string[]; keys:Record<string,string>;slug?:string};
}
export type Page = 'home'|'guests'|'vendors'|'budget'|'tasks'|'day'|'mini';
export type Format = 'desktop'|'mobile';
export type SaveFields = Partial<Draft & {planning:Planning}>;
export interface Controls {
  w: Wedding; busy:boolean;
  go:(page:Page)=>void;
  flash:(message:string, error?:boolean)=>void;
  save:(patch:SaveFields, message?:string)=>Promise<boolean>;
  changeGuest:(method:'POST'|'PUT'|'DELETE', guest:Guest)=>Promise<boolean>;
  publish:(value:boolean)=>Promise<boolean>;
  share:(id?:string)=>void;
  openDetails:()=>void;
}
