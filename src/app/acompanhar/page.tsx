import { Suspense } from 'react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AcompanharForm } from './AcompanharForm';

export default function AcompanharPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-main">
        <Suspense
          fallback={<div className="mx-auto max-w-2xl px-5 py-16 text-ink-muted">Carregando...</div>}
        >
          <AcompanharForm />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
