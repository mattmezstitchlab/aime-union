import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';

/* ---------------------------------- Button --------------------------------- */

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'dark' | 'light' | 'outline-light';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-white border border-ink hover:bg-[#242422]',
  outline: 'border border-ink text-ink bg-transparent hover:bg-ink hover:text-white',
  ghost: 'border border-transparent text-ink2 bg-transparent hover:bg-sand',
  danger: 'bg-white border border-ink text-ink hover:bg-ink hover:text-white',
  dark: 'bg-ink text-white border border-ink hover:bg-[#242422]',
  light: 'bg-white text-ink border border-white hover:bg-white/85',
  'outline-light': 'border border-white/60 bg-transparent text-white hover:bg-white hover:text-ink',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  const sizes = {
    sm: 'h-[var(--union-control-sm)] px-3.5 text-[0.66rem] tracking-[0.14em]',
    md: 'h-[var(--union-control-md)] px-5 text-[0.72rem] tracking-[0.14em]',
    lg: 'h-[var(--union-control-lg)] px-7 py-3.5 text-[0.76rem] tracking-[0.14em]',
  };
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading||undefined}
      className={`union-control inline-flex items-center justify-center gap-2.5 rounded-[var(--union-radius-control)] font-semibold uppercase transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

/* ----------------------------------- Card ---------------------------------- */

export function Card({
  className = '',
  children,
  ...rest
}: { className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={`rounded-none border border-line bg-white ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({
  index,
  eyebrow,
  title,
  action,
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-5">
      <div>
        {(index || eyebrow) && (
          <p className="mb-2 flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-muted">
            {index && <span className="index-tag">{index}</span>}
            {eyebrow}
          </p>
        )}
        <h2 className="text-[1.7rem] leading-[0.95] sm:text-[2.1rem]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

/* ---------------------------------- Inputs --------------------------------- */

const fieldBase =
  'union-control w-full min-h-[var(--union-control-md)] rounded-[var(--union-radius-control)] border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-ink disabled:opacity-50';

export function Field({
  label,
  hint,
  error,
  children,
  className = '',
}: {
  label?: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className="mb-1.5 block text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink2">
          {label}
        </span>
      )}
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-muted">{hint}</span>}
      {error && (
        <span className="mt-1.5 flex items-center gap-1.5 text-xs text-ink">
          <AlertCircle size={12} /> {error}
        </span>
      )}
    </label>
  );
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldBase} ${className}`} />;
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldBase} min-h-[92px] resize-y leading-relaxed ${className}`} />;
}

export function Select({ className = '', children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={`${fieldBase} rounded-none pr-8 ${className}`}>
      {children}
    </select>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-sm text-ink2"
      aria-pressed={checked}
    >
      <span
        className={`relative h-6 w-11 border transition-colors ${
          checked ? 'border-ink bg-ink' : 'border-line bg-white'
        }`}
      >
        <span
          className={`absolute top-0.5 bg-white transition-all ${checked ? 'left-[1.4rem]' : 'left-0.5'}`}
          style={{ height: '1.1rem', width: '1.1rem' }}
        />
      </span>
      {label}
    </button>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

const badgeTones: Record<string, string> = {
  clay: 'bg-ink text-white',
  sage: 'border border-ink text-ink',
  neutral: 'bg-sand text-ink2',
  red: 'border border-line text-muted',
  amber: 'border border-line text-muted',
  blue: 'border border-line text-muted',
};

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: keyof typeof badgeTones | string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-none px-2.5 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.14em] ${
        badgeTones[tone] || badgeTones.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

/* ---------------------------------- Modal ---------------------------------- */

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 'max-w-2xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/55 p-4 backdrop-blur-[2px] sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className={`my-auto w-full ${width} border border-ink bg-white shadow-[0_30px_80px_rgba(10,10,10,.28)]`}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h3 className="text-[1.25rem]">{title}</h3>
              <button
                onClick={onClose}
                className="grid h-9 w-9 place-items-center text-muted transition-colors hover:bg-sand hover:text-ink"
                aria-label="Fermer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[72vh] overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------- Loading --------------------------------- */

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-muted">
      <Loader2 size={14} className="animate-spin" />
      {label}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-none bg-sand ${className}`} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-line bg-white px-6 py-16 text-center">
      {icon && <div className="mb-4 text-ink">{icon}</div>}
      <p className="text-[1.15rem] font-bold uppercase tracking-[-0.02em]">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center border border-ink bg-white px-6 py-12 text-center">
      <AlertCircle className="mb-3 text-ink" size={22} />
      <p className="text-sm text-ink">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Réessayer
        </Button>
      )}
    </div>
  );
}

/* ---------------------------------- Toasts --------------------------------- */

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

const ToastContext = createContext<{ toast: (message: string, tone?: ToastTone) => void }>({
  toast: () => {},
});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setItems((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-[min(92vw,360px)] flex-col gap-2">
        <AnimatePresence>
          {items.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-auto flex items-start gap-3 border border-ink bg-white px-4 py-3 shadow-[0_16px_40px_rgba(10,10,10,.2)]"
            >
              {item.tone === 'success' && <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-ink" />}
              {item.tone === 'error' && <AlertCircle size={16} className="mt-0.5 shrink-0 text-ink" />}
              {item.tone === 'info' && <AlertCircle size={16} className="mt-0.5 shrink-0 text-ink" />}
              <p className="text-[0.84rem] leading-snug text-ink">{item.message}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
