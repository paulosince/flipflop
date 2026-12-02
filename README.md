# Flip Flop · protótipo V0

Feed mobile-first de conhecimento, ideias e sons, em JavaScript vanilla com módulos ES. O card vira para mostrar contexto e procedência; o botão **flop** abre um bloquinho de anotações.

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

O workflow em `.github/workflows/pages.yml` publica a pasta `dist` no GitHub Pages após cada push em `main`. A URL esperada é `https://paulosince.github.io/flipflop/`. A interface de login usa `@neon/auth`. Nesta etapa, likes, guardados e notas da interface ainda persistem apenas no `localStorage`; a sincronização autenticada com Postgres depende da API server-side, próxima etapa. O navegador nunca deve receber `DATABASE_URL`.

## Conteúdo de áudio

A Sonata ao Luar usa o arquivo [Moonlight Sonata.ogg no Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Moonlight_Sonata.ogg). A página informa que o áudio OGG foi convertido de MIDI, atribui a fonte a uma edição de 1908 e marca o arquivo como domínio público. É uma versão MIDI sintetizada, não uma gravação acústica.
