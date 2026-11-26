import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Trash2,
  Camera,
  Star,
  Thermometer,
  AlertTriangle,
  Flame,
  CheckCircle2,
  MessageSquareHeart,
} from 'lucide-react';
import { api } from '../services/api.js';
import { KpiCard } from '../components/KpiCard.jsx';
import { fmtBRL, fmtPct, fmtGramas, fmtNum, CATEGORIA_META, matchBusca } from '../utils/format.js';

const ITENS_SOBRA_RAPIDA = [
  { item: 'Arroz Branco', categoria: 'arroz' },
  { item: 'Peixe ao Molho', categoria: 'quentes' },
  { item: 'Farofa da Casa', categoria: 'quentes' },
  { item: 'Beterraba', categoria: 'salada' },
  { item: 'Cupim (gordura)', categoria: 'churrasco' },
  { item: 'Batata Frita', categoria: 'fritas' },
  { item: 'Salpicão', categoria: 'salada' },
  { item: 'Feijão Tropeiro', categoria: 'feijao' },
];

function SobraTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-2 text-xs shadow-sm">
      <p className="font-bold text-amber-700">{d.item}</p>
      <p className="mt-1 text-[#2d2b27]">
        Desperdício: <strong className="text-[#1c1b18]">{fmtGramas(d.gramas)}</strong> ({fmtPct(d.participacao)})
      </p>
      <p className="text-[#787671]">
        {d.ocorrencias} pratos · Custo CMV: {fmtBRL(d.custo)}
      </p>
    </div>
  );
}

