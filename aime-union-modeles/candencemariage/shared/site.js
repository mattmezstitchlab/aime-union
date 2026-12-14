// Only fields listed here can cross from the wedding planner to the mini-site.
const text = (v) => typeof v === 'string' ? v.trim() : '';

// Omit hidden content, not just its presentation, from every personal invitation.
function filterVisual(visual, access, events, editing) {
  const design={...visual, text:{...visual.text}, hidden:[...visual.hidden]};
  const hide=key=>{if(!design.hidden.includes(key))design.hidden.push(key);};
  if(access && !access.welcome)hide('welcome');
  if(access && !access.lodging)design.hotels=[];
  if(access && !access.dress)delete design.text.dressTitle;
  if(!editing){
    if(!events.length)delete design.text.city;
    if(!design.bank || design.hidden.includes('gifts')){delete design.text.iban;delete design.text.holder;}
    if(design.hidden.includes('gifts'))for(const k of Object.keys(design.text))if(k.startsWith('gift'))delete design.text[k];
    if(design.hidden.includes('hero')){delete design.text.kicker;delete design.text.city;}
    if(design.hidden.includes('practical')){design.hotels=[];delete design.text.practicalTitle;delete design.text.dressTitle;}
    if(design.hidden.includes('gallery')){design.photos=[];delete design.text.galleryTitle;}
    if(design.hidden.includes('welcome'))design.stories=[];
    if(design.hidden.includes('faq')){design.faq=[];delete design.text.faqTitle;}
    design.faq=design.faq.filter(f=>f.question&&f.answer);
    design.photos=design.photos.filter(p=>p.photo);
    design.hotels=design.hotels.filter(h=>h.name);
    design.stories=design.stories.filter(s=>s.title||s.text||s.photo);
    design.icons=Object.fromEntries(events.filter(e=>design.icons[e.id]).map(e=>[e.id,design.icons[e.id]]));
    if(design.hidden.includes('welcome')){delete design.text.storyLabel;delete design.text.storyTitle;}
    if(design.hidden.includes('schedule')){delete design.text.dayIntro;delete design.text.dayLabel;delete design.text.dayTitle;}
    if(design.hidden.includes('rsvp'))for(const key of ['rsvpIntro','rsvpTitle','thanks','thanksTitle','deadline'])delete design.text[key];
  }
  return design;
}

// The creation preview and the saved draft use the same invitation, without sample guests or events.
export function initialDraft(template, details, time, ceremonyId) {
  return {
    details: { ...details, cover:template.details.cover },
    settings: { sections:template.settings.sections, welcome:'', dress:'', transport:'', lodging:'' },
    moments: time || details.venue || details.address ? [{
      id:ceremonyId, kind:'ceremony', name:'La cérémonie', time, atVenue:true,
      venue:'', address:'', description:'', note:'', visible:true
    }] : []
  };
}

export function siteFor(wedding, access, editing = false) {
  const { details: d, settings: s, moments } = wedding;
  const on = s.sections;
  const events = moments
    .filter(m => m.visible && (m.kind === 'other' ? on.schedule : on[m.kind]))
    .map(m => ({
      id: m.id, kind: m.kind, name: text(m.name), time: text(m.time),
      venue: text(m.atVenue ? d.venue : m.venue),
      address: text(m.atVenue ? d.address : m.address), description: text(m.description)
    }))
    .filter(m => m.time || m.venue || m.address || m.description)
    .sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  const design=s.visual?{...s.visual,hidden:[...s.visual.hidden]}:null;
  if(design)for(const key of ['welcome','schedule','practical'])if(!on[key]&&!design.hidden.includes(key))design.hidden.push(key);
  return restrict({
    first: text(d.first), second: text(d.second), date: text(d.date), cover: !editing && design?.hidden.includes('hero')?'':text(d.cover),
    welcome: on.welcome ? text(s.welcome) : '', dress: on.practical ? text(s.dress) : '',
    transport: on.practical ? text(s.transport) : '', lodging: on.practical ? text(s.lodging) : '',
    music: !!on.music, schedule: !!on.schedule, events,
    ...(design?{visual:filterVisual(design,null,events,editing)}:{})
  }, access, editing);
}

export function restrict(base, access, editing = false) {
  if (!access) return base;
  const events=base.events.filter(e => access.all || access.moments?.includes(e.id));
  return {
    ...base,
    welcome: access.welcome ? base.welcome : '',
    dress: access.dress ? base.dress : '',
    transport: access.transport ? base.transport : '',
    lodging: access.lodging ? base.lodging : '',
    music: !!access.music && base.music,
    events,
    ...(base.visual?{visual:filterVisual(base.visual,access,events,editing)}:{})
  };
}

export function snapshot(wedding) {
  const invites = Object.fromEntries(wedding.cadence_guests.map(g => [g.id, { name: g.name, access: g.access }]));
  const lock=wedding.settings.passwordLock;
  return { site: siteFor(wedding), invites, ...(lock?{lock}:{}) };
}
