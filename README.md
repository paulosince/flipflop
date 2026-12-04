# Flip Flop · protótipo V0

Feed mobile-first de conhecimento, ideias e sons, em JavaScript vanilla com módulos ES. O card vira para mostrar contexto e procedência; o botão **flop** abre um bloquinho de anotações.

## Identidade e navegação

- Fundo de papel quente (`#FFF8EE`) com acentos em cobalto, goiaba, pistache e lavanda.
- **Flips** reúnem posts com saldo positivo de votos.
- **Flops** reúnem posts com saldo negativo. Guardados e notas ficam acessíveis pelo perfil.
- A navegação principal tem Home, Amigos, Flips, Flops e Mensagens. Amigos e Mensagens ainda são áreas iniciais; a prioridade da V1 é a curadoria do conteúdo.

## Rodar localmente

```bash
npm ci
npm run dev
```

Abra `http://localhost:5173`. O build de produção usa `/flipflop/` como base para o GitHub Pages. Copie `.env.example` para `.env.local`; não versione `.env.local`. O Google OAuth está usando credenciais compartilhadas de desenvolvimento do Neon. Para uso real em produção, configure um OAuth Client próprio no Google Cloud e atualize o provedor no Neon.

## Neon

- Projeto isolado: `flip-flop-v0` (`aws-us-east-2`), separado do Viaggio.
- Neon Auth / Better Auth provisionado na branch `main`, com Google disponível para desenvolvimento.
- `database/migrations/0001_initial.sql` define o modelo Postgres para conteúdo, slides, perfil, guardados, reações, notas e coleções.
- O primeiro card de áudio está semeado no banco com URL de origem, informação de direitos e atribuição.

O workflow em `.github/workflows/pages.yml` publica a pasta `dist` no GitHub Pages após cada push em `main`. A URL esperada é `https://paulosince.github.io/flipflop/`. A interface de login usa `@neon/auth`. Os votos de visitantes ficam no navegador. Os votos de contas autenticadas e os envios privados de posts usam a Neon Data API e as funções de 0002_social.sql e 0003_votes.sql. Guardados e notas permanecem locais. O navegador nunca deve receber `DATABASE_URL`.

## Conteúdo de áudio

As quatro trilhas instrumentais da edição de 3 de dezembro de 2026 foram sintetizadas para o Flip Flop. As composições e gravações estão sob CC0 1.0. Os créditos acompanham as faixas em [public/music/CC0.txt](public/music/CC0.txt).

### Teste fechado

O GitHub Pages entrega somente um aviso enquanto `.github/pages-hold/index.html`
existir. A publicação da aplicação não é retomada por commits normais. Para
retomar, remova o diretório `.github/pages-hold/` somente após aprovação explícita
de abertura ao público. O código e os dados não são alterados por essa pausa.

No Mac, rode `npm ci` e `npm run dev -- --host 0.0.0.0` em uma rede Wi-Fi de
confiança e, no iPhone conectado à mesma rede, abra o endereço **Network** exibido
pelo Vite. A ficha de teste Apple Music/Spotify abre com `?musica=beautiful-things`.
Não exponha essa porta na internet; use o servidor só durante a sessão de teste.
