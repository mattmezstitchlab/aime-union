import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { usePro } from '../../contexts/ProContext';
import { Button, Card, Field, Input, Textarea, useToast } from '../../components/ui';

export default function ProPortfolio() {
  const { data, saveProfile } = usePro();
  const { toast } = useToast();
  const [services, setServices] = useState(data?.profile?.services || []);
  const [portfolio, setPortfolio] = useState(data?.profile?.portfolio || []);
  const [busy, setBusy] = useState(false);

  if (!data?.profile) {
    return (
      <Card className="px-6 py-14 text-center text-[0.88rem] text-muted">
        Aucun profil professionnel : acceptez une invitation pour le créer.
      </Card>
    );
  }

  const save = async () => {
    setBusy(true);
    try {
      await saveProfile({ services, portfolio });
      toast('Portfolio mis à jour.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Enregistrement impossible.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-t border-line pt-6">
        <p className="text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-muted">Portfolio</p>
        <h2 className="mt-3 text-[2rem] font-extrabold uppercase leading-[0.92] tracking-[-0.05em]">
          Mes prestations & références
        </h2>
      </div>

      <Card className="p-6">
        <h3 className="mb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">Prestations</h3>
        <div className="space-y-3">
          {services.map((service, index) => (
            <div key={index} className="grid gap-3 border border-line p-3 sm:grid-cols-[1fr_1.4fr_auto]">
              <Input
                value={service.label || ''}
                onChange={(e) => {
                  const next = [...services];
                  next[index] = { ...next[index], label: e.target.value };
                  setServices(next);
                }}
                placeholder="Reportage photo"
              />
              <Input
                value={service.detail || ''}
                onChange={(e) => {
                  const next = [...services];
                  next[index] = { ...next[index], detail: e.target.value };
                  setServices(next);
                }}
                placeholder="Journée complète, album fine-art"
              />
              <button
                onClick={() => setServices(services.filter((_, i) => i !== index))}
                className="grid h-10 w-10 place-items-center border border-line text-muted hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setServices([...services, { label: '', detail: '' }])}
          icon={<Plus size={13} />}
        >
          Ajouter une prestation
        </Button>
      </Card>

      <Card className="p-6">
        <h3 className="mb-4 text-[1.05rem] font-extrabold uppercase tracking-[-0.03em]">Références</h3>
        <div className="space-y-3">
          {portfolio.map((item, index) => (
            <div key={index} className="grid gap-3 border border-line p-3 sm:grid-cols-[1fr_1.2fr_auto]">
              <Input
                value={item.title || ''}
                onChange={(e) => {
                  const next = [...portfolio];
                  next[index] = { ...next[index], title: e.target.value };
                  setPortfolio(next);
                }}
                placeholder="Mariage à Annecy"
              />
              <Input
                value={item.url || ''}
                onChange={(e) => {
                  const next = [...portfolio];
                  next[index] = { ...next[index], url: e.target.value };
                  setPortfolio(next);
                }}
                placeholder="https://…"
              />
              <button
                onClick={() => setPortfolio(portfolio.filter((_, i) => i !== index))}
                className="grid h-10 w-10 place-items-center border border-line text-muted hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setPortfolio([...portfolio, { title: '', url: '' }])}
          icon={<Plus size={13} />}
        >
          Ajouter une référence
        </Button>

        <div className="mt-6 border-t border-line pt-5">
          <Field label="Bio (page publique)">
            <Textarea
              value={data.profile.bio || ''}
              onChange={(e) => saveProfile({ bio: e.target.value })}
              rows={4}
              placeholder="Photographe de mariage depuis 8 ans, lumière naturelle, album fine-art…"
            />
          </Field>
        </div>

        <Button className="mt-5" onClick={save} loading={busy}>
          Enregistrer
        </Button>
      </Card>
    </div>
  );
}
