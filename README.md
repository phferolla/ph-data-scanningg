# pH Data Scanning

**O médico das suas máquinas.** Importe o histórico de ordens de manutenção de uma máquina (exportado do SAP PM ou sistema equivalente) e receba, em segundos, um diagnóstico completo de confiabilidade: MTBF, MTTR, Disponibilidade, Pareto de falhas, heatmap de concentração, e um plano de ação priorizado por criticidade.

Esta ferramenta é **somente de análise** — ela não lança, edita ou grava ordens de manutenção em nenhum sistema. Você importa os dados, ela examina e devolve o diagnóstico.

Toda a análise roda **no navegador** (client-side). Nenhum dado é enviado a servidor nenhum nesta versão — o arquivo que você solta na tela nunca sai do seu computador.

---

## 1. Rodar localmente (primeira vez)

Pré-requisitos: [Node.js](https://nodejs.org) versão 18 ou superior instalado.

```bash
# 1. Entre na pasta do projeto
cd ph-data-scanning

# 2. Instale as dependências (só precisa fazer isso uma vez)
npm install

# 3. Rode em modo desenvolvimento
npm run dev
```

Abra **http://localhost:3000** no navegador. Pronto — solte um arquivo de exportação de manutenção (.xlsx ou .csv) e o painel aparece.

Para parar o servidor: `Ctrl + C` no terminal.

---

## 2. Colocar no GitHub

```bash
cd ph-data-scanning
git init
git add .
git commit -m "pH Data Scanning - versao inicial"
```

Depois, crie um repositório vazio em [github.com/new](https://github.com/new) (sem README, sem .gitignore — já temos os nossos) e rode os comandos que o próprio GitHub mostra na tela, algo como:

```bash
git remote add origin https://github.com/SEU-USUARIO/ph-data-scanning.git
git branch -M main
git push -u origin main
```

---

## 3. Publicar no Vercel (link público)

1. Crie uma conta em [vercel.com](https://vercel.com) (pode entrar direto com sua conta do GitHub).
2. Clique em **Add New → Project**.
3. Selecione o repositório `ph-data-scanning` que você acabou de subir.
4. O Vercel detecta automaticamente que é um projeto Next.js — não precisa configurar nada.
5. Clique em **Deploy**.

Em cerca de 1 minuto, o Vercel te dá um link público (algo como `ph-data-scanning.vercel.app`) que você pode usar, compartilhar ou colocar num domínio próprio depois (Settings → Domains, dentro do projeto no Vercel).

Toda vez que você der `git push` de novo, o Vercel republica automaticamente.

---

## 4. Como usar

1. Abra a ferramenta (local ou pelo link do Vercel).
2. Solte o arquivo de exportação de manutenção (.xlsx, .xls ou .csv).
3. Escolha a máquina no seletor do topo.
4. O painel calcula automaticamente:
   - **Disponibilidade, MTBF, MTTR** (gauge e cartões)
   - **Ordens por tipo de manutenção** (Operacional / Corretiva Mecânica / Corretiva Elétrica / etc.)
   - **Pareto de falhas por sistema**
   - **Top problemas específicos** e **repetição no mesmo dia** (indício de causa raiz não resolvida)
   - **Heatmap de concentração de falhas** por mês
   - **Plano de ação priorizado** por criticidade, com sugestão automática (RCA / Preventiva / Monitorar)
   - **Diagnóstico automático** em texto, gerado a partir dos números reais

### Os dados ficam salvos

Depois de importar um arquivo, os dados ficam guardados no navegador (localStorage) — se você fechar a aba ou recarregar a página, os dados continuam lá. Nada é enviado a servidor nenhum; fica só no seu navegador.

### Importar mais de um arquivo (acumular histórico)

Clique em **"+ importar mais dados"** para adicionar uma nova exportação sem perder a anterior. A ferramenta detecta e ignora ordens duplicadas automaticamente (mesma Máquina + Ordem de Manutenção + Data). O contador no topo mostra quantas importações e quantas ordens você já acumulou.

Para começar do zero, use **"limpar todos os dados"**.

### Editar a classificação de falhas direto na tela

Clique em **"classificação"** no topo para abrir o painel onde você pode adicionar ou corrigir, sem tocar em código:
- **Código → Sistema**: qual sistema/componente cada código de falha representa.
- **Palavra-chave → Sistema**: reserva usada quando o código é genérico ("Outros") ou a ordem não tem código.

As mudanças ficam salvas no navegador e recalculam o painel na hora.

### Exportar para o fornecedor

- **"exportar csv"**: baixa o Plano de Ação completo em CSV, pra abrir no Excel ou anexar num e-mail.
- **"imprimir / pdf"**: abre a janela de impressão do navegador — escolha "Salvar como PDF" no destino pra gerar um PDF do painel inteiro, pronto pra mandar pro técnico/fornecedor.

### Colunas que o arquivo precisa ter

A ferramenta reconhece automaticamente estas colunas (nomes parecidos com os de uma exportação de manutenção típica):

| Coluna esperada | Aliases aceitos |
|---|---|
| Data de Abertura | "data de abertura", "data criacao" |
| Tipo de Manutenção | "tipo de manutencao" |
| Descrição da Manutenção | "descricao da manutencao", "descricao do servico" |
| Máquina | "maquina" |
| Descrição da Máquina | "descricao da maquina" |
| Tempo de Execução (Minutos) | "tempo de execucao", "tempo execucao minutos" |

Se alguma coluna não for encontrada, a ferramenta avisa na tela quais faltaram.

---

## 5. Ajustar a lógica de diagnóstico

Toda a inteligência do sistema está em arquivos TypeScript comuns — dá pra ler e ajustar sem ser desenvolvedor experiente:

- **`lib/classification.ts`** — mapa de código de falha → sistema/componente, e a lista de palavras-chave usada como reserva. Para ensinar a ferramenta sobre uma máquina diferente da sua, edite os mapas aqui.
- **`lib/diagnostics.ts`** — o motor de cálculo: MTBF, MTTR, Disponibilidade, criticidade, e a lógica que decide se um problema precisa de RCA, plano preventivo, ou só monitoramento.
- **`lib/types.ts`** — os limiares padrão (outlier, metas de semáforo) ficam em `DEFAULT_THRESHOLDS`.

Depois de editar, é só salvar e rodar `npm run dev` de novo (ou fazer `git push` se já estiver publicado no Vercel).

---

## 6. Estrutura do projeto

```
ph-data-scanning/
├── app/
│   ├── layout.tsx        - layout raiz, fontes
│   ├── page.tsx          - página principal (upload + painel)
│   └── globals.css       - estilos globais
├── components/           - peças visuais (gauge, gráficos, tabelas)
├── lib/
│   ├── types.ts          - tipos e limiares padrão
│   ├── parser.ts         - leitura do arquivo .xlsx/.csv
│   ├── classification.ts - mapa de sistemas e catálogo de problemas
│   └── diagnostics.ts    - motor de cálculo do diagnóstico
├── package.json
└── README.md             - este arquivo
```

---

## 7. Limitações honestas desta versão

- **Persistência é só local**: os dados ficam salvos no navegador de quem está usando (localStorage), não numa nuvem compartilhada — se você usar em outro computador ou limpar os dados do navegador, precisa importar de novo.
- **Sem login/múltiplos usuários**: qualquer pessoa com o link consegue usar a ferramenta (mas os dados de cada um ficam só no navegador dela — não são compartilhados entre pessoas).
- **Sem integração direta com SAP**: você precisa exportar manualmente e importar aqui. Uma integração direta (via API do SAP) é possível no futuro, mas é um projeto à parte, maior.
- **OEE completo** (Disponibilidade × Performance × Qualidade) só é calculado se, no futuro, você adicionar dados de produção (quantidade produzida, refugo) — hoje a ferramenta calcula Disponibilidade/MTBF/MTTR a partir só de dados de manutenção.
