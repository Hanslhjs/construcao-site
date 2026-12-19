'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  ImagePlus,
  Inbox,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Container } from '@/components/ui/container';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  MANIFESTATION_LIMITS,
  MANIFESTATION_TEMAS,
} from '@/lib/manifestation';
import { NEWS_LIMITS } from '@/lib/news';

interface Manifestation {
  id: number;
  protocol: string;
  type: string;
  tema: string | null;
  title: string;
  content: string;
  status: string;
  responseText: string | null;
  createdAt: string;
  updatedAt: string;
  authorName: string | null;
  authorEmail: string | null;
  history: Array<{
    id: number;
    statusFrom: string | null;
    statusTo: string;
    note: string | null;
    createdAt: string;
  }>;
}

interface RecentManifestation {
  id: number;
  protocol: string;
  type: string;
  title: string;
  status: string;
  createdAt: string;
  authorName: string | null;
  authorEmail: string | null;
}

interface News {
  id: number;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: string | null;
  linkUrl: string | null;
  published: boolean;
  createdAt: string;
}

interface RecentNews {
  id: number;
  title: string;
  content: string;
  coverImage: string | null;
  published: boolean;
  createdAt: string;
}

interface DashboardStats {
  totalManifestations: number;
  byStatus: Record<string, number>;
  byType: Record<string, number>;
  byTema: Record<string, number>;
  semTema: number;
  recentManifestations: RecentManifestation[];
  recentNews: RecentNews[];
}

type BadgeVariant = 'blue' | 'mustard' | 'lime' | 'default';

const STATUS_META: Record<
  string,
  { label: string; variant: BadgeVariant; color: string }
> = {
  RECEBIDA: { label: 'Recebida', variant: 'blue', color: 'var(--color-blue)' },
  EM_ANALISE: {
    label: 'Em análise',
    variant: 'mustard',
    color: 'var(--color-mustard)',
  },
  RESPONDIDA: {
    label: 'Respondida',
    variant: 'lime',
    color: 'var(--color-lime)',
  },
  ARQUIVADA: {
    label: 'Arquivada',
    variant: 'default',
    color: 'var(--color-ink-muted)',
  },
};

const TIPO_LABELS: Record<string, string> = {
  SUGESTAO: 'Sugestão',
  RECLAMACAO: 'Reclamação',
  IDEIA: 'Ideia',
  RELATO: 'Relato',
  DEMANDA: 'Demanda',
  OUTRO: 'Não sei onde encaixar',
};

const TIPO_ORDER = [
  'SUGESTAO',
  'IDEIA',
  'RECLAMACAO',
  'RELATO',
  'DEMANDA',
  'OUTRO',
];

const TIPO_COLORS: Record<string, string> = {
  SUGESTAO: 'var(--color-mustard)',
  IDEIA: 'var(--color-lime)',
  RECLAMACAO: 'var(--color-magenta)',
  RELATO: 'var(--color-blue)',
  DEMANDA: 'var(--color-terracotta)',
  OUTRO: 'var(--color-ink-muted)',
};

const VALID_STATUSES = ['RECEBIDA', 'EM_ANALISE', 'RESPONDIDA', 'ARQUIVADA'];

const TEMA_BARS = [
  'bg-mustard',
  'bg-terracotta',
  'bg-magenta',
  'bg-lime',
  'bg-blue',
  'bg-orange',
];

const emptyNewsForm = {
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: '',
  linkUrl: '',
  published: false,
};

