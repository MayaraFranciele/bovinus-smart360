# 🎤 Apresentação (5 Slides) & Roteiros | Bovinu'S Smart 360

**Equipe:** **O Cubo e Os Mágicos**  
- Allan Reis da Conceição (RA `1539160`)
- Gabriel Noriler Souza (RA `1642714`)
- Mayara Franciele Santos da Silva (RA `1873454`)

**Evento:** Hackathon FMU Tech 2026.2 | Parceria **Bovinu'S Grill & Beer (Unidade Augusta)**

**Arquivos da Apresentação:**
- **Deck PDF (5 slides 16:9):** [Bovinus-Smart-360-Apresentacao.pdf](apresentacao/Bovinus-Smart-360-Apresentacao.pdf)
- **Deck HTML (tela cheia):** [slides.html](apresentacao/slides.html)
- **Vídeo Demo (1 min 34 s, narrado e legendado):** [bovinus-smart-360-pitch.mp4](video/bovinus-smart-360-pitch.mp4)

---

## 📑 Estrutura dos 5 Slides (Foco em Venda da Solução)

### Slide 1: Visão Computacional na Balança (sem mudar a rotina do cliente)
- **Título:** *Visão computacional na balança, sem mudar a rotina do cliente.*
- **Como funciona:**
  1. Câmera dedicada acima da balança fotografa o prato automaticamente junto com o peso em gramas e a comanda física de código de barras.
  2. Leitura que nunca para: usa inteligência visual do Google Gemini na nuvem e, se a internet oscilar, muda sozinha para leitura visual local na própria casa.
  3. Margem real por prato: identifica 8 grupos de alimentos, estima o custo dos ingredientes (CMV) e classifica cada prato (Alta Margem, Equilibrada ou Alerta de Proteína Nobre).

### Slide 2: Visão Geral da Plataforma (4 Módulos Conectados)
- **Título:** *Toda a operação do almoço conectada em um só lugar.*
- **Módulo 2 (Filas e Gargalos):** calcula o tempo de espera por estação no pico das 12h30 e mostra o ganho ao reforçar a equipe (ex.: +1 cortador na churrasqueira).
- **Módulo 3 (Radar de Salão):** planta ao vivo das 90 mesas nos 3 salões (Principal 30, Superior 40, Pista 20) com alerta acima de 5 minutos sem limpeza + busca rápida no topo (`157`, `S12`, `Arroz`).
- **Módulo 4 (Desperdício e Qualidade):** registra sobras no retorno, monitora cubas paradas ou fora da temperatura segura (RDC 216) e reúne avaliações públicas do Google Maps e TripAdvisor (somente leitura).

### Slide 3: Arquitetura em Produção e Custos Estimados
- **Título:** *Arquitetura enxuta e baixo custo para rodar na loja.*
- **Diagrama completo:** Entradas da Operação → Servidor Central (Visão Híbrida + Margem, Filas, Salão e Qualidade) → Banco de Dados da Unidade → Painel Web (Gerência + Tablet no Salão).
- **Investimento inicial estimado:** Kit câmera na balança (`R$ 600 a R$ 1.200`), Tablet para o Salão Superior (`R$ 900 a R$ 1.500`), opcional Fase 2: computador local com placa de vídeo para filas via CFTV (`R$ 4.000 a R$ 6.000`).
- **Custo mensal recorrente (~16 mil pratos/mês):** Gemini Vision (`R$ 60 a R$ 120/mês`) + hospedagem e banco (`R$ 150 a R$ 300/mês`) = **`R$ 210 a R$ 420/mês`**.

### Slide 4: Foco Total no ROI (Retorno Financeiro Estimado)
- **Título:** *Retorno projetado de ~R$ 34,8 mil por mês na Unidade Augusta.*
- **Base real:** `618 clientes/dia × 482 g × R$ 119,90/kg = R$ 35.715,33/dia` (26 dias úteis/mês).
- **Alavancas:**
  - Mix do Prato (`+1,5 p.p.` na margem): **`+ R$ 13.928,98 / mês`**
  - Filas e Giro de Mesa (`+2%` de clientes no pico): **`+ R$ 18.573,27 / mês`**
  - Redução de Desperdício (`30%` menos sobras): **`+ R$ 2.287,52 / mês`**
  - **Total Estimado:** **`~ R$ 34.789,77 / mês`** (retorno já na 1ª semana frente ao custo mensal).

### Slide 5: Nosso Diferencial (Antes × Depois no Mapa) e Próximos Passos
- **Título:** *Tecnologia aliada a ajustes simples no salão, sem obras pesadas.*
- **Comparação visual no mapa real da Unidade Augusta:**
  - **Antes:** gargalo concentrado no topo (Churrasqueira + Balança + Copa de Bebidas).
  - **Depois:** (1) Balança deslocada ~2,5 a 3 m para a lateral esquerda de Sobremesas (fluxo contínuo em U, libera a Copa e comporta 2 balanças no pico; alternativa se houver folga `≥ 1,5 m`: balança extra na escada superior direita); (2) Cubas Espelhadas em Saladas e Quentes; (3) Caixa Auxiliar (`> 4 pessoas`) atendendo direto o Salão Superior.
- **Próximos passos e melhorias futuras:** implantação em 4 semanas na Unidade Augusta + melhoria futura de aviso automático do Caixa Auxiliar e contagem de filas via visão computacional nas câmeras da casa.
