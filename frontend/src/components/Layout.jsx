import { useState } from 'react';
import {
  LayoutDashboard,
  Camera,
  Clock,
  Grid2x2,
  ThermometerSnowflake,
  RotateCcw,
  RefreshCw,
  Menu,
  X,
  MapPin,
  Search,
} from 'lucide-react';

const PAGINAS = [
  {
    id: 'dashboard',
    titulo: 'Dashboard Executivo',
    curto: 'Dashboard',
    subtitulo: 'Visão consolidada do almoço — Unidade Augusta',
    icon: LayoutDashboard,
  },
  {
    id: 'balanca',
    titulo: 'Balança Inteligente',
    curto: 'Balança',
    subtitulo: 'Análise visual do mix do prato e margem real na balança',
    icon: Camera,
  },
  {
    id: 'filas',
    titulo: 'Monitor de Filas e Gargalos',
    curto: 'Filas & Gargalos',
    subtitulo: 'Fluxo em tempo real: Saladas → Quentes → Churrasqueira → Balança → Mesa',
    icon: Clock,
  },
  {
    id: 'salao',
    titulo: 'Radar de Salão & SLA',
    curto: 'Radar de Salão',
    subtitulo: 'Planta ao vivo das 90 mesas e tempo de limpeza por salão',
    icon: Grid2x2,
  },
  {
    id: 'desperdicio',
    titulo: 'Desperdício & Qualidade',
    curto: 'Desperdício',
    subtitulo: 'Controle de retorno de pratos, giro das cubas e avaliação do cliente',
    icon: ThermometerSnowflake,
  },
];

const DATA_HOJE = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

export function Layout({
  paginaAtiva,
  onNavegar,
  onResetDemo,
  onRefresh,
  resetando,
  busca = '',
  onBuscar,
  children,
}) {
  const [menuAberto, setMenuAberto] = useState(false);
  const paginaAtual = PAGINAS.find((p) => p.id === paginaAtiva) || PAGINAS[0];

  const selecionar = (id) => {
    onNavegar(id);
    setMenuAberto(false);
  };

  return (
    <div className="app-shell">
      {/* Overlay mobile */}
      {menuAberto && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setMenuAberto(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar escura (padrão Smart 360) */}
      <aside className={`sidebar ${menuAberto ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="flex items-start justify-between">
            <div>
              <div className="brand-logo-text">
                Bovinu&rsquo;S<span className="brand-dot">.</span>
              </div>
              <div className="brand-sub-text">SMART 360</div>
            </div>
            <button
              type="button"
              onClick={() => setMenuAberto(false)}
              className="rounded-lg p-1 text-[#a3a3a3] hover:text-white lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="unit-card">
          <MapPin className="unit-icon" strokeWidth={1.8} />
          <div>
            <div className="unit-name">Unidade Augusta</div>
            <div className="unit-city">São Paulo, SP · Almoço</div>
          </div>
        </div>

        <div className="nav-group-label">OPERAÇÃO</div>
        <nav className="sidebar-nav">
          {PAGINAS.map((p) => {
            const Icon = p.icon;
            const ativa = p.id === paginaAtiva;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selecionar(p.id)}
                className={`nav-item ${ativa ? 'active' : ''}`}
              >
                <Icon strokeWidth={1.8} />
                <span className="truncate">{p.curto}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="ticket-ref">
            Ticket base: <strong>R$ 119,90/Kg</strong>
          </div>
          <div className="stack-ref">Buffet Livre R$ 113,00 · Média 482 g</div>
          <div className="stack-ref">90 mesas · 3 salões · ~618 clientes/dia</div>
        </div>
      </aside>

      {/* Área principal clara */}
      <div className="main-area">
        <header className="topbar">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuAberto(true)}
              className="btn-outline !p-2 lg:hidden"
              aria-label="Abrir navegação"
            >
              <Menu />
            </button>
            <div className="breadcrumbs">
              <span className="bc-muted">Operação</span>
              <span className="bc-sep">›</span>
              <span className="bc-active truncate">{paginaAtual.titulo}</span>
            </div>
          </div>

          <div className="topbar-right">
            {onBuscar && (
              <div className="search-pill">
                <Search />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => onBuscar(e.target.value)}
                  placeholder="Buscar comanda, mesa ou item..."
                  aria-label="Busca parcial por comanda, mesa ou item"
                  autoComplete="off"
                />
                {busca && (
                  <button
                    type="button"
                    onClick={() => onBuscar('')}
                    className="clear-btn"
                    title="Limpar busca"
                    aria-label="Limpar busca"
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
            <span className="meta-text hidden md:inline">{DATA_HOJE}</span>
            <span className="meta-divider hidden md:inline">|</span>
            <span className="meta-text hidden md:inline">Turno Almoço</span>
          </div>
        </header>

        <main className="content-wrap">
          <div className="page-head">
            <div>
              <h1 className="page-title">{paginaAtual.titulo}</h1>
              <p className="page-subtitle">{paginaAtual.subtitulo}</p>
            </div>
            <div className="page-actions">
              {onRefresh && (
                <button type="button" onClick={onRefresh} className="btn-outline">
                  <RefreshCw />
                  Atualizar
                </button>
              )}
              <button type="button" disabled={resetando} onClick={onResetDemo} className="btn-solid inline-flex items-center gap-2 disabled:opacity-50">
                <RotateCcw className={`h-[15px] w-[15px] ${resetando ? 'animate-spin' : ''}`} />
                {resetando ? 'Reiniciando...' : 'Reiniciar turno'}
              </button>
            </div>
          </div>

          {children}
        </main>

        <footer className="app-footer">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-bold text-[#1c1b18]">Bovinu&apos;S Smart 360</span>
              <span className="mx-2 text-[#d6d3cd]">•</span>
              <span>Gestão Operacional — Unidade Augusta</span>
            </div>
            <div>
              <strong className="text-[#1c1b18]">Bovinu&apos;S Grill &amp; Beer</strong> · Rua Augusta, São Paulo/SP
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
