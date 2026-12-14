export type IntakeStatus='new'|'qualified'|'active'|'closed';
export type IntakeRecord={id:number;workspace_id:number;revision:number;title:string;need:string;status:IntakeStatus;nextAction:string;due:string};
export type PortableIntake={version:1;type:'union-request';target:string;title:string;need:string};
