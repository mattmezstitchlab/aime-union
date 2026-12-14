import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileText, MessageSquare } from 'lucide-react';
import { categoryLabel, MISSION_STATUSES, type WeddingSpace } from '../lib/pro';
import { Badge } from './ui';
import {PulseScale,PulseWave} from './PulseScale';
import {useAccess} from './AccessPreferences';
import {TimeRow} from './TimeRow';

interface Props {
  space: WeddingSpace;
  /** Version compacte : sans liste d’invités ni documents. */
  compact?: boolean;
}

export default function JourJConductor({ space, compact = false }: Props) {
  const {prefs}=useAccess();
  const [moment,setMoment]=useState(0);
  const [single,setSingle]=useState(false);
  const current=Math.min(moment,Math.max(0,space.schedule.length-1));
  const [roleFilter, setRoleFilter] = useState<'all' | 'owner' | 'provider'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const memberById = useMemo(() => {
    const map = new Map<number, WeddingSpace['members'][number]>();
    space.members.forEach((member) => map.set(member.id, member));
    return map;
  }, [space.members]);

  const categories = useMemo(
    () => Array.from(new Set(space.missions.map((mission) => mission.category))),
    [space.missions],
  );

  const visibleMissions = space.missions.filter((mission) => {
    const member = memberById.get(mission.member_id);
    const role = member?.role === 'owner' ? 'owner' : 'provider';
    if (roleFilter !== 'all' && role !== roleFilter) return false;
    if (categoryFilter !== 'all' && mission.category !== categoryFilter) return false;
    return true;
  });

  const meals = space.guests.reduce<Record<string, number>>((acc, guest) => {
    const key = guest.meal || 'Sans préférence';
    acc[key] = (acc[key] || 0) + (guest.party_size || 1);
    return acc;
  }, {});

  const allergies = space.guests.filter((guest) => guest.allergies);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <span className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Filtres</span>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'Tous' },
              { id: 'owner', label: 'Mariés' },
              { id: 'provider', label: 'Prestataires' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setRoleFilter(item.id)}
              className={`border px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                roleFilter === item.id ? 'border-ink bg-ink text-white' : 'border-line text-ink2 hover:border-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`border px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
              categoryFilter === 'all' ? 'border-ink bg-ink text-white' : 'border-line text-ink2 hover:border-ink'
            }`}
          >
            Tous les métiers
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`border px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.12em] transition-colors ${
                categoryFilter === category ? 'border-ink bg-ink text-white' : 'border-line text-ink2 hover:border-ink'
              }`}
            >
              {categoryLabel(category)}
            </button>
          ))}
        </div>
      </div>

      {space.schedule.length>0&&<section aria-label="PULSE Jour J" className="rounded-2xl bg-[#191919] p-4 text-white sm:p-6">
        <p className="text-xs font-bold tracking-widest">PULSE · JOUR J</p>
        <p className="mt-2 text-sm">Sélection des moments du programme enregistré. Graduations ordinales, non proportionnelles à la durée.</p>
        {!prefs.text&&<PulseWave contrast={prefs.contrast} bars={space.schedule.flatMap((_,i)=>Array.from({length:7},(_,j)=>({h:i===current?Math.max(4,Math.sin((j+1)/8*Math.PI)*46):8+Math.sin((j+1)/8*Math.PI)*12,color:['#8fbbc9','#e0b26d','#c4a0c1','#e28b68'][i%4]})))}/>}
        <PulseScale labels={space.schedule.map(item=>item.start_time+' — '+item.title)} index={current} onChange={i=>{setMoment(i);setSingle(true)}} label="Choisir un moment du mariage" contrast={prefs.contrast} bare/>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold">{space.schedule[current]?.start_time} — {space.schedule[current]?.title}</p><button type="button" aria-pressed={single} onClick={()=>setSingle(v=>!v)} className="min-h-11 rounded-full border border-white/50 px-4 text-xs">{single?'Tout le programme':'Moment sélectionné'}</button></div>
      </section>}
      <div className="union-time-list">
        {(single?space.schedule.slice(current,current+1):space.schedule).map((item) => {
          const missions = visibleMissions.filter((mission) => mission.schedule_item_id === item.id);
          const orphans = visibleMissions.filter(
            (mission) => !mission.schedule_item_id && mission.starts_at === item.start_time,
          );
          const linked = [...missions, ...orphans];
          return (
            <TimeRow key={item.id} time={item.start_time} end={item.end_time} title={item.title} category={item.category} description={item.description} location={item.location}>
                {linked.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {linked.map((mission) => {
                      const member = memberById.get(mission.member_id);
                      const status = MISSION_STATUSES.find((s) => s.id === mission.status);
                      return (
                        <li key={mission.id} className="border border-line px-3.5 py-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[0.86rem] font-semibold">
                              {member?.company || member?.name || 'Prestataire'}
                              <span className="ml-2 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-muted">
                                {categoryLabel(mission.category)}
                              </span>
                            </span>
                            <Badge tone={mission.status === 'confirmed' ? 'sage' : 'neutral'}>
                              {status?.label || mission.status}
                            </Badge>
                          </div>
                          {mission.state?.preparation && (
                            <p className="mt-1.5 text-[0.72rem] uppercase tracking-[0.12em] text-muted">
                              Préparation : {mission.state.preparation}
                            </p>
                          )}
                          {mission.state?.issue && (
                            <p className="mt-1.5 flex items-center gap-1.5 text-[0.76rem] text-ink">
                              <AlertTriangle size={12} /> {mission.state.issue}
                            </p>
                          )}
                          {mission.state?.proposal && (
                            <p className="mt-1.5 text-[0.76rem] text-muted">
                              Proposition : {mission.state.proposal.label || mission.state.proposal.field} →{' '}
                              {mission.state.proposal.value}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
            </TimeRow>
          );
        })}
        {space.schedule.length === 0 && (
          <p className="py-10 text-center text-sm text-muted">Le programme du jour n’est pas encore écrit.</p>
        )}
      </div>

      {space.foodAccess && (
        <section className="grid gap-5 border-t border-line pt-6 md:grid-cols-2">
          <div>
            <h3 className="text-[1rem] font-extrabold uppercase tracking-[-0.02em]">Repas</h3>
            <ul className="mt-3 space-y-1.5">
              {Object.entries(meals).map(([meal, count]) => (
                <li key={meal} className="flex items-center justify-between border-b border-line py-2 text-[0.85rem]">
                  <span>{meal}</span>
                  <span className="text-muted">{count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[1rem] font-extrabold uppercase tracking-[-0.02em]">Allergies signalées</h3>
            {allergies.length === 0 ? (
              <p className="mt-3 text-[0.85rem] text-muted">Aucune allergie enregistrée.</p>
            ) : (
              <ul className="mt-3 space-y-1.5">
                {allergies.map((guest) => (
                  <li key={guest.id} className="border-b border-line py-2 text-[0.85rem]">
                    <span className="font-semibold">{guest.name}</span>
                    <span className="ml-2 text-muted">{guest.allergies}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {!compact && space.role === 'owner' && space.guests.length > 0 && (
        <section className="border-t border-line pt-6">
          <h3 className="text-[1rem] font-extrabold uppercase tracking-[-0.02em]">Convives</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {space.guests.map((guest) => (
              <div key={guest.id} className="border border-line px-3.5 py-2.5">
                <p className="text-[0.86rem] font-semibold">{guest.name}</p>
                <p className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                  {guest.meal || 'Sans préférence'}
                  {guest.allergies ? ` · ${guest.allergies}` : ''}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {!compact && (
        <section className="grid gap-5 border-t border-line pt-6 md:grid-cols-2">
          <div>
            <h3 className="flex items-center gap-2 text-[1rem] font-extrabold uppercase tracking-[-0.02em]">
              <FileText size={15} /> Documents partagés
            </h3>
            {space.documents.length === 0 ? (
              <p className="mt-3 text-[0.85rem] text-muted">Aucun document partagé.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {space.documents.map((document) => (
                  <li key={document.id} className="flex items-center justify-between gap-3 border-b border-line py-2">
                    <span className="text-[0.85rem]">{document.title}</span>
                    {document.url && (
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink"
                      >
                        Ouvrir
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-[1rem] font-extrabold uppercase tracking-[-0.02em]">
              <MessageSquare size={15} /> Messages
            </h3>
            {space.messages.length === 0 ? (
              <p className="mt-3 text-[0.85rem] text-muted">Aucun message.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {space.messages.map((message) => (
                  <li key={message.id} className="border-b border-line py-2">
                    <p className="text-[0.85rem]">{message.body}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.12em] text-muted">
                      <CheckCircle2 size={11} /> {message.visibility}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
