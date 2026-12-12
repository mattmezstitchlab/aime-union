import { useState } from 'react';
import {MapPin} from 'lucide-react';
import PrivateMediaImage from './PrivateMediaImage';
import type {VitrineProfile} from '../lib/vitrineProfiles';
export default function IdentityCard({profile,privateMedia=false}:{profile:VitrineProfile;privateMedia?:boolean}){
 const [failed,setFailed]=useState(false);
 const photo=profile.photo||'';
 const safe=photo.startsWith('/images/')||(/^https:\/\//i.test(photo))||(privateMedia&&/^\/api\/media\?id=[1-9][0-9]*$/.test(photo));
 const initials=profile.name.trim().split(/\s+/).filter(x=>x!=='&').slice(0,2).map(x=>x[0]?.toUpperCase()).join('');
 const Image=privateMedia?PrivateMediaImage:'img';
 return <aside className="union-identity-card" aria-label="Présentation du profil">
  <div className="union-identity-photo">{safe&&!failed?<Image src={photo} alt={'Visuel de profil · '+profile.name} onError={()=>setFailed(true)} className="h-full w-full object-cover"/>:<span aria-hidden="true">{initials||'U'}</span>}</div>
  <div className="union-identity-text">{profile.role&&<p className="union-identity-role">{profile.role}</p>}<h2>{profile.name}</h2>
  {profile.description&&<p>{profile.description}</p>}{profile.location&&<p className="union-identity-location"><MapPin size={14} aria-hidden="true"/>{profile.location}</p>}</div>
 </aside>;
}