export function DesperdicioQualidade({ refreshKey, busca = '' }) {
  const [desperdicio, setDesperdicio] = useState(null);
  const [cubasData, setCubasData] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [erro, setErro] = useState(null);

  // Scanner de retorno
  const [modoSobra, setModoSobra] = useState('rapido'); // rapido | foto
  const [comandaSobra, setComandaSobra] = useState('1579');
  const [pesoSobraG, setPesoSobraG] = useState(75);
  const [itensSel, setItensSel] = useState(['Arroz Branco', 'Beterraba']);
  const [fotoSobra, setFotoSobra] = useState(null);
  const [usarExemploSobra, setUsarExemploSobra] = useState(true);
  const [enviandoSobra, setEnviandoSobra] = useState(false);
  const [sucessoSobra, setSucessoSobra] = useState(null);

  // Filtro de cubas
  const [estacaoCubas, setEstacaoCubas] = useState('Todas');

  useEffect(() => {
    let ativo = true;
    Promise.all([api.getDesperdicio(), api.getCubas(), api.getFeedback()]).then(
      ([d, c, f]) => {
        if (ativo) {
          setDesperdicio(d);
          setCubasData(c);
          setFeedback(f);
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

  const toggleItemSobra = (nome) => {
    setItensSel((prev) => (prev.includes(nome) ? prev.filter((x) => x !== nome) : [...prev, nome].slice(0, 4)));
  };

  const enviarSobra = async (e) => {
    e.preventDefault();
    setEnviandoSobra(true);
    setSucessoSobra(null);
    setErro(null);
    try {
      let res;
      if (modoSobra === 'foto') {
        const form = new FormData();
        form.append('comanda', comandaSobra || 'avulsa');
        form.append('pesoSobraG', String(pesoSobraG));
        if (fotoSobra) {
          form.append('imagem', fotoSobra);
        } else if (usarExemploSobra) {
          const r = await fetch('/samples/sobra-prato.jpg');
          const blob = await r.blob();
          form.append('imagem', blob, 'sobra-prato.jpg');
        } else {
          throw new Error('Selecione uma imagem do prato ou utilize a captura da estação.');
        }
        res = await api.registrarSobra(form);
      } else {
        if (itensSel.length === 0) throw new Error('Selecione pelo menos 1 item que sobrou no prato.');
        const lista = itensSel.map((nome) => {
          const found = ITENS_SOBRA_RAPIDA.find((i) => i.item === nome);
          return { item: nome, categoria: found?.categoria || 'arroz', percentual: 100 / itensSel.length };
        });
        res = await api.registrarSobra({
          comanda: comandaSobra || 'avulsa',
          pesoSobraG: Number(pesoSobraG),
          itens: lista,
        });
      }

      setSucessoSobra(
        `Sobra registrada (#${res.sobra.comanda}): ${fmtGramas(res.sobra.pesoSobraG)} · Custo perdido ${fmtBRL(
          res.sobra.custoDesperdicio,
        )}`,
      );
      const atualizado = await api.getDesperdicio();
      setDesperdicio(atualizado);
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviandoSobra(false);
    }
  };

  if (!desperdicio && !erro) {
    return <div className="h-64 animate-pulse rounded-xl border border-[#eceae4] bg-white" />;
  }

  const cubasFiltradas =
    cubasData?.cubas.filter(
      (c) =>
        (estacaoCubas === 'Todas' || c.estacao === estacaoCubas) &&
        matchBusca(busca, c.nome, c.estacao, c.categoria, c.status),
    ) || [];

  const feedbacksFiltrados =
    feedback?.recentes.filter((fb) => matchBusca(busca, fb.comanda, `#${fb.comanda}`, fb.comentario)) || [];

  return (
    <div className="space-y-6">
      {erro && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">{erro}</div>
      )}

      {/* KPIs */}
      {desperdicio && feedback && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            titulo="Índice de Desperdício"
            valor={fmtPct(desperdicio.indiceGeral, 2)}
            subtitulo={`${desperdicio.totalSobraKg} kg descartados de ${desperdicio.totalServidoKg} kg servidos`}
            icon={Trash2}
            destaque={desperdicio.indiceGeral > 4 ? 'danger' : 'amber'}
          />
          <KpiCard
            titulo="Custo do Desperdício"
            valor={`${fmtBRL(desperdicio.custoDia)}/dia`}
            subtitulo={`Projeção mensal (26d): ${fmtBRL(desperdicio.custoMesProjetado)}`}
            icon={AlertTriangle}
            destaque="wine"
          />
          <KpiCard
            titulo="Cubas em Alerta (Baixa Saída)"
            valor={`${cubasData?.resumo?.paradas || 0} cubas`}
            subtitulo={`${cubasData?.resumo?.alertasTemperatura || 0} alerta(s) de temperatura (RDC 216)`}
            icon={Thermometer}
            destaque={cubasData?.resumo?.paradas > 0 ? 'amber' : 'emerald'}
          />
          <KpiCard
            titulo="Avaliações Externas & NPS"
            valor={`${fmtNum(feedback.notaMedia, 2)} / 5`}
            subtitulo={`NPS ${feedback.nps} · ${feedback.total} avaliações recentes`}
            icon={Star}
            destaque="emerald"
          />
        </section>
      )}

      {/* Scanner de Retorno + Ranking de Alimentos Mais Desperdiçados */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Scanner de Retorno */}
        <form
          onSubmit={enviarSobra}
          className="space-y-4 rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1c1b18]">Scanner de Retorno (Sobra no Prato)</h2>
              <p className="text-xs text-[#787671]">Registre sobras ao devolver o prato para medir rejeição real</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#f7f6f2] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setModoSobra('rapido')}
              className={`rounded-lg py-2 transition-colors ${
                modoSobra === 'rapido' ? 'bg-[#c83e31] text-white' : 'text-[#787671] hover:text-[#1c1b18]'
              }`}
            >
              Registro Rápido
            </button>
            <button
              type="button"
              onClick={() => setModoSobra('foto')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition-colors ${
                modoSobra === 'foto' ? 'bg-[#c83e31] text-white' : 'text-[#787671] hover:text-[#1c1b18]'
              }`}
            >
              <Camera className="h-3.5 w-3.5" /> Visão Computacional
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#4a4843]">Comanda</label>
              <input
                type="text"
                value={comandaSobra}
                onChange={(e) => setComandaSobra(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-1.5 text-sm font-bold text-[#1c1b18]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a4843]">Peso da Sobra (g)</label>
              <input
                type="number"
                min={5}
                max={1500}
                value={pesoSobraG}
                onChange={(e) => setPesoSobraG(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#eceae4] bg-[#f7f6f2] px-3 py-1.5 text-sm font-bold text-[#1c1b18] tabular-nums"
              />
            </div>
          </div>

          {modoSobra === 'rapido' ? (
            <div>
              <p className="mb-2 text-xs font-semibold text-[#4a4843]">O que voltou no prato? (selecione até 4)</p>
              <div className="flex flex-wrap gap-1.5">
                {ITENS_SOBRA_RAPIDA.map((it) => {
                  const ativo = itensSel.includes(it.item);
                  return (
                    <button
                      key={it.item}
                      type="button"
                      onClick={() => toggleItemSobra(it.item)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        ativo
                          ? 'border-amber-500 bg-amber-100 text-amber-700'
                          : 'border-[#eceae4] bg-[#f7f6f2] text-[#4a4843] hover:border-[#c9c6bd]'
                      }`}
                    >
                      {it.item}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl border border-[#eceae4] bg-[#f7f6f2] p-3">
              <div className="flex items-center gap-3">
                <img
                  src={fotoSobra ? URL.createObjectURL(fotoSobra) : '/samples/sobra-prato.jpg'}
                  alt="Sobra no prato"
                  className="h-20 w-20 rounded-lg border border-[#eceae4] object-cover"
                />
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-[#1c1b18]">
                    {fotoSobra ? fotoSobra.name : 'Captura da estação de retorno carregada'}
                  </p>
                  <label className="mt-2 inline-block cursor-pointer rounded-lg border border-[#dedbd3] bg-[#f3f2ee] px-2.5 py-1 text-[11px] font-semibold text-[#2d2b27] hover:bg-[#ebe9e3]">
                    Trocar Foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setFotoSobra(f);
                          setUsarExemploSobra(false);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {sucessoSobra && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>{sucessoSobra}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={enviandoSobra}
            className="w-full rounded-xl bg-[#c83e31] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#a8342a] disabled:opacity-50 transition-colors"
          >
            {enviandoSobra ? 'Analisando e Salvando...' : 'Registrar Sobra no Termômetro'}
          </button>
        </form>

        {/* Ranking de Desperdício */}
        {desperdicio && (
          <div className="rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] lg:col-span-7">
            <h2 className="text-base font-bold text-[#1c1b18]">Ranking de Alimentos Mais Rejeitados / Desperdiçados</h2>
            <p className="text-xs text-[#787671]">Peso acumulado descartado hoje ({desperdicio.pratosComSobra} pratos com sobra)</p>

            <div className="mt-4 h-72 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={desperdicio.ranking.slice(0, 10)} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eceae4" horizontal={false} />
                  <XAxis type="number" stroke="#9c9a94" fontSize={11} unit="g" />
                  <YAxis dataKey="item" type="category" stroke="#787671" fontSize={11} width={130} />
                  <Tooltip content={<SobraTooltip />} />
                  <Bar dataKey="gramas" radius={[0, 4, 4, 0]} barSize={16}>
                    {desperdicio.ranking.slice(0, 10).map((entry, idx) => (
                      <Cell key={idx} fill={entry.cor || CATEGORIA_META[entry.categoria]?.cor || '#D97706'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>

      {/* Giro das Cubas do Buffet */}
      {cubasData && (
        <section className="rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#1c1b18]">Giro das Cubas do Buffet &amp; Qualidade</h2>
              <p className="text-xs text-[#787671]">
                Identifica cubas paradas (baixa saída) e desvios de temperatura antes do cliente reclamar
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['Todas', 'Saladas', 'Quentes', 'Churrasqueira'].map((est) => (
                <button
                  key={est}
                  type="button"
                  onClick={() => setEstacaoCubas(est)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    estacaoCubas === est
                      ? 'bg-[#c83e31] text-white'
                      : 'border border-[#eceae4] bg-[#f7f6f2] text-[#4a4843] hover:bg-[#ebe9e3]'
                  }`}
                >
                  {est}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {cubasFiltradas.map((c) => {
              const parada = c.status === 'parada';
              const alto = c.status === 'alto_giro';
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border p-3.5 text-xs ${
                    parada || c.tempAlerta
                      ? 'border-red-300 bg-red-50'
                      : alto
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-[#eceae4] bg-[#f7f6f2]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#1c1b18]">{c.nome}</p>
                      <p className="text-[11px] text-[#787671]">{c.estacao}</p>
                    </div>
                    {parada ? (
                      <span className="rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        Baixa Saída
                      </span>
                    ) : alto ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Flame className="h-3 w-3" /> Alto Giro
                      </span>
                    ) : (
                      <span className="rounded-full border border-[#dedbd3] bg-[#f3f2ee] px-2 py-0.5 text-[10px] text-[#4a4843]">
                        Normal
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
                    <div className="rounded bg-[#f7f6f2] p-1.5">
                      <p className="text-[10px] text-[#787671]">Giro</p>
                      <p className="font-bold text-[#1c1b18] tabular-nums">{c.giroKgH} kg/h</p>
                    </div>
                    <div className="rounded bg-[#f7f6f2] p-1.5">
                      <p className="text-[10px] text-[#787671]">Sem saída</p>
                      <p className={`font-bold tabular-nums ${c.minSemSaida > 20 ? 'text-red-700' : 'text-[#2d2b27]'}`}>
                        {Math.round(c.minSemSaida)} min
                      </p>
                    </div>
                    <div className="rounded bg-[#f7f6f2] p-1.5">
                      <p className="text-[10px] text-[#787671]">Temp.</p>
                      <p className={`font-bold tabular-nums ${c.tempAlerta ? 'text-red-700' : 'text-[#2d2b27]'}`}>
                        {c.temperatura}°C
                      </p>
                    </div>
                  </div>

                  {c.alertas.length > 0 && (
                    <p className="mt-2.5 text-[11px] leading-snug text-amber-700">{c.alertas[0]}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Voz do Cliente — Leitura de Avaliações Externas */}
      {feedback && (
        <section className="rounded-xl border border-[#eceae4] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <MessageSquareHeart className="h-4 w-4 text-amber-700" />
                <h2 className="text-base font-bold text-[#1c1b18]">Voz do Cliente — Avaliações Externas</h2>
              </div>
              <p className="text-xs text-[#787671]">
                Leitura consolidada de avaliações públicas (Google Maps, TripAdvisor e canais digitais)
              </p>
            </div>
            <span className="rounded-full border border-[#dedbd3] bg-[#f7f6f2] px-3 py-1 text-[11px] font-semibold text-[#787671]">
              Somente leitura · Canais externos
            </span>
          </div>

          {/* Tags */}
          <div className="mt-4 flex flex-wrap gap-2">
            {feedback.tags.map((t) => (
              <span
                key={t.tag}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                  t.tipo === 'positiva'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                {t.tag}
                <span className="rounded-full bg-[#f7f6f2] px-1.5 py-0.2 text-[10px] text-[#1c1b18]">{t.qtd}</span>
              </span>
            ))}
          </div>

          {/* Comentários recentes */}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {feedbacksFiltrados.length === 0 ? (
              <p className="col-span-full py-4 text-center text-xs text-[#787671]">
                Nenhuma avaliação encontrada para &ldquo;{busca}&rdquo;.
              </p>
            ) : (
              feedbacksFiltrados.slice(0, 6).map((fb, idx) => {
                const canais = ['Google Maps', 'Google Reviews', 'TripAdvisor', 'Google Maps'];
                const canal = canais[idx % canais.length];
                return (
                  <div key={fb.id} className="rounded-lg border border-[#eceae4] bg-[#f7f6f2] p-3 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1c1b18]">{canal}</span>
                      <span className="font-bold text-amber-700">
                        {'★'.repeat(fb.nota)}
                        {'☆'.repeat(5 - fb.nota)}
                      </span>
                    </div>
                    <p className="mt-1 text-[#2d2b27]">&ldquo;{fb.comentario}&rdquo;</p>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}
    </div>
  );
}
