import type { Draft, Access, SiteData } from '../src/lib/types';
export function initialDraft(template: Draft, details: Draft['details'], time: string, ceremonyId: string): Draft;
export function siteFor(wedding: Draft, access?: Access, editing?:boolean): SiteData;
export function restrict(site: SiteData, access: Access): SiteData;