export function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'manifestacoes' | 'noticias'
  >('overview');

  // Login
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Estatísticas
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Manifestações
  const [manifestations, setManifestations] = useState<Manifestation[]>([]);
  const [manifestLoading, setManifestLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [selected, setSelected] = useState<Manifestation | null>(null);
  const [responseDraft, setResponseDraft] = useState('');
  const [savingResponse, setSavingResponse] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Notícias
  const [news, setNews] = useState<News[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [editingNews, setEditingNews] = useState<News | null>(null);
  const [newsForm, setNewsForm] = useState(emptyNewsForm);
  const [newsFormLoading, setNewsFormLoading] = useState(false);
  const [newsFormError, setNewsFormError] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [imageUploadError, setImageUploadError] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

  // Trava o scroll do fundo e fecha o modal com Esc
  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null);
        setResponseDraft('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selected]);

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        setAuthenticated(true);
        loadData();
      }
    } catch {
      // não autenticado
    } finally {
      setCheckingAuth(false);
    }
  };

  const loadData = async () => {
    await Promise.all([loadStats(), loadManifestations(), loadNews()]);
  };

  const loadStats = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch('/api/admin/dashboard');
      if (res.ok) {
        setStats(await res.json());
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const loadManifestations = async (): Promise<Manifestation[]> => {
    setManifestLoading(true);
    try {
      const res = await fetch('/api/admin/manifestations');
      if (res.ok) {
        const data: Manifestation[] = await res.json();
        setManifestations(data);
        return data;
      }
    } catch (error) {
      console.error('Erro ao carregar manifestações:', error);
    } finally {
      setManifestLoading(false);
    }
    return [];
  };

  const loadNews = async () => {
    setNewsLoading(true);
    try {
      const res = await fetch('/api/admin/news');
      if (res.ok) {
        setNews(await res.json());
      }
    } catch (error) {
      console.error('Erro ao carregar notícias:', error);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setAuthenticated(true);
      setLoginEmail('');
      setLoginPassword('');
      await loadData();
    } catch (error) {
      setLoginError(
        error instanceof Error ? error.message : 'Erro ao fazer login'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setManifestations([]);
    setNews([]);
    setStats(null);
    setSelected(null);
  };

  const handleStatusChange = async (
    manifestation: Manifestation,
    newStatus: string
  ) => {
    if (newStatus === manifestation.status) return;
    setUpdatingId(manifestation.id);
    try {
      const res = await fetch(`/api/admin/manifestations/${manifestation.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) throw new Error('Erro ao atualizar');

      const updatedList = await loadManifestations();
      loadStats();

      if (selected?.id === manifestation.id) {
        const refreshed = updatedList.find(
          (item) => item.id === manifestation.id
        );
        if (refreshed) setSelected(refreshed);
      }
    } catch {
      alert('Erro ao atualizar status');
    } finally {
      setUpdatingId(null);
    }
  };

  const openManifestation = (m: Manifestation) => {
    setSelected(m);
    setResponseDraft(m.responseText ?? '');
  };

  const closeManifestation = () => {
    setSelected(null);
    setResponseDraft('');
  };

  const openRecent = (recent: RecentManifestation) => {
    const full = manifestations.find((item) => item.id === recent.id);
    setActiveTab('manifestacoes');
    if (full) openManifestation(full);
  };

  const handleSaveResponse = async () => {
    if (!selected) return;
    setSavingResponse(true);
    try {
      // A API decide o status (resposta em manifestação pendente vira "Respondida").
      const res = await fetch(`/api/admin/manifestations/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNote: responseDraft }),
      });

      if (!res.ok) throw new Error('Erro ao salvar resposta');
      const updated = await res.json();

      const updatedList = await loadManifestations();
      loadStats();

      const refreshed = updatedList.find((item) => item.id === selected.id);
      setSelected(
        refreshed ?? {
          ...selected,
          responseText: responseDraft,
          status: updated.status ?? selected.status,
        }
      );
    } catch {
      alert('Erro ao salvar resposta');
    } finally {
      setSavingResponse(false);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setImageUploadError('');

    if (!file.type.startsWith('image/')) {
      setImageUploadError('Escolha um arquivo de imagem.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageUploadError('A imagem deve ter no máximo 5 MB.');
      return;
    }

    setImageUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload/', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao enviar imagem');
      setNewsForm((prev) => ({ ...prev, coverImage: data.url }));
    } catch (error) {
      setImageUploadError(
        error instanceof Error ? error.message : 'Erro ao enviar imagem'
      );
    } finally {
      setImageUploading(false);
    }
  };

  const handleNewsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsFormLoading(true);
    setNewsFormError('');

    try {
      const url = editingNews
        ? `/api/admin/news/${editingNews.id}`
        : '/api/admin/news';
      const method = editingNews ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsForm),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Erro ao salvar');
      }

      setShowNewsForm(false);
      setEditingNews(null);
      setNewsForm(emptyNewsForm);
      setImageUploadError('');
      await Promise.all([loadNews(), loadStats()]);
    } catch (error) {
      setNewsFormError(error instanceof Error ? error.message : 'Erro ao salvar');
    } finally {
      setNewsFormLoading(false);
    }
  };

  const handleEditNews = (item: News) => {
    setEditingNews(item);
    setNewsForm({
      title: item.title,
      excerpt: item.excerpt ?? '',
      content: item.content,
      coverImage: item.coverImage ?? '',
      category: item.category ?? '',
      linkUrl: item.linkUrl ?? '',
      published: item.published,
    });
    setNewsFormError('');
    setImageUploadError('');
    setShowNewsForm(true);
  };

  const handleNewNews = () => {
    setEditingNews(null);
    setNewsForm(emptyNewsForm);
    setNewsFormError('');
    setImageUploadError('');
    setShowNewsForm(true);
  };

  const cancelNewsForm = () => {
    setShowNewsForm(false);
    setEditingNews(null);
    setNewsFormError('');
    setImageUploadError('');
  };

  const handleDeleteNews = async (id: number) => {
    if (!confirm('Excluir esta notícia? Esta ação não pode ser desfeita.')) return;
    try {
      const res = await fetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erro ao excluir');
      await Promise.all([loadNews(), loadStats()]);
    } catch {
      alert('Erro ao excluir notícia');
    }
  };

  const handleDeleteManifestation = async (id: number) => {
    if (!confirm('Excluir esta manifestação? Esta ação não pode ser desfeita e remove também o histórico.')) return;
    try {
      const res = await fetch(`/api/admin/manifestations/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erro ao excluir');
      await Promise.all([loadManifestations(), loadStats()]);
      if (selected?.id === id) {
        setSelected(null);
        setResponseDraft('');
      }
    } catch {
      alert('Erro ao excluir manifestação');
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatDateShort = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  const filteredManifestations = manifestations.filter((m) => {
    const matchesStatus = !filterStatus || m.status === filterStatus;
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !term ||
      m.protocol.toLowerCase().includes(term) ||
      m.title.toLowerCase().includes(term) ||
      m.content.toLowerCase().includes(term) ||
      (m.tema?.toLowerCase().includes(term) ?? false) ||
      (m.authorName?.toLowerCase().includes(term) ?? false) ||
      (m.authorEmail?.toLowerCase().includes(term) ?? false);
    return matchesStatus && matchesSearch;
  });

  if (checkingAuth) {
    return (
      <div className="page-shell items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-terracotta border-t-transparent" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="page-shell bg-grain">
        <main className="page-main flex items-center justify-center px-5 py-10 sm:py-16">
          <div className="panel w-full max-w-sm p-6 sm:p-8">
            <span className="eyebrow">Acesso restrito</span>
            <h1 className="mt-2 font-display text-3xl">Área do Grêmio</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Entre para gerenciar manifestações e notícias.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-email" className="field-label">
                  E-mail
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                  className="input-collage"
                  autoComplete="email"
                />
              </div>
              <div>
                <label htmlFor="login-password" className="field-label">
                  Senha
                </label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                  className="input-collage"
                  autoComplete="current-password"
                />
              </div>

              {loginError && (
                <p className="rounded-lg border border-terracotta/40 bg-terracotta/5 px-3 py-2 text-sm text-terracotta-deep">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className={buttonVariants({
                  variant: 'primary',
                  size: 'lg',
                  className: 'w-full',
                })}
              >
                {loginLoading ? 'Entrando...' : 'Entrar'}
              </button>
            </form>

            <Link
              href="/"
              className="mt-5 inline-flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-terracotta"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar ao site
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page-shell">
      {/* Barra superior */}
      <header className="header-collage">
        <Container
          size="wide"
          className="flex h-16 items-center justify-between gap-3"
        >
          <div className="flex min-w-0 items-baseline gap-3">
            <Link
              href="/"
              className="truncate font-display text-base leading-none sm:text-lg"
            >
              Grêmio Construção
            </Link>
            <span className="hidden font-condensed text-xs uppercase tracking-[0.2em] text-ink-muted sm:inline">
              Painel
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              aria-label="Ver site"
              title="Ver site"
              className={buttonVariants({
                variant: 'ghost',
                size: 'sm',
                className: 'w-10 justify-center px-0 sm:w-auto sm:px-4',
              })}
            >
              <span className="hidden sm:inline">Ver site</span>
              <ExternalLink
                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                aria-hidden="true"
              />
            </Link>
            <button
              onClick={handleLogout}
              aria-label="Sair"
              title="Sair"
              className={buttonVariants({
                variant: 'poster-outline',
                size: 'sm',
                className: 'w-10 justify-center px-0 sm:w-auto sm:px-4',
              })}
            >
              <LogOut
                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </Container>
      </header>

      {/* Abas */}
      <div className="sticky top-16 z-40 border-b border-line bg-paper/95 backdrop-blur">
        <Container size="wide">
          <nav
            className="tab-nav -mx-5 flex gap-5 overflow-x-auto px-5 sm:mx-0 sm:gap-7 sm:px-0"
            aria-label="Seções do painel"
          >
            {(
              [
                { id: 'overview', label: 'Visão geral' },
                {
                  id: 'manifestacoes',
                  label: `Manifestações (${manifestations.length})`,
                },
                { id: 'noticias', label: `Notícias (${news.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'tab-button',
                  activeTab === tab.id && 'tab-button--active'
                )}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </Container>
      </div>

      <main className="page-main">
        <Container size="wide" className="py-5 sm:py-8">
          {/* ======= VISÃO GERAL ======= */}
          {activeTab === 'overview' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <StatCard
                  label="Total de manifestações"
                  value={stats?.totalManifestations ?? 0}
                  accent="bg-terracotta"
                  icon={<FileText className="h-4 w-4" />}
                />
                <StatCard
                  label="Recebidas"
                  value={stats?.byStatus?.RECEBIDA ?? 0}
                  accent="bg-blue"
                  icon={<Inbox className="h-4 w-4" />}
                />
                <StatCard
                  label="Em análise"
                  value={stats?.byStatus?.EM_ANALISE ?? 0}
                  accent="bg-mustard"
                  icon={<Clock className="h-4 w-4" />}
                />
                <StatCard
                  label="Respondidas"
                  value={stats?.byStatus?.RESPONDIDA ?? 0}
                  accent="bg-lime"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
                <Panel title="Distribuição por status">
                  {statsLoading ? (
                    <Loading />
                  ) : (stats?.totalManifestations ?? 0) === 0 ? (
                    <Empty text="Nenhuma manifestação ainda." />
                  ) : (
                    <DonutChart
                      total={stats?.totalManifestations ?? 0}
                      data={VALID_STATUSES.map((status) => ({
                        label: STATUS_META[status].label,
                        value: stats?.byStatus?.[status] ?? 0,
                        color: STATUS_META[status].color,
                      }))}
                    />
                  )}
                </Panel>

                <Panel title="Por tipo de manifestação">
                  {statsLoading ? (
                    <Loading />
                  ) : (stats?.totalManifestations ?? 0) === 0 ? (
                    <Empty text="Nenhuma manifestação ainda." />
                  ) : (
                    <DonutChart
                      total={stats?.totalManifestations ?? 0}
                      data={TIPO_ORDER.map((type) => ({
                        label: TIPO_LABELS[type] ?? type,
                        value: stats?.byType?.[type] ?? 0,
                        color: TIPO_COLORS[type] ?? 'var(--color-terracotta)',
                      }))}
                    />
                  )}
                </Panel>
              </div>

              <Panel title="Distribuição por tema">
                {statsLoading ? (
                  <Loading />
                ) : (stats?.totalManifestations ?? 0) === 0 ? (
                  <Empty text="Nenhuma manifestação ainda." />
                ) : (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-8">
                    {MANIFESTATION_TEMAS.map((tema, index) => (
                      <MeterRow
                        key={tema}
                        label={tema}
                        value={stats?.byTema?.[tema] ?? 0}
                        total={stats?.totalManifestations ?? 1}
                        color={TEMA_BARS[index % TEMA_BARS.length] ?? 'bg-terracotta'}
                      />
                    ))}
                    {(stats?.semTema ?? 0) > 0 && (
                      <MeterRow
                        label="Sem tema"
                        value={stats?.semTema ?? 0}
                        total={stats?.totalManifestations ?? 1}
                        color="bg-ink-muted"
                      />
                    )}
                  </div>
                )}
              </Panel>

              <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
                <Panel
                  title="Manifestações recentes"
                  action={
                    <button
                      onClick={() => setActiveTab('manifestacoes')}
                      className="inline-flex shrink-0 items-center gap-1 py-1 text-sm text-terracotta transition-colors hover:text-orange"
                    >
                      Ver todas
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  }
                >
                  {statsLoading ? (
                    <Loading />
                  ) : (stats?.recentManifestations ?? []).length === 0 ? (
                    <Empty text="Nenhuma manifestação ainda." />
                  ) : (
                    <div className="space-y-2">
                      {stats?.recentManifestations.slice(0, 5).map((m) => (
                        <button
                          key={m.id}
                          onClick={() => openRecent(m)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5 text-left transition-colors hover:bg-paper-dark active:bg-paper-dark"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">
                              {m.title}
                            </p>
                            <p className="mt-0.5 font-mono text-xs text-ink-muted">
                              {m.protocol}
                            </p>
                          </div>
                          <span className="shrink-0">
                            <StatusBadge status={m.status} />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </Panel>

                <Panel
                  title="Notícias recentes"
                  action={
                    <button
                      onClick={() => setActiveTab('noticias')}
                      className="inline-flex shrink-0 items-center gap-1 py-1 text-sm text-terracotta transition-colors hover:text-orange"
                    >
                      Gerenciar
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  }
                >
                  {statsLoading ? (
                    <Loading />
                  ) : (stats?.recentNews ?? []).length === 0 ? (
                    <Empty text="Nenhuma notícia cadastrada." />
                  ) : (
                    <div className="space-y-2">
                      {stats?.recentNews.slice(0, 5).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {formatDateShort(item.createdAt)}
                            </p>
                          </div>
                          <Badge
                            variant={item.published ? 'lime' : 'default'}
                            className="shrink-0"
                          >
                            {item.published ? 'Publicada' : 'Rascunho'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>
              </div>
            </div>
          )}

          {/* ======= MANIFESTAÇÕES ======= */}
          {activeTab === 'manifestacoes' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl">
                    Manifestações
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    Abra um item para ler o conteúdo, responder e alterar o
                    status.
                  </p>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="Buscar protocolo, título, texto..."
                      className="input-compact input-search"
                      aria-label="Buscar manifestações"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="input-compact select-compact input-status"
                    aria-label="Filtrar por status"
                  >
                    <option value="">Todos os status</option>
                    {VALID_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_META[status].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {manifestLoading ? (
                <Loading />
              ) : filteredManifestations.length === 0 ? (
                <div className="panel p-6 text-center text-sm text-ink-muted sm:p-10">
                  {manifestations.length === 0
                    ? 'Nenhuma manifestação encontrada.'
                    : 'Nenhuma manifestação corresponde ao filtro.'}
                </div>
              ) : (
                <>
                  {/* Mobile/tablet: cartões (a tabela de 8 colunas só cabe no desktop) */}
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:hidden">
                    {filteredManifestations.map((m) => (
                      <article key={m.id} className="panel p-4">
                        <div className="flex items-start justify-between gap-3">
                          <button
                            onClick={() => openManifestation(m)}
                            className="min-w-0 flex-1 text-left"
                            aria-label={`Abrir ${m.protocol}`}
                          >
                            <span className="block font-mono text-xs font-medium text-ink-muted">
                              {m.protocol}
                            </span>
                            <span className="mt-1 block font-display text-lg leading-snug text-ink">
                              {m.title}
                            </span>
                          </button>
                          <span className="shrink-0">
                            <StatusBadge status={m.status} />
                          </span>
                        </div>

                        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                          <span className="text-ink-soft">
                            {TIPO_LABELS[m.type] ?? m.type}
                          </span>
                          {m.tema && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-ink-soft">{m.tema}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span>{formatDateShort(m.createdAt)}</span>
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
                          <p className="min-w-0 flex-1 truncate text-xs text-ink-soft">
                            {m.authorName || m.authorEmail || (
                              <span className="italic text-ink-muted">
                                Anônimo
                              </span>
                            )}
                          </p>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              onClick={() => openManifestation(m)}
                              className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-line bg-paper px-3 font-condensed text-xs uppercase tracking-[0.1em] text-ink-soft transition-colors hover:bg-paper-dark hover:text-terracotta active:bg-paper-dark"
                            >
                              Abrir
                              <ChevronRight
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              onClick={() => handleDeleteManifestation(m.id)}
                              disabled={updatingId === m.id}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-paper text-magenta transition-colors hover:bg-magenta/5 hover:text-magenta-deep active:bg-magenta/5 disabled:opacity-50"
                              aria-label={`Excluir ${m.protocol}`}
                              title="Excluir"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Desktop: tabela editorial */}
                  <div className="panel hidden overflow-x-auto lg:block">
                    <table className="table-editorial">
                      <thead>
                        <tr>
                          <th>Protocolo</th>
                          <th>Tipo</th>
                          <th>Tema</th>
                          <th>Título</th>
                          <th>Status</th>
                          <th>Data</th>
                          <th>Autor</th>
                          <th aria-label="Ações" />
                        </tr>
                      </thead>
                      <tbody>
                        {filteredManifestations.map((m) => (
                          <tr
                            key={m.id}
                            onClick={() => openManifestation(m)}
                            className="cursor-pointer"
                          >
                            <td className="whitespace-nowrap font-mono text-xs font-medium">
                              {m.protocol}
                            </td>
                            <td className="whitespace-nowrap text-ink-soft">
                              {TIPO_LABELS[m.type] ?? m.type}
                            </td>
                            <td className="max-w-[12rem] truncate text-ink-soft">
                              {m.tema || (
                                <span className="text-ink-muted">—</span>
                              )}
                            </td>
                            <td className="max-w-[18rem] truncate">{m.title}</td>
                            <td>
                              <StatusBadge status={m.status} />
                            </td>
                            <td className="whitespace-nowrap text-ink-soft">
                              {formatDateShort(m.createdAt)}
                            </td>
                            <td className="max-w-[10rem] truncate text-ink-soft">
                              {m.authorName || m.authorEmail || (
                                <span className="italic text-ink-muted">
                                  Anônimo
                                </span>
                              )}
                            </td>
                            <td className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openManifestation(m);
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-ink-soft transition-colors hover:bg-paper-dark hover:text-terracotta"
                                  aria-label={`Abrir ${m.protocol}`}
                                  title="Abrir detalhes"
                                >
                                  <ChevronRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteManifestation(m.id);
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-paper text-magenta transition-colors hover:bg-magenta/5 hover:text-magenta-deep"
                                  aria-label={`Excluir ${m.protocol}`}
                                  title="Excluir"
                                  disabled={updatingId === m.id}
                                >
                                  <Trash2
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ======= NOTÍCIAS ======= */}
          {activeTab === 'noticias' && (
            <div className="space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl">Notícias</h2>
                  <p className="mt-1 text-sm text-ink-soft">
                    Publique e edite as notícias exibidas no site.
                  </p>
                </div>
                <button
                  onClick={handleNewNews}
                  className={buttonVariants({
                    variant: 'primary',
                    size: 'sm',
                    className: 'w-full sm:w-auto',
                  })}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Nova notícia
                </button>
              </div>

              {showNewsForm && (
                <form
                  onSubmit={handleNewsSubmit}
                  className="panel space-y-4 p-4 sm:p-6"
                >
                  <h3 className="font-display text-xl">
                    {editingNews ? 'Editar notícia' : 'Nova notícia'}
                  </h3>

                  {newsFormError && (
                    <p className="rounded-lg border border-terracotta/40 bg-terracotta/5 px-3 py-2 text-sm text-terracotta-deep">
                      {newsFormError}
                    </p>
                  )}

                  <div>
                    <label htmlFor="news-title" className="field-label">
                      Título
                    </label>
                    <input
                      id="news-title"
                      type="text"
                      value={newsForm.title}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      required
                      maxLength={NEWS_LIMITS.title}
                      className="input-compact"
                    />
                  </div>

                  <div>
                    <label htmlFor="news-excerpt" className="field-label">
                      Resumo (opcional)
                    </label>
                    <textarea
                      id="news-excerpt"
                      value={newsForm.excerpt}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          excerpt: e.target.value,
                        }))
                      }
                      rows={2}
                      maxLength={NEWS_LIMITS.excerpt}
                      className="input-compact resize-y"
                      placeholder="Texto curto exibido no card da notícia. Se vazio, usamos o início do conteúdo."
                    />
                  </div>

                  <div>
                    <label htmlFor="news-content" className="field-label">
                      Conteúdo
                    </label>
                    <textarea
                      id="news-content"
                      value={newsForm.content}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          content: e.target.value,
                        }))
                      }
                      required
                      rows={6}
                      maxLength={NEWS_LIMITS.content}
                      className="input-compact min-h-32 resize-y"
                    />
                  </div>

                  <div>
                    <label htmlFor="news-category" className="field-label">
                      Categoria (opcional)
                    </label>
                    <input
                      id="news-category"
                      type="text"
                      value={newsForm.category}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          category: e.target.value,
                        }))
                      }
                      maxLength={NEWS_LIMITS.category}
                      className="input-compact"
                      placeholder="Ex.: Grêmio, Escola, Avisos"
                    />
                  </div>

                  <div>
                    <p className="field-label">Imagem da notícia (opcional)</p>
                    <div className="flex flex-wrap items-start gap-4">
                      {newsForm.coverImage && (
                        <div className="overflow-hidden rounded-lg border border-line bg-paper-dark">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={newsForm.coverImage}
                            alt="Prévia da imagem da notícia"
                            className="h-24 w-40 object-cover"
                          />
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-3">
                          <label
                            htmlFor="news-image"
                            className={cn(
                              buttonVariants({
                                variant: 'poster-outline',
                                size: 'sm',
                              }),
                              'cursor-pointer',
                              imageUploading && 'pointer-events-none opacity-50'
                            )}
                          >
                            <ImagePlus
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            {imageUploading
                              ? 'Enviando...'
                              : newsForm.coverImage
                                ? 'Trocar imagem'
                                : 'Anexar imagem'}
                          </label>
                          <input
                            id="news-image"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                            onChange={handleImageChange}
                            disabled={imageUploading}
                            className="sr-only"
                          />
                          {newsForm.coverImage && (
                            <button
                              type="button"
                              onClick={() => {
                                setNewsForm((prev) => ({
                                  ...prev,
                                  coverImage: '',
                                }));
                                setImageUploadError('');
                              }}
                              className="inline-flex items-center gap-1.5 font-condensed text-xs uppercase tracking-[0.1em] text-magenta transition-colors hover:text-magenta-deep"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Remover imagem
                            </button>
                          )}
                        </div>
                        <p className="field-hint mt-2">
                          JPG, PNG, WebP, GIF ou AVIF — até 5 MB.
                        </p>
                      </div>
                    </div>
                    {imageUploadError && (
                      <p className="mt-2 text-sm text-terracotta-deep">
                        {imageUploadError}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="news-link" className="field-label">
                      Link do botão &ldquo;Saiba mais&rdquo; (opcional)
                    </label>
                    <input
                      id="news-link"
                      type="text"
                      value={newsForm.linkUrl}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          linkUrl: e.target.value,
                        }))
                      }
                      maxLength={NEWS_LIMITS.linkUrl}
                      className="input-compact"
                      placeholder="https://instagram.com/p/... ou /enviar"
                    />
                    <p className="field-hint mt-1.5">
                      Se ficar vazio, o botão &ldquo;Saiba mais&rdquo; abre o
                      texto completo da notícia no site.
                    </p>
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
                    <input
                      type="checkbox"
                      checked={newsForm.published}
                      onChange={(e) =>
                        setNewsForm((prev) => ({
                          ...prev,
                          published: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-terracotta"
                    />
                    Publicada no site
                  </label>

                  <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
                    <button
                      type="submit"
                      disabled={newsFormLoading || imageUploading}
                      className={buttonVariants({
                        variant: 'primary',
                        size: 'sm',
                        className: 'w-full sm:w-auto',
                      })}
                    >
                      {newsFormLoading ? 'Salvando...' : 'Salvar notícia'}
                    </button>
                    <button
                      type="button"
                      onClick={cancelNewsForm}
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'sm',
                        className: 'w-full sm:w-auto',
                      })}
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              )}

              {newsLoading ? (
                <Loading />
              ) : news.length === 0 ? (
                <div className="panel p-6 text-center text-sm text-ink-muted sm:p-10">
                  Nenhuma notícia cadastrada ainda.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {news.map((item) => (
                    <article
                      key={item.id}
                      className="panel flex flex-col p-5"
                    >
                      {item.coverImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.coverImage}
                          alt=""
                          className="mb-4 h-36 w-full rounded-lg border border-line object-cover"
                        />
                      )}
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="min-w-0 font-display text-lg leading-snug">
                          {item.title}
                        </h3>
                        <Badge
                          variant={item.published ? 'lime' : 'default'}
                          className="shrink-0"
                        >
                          {item.published ? 'Publicada' : 'Rascunho'}
                        </Badge>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm text-ink-soft">
                        {item.content}
                      </p>
                      <p className="mt-3 text-xs text-ink-muted">
                        {item.category ? `${item.category} · ` : ''}
                        {formatDate(item.createdAt)}
                      </p>
                      {item.linkUrl && (
                        <p className="mt-1 truncate text-xs text-terracotta">
                          Saiba mais: {item.linkUrl}
                        </p>
                      )}
                      <div className="mt-4 flex gap-4 border-t border-line pt-3">
                        <button
                          onClick={() => handleEditNews(item)}
                          className="inline-flex items-center gap-1.5 py-1.5 font-condensed text-xs uppercase tracking-[0.1em] text-terracotta transition-colors hover:text-orange"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteNews(item.id)}
                          className="inline-flex items-center gap-1.5 py-1.5 font-condensed text-xs uppercase tracking-[0.1em] text-magenta transition-colors hover:text-magenta-deep"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Excluir
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </Container>
      </main>

      {/* ======= MODAL DE DETALHES ======= */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={closeManifestation}
          role="dialog"
          aria-modal="true"
          aria-label={`Manifestação ${selected.protocol}`}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 border-b border-line bg-paper px-4 pb-4 pt-3 sm:px-5 sm:py-5">
              <div
                className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line-strong sm:hidden"
                aria-hidden="true"
              />
              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <div className="min-w-0">
                  <p className="font-mono text-base font-semibold tracking-[0.08em] sm:text-lg">
                    {selected.protocol}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <StatusBadge status={selected.status} />
                    <span className="text-xs text-ink-muted">
                      {TIPO_LABELS[selected.type] ?? selected.type}
                      {selected.tema ? ` · ${selected.tema}` : ''} ·{' '}
                      {formatDate(selected.createdAt)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={closeManifestation}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft transition-colors hover:bg-ink hover:text-paper sm:h-8 sm:w-8"
                  aria-label="Fechar"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">
              <div>
                <h2 className="font-display text-xl leading-snug sm:text-2xl">
                  {selected.title}
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-ink-soft">
                  {selected.content}
                </p>
              </div>

              <div>
                <p className="field-label">Autor</p>
                <p className="text-sm text-ink-soft">
                  {selected.authorName || selected.authorEmail ? (
                    <>
                      {selected.authorName || 'Anônimo'}
                      {selected.authorEmail && (
                        <>
                          {' '}
                          ·{' '}
                          <span className="text-terracotta">
                            {selected.authorEmail}
                          </span>
                        </>
                      )}
                    </>
                  ) : (
                    <span className="italic text-ink-muted">
                      Manifestação anônima
                    </span>
                  )}
                </p>
              </div>

              <div>
                <p className="field-label">Status</p>
                <div className="flex flex-wrap gap-2">
                  {VALID_STATUSES.map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selected, status)}
                      disabled={updatingId === selected.id}
                      className={cn(
                        'rounded-full border px-3.5 py-2 font-condensed text-xs uppercase tracking-[0.1em] transition-colors disabled:opacity-50 sm:py-1.5',
                        selected.status === status
                          ? 'border-terracotta bg-terracotta text-white'
                          : 'border-line bg-paper text-ink-soft hover:border-terracotta hover:text-terracotta active:border-terracotta'
                      )}
                    >
                      {STATUS_META[status].label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="admin-response" className="field-label">
                  Resposta ao cidadão
                </label>
                <textarea
                  id="admin-response"
                  value={responseDraft}
                  onChange={(e) => setResponseDraft(e.target.value)}
                  rows={4}
                  maxLength={MANIFESTATION_LIMITS.response}
                  className="input-collage resize-y"
                  placeholder="Escreva a resposta que aparecerá para quem consultar este protocolo..."
                />
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <p className="text-xs text-ink-muted">
                    Ao salvar uma resposta, o status passa para Respondida.
                  </p>
                  <button
                    onClick={handleSaveResponse}
                    disabled={savingResponse}
                    className={buttonVariants({
                      variant: 'primary',
                      size: 'sm',
                      className: 'w-full sm:w-auto sm:shrink-0',
                    })}
                  >
                    {savingResponse ? 'Salvando...' : 'Salvar resposta'}
                  </button>
                </div>
              </div>

              {selected.history.length > 0 && (
                <div>
                  <p className="field-label">Histórico</p>
                  <ul className="space-y-2 text-sm">
                    {selected.history.map((h) => (
                      <li
                        key={h.id}
                        className="flex flex-col gap-0.5 border-l-2 border-line pl-3 text-ink-soft sm:flex-row sm:gap-3"
                      >
                        <span className="shrink-0 text-xs text-ink-muted">
                          {formatDate(h.createdAt)}
                        </span>
                        <span className="min-w-0">
                          {h.statusFrom
                            ? `${STATUS_META[h.statusFrom]?.label ?? h.statusFrom} → `
                            : ''}
                          <strong className="font-medium text-ink">
                            {STATUS_META[h.statusTo]?.label ?? h.statusTo}
                          </strong>
                          {h.note && (
                            <span className="block break-words text-xs text-ink-muted">
                              {h.note}
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ======= Subcomponentes ======= */

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? {
    label: status,
    variant: 'default' as BadgeVariant,
  };
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}

function StatCard({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: number;
  accent: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="panel p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="min-w-0">
          <p className="font-condensed text-[0.68rem] uppercase leading-snug tracking-[0.12em] text-ink-muted sm:text-xs sm:tracking-[0.14em]">
            {label}
          </p>
          <p className="mt-2 font-display text-3xl leading-none text-ink sm:text-4xl">
            {value}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white sm:h-9 sm:w-9',
            accent
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="panel p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h2 className="font-display text-lg sm:text-xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function MeterRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm">
        <span className="truncate text-ink-soft">{label}</span>
        <span className="shrink-0 font-medium text-ink">{value}</span>
      </div>
      <div className="meter mt-1.5">
        <div
          className={cn('meter__fill', color)}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="py-8 text-center text-sm text-ink-muted">Carregando...</div>
  );
}

interface DonutDatum {
  label: string;
  value: number;
  color: string;
}

function DonutChart({ data, total }: { data: DonutDatum[]; total: number }) {
  const [active, setActive] = useState<number | null>(null);
  const SIZE = 160;
  const STROKE = 22;
  const radius = (SIZE - STROKE) / 2;
  const circumference = 2 * Math.PI * radius;

  const visible = data.filter((item) => item.value > 0);
  const sum = visible.reduce((acc, item) => acc + item.value, 0);
  const safeSum = sum > 0 ? sum : 1;
  const gap = visible.length > 1 ? 2.5 : 0;

  let cumulative = 0;
  const segments = visible.map((item) => {
    const fraction = item.value / safeSum;
    const rawDash = fraction * circumference;
    const dash = Math.max(rawDash - gap, 0.001);
    const offset = -(cumulative * circumference);
    cumulative += fraction;
    return {
      ...item,
      dash,
      offset,
      pct: Math.round(fraction * 100),
    };
  });

  const summary = segments
    .map((seg) => `${seg.label}: ${seg.value} (${seg.pct}%)`)
    .join('; ');

  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative h-32 w-32 shrink-0 sm:h-40 sm:w-40">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="h-full w-full"
          role="img"
          aria-label={`Distribuição: ${summary}`}
        >
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={radius}
              fill="none"
              stroke="var(--color-line)"
              strokeWidth={STROKE}
            />
            {segments.map((seg, index) => (
              <circle
                key={seg.label}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={active === index ? STROKE + 4 : STROKE}
                strokeDasharray={`${seg.dash} ${circumference - seg.dash}`}
                strokeDashoffset={seg.offset}
                opacity={active === null || active === index ? 1 : 0.3}
                className="cursor-pointer transition-[stroke-width,opacity] duration-200"
                onMouseEnter={() => setActive(index)}
                onMouseLeave={() => setActive(null)}
              >
                <title>{`${seg.label}: ${seg.value} (${seg.pct}%)`}</title>
              </circle>
            ))}
          </g>
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="font-display text-2xl leading-none text-ink sm:text-3xl">
            {total}
          </span>
          <span className="mt-1 font-condensed text-[0.6rem] uppercase tracking-[0.12em] text-ink-muted sm:text-[0.65rem] sm:tracking-[0.16em]">
            {total === 1 ? 'manifestação' : 'manifestações'}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-0.5 sm:space-y-1.5">
        {segments.map((seg, index) => (
          <li
            key={seg.label}
            onMouseEnter={() => setActive(index)}
            onMouseLeave={() => setActive(null)}
            className={cn(
              'flex items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-sm transition-opacity sm:px-2 sm:py-1',
              active !== null && active !== index && 'opacity-40'
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="truncate text-ink-soft">{seg.label}</span>
            </span>
            <span className="shrink-0 font-medium text-ink">
              {seg.value}
              <span className="ml-1 text-xs font-normal text-ink-muted">
                {seg.pct}%
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="py-8 text-center text-sm text-ink-muted">{text}</div>;
}
