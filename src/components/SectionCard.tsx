import type { ReactNode } from 'react';

export function SectionCard({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="card">
      <div className="card__header">
        <h2>{title}</h2>
        {actions ? <div className="card__actions">{actions}</div> : null}
      </div>
      <div className="card__body">{children}</div>
    </section>
  );
}
