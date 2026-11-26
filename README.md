# 🥩 Bovinu'S Smart 360

> **Visão Computacional + Telemetria Operacional em Tempo Real para o almoço do Bovinu'S Grill & Beer — Unidade Augusta.**

[![Hackathon FMU Tech 2026.2](https://img.shields.io/badge/Hackathon-FMU%20Tech%202026.2-991B1B?style=for-the-badge)](https://github.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![SQLite](https://img.shields.io/badge/SQLite-Embarcado-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Gemini Vision](https://img.shields.io/badge/Vis%C3%A3o%20Computacional-Gemini%20%2B%20CV%20Local%20HSV-D97706?style=for-the-badge)](https://ai.google.dev/)

---

## 👥 Identificação da Equipe

- **Grupo:** **O Cubo e Os Mágicos**
- **Instituição / Evento:** Hackathon FMU Tech 2026.2 — Parceria **Bovinu'S Grill & Beer (Unidade Augusta)**

| Integrante | RA |
| :--- | :--- |
| **Allan Reis da Conceição** | `1539160` |
| **Gabriel Noriler Souza** | `1642714` |
| **Mayara Franciele Santos da Silva** | `1873454` |

---

## 🎯 Contexto Real & Problema Resolvido

Na operação de almoço self-service por peso da **Unidade Augusta** do Bovinu'S Grill & Beer, os números reais mostram a dimensão do desafio:

- **Preço:** `R$ 119,90/kg` (ou `R$ 113,00` no Buffet Livre por pessoa)
- **Consumo médio semanal:** `482 gramas/cliente`
- **Fluxo médio diário:** `~618 clientes/dia` (Faturamento-base projetado: `R$ 35.715,33/dia`)
- **Identificação do cliente:** Cartão Consumo / Comanda física com código de barras (ex.: `1579`, `1411`, `1531`)
- **Capacidade real (~90 mesas):** Salão Inferior / Pista (`20` mesas) · Salão Principal (`30` mesas) · Salão Superior (`40` mesas)
- **Fluxo do cliente:** `Pratos → Saladas → Quentes → Churrasqueira → Balança → Mesa`

### As 4 Dores Reais da Operação

1. **Mix do Prato Servido:** A balança sabe que o cliente pegou `482 g`, mas não sabe *o quê* está no prato. Um prato com 70% de picanha tem margem totalmente diferente de um prato com 70% de arroz, feijão e salada.
2. **Filas e Tempo do Cliente:** No pico das 12h30, formam-se gargalos na **Churrasqueira** e na **Balança**, além de atrasos no 1º atendimento de bebida na mesa.
3. **Limpeza do Salão:** Com ~90 mesas em três ambientes, mesas sujas no Salão Superior demoram para ser liberadas, reduzindo o giro no pico.
4. **Qualidade & Desperdício:** Falta visibilidade sobre quais alimentos estão voltando nos pratos (sobra) e quais cubas estão paradas no buffet.

### Escopo Estrito do Projeto

- **Foco total:** Jornada do cliente no almoço (se servir e ser atendido) + Inteligência Operacional para o gerente.
- **Fora de escopo (não implementado deliberadamente):** Gestão de cozinha/compras/estoque, pagamentos online/checkout financeiro ou mudança do modelo de negócio (cardápio digital / à la carte).

---

## 💡 A Solução: Bovinu'S Smart 360

Uma plataforma Web Full-Stack que une **Visão Computacional Híbrida** e **Telemetria Operacional em Tempo Real** em **4 módulos integrados + Dashboard Executivo**:

1. **Módulo 1 — Balança Inteligente com Visão Computacional:**
   - Captura por **3 pratos de exemplo**, **upload de foto** ou **webcam ao vivo** + número da comanda e peso em gramas.
   - **Pipeline Híbrido e Infalível:** utiliza **Google Gemini Vision** quando `GEMINI_API_KEY` está configurada e aciona automaticamente o **Analisador Local HSV (histograma de cores + textura + densidade)** caso esteja offline/sem chave — a demonstração **nunca falha**.
   - Exibe bounding boxes visuais, calcula **Valor Cobrado × CMV Estimado × Margem Real (%)** e classifica o prato (*Alta Margem*, *Equilibrada* ou *Alerta de Proteína Nobre*), persistindo no SQLite.
2. **Módulo 2 — Monitor de Filas e Gargalos (Phygital: Digital + Ações Físicas):**
   - Modelo de Teoria das Filas **M/M/c (Erlang-C)** em cima da curva horária real de 618 clientes/dia.
   - Simulação ao vivo de **Horário de Pico (12h30)** vs. **Horário Normal (14h00)** e controle dinâmico de reforço de equipe (`- / +` cortadores, balanças e garçons) com alertas acionáveis.
   - **Ações físicas habilitadas no salão:**
     - **Espelhamento das Cubas Centrais:** duas frentes idênticas de saladas, arroz e guarnições quentes na ilha central, dobrando a vazão e estimulando itens de alta margem antes da churrasqueira.
     - **Deslocamento da Balança (`~2,5 a 3 m` para baixo/esquerda, alinhada à lateral esquerda da ilha de Sobremesas):**
       - Retira a balança do ponto atual de conflito (entre a **Churrasqueira**, a **Copa de Bebidas** e a escada superior do Salão Inferior) e posiciona a pesagem no vão mais amplo entre *Sobremesas* e a curva do *Salão Inferior*, sem obras complexas.
       - Cria um **fluxo contínuo em "U"** (`Pratos → Saladas → Quentes → Churrasqueira → lateral esquerda de Sobremesas → Balança → saída livre`), desafoga a circulação dos garçons na Copa de Bebidas, comporta **2 balanças lado a lado no pico** e distribui naturalmente o acesso aos 3 salões (escada à esquerda para o *Salão Inferior*, reto para o *Salão Principal* e escada inferior direita para o *Salão Superior*).
       - *Alternativa complementar (condicionada a espaço físico):* se o vão próximo à **escada superior direita** (entre a Churrasqueira e o acesso ao *Salão Superior*) oferecer folga mínima de passagem (`≥ 1,5 m`), pode-se operar uma **balança auxiliar de pico** dedicada aos ~45% de clientes que sobem para o *Salão Superior* (40 mesas). Caso o corredor seja estreito e haja risco de travar a escada, a recomendação é manter as 2 balanças concentradas no corredor amplo à esquerda de *Sobremesas*.
     - **Abertura de Caixa Auxiliar (`> 4 pessoas`):** acionamento imediato do **Caixa Auxiliar** (posicionado no canto inferior direito, com acesso direto ao *Salão Superior*) quando a fila dos caixas principais trava a entrada da Rua Augusta, evitando que metade do salão atravesse a casa para pagar *(melhoria futura: automatizar esse aviso com visão computacional via câmera superior monitorando a fila de saída)*.
3. **Módulo 3 — Radar de Salão e SLA de Limpeza:**
   - Planta interativa das **90 mesas** divididas nos 3 salões reais (`Principal 30 · Superior 40 · Inferior/Pista 20`).
   - Status clicável em tempo real: **Livre**, **Ocupada**, **Aguardando Limpeza** (com cronômetro vivo) e **Crítico (> 5 min)** com alerta pulsante para a equipe de garçons.
4. **Módulo 4 — Termômetro de Desperdício e Qualidade:**
   - **Scanner de Retorno (Sobra no Prato)** por registro rápido ou Visão Computacional, gerando o **Ranking de Alimentos Mais Rejeitados**.
   - **Giro das Cubas do Buffet** (alerta de baixa saída e desvio térmico RDC 216).
   - **Voz do Cliente (Somente Leitura — Avaliações Externas):** consolidado de nota média, NPS, tags e comentários coletados de canais externos (Google Maps, TripAdvisor e plataformas digitais), sem escrita na comanda física de plástico e sem cadastro manual pelo gerente.
5. **Dashboard Executivo & Usabilidade em Salão:**
   - Consolida os KPIs reais direto do SQLite, gráficos interativos (Recharts), insights cruzados entre os 4 módulos e projeção financeira (ROI).
   - **Busca parcial instantânea (`contains`):** barra global no topo para garçons e gerentes filtrarem rapidamente sem digitar códigos inteiros (ex.: `157` para a comanda `#1579`, `S12` para mesa do Salão Superior, `Arroz` ou `Crítico`), ignorando maiúsculas e acentos.

---

## 🏗️ Arquitetura do Sistema

```mermaid
flowchart TB
    subgraph Operacao["Operação — Unidade Augusta"]
        OP1["Balança + Comanda\n(Foto / Upload / Webcam)"]
        OP2["Fluxo do Buffet & Equipe\n(Saladas · Quentes · Churrasqueira · Balança)"]
        OP3["Salões & Limpeza\n(90 mesas em 3 ambientes)"]
        OP4["Copa, Cubas & Canais Externos\n(Sobras · RDC 216 · Google/TripAdvisor)"]
    end

    subgraph Backend["Backend REST — Node.js + Express 5 + Multer"]
        API["Router /api/*"]

        subgraph M1["Módulo 1 · Visão & Margem"]
            VIS{"GEMINI_API_KEY?"}
            GEM["Google Gemini Vision"]
            HSV["CV Local HSV (Offline)"]
            PRC["Motor de Margem & CMV\n(R$ 119,90/kg ou R$ 113,00)"]
            VIS -- "Sim" --> GEM
            VIS -- "Não / Fallback" --> HSV
            GEM -- "Erro / Timeout" --> HSV
            GEM --> PRC
            HSV --> PRC
        end

        M2["Módulo 2 · Filas M/M/c (Erlang-C)\n& Recomendações Phygital"]
        M3["Módulo 3 · Radar de Salão\n& Cronômetro SLA (> 5 min)"]
        M4["Módulo 4 · Desperdício, Giro de Cubas\n& Leitura de Avaliações Externas"]
        DASH["Serviço Executivo\n(KPIs · Insights Cruzados · ROI)"]

        API --> VIS
        API --> M2
        API --> M3
        API --> M4
        API --> DASH
    end

    DB[("SQLite Embarcado\npratos · mesas · mesa_eventos\nsobras · cubas · feedbacks")]

    subgraph Frontend["Frontend SPA — React 19 + Vite + Tailwind v4 + Recharts"]
        UI["Dashboard Executivo + 4 Módulos\n+ Busca Parcial Instantânea (contains)"]
    end

    OP1 --> API
    OP2 --> API
    OP3 --> API
    OP4 --> API

    PRC --> DB
    M2 --> DB
    M3 --> DB
    M4 --> DB
    DB --> DASH
    DASH --> UI
    API <--> UI
```

---

## 📸 Capturas de Tela

### 1. Dashboard Executivo
![Dashboard Executivo — Bovinu'S Smart 360](docs/screenshots/01-dashboard.png)

### 2. Balança Inteligente (Bounding Boxes & Margem Real)
![Balança Inteligente — Detecção Visual e CMV](docs/screenshots/02-balanca-ia.png)

### 3. Monitor de Filas e Gargalos (Erlang-C)
![Monitor de Filas e Gargalos](docs/screenshots/03-monitor-filas.png)

### 4. Radar de Salão (90 Mesas & SLA de Limpeza)
![Radar de Salão — 90 Mesas em 3 Salões](docs/screenshots/04-radar-salao.png)

### 5. Desperdício, Giro de Cubas & Avaliações Externas
![Desperdício, Giro de Cubas e Voz do Cliente](docs/screenshots/05-desperdicio.png)

---

## 📊 Análise de Impacto e ROI Estimado (Unidade Augusta)

Tomando como base a operação real de almoço (**618 clientes/dia × 482 g × R$ 119,90/kg = R$ 35.715,33/dia**, em 26 dias úteis/mês):

| Alavanca Operacional | Ação Habilitada pelo Sistema | Ganho Mensal Estimado |
| :--- | :--- | ---: |
| **Mix do Prato (`+1,5 p.p.` na margem)** | Controle do ritmo de cortes nobres nos horários de alerta após 13h30 | **+ R$ 13.928,98 / mês** |
| **Filas & Giro de Mesa (`+2%` de fluxo no pico)** | Reforço antecipado na churrasqueira e limpeza no Salão Superior em ≤ 5 min | **+ R$ 18.573,27 / mês** |
| **Redução de Desperdício (`-30%` de sobras)** | Ajuste de tamanho de cubas e retirada de itens com alta rejeição | **+ R$ 2.287,52 / mês** |
| **Total Estimado** | **Retorno operacional combinado** | **~ R$ 34.789,77 / mês** |

---

## 🎬 Vídeo Demo & Apresentação

- **Vídeo Demo (1 min 34 s · 1080×1920, narrado e legendado):** [Assistir ao Vídeo Demo (MP4)](docs/video/bovinus-smart-360-pitch.mp4)
- **Apresentação (5 slides · 16:9):** [Abrir PDF (5 Slides)](docs/apresentacao/Bovinus-Smart-360-Apresentacao.pdf) · [Versão HTML](docs/apresentacao/slides.html) — veja o roteiro completo e falas cronometradas em [docs/APRESENTACAO_5_SLIDES.md](docs/APRESENTACAO_5_SLIDES.md).

---

## 🚀 Instalação e Execução (Passo a Passo)

### Pré-requisitos
- **Node.js 20+** (testado em Node v24 LTS) e **npm**.
- *(Opcional)* Uma chave gratuita do Google Gemini (`GEMINI_API_KEY`) obtida no Google AI Studio. **Sem a chave, o sistema funciona 100% offline com Visão Computacional local.**

### 1. Clonar e instalar dependências
```bash
git clone https://github.com/allanreis01/bovinus-vision-ai.git
cd bovinus-vision-ai
npm install
```

### 2. Configurar variáveis de ambiente *(opcional)*
```bash
cp .env.example .env
# Se desejar ativar o Gemini Vision, preencha GEMINI_API_KEY no arquivo .env
```

### 3. Subir Backend + Frontend com um único comando
```bash
npm run dev
```
- **Frontend (React + Vite):** http://localhost:5173
- **Backend API (Express + SQLite):** http://localhost:3001/api/health

> Na primeira execução, o banco SQLite (`backend/data/bovinus.db`) é criado e populado automaticamente com os **618 pratos** (média exata de `482 g`), **90 mesas**, **20 cubas**, sobras e feedbacks realistas da Unidade Augusta.

### Outros comandos úteis
```bash
npm test          # Executa os testes automatizados da API e regras de negócio
npm run lint      # Verifica ESLint no frontend e no backend
npm run build     # Gera o build de produção do frontend
npm run seed      # Recria e reseta o banco SQLite com os dados iniciais
```

---

## 🛠️ Stack Tecnológica

- **Frontend:** React 19, Vite, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Node.js, Express 5, Multer, SQLite (`better-sqlite3` com fallback automático para `node:sqlite`)
- **Visão Computacional:** `@google/genai` (Gemini Vision) + Analisador Local HSV (`jpeg-js` / `pngjs`)
- **Qualidade:** ESLint 10 + Testes Automatizados (`node:test`)
