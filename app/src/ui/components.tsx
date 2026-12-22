import type { ComponentChildren, JSX } from 'preact';
import { useEffect } from 'preact/hooks';
import { Icon } from './icons';

type BtnProps = JSX.HTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; size?: 'l' | 'm'; icon?: string; block?: boolean; href?: string; disabled?: boolean; type?: string };
export function Button({ variant, size, icon, block, href, children, class: cls, ...rest }: BtnProps) {
  const c = ['btn', variant, size === 'l' && 'l', block && 'block', !children && icon && 'icon', cls].filter(Boolean).join(' ');
  if (href) return <a class={c} href={href} {...(rest as any)}>{icon && <Icon name={icon} />}{children}</a>;
  return <button type="button" class={c} {...(rest as any)}>{icon && <Icon name={icon} />}{children}</button>;
}

export function Card({ children, flat, onClick, href, class: cls, ...rest }: { children: ComponentChildren; flat?: boolean; onClick?: () => void; href?: string; class?: string; [k: string]: any }) {
  const c = ['card', flat && 'flat', (onClick || href) && 'card-link', cls].filter(Boolean).join(' ');
  if (href) return <a class={c} href={href} {...rest}>{children}</a>;
  if (onClick) return <button type="button" class={c} onClick={onClick} {...rest}>{children}</button>;
  return <div class={c} {...rest}>{children}</div>;
}

export function Chip({ active, children, onClick, ...rest }: { active?: boolean; children: ComponentChildren; onClick?: () => void; [k: string]: any }) {
  if (!onClick) return <span class={'chip static ' + (active ? 'accent' : '')} {...rest}>{children}</span>;
  return <button type="button" class="chip" aria-pressed={active ? 'true' : 'false'} onClick={onClick} {...rest}>{children}</button>;
}

export function Segmented<T extends string | number>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div class="seg" role="group" aria-label={label}>
      {options.map((o) => <button type="button" aria-pressed={o.value === value ? 'true' : 'false'} data-value={String(o.value)} onClick={() => onChange(o.value)}>{o.label}</button>)}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" class="toggle" role="switch" aria-checked={checked ? 'true' : 'false'} aria-label={label} onClick={() => onChange(!checked)} />;
}

export function Stepper({ value, onChange, min = 0, max = 99, label, step = 1 }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label: string; step?: number }) {
  return (
    <div class="stepper" role="group" aria-label={label}>
      <Button variant="secondary" icon="minus" aria-label={label + ' weniger'} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} />
      <output aria-live="polite">{value}</output>
      <Button variant="secondary" icon="plus" aria-label={label + ' mehr'} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} />
    </div>
  );
}

export function Empty({ icon, title, text, children }: { icon: string; title: string; text?: string; children?: ComponentChildren }) {
  return <div class="empty"><Icon name={icon} /><b>{title}</b>{text && <p>{text}</p>}{children}</div>;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ComponentChildren }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open]);
  if (!open) return null;
  return (
    <div class="sheet-back" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div class="sheet-head"><h2>{title}</h2><Button variant="ghost" icon="x" aria-label="Schließen" onClick={onClose} /></div>
        {children}
      </div>
    </div>
  );
}

export function PageHead({ label, title, children }: { label?: string; title: string; children?: ComponentChildren }) {
  return <header class="pagehead"><div>{label && <div class="label">{label}</div>}<h1>{title}</h1></div>{children && <div class="row">{children}</div>}</header>;
}
