import { AlertTriangle } from 'lucide-react';
import { DEMO_MODE } from '../lib/demo';

/**
 * Bandeau de mode démonstration : signale explicitement que les données sont
 * fictives et que les services non connectés sont désactivés.
 */
export default function DemoBanner({ services }: { services?: string[] }) {
  const list = services || DEMO_MODE.disabledServices;
  return (
    <div className="border-b border-line bg-sand px-5 py-4 sm:px-8">
      <div className="mx-auto flex max-w-[1500px] items-start gap-3">
        <AlertTriangle size={16} className="mt-0.5 shrink-0" />
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em]">
            {DEMO_MODE.label} — données fictives
          </p>
          <p className="mt-1.5 max-w-3xl text-[0.8rem] leading-relaxed text-muted">{DEMO_MODE.notice}</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.74rem] text-muted">
            {list.map((service) => (
              <li key={service}>· {service}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
