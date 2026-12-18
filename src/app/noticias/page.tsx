import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { NoticiasList } from './NoticiasList';

export default function NoticiasPage() {
  return (
    <div className="page-shell">
      <SiteHeader />
      <main className="page-main">
        <NoticiasList />
      </main>
      <SiteFooter />
    </div>
  );
}
