import { useMemo, useState } from 'react';
import { Copy, MessageSquare, Send } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import { formatDate, formatTime } from '../../lib/format';
import { Badge, Button, Card, Input, Select, useToast } from '../../components/ui';

type Channel = 'sms' | 'whatsapp' | 'email' | 'papier';

const CHANNELS: { id: Channel; label: string }[] = [
  { id: 'sms', label: 'SMS' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'email', label: 'E-mail' },
  { id: 'papier', label: 'Papier' },
];

interface Template {
  id: string;
  title: string;
  description: string;
  sms: string;
  long: string;
}

export default function Communication() {
  const { bundle, wedding } = useStudio();
  const { toast } = useToast();
  const [channel, setChannel] = useState<Channel>('sms');
  const [activeId, setActiveId] = useState('save');
  const [customName, setCustomName] = useState('');

  const variables = useMemo(() => {
    const link = `${typeof window !== 'undefined' ? window.location.origin : ''}/site/${wedding?.slug || ''}`;
    return {
      noms: wedding ? `${wedding.partner_a} & ${wedding.partner_b}` : 'Camille & Étienne',
      date: wedding ? formatDate(wedding.wedding_date) : '19 juin 2027',
      heure: wedding ? formatTime(wedding.wedding_date) : '15:00',
      lieu: wedding?.venue || 'Domaine de la Verrerie',
      adresse: [wedding?.address, wedding?.city].filter(Boolean).join(', '),
      lien: link,
      dateReponse: wedding?.rsvp_deadline ? formatDate(wedding.rsvp_deadline) : '15 avril 2027',
      nom: customName || 'Prénom',
      table: 'Table 4',
    };
  }, [wedding, customName]);

  const templates = useMemo<Template[]>(() => {
    const v = variables;
    return [
      {
        id: 'save',
        title: 'Save the date',
        description: 'À envoyer 4 à 6 mois avant la date, pour bloquer les agendas.',
        sms: `${v.noms} se marient le ${v.date} à ${v.heure} au ${v.lieu}. Sauvegardez la date ! Infos et RSVP : ${v.lien}`,
        long: `${v.noms} ont le plaisir de vous annoncer leur mariage.\n\nLa cérémonie aura lieu le ${v.date} à ${v.heure}, au ${v.lieu}${v.adresse ? ` — ${v.adresse}` : ''}.\n\nNous serions très heureux de compter parmi nos convives. Vous pouvez d’ores et déjà consulter le programme et confirmer votre présence :\n${v.lien}\n\nÀ très bientôt,\n${v.noms}`,
      },
      {
        id: 'invitation',
        title: 'Invitation officielle',
        description: 'Le message complet, avec le programme et les informations pratiques.',
        sms: `${v.noms} sont heureux de vous inviter à leur mariage le ${v.date} à ${v.heure} au ${v.lieu}. Confirmez votre présence avant le ${v.dateReponse} : ${v.lien}`,
        long: `Madame, Monsieur,\n\n${v.noms} ont le plaisir de vous inviter à célébrer leur mariage.\n\nDate : ${v.date} à ${v.heure}\nLieu : ${v.lieu}${v.adresse ? `\n${v.adresse}` : ''}\n\nCérémonie, cocktail et dîner sont prévus au même endroit. Merci de confirmer votre présence avant le ${v.dateReponse} via notre mini-site :\n${v.lien}\n\nEn attendant ce jour, nous restons à votre disposition pour toute question.\n\nBien à vous,\n${v.noms}`,
      },
      {
        id: 'relance',
        title: 'Relance RSVP',
        description: 'Pour les invités qui n’ont pas encore répondu.',
        sms: `Bonjour ${v.nom}, il ne nous reste plus que votre réponse pour le mariage de ${v.noms} le ${v.date}. Un petit clic suffit : ${v.lien}`,
        long: `Bonjour ${v.nom},\n\nNous n’avons pas encore reçu votre réponse pour notre mariage du ${v.date}. Pour nous aider à organiser le nombre de places et les repas, pourriez-vous y répondre ?\n\nCela prend moins d’une minute : ${v.lien}\n\nMerci du fond du cœur,\n${v.noms}`,
      },
      {
        id: 'confirmation',
        title: 'Confirmation',
        description: 'Envoyée après réception des réponses, avec le détail des repas.',
        sms: `Merci ${v.nom} pour votre réponse ! Nous avons bien noté votre présence le ${v.date}. Infos pratiques : ${v.lien}`,
        long: `Bonjour ${v.nom},\n\nMerci pour votre réponse : nous sommes ravis de vous accueillir le ${v.date} à ${v.heure} au ${v.lieu}.\n\nRappel utile : le parking est à l’entrée du domaine, et le plan des tables sera affiché à l’accueil.\n\nÀ très vite,\n${v.noms}`,
      },
      {
        id: 'table',
        title: 'Message de table',
        description: 'Pour préciser la table et l’organisation de la soirée.',
        sms: `Bonjour ${v.nom}, votre table pour le dîner s’appelle « ${v.table} ». Elle se trouve près de la piste de danse. À samedi !`,
        long: `Bonjour ${v.nom},\n\nJ’espère que vous avez hâte ! Votre table s’appelle « ${v.table} » : vous y serez en compagnie de quelques proches que nous n’avons pas encore eu le temps de croiser.\n\nRendez-vous à partir de ${v.heure} pour l’apéritif, le dîner est servi vers 20 h.\n\nÀ très bientôt,\n${v.noms}`,
      },
      {
        id: 'merci',
        title: 'Remerciements',
        description: 'Jours après le mariage, pour remercier vos invités.',
        sms: `Un immense merci pour votre présence hier ! Nous avons encore le sourire grâce à vous. À bientôt, ${v.noms}`,
        long: `Chers amis,\n\nUn immense merci pour votre présence hier. Nous gardons un souvenir précieux de cette journée, et c’est grâce à vous.\n\nEntre le message que vous nous avez laissé et votre énergie, nous avons passé une soirée inoubliable — nous sommes simplement très heureux.\n\nÀ très bientôt,\n${v.noms}`,
      },
    ];
  }, [variables]);

  if (!bundle || !wedding) return null;

  const active = templates.find((template) => template.id === activeId) || templates[0];
  const body = channel === 'sms' ? active.sms : active.long;

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copié dans le presse-papiers.`);
    } catch {
      toast('Copie impossible dans ce navigateur.', 'error');
    }
  };

  const pending = bundle.guests.filter((guest) => guest.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-[0.9rem] leading-relaxed text-muted">
          Les textes sont générés à partir de vos informations (date, lieu, lien du mini-site). Copiez-les,
          collez-les dans votre application de messagerie ou imprimez-les pour vos cartes.
        </p>
        <div className="flex items-center gap-2">
          <span className="text-[0.72rem] uppercase tracking-[0.14em] text-muted">Canal</span>
          <div className="flex overflow-hidden rounded-none border border-line bg-white">
            {CHANNELS.map((item) => (
              <button
                key={item.id}
                onClick={() => setChannel(item.id)}
                className={`px-3 py-2 text-[0.74rem] uppercase tracking-[0.1em] transition-colors ${
                  channel === item.id ? 'bg-sand text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <p className="border-b border-line px-4 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">
            Modèles
          </p>
          <ul>
            {templates.map((template) => (
              <li key={template.id}>
                <button
                  onClick={() => setActiveId(template.id)}
                  className={`w-full border-b border-line/60 px-4 py-3.5 text-left transition-colors ${
                    activeId === template.id ? 'bg-sand' : 'hover:bg-ivory'
                  }`}
                >
                  <p className="text-[0.9rem]">{template.title}</p>
                  <p className="mt-1 text-[0.74rem] leading-relaxed text-muted">{template.description}</p>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-[1.45rem]">{active.title}</h3>
              <p className="mt-1 text-[0.82rem] text-muted">{active.description}</p>
            </div>
            <Badge tone="clay">{channel === 'sms' ? 'Format court' : 'Format long'}</Badge>
          </div>

          <pre className="whitespace-pre-wrap rounded-none border border-line bg-ivory/70 p-5 font-sans text-[0.88rem] leading-relaxed text-ink">
            {body}
          </pre>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => copy(body, 'Message')} icon={<Copy size={14} />}>
              Copier le message
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                window.open(wedding ? `${window.location.origin}/site/${wedding.slug}` : '#', '_blank');
              }}
              icon={<Send size={14} />}
            >
              Ouvrir le mini-site
            </Button>
          </div>

          <div className="mt-7 border-t border-line pt-6">
            <p className="mb-3 text-[0.68rem] uppercase tracking-[0.18em] text-muted">Personnaliser le prénom</p>
            <Input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Ex. Camille"
              className="max-w-xs"
            />
            <p className="mt-2 text-[0.78rem] text-muted">
              Le prénom remplace la variable « Prénom » dans les modèles de relance et de confirmation.
            </p>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquare size={16} className="text-clay" />
          <h3 className="font-display text-[1.35rem]">Relancer les invités en attente</h3>
        </div>
        {pending.length === 0 ? (
          <p className="text-sm text-muted">Tous vos invités ont répondu — plus aucune relance à envoyer.</p>
        ) : (
          <ul className="divide-y divide-line">
            {pending.slice(0, 8).map((guest) => {
              const personal = active.sms.replace(/Prénom/g, guest.name.split(' ')[0]);
              return (
                <li key={guest.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-[0.9rem]">{guest.name}</p>
                    <p className="text-[0.75rem] text-muted">{guest.email || 'Sans e-mail'}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copy(personal, `Message pour ${guest.name}`)}>
                    Copier la relance
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {pending.length > 8 && (
          <p className="mt-3 text-[0.78rem] text-muted">+ {pending.length - 8} autres invités à relancer.</p>
        )}
      </Card>
    </div>
  );
}
