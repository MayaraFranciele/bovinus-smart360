import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import {
  Flame,
  Scale,
  Salad,
  Utensils,
  Wine,
  AlertTriangle,
  CheckCircle2,
  Users,
  Plus,
  Minus,
  ArrowRight,
  Clock,
  Sun,
  Zap,
} from 'lucide-react';
import { api } from '../services/api.js';
import { fmtMin, fmtPct, fmtNum } from '../utils/format.js';

const ICONES_ESTACAO = {
  saladas: Salad,
  quentes: Utensils,
  churrasqueira: Flame,
  balanca: Scale,
};

function FilasTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-2 text-xs shadow-sm">
      <p className="mb-1 font-bold text-amber-700">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-[#4a4843]">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            {entry.name}:
          </span>
          <span className="font-bold text-[#1c1b18] tabular-nums">{fmtMin(entry.value)}</span>
        </div>
      ))}
    </div>
  );
}

export function MonitorFilas({ refreshKey }) {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    api.getFilas().then(
      (res) => {
        if (ativo) {
          setDados(res);
          setErro(null);
        }
      },
      (err) => {
        if (ativo) setErro(err.message);
      },
    );
    return () => {
      ativo = false;
    };
  }, [refreshKey]);

  const alterarCenario = async (cenario) => {
    setSalvando(true);
    try {
      const res = await api.atualizarFilas({ cenario });
      setDados(res);
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  };

  const ajustarServidor = async (chave, delta) => {
    if (!dados) return;
    const atual = dados.equipe[chave] || 1;
    const novo = Math.max(1, atual + delta);
    setSalvando(true);
    try {
      const res = await api.atualizarFilas({ equipe: { [chave]: novo } });
      setDados(res);
    } catch (err) {
      setErro(err.message);
    } finally {
      setSalvando(false);
    }
  };

  if (!dados && !erro) {
    return <div className="h-64 animate-pulse rounded-xl border border-[#eceae4] bg-white" />;
  }

  if (erro && !dados) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        Erro ao carregar Monitor de Filas: {erro}
      </div>
    );
  }

  const { cenario, equipe, chegadasPorMin, clientesNaHora, estacoes, bebida, jornadaMin, alertas, curvaDia } = dados;

  const corStatus = (st) => {
    if (st === 'gargalo') return 'border-red-300 bg-gradient-to-b from-white to-red-50';
    if (st === 'atencao') return 'border-amber-300 bg-gradient-to-b from-white to-amber-50';
    return 'border-[#eceae4] bg-white';
  };

  return (
    <div className="space-y-6">
      {/* Barra de Simulação Pico vs Normal */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#eceae4] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={salvando}
            onClick={() => alterarCenario('pico')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              cenario.id === 'pico'
                ? 'bg-[#c83e31] text-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] shadow-black/5 ring-1 ring-amber-200'
                : 'border border-[#eceae4] bg-[#f7f6f2] text-[#4a4843] hover:bg-[#ebe9e3]'
            }`}
          >
            <Zap className={`h-4 w-4 ${cenario.id === 'pico' ? 'text-white' : 'text-amber-700'}`} />
            Cenário de Pico (12h30)
          </button>

          <button
            type="button"
            disabled={salvando}
            onClick={() => alterarCenario('normal')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              cenario.id === 'normal'
                ? 'bg-emerald-700 text-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] ring-1 ring-emerald-200'
                : 'border border-[#eceae4] bg-[#f7f6f2] text-[#4a4843] hover:bg-[#ebe9e3]'
            }`}
          >
            <Sun className={`h-4 w-4 ${cenario.id === 'normal' ? 'text-white' : 'text-emerald-700'}`} />
            Cenário Normal (14h00)
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-1.5">
            <span className="text-[#787671]">Chegada agora: </span>
            <strong className="text-[#1c1b18] tabular-nums">{fmtNum(chegadasPorMin, 2)}/min</strong>
            <span className="text-[#787671]"> ({clientesNaHora} clientes/h)</span>
          </div>
          <div className="rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-1.5">
            <span className="text-[#787671]">Jornada até a mesa: </span>
            <strong className="text-amber-700 tabular-nums">{fmtMin(jornadaMin)}</strong>
          </div>
        </div>
      </section>

      {/* Pipeline Real do Buffet + Bebida na Mesa */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#4a4843]">
            Fluxo Real da Operação: Pratos → Saladas → Quentes → Churrasqueira → Balança → Mesa
          </h2>
          <span className="text-xs text-[#787671]">Ajuste a equipe (- / +) para dimensionar o atendimento</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {estacoes.map((est) => {
            const Icon = ICONES_ESTACAO[est.id] || Clock;
            return (
              <div key={est.id} className={`flex flex-col justify-between rounded-xl border p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all ${corStatus(est.status)}`}>
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Icon className={`h-4 w-4 shrink-0 ${est.status === 'gargalo' ? 'text-red-700' : 'text-amber-700'}`} />
                      <h3 className="truncate text-sm font-bold text-[#1c1b18]">{est.nome}</h3>
                    </div>
                    {est.status === 'gargalo' ? (
                      <span className="rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-red-700">
                        Gargalo
                      </span>
                    ) : est.status === 'atencao' ? (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700">
                        Atenção
                      </span>
                    ) : (
                      <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                        Fluindo
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <p className="text-2xl font-extrabold text-[#1c1b18] tabular-nums">{fmtMin(est.esperaMin)}</p>
                    <p className="text-[11px] text-[#787671]">
                      {est.pessoasFila} na fila · Limite {fmtMin(est.limiteMin)}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#787671]">Utilização</span>
                      <span className="font-bold text-[#2d2b27] tabular-nums">{fmtPct(est.utilizacao, 0)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f3f2ee]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          est.status === 'gargalo'
                            ? 'bg-red-500'
                            : est.status === 'atencao'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, est.utilizacao)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Controle de servidores */}
                <div className="mt-4 border-t border-[#eceae4] pt-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-[#787671]">
                      <strong className="text-[#1c1b18]">{est.servidores}</strong> {est.recurso}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={salvando || est.servidores <= 1}
                        onClick={() => ajustarServidor(est.id, -1)}
                        className="rounded border border-[#dedbd3] bg-[#f3f2ee] p-1 text-[#2d2b27] hover:bg-[#ebe9e3] disabled:opacity-40"
                        aria-label={`Remover ${est.recurso}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={salvando}
                        onClick={() => ajustarServidor(est.id, 1)}
                        className="rounded border border-amber-200 bg-amber-50 p-1 text-amber-700 hover:bg-amber-100"
                        aria-label={`Adicionar ${est.recurso}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[10px] text-[#787671]">
                    Com +1: <strong className="text-emerald-700">{fmtMin(est.comMaisUm)}</strong>
                  </p>
                </div>
              </div>
            );
          })}

          {/* Card 5: 1º Atendimento de Bebida na Mesa */}
          <div className={`flex flex-col justify-between rounded-xl border p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${corStatus(bebida.status)}`}>
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wine className={`h-4 w-4 ${bebida.status === 'gargalo' ? 'text-red-700' : 'text-amber-700'}`} />
                  <h3 className="text-sm font-bold text-[#1c1b18]">1ª Bebida (Mesa)</h3>
                </div>
                {bebida.status === 'gargalo' ? (
                  <span className="rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-red-700">
                    Atraso
                  </span>
                ) : (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                    No SLA
                  </span>
                )}
              </div>

              <div className="mt-3">
                <p className="text-2xl font-extrabold text-[#1c1b18] tabular-nums">{fmtMin(bebida.esperaMin)}</p>
                <p className="text-[11px] text-[#787671]">
                  {bebida.mesasOcupadas} mesas ocupadas · SLA {fmtMin(bebida.limiteMin)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[#eceae4] pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#787671]">
                  <strong className="text-[#1c1b18]">{equipe.garcons}</strong> garçons ativos
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={salvando || equipe.garcons <= 1}
                    onClick={() => ajustarServidor('garcons', -1)}
                    className="rounded border border-[#dedbd3] bg-[#f3f2ee] p-1 text-[#2d2b27] hover:bg-[#ebe9e3] disabled:opacity-40"
                    aria-label="Remover garçom"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={salvando}
                    onClick={() => ajustarServidor('garcons', 1)}
                    className="rounded border border-amber-200 bg-amber-50 p-1 text-amber-700 hover:bg-amber-100"
                    aria-label="Adicionar garçom"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-[10px] text-[#787671]">
                Com +1 garçom: <strong className="text-emerald-700">{fmtMin(bebida.comMaisUm)}</strong>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Alertas Acionáveis + Curva de Espera */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Alertas */}
        <div className="rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-700" />
            <h2 className="text-base font-bold text-[#1c1b18]">Alertas Acionáveis de Gargalo</h2>
          </div>
          <p className="text-xs text-[#787671]">Recomendações automáticas com base na fila atual (Erlang-C)</p>

          <div className="mt-4 space-y-3">
            {alertas.length === 0 ? (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-700">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-bold">Operação sem gargalos críticos!</p>
                  <p className="mt-0.5 text-emerald-700/80">
                    Todas as estações estão dentro do tempo ideal de espera para este fluxo.
                  </p>
                </div>
              </div>
            ) : (
              alertas.map((al, i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-3.5 text-xs ${
                    al.severidade === 'critico'
                      ? 'border-red-200 bg-red-50 text-red-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    <AlertTriangle className={`h-4 w-4 shrink-0 ${al.severidade === 'critico' ? 'text-red-700' : 'text-amber-700'}`} />
                    <span>{al.titulo}</span>
                  </div>
                  <p className="mt-1 opacity-90">{al.mensagem}</p>
                  <div className="mt-2 flex items-center gap-1.5 font-semibold text-amber-700">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    <span>{al.acao}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-emerald-700">{al.impacto}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Gráfico Curva do Dia */}
        <div className="rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#1c1b18]">Previsão de Fila ao Longo do Almoço (11h00–15h30)</h2>
              <p className="text-xs text-[#787671]">Projeção horária conforme a escala de equipe configurada</p>
            </div>
          </div>

          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={curvaDia} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceae4" />
                <XAxis dataKey="hora" stroke="#9c9a94" fontSize={11} />
                <YAxis stroke="#9c9a94" fontSize={11} unit="m" />
                <Tooltip content={<FilasTooltip />} />
                <ReferenceLine y={4} stroke="#EF4444" strokeDasharray="4 4" label={{ value: 'Limite Churrasqueira (4 min)', fill: '#c83e31', fontSize: 10 }} />
                <Line type="monotone" dataKey="churrasqueira" name="Churrasqueira" stroke="#DC2626" strokeWidth={3} dot={false} />
                <Line type="monotone" dataKey="balanca" name="Balança" stroke="#F59E0B" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="quentes" name="Quentes" stroke="#EA580C" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="saladas" name="Saladas" stroke="#16A34A" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
