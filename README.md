# Prova Final — Central de Eventos (E1–E9)

Você recebe este **esqueleto já configurado** (Express + EJS + middleware de erros +
layout + autograder). Seu trabalho é **modelar o banco** (Prisma) e **preencher os módulos
marcados com `TODO`**: uma **API JSON** com o relacionamento **1-N** (Local → Evento) e uma
**tela** que lista os eventos com o nome do local. O **bônus** é o **N-N** (Participante ⇄
Evento via Inscrição).

## Primeiros passos

```bash
npm install
cp .env.example .env
# 1) modele prisma/schema.prisma (Local, Evento e o 1-N)
npx prisma migrate dev --name init
npm run dev                     # http://localhost:3000/eventos
```

> O servidor **sobe** desde o início; as rotas passam a funcionar conforme você as implementa.
> **Comece pelo schema + migração** — sem o banco, nada responde.

## Onde trabalhar (procure os `TODO`)

- `prisma/schema.prisma` — modele Local/Evento (e, no bônus, Participante/Inscricao).
- `src/repositories/*.prisma.js` — acesso ao banco (Prisma).
- `src/services/*.service.js` — regras (local existe? e-mail único? tem vaga?).
- `src/middlewares/validacao.middleware.js` — validação de entrada (400).
- `src/controllers/*.controller.js` — resposta JSON e a tela `/eventos`.
- `src/routes/index.js` — composition root + rotas.

## Autocorreção

Com o servidor no ar, em outro terminal:

```bash
BASE_URL=http://localhost:3000 node autograder/check.mjs
```

Mostra sua nota (núcleo 80 + bônus 20). Rode quantas vezes quiser.
