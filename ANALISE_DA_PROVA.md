# Guia para entender e concluir a prova de PWeb

Este documento explica o que você precisa fazer, sem alterar a aplicação. A análise considera o `README.md`, os comentários dos arquivos e o `autograder/check.mjs` presentes no projeto. Não há um enunciado separado aqui; portanto, essas são as referências disponíveis para os requisitos.

## 1. Por que aparece “rota não encontrada”?

O problema principal está em `src/routes/index.js`, nas linhas 37 a 41. Você registrou os caminhos como `"api/locais"` e `"api/eventos"`, sem a barra inicial.

No Express, declare esses caminhos como `"/api/locais"` e `"/api/eventos"`, tanto nos `GET` quanto nos `POST`. O `app.use('/', criarRotas())` em `src/app.js` não corrige a barra ausente nas declarações do router.

Quando você pede `/api/locais`, nenhuma dessas rotas corresponde à requisição. Ela continua até `naoEncontrado`, em `src/middlewares/erros.middleware.js`, que devolve o status `404` e a mensagem `rota não encontrada: /api/locais`.

O fluxo atual é:

```text
Requisição → nenhuma rota corresponde → naoEncontrado → 404
```

Há outros caminhos ausentes:

| Requisição | O que você precisa implementar |
|---|---|
| `GET /` | Redirecionar para `/eventos`. |
| `GET /eventos` | Chamar o controller que renderiza a tela de eventos. |
| `POST /api/participantes` | Registrar a rota e o middleware do bônus. |
| `POST /api/inscricoes` | Registrar a rota e o middleware do bônus. |
| `GET /api/eventos/:id/participantes` | Registrar a listagem do bônus. |

A tela `/eventos` também depende do método `pagina` do `EventosController`, que ainda não existe. Você precisa buscar os eventos e renderizar `eventos/index`, passando `{ titulo, eventos }`.

Lembre que uma rota depende do **método HTTP e do caminho**. Digitar uma URL no navegador faz um `GET`; para testar criação, envie um `POST` com JSON e o cabeçalho `Content-Type: application/json`.

O `GET /api/health` já está registrado diretamente em `src/app.js`. Ele serve para verificar se o servidor responde, mas não comprova que o banco ou as demais rotas funcionam.

## 2. O que está quebrando nas validações atuais?

O arquivo é `src/middlewares/validacao.middleware.js`.

### A lista de erros não foi declarada

Nas duas validações do núcleo, você escreveu `erros = []`. Declare essa variável dentro de cada função, com `const erros = []`.

O projeto usa módulos ES (`"type": "module"` no `package.json`), que executam em modo estrito. Atribuir um valor a uma variável não declarada gera `ReferenceError`.

Ao executar isoladamente os dois middlewares com corpos válidos, o resultado foi:

```text
validarLocal: ReferenceError: erros is not defined
validarEvento: ReferenceError: erros is not defined
```

Depois que você ajustar as rotas, esse erro passará a aparecer nos `POST`. Ele impede a resposta de validação `400` e acaba tratado como erro interno `500`.

### `string` precisa de aspas

Na validação de título, aparece `typeof titulo !== string`. O resultado de `typeof` é um texto; compare com `"string"`. Sem aspas, JavaScript tenta ler uma variável chamada `string`, que não existe.

### A verificação de vagas usa outra variável

Você escreveu `preco <= 0`, mas o campo dessa prova é `vagas`. Além de trocar a variável, verifique se o valor é inteiro: apenas `typeof vagas === "number"` também aceita `1.5`.

### Verificar apenas o tipo ou usar `!valor` é insuficiente

- `typeof nome === "string"` aceita `""` e `"   "`.
- `!localId` não rejeita `-1`, `1.5` ou `"abc"`.
- Uma data ser texto não garante o formato `AAAA-MM-DD`.

Você precisa combinar as verificações conforme cada campo.

## 3. Como estruturar cada middleware

Siga esta sequência em cada função:

1. Leia os campos de `req.body ?? {}`. Esse fallback permite tratar a ausência do corpo sem falhar na desestruturação.
2. Declare uma lista local de erros, inicialmente vazia.
3. Verifique cada campo e acrescente mensagens à lista.
4. Se houver erros, retorne `res.status(400).json({ erros })`.
5. Se não houver erros, chame `next()` uma vez.

O `return` na resposta de erro impede que a função continue até o controller. Caso contrário, uma entrada inválida pode chegar à gravação ou provocar duas tentativas de resposta.

Exemplo do formato esperado da resposta:

```json
{
  "erros": [
    "nome é obrigatório",
    "cidade é obrigatória"
  ]
}
```

Nos `POST`, a ordem deve ser: **caminho da rota → middleware de validação → controller**. Nas duas rotas do núcleo, você já colocou os middlewares nessa ordem; precisa ajustar os caminhos e as verificações.

### `validarLocal`: nome e cidade

Para cada campo, exija uma string que contenha algum caractere além de espaços. Um exemplo de condição que identifica um nome inválido é:

```js
typeof nome !== "string" || nome.trim().length === 0
```

O `||` evita executar `trim()` quando o valor não é string. Aplique o mesmo raciocínio à cidade.

Isso rejeita campos ausentes, `null`, números, texto vazio e texto composto apenas por espaços. O Prisma declarar um campo como `String` obrigatório não impede que ele receba uma string vazia; essa verificação pertence à entrada da aplicação.

### `validarEvento`: título, data, vagas e localId

| Campo | Verificação a implementar | Exemplos inválidos |
|---|---|---|
| `titulo` | String não vazia após `trim()`. | Ausente, `""`, `"   "`, `123`. |
| `data` | String no formato `AAAA-MM-DD`. | `"01/07/2026"`, `"2026-7-1"`, número. |
| `vagas` | Número inteiro maior que zero. | `0`, `-1`, `1.5`, `"10"`. |
| `localId` | Número inteiro positivo. | `0`, `-1`, `1.5`, `"abc"`. |

Para vagas, use o raciocínio `Number.isInteger(vagas) && vagas > 0`. Para `localId`, use o equivalente com o nome desse campo. Para registrar erros, inverta a condição: o campo é inválido quando não é inteiro **ou** é menor ou igual a zero.

Como esta é uma API JSON, envie números como números: `"vagas": 10`, e não `"vagas": "10"`. Não use `parseInt()` como verificação: ele pode transformar `"10abc"` em `10` e esconder uma entrada inválida.

Para o formato da data, primeiro confira o tipo e depois use uma expressão como:

```js
/^\d{4}-\d{2}-\d{2}$/.test(data)
```

Essa expressão verifica a estrutura, mas aceita datas impossíveis, como `2026-02-31`. Como melhoria de robustez, confira também se ano, mês e dia formam uma data real, comparando os componentes após a conversão; apenas criar um `Date` não basta, pois ele pode ajustar datas impossíveis automaticamente.

O requisito explícito disponível pede o formato. Não acrescente a exigência de data futura: ela não consta nos comentários e o autograder usa `2026-07-01`, independentemente do dia em que você o executar.

### Bônus: `validarParticipante`

Verifique o nome com a mesma regra de texto obrigatório. Para o e-mail, confira se é uma string e se tem um formato básico válido, por exemplo:

```js
/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
```

Essa é uma verificação básica adequada ao exercício; ela não confirma que a caixa de e-mail existe. E-mail repetido é uma regra de negócio, tratada no serviço com `409`, e não um erro de formato `400`.

### Bônus: `validarInscricao`

Verifique `participanteId` e `eventoId` como inteiros positivos. Se qualquer um falhar, responda `400` e não avance.

Se os IDs forem válidos, a existência dos registros será conferida pelo serviço. Um ID `999999` pode estar bem formado e ainda assim não corresponder a nenhum registro.

## 4. Quais regras pertencem aos serviços?

Os middlewares verificam a forma dos dados. Os serviços usam os repositórios para conferir informações do banco e aplicar as regras do exercício.

| Situação | Onde verificar | Status esperado |
|---|---|---|
| Campo obrigatório ausente ou com formato inválido | Middleware de validação | `400` |
| Local de um evento não existe | Serviço de eventos | `404` |
| E-mail já cadastrado, no bônus | Serviço de participantes | `409` |
| Participante ou evento da inscrição não existe | Serviço de inscrições | `404` |
| Inscrição repetida para o mesmo participante e evento | Serviço de inscrições | `409` |
| Evento sem vagas disponíveis | Serviço de inscrições | `422` |

Para esses erros de negócio, use o `AppError` que o projeto já fornece, com mensagem e status. O controller deve encaminhar o erro com `next(erro)` para o middleware de erros.

### Existência do local

No `EventosService`, você já tentou fazer essa consulta, mas precisa ajustar dois pontos:

1. Em `src/routes/index.js`, forneça também o repositório de locais ao construir `EventosService`. O construtor recebe dois argumentos, mas atualmente só recebe o de eventos; por isso, `this.locaisRepo` fica `undefined`.
2. Use o nome real do método: `buscarPorId`. O serviço chama `buscaPorId`, enquanto o repositório declara `buscarPorId`.

Consulte o local antes de criar o evento. Se a busca não retornar um registro, lance o erro `404`; se retornar, prossiga para a criação.

O `404` de “local inexistente” tem uma causa diferente do `404` de “rota não encontrada”: no primeiro, a rota foi encontrada e a aplicação consultou o banco; no segundo, nenhum handler correspondeu à requisição.

### Regras do bônus

Para participantes, implemente a busca por e-mail e rejeite duplicatas com `409`. No schema, declare também o e-mail como único.

Para inscrições, implemente a sequência:

1. Buscar participante e evento; se algum não existir, retornar `404`.
2. Buscar uma inscrição com o mesmo par de IDs; se já existir, retornar `409`.
3. Contar as inscrições do evento; se a quantidade for maior ou igual a `vagas`, retornar `422`.
4. Criar a inscrição quando todas as verificações passarem.

A ordem entre duplicidade e lotação importa: o autograder tenta repetir uma inscrição quando o evento já está cheio e espera `409` para a duplicata.

Modele `Participante` e `Inscricao`, que ainda estão ausentes, e imponha a unicidade do par participante/evento no banco. Complete os repositórios, serviços, controllers e a montagem dessas dependências nas rotas; os middlewares sozinhos não implementam o bônus.

## 5. Outros bloqueios que você encontrará depois

Estes pontos também precisam ser resolvidos para testar o fluxo completo. Eles não são a causa inicial da mensagem de rota ausente.

| Arquivo | Problema atual | O que fazer |
|---|---|---|
| `src/repositories/eventos.repository.prisma.js`, método `listarTodos` | Usa `.includes("local")` no array retornado. Isso produz um booleano, não carrega o relacionamento. | Solicitar o relacionamento na consulta do Prisma, com a opção `include: { local: true }`, e retornar a lista de eventos. |
| Mesmo arquivo, método `criar` | Chama `prisma.local.create`. | Criar o registro no model de evento. |
| `prisma/schema.prisma` e criação de evento | O banco usa `idLocal`, enquanto a API recebe `localId`. | Manter o contrato externo `localId` e mapear para `idLocal` no repositório, ou padronizar o schema e a relação para `localId`, criando uma nova migração. |
| `src/controllers/locais.controller.js` e `src/controllers/eventos.controller.js`, métodos de listagem | Usam `next(e)` no `catch`, mas não recebem `next`. | Incluir o terceiro parâmetro para encaminhar falhas ao middleware de erros. |
| `src/controllers/eventos.controller.js` | Falta o método `pagina`. | Implementar a busca e a renderização da tela, e ligar o método ao `GET /eventos`. |

As verificações de nome de local e título de evento repetidos foram adicionadas por você, mas não aparecem como exigências nas referências disponíveis. Priorize primeiro as regras expressamente pedidas.

## 6. Ordem sugerida para você trabalhar

1. Ajustar os quatro caminhos da API e registrar as duas rotas de navegação (`/` e `/eventos`).
2. Declarar as listas de erros, colocar aspas em `"string"` e substituir a referência a `preco`.
3. Completar as verificações de texto, data e inteiros nos middlewares do núcleo.
4. Ajustar a injeção do repositório de locais e o nome `buscarPorId`.
5. Ajustar a criação e a listagem de eventos no repositório, incluindo o relacionamento e o mapeamento da chave estrangeira.
6. Completar o controller da tela e o encaminhamento de erros nas listagens.
7. Verificar o núcleo com requisições e depois executar o autograder.
8. Com o núcleo funcionando, implementar o bônus.

## 7. Como conferir se você acertou

Teste cada entrada inválida alterando um campo por vez e mantendo os demais válidos. Isso permite saber qual verificação realmente produziu o resultado.

| Teste | Resultado esperado |
|---|---|
| Criar local com nome e cidade válidos | `201`, objeto com ID e presença na listagem. |
| Criar local sem cidade, com cidade vazia ou só espaços | `400` com lista de erros. |
| Criar evento válido em local existente | `201`. |
| Criar evento com `vagas` igual a `0`, negativo ou fracionário | `400`. |
| Criar evento com título vazio, data fora do formato ou ID malformado | `400`. |
| Criar evento com `localId` inteiro positivo inexistente | `404` informando que o local não existe. |
| Listar eventos na API | `200`, array com `local.nome` em cada evento relacionado. |
| Abrir `/eventos` | `200`, HTML com o título do evento e o nome do local. |

Com dependências instaladas, `.env` configurado, migrações aplicadas e o servidor em execução, use o comando indicado pelo projeto:

```bash
BASE_URL=http://localhost:3000 node autograder/check.mjs
```

O autograder cria registros no banco configurado; execute em um banco de desenvolvimento. Ele não cobre todas as entradas inválidas citadas aqui, então confira também os casos de strings vazias e números fracionários.

Há uma divergência na descrição da pontuação: o README fala em núcleo de 80 pontos, mas o script soma 50 de núcleo e 20 de bônus. Use o script para identificar os cenários que passam; essas referências não permitem reconstruir sua nota final nem a avaliação manual do professor.

### O que foi verificado nesta análise

Na análise inicial, foi feita a leitura do código e do autograder, além da execução isolada dos dois middlewares do núcleo para confirmar o `ReferenceError`. Na complementação deste guia, a implementação de referência também foi executada em uma cópia temporária, como descrito na seção 11. Nenhum arquivo da aplicação original foi corrigido.

## 8. Todos os cenários pontuados pelo autograder

O script faz 13 verificações, somando **70 pontos: 50 do núcleo e 20 do bônus**. A tabela relaciona cada verificação à implementação apresentada na próxima seção.

| Nº | Pontos | O que o teste confere | Como atender |
|---|---:|---|---|
| 1 | 7 | `POST /api/locais` responde `201`, retorna um ID e o local aparece no `GET /api/locais` com o mesmo ID e nome. | Validar a entrada, usar `prisma.local.create`, retornar o objeto criado e listar com `findMany`. |
| 2 | 6 | `POST /api/locais` sem cidade responde `400`. | Rejeitar cidade ausente no middleware, antes de chamar o controller. |
| 3 | 7 | `POST /api/eventos` válido responde `201` com ID. | Conferir o local e criar em `prisma.evento`, mapeando `localId` da API para `idLocal` do banco. |
| 4 | 6 | `POST /api/eventos` com `vagas: 0` responde `400`. | Exigir vagas inteiras e positivas. O teste envia zero; a regra também rejeita negativos e frações. |
| 5 | 8 | `POST /api/eventos` com `localId: 999999` responde `404`. | Buscar o local e lançar `AppError` com status `404` se ele não existir. |
| 6 | 8 | `GET /api/eventos` responde `200` e o evento criado contém `local.nome` igual ao nome cadastrado. | Buscar eventos com `include: { local: true }`. |
| 7 | 8 | `GET /eventos` responde `200` e seu HTML contém o título do evento criado e o nome do local. | Renderizar a view existente com os eventos e seus locais. |
| 8 | 3 | `POST /api/participantes` responde `201` com ID. | Validar nome/e-mail, persistir o participante e devolver o objeto. |
| 9 | 3 | Um segundo participante com o mesmo e-mail recebe `409`. | Buscar o e-mail no serviço e manter `@unique` no schema. |
| 10 | 4 | `POST /api/inscricoes` com participante e evento existentes responde `201`. | Conferir existência, duplicidade e capacidade; depois criar a inscrição. |
| 11 | 4 | Repetir a mesma inscrição responde `409`. | Verificar o par de IDs antes da capacidade e impor `@@unique` no banco. |
| 12 | 4 | Outro participante tentando entrar no evento de uma vaga já ocupada recebe `422`. | Contar inscrições e comparar com `evento.vagas` antes de criar. |
| 13 | 2 | `GET /api/eventos/:id/participantes` responde `200` com um array contendo pelo menos um item. | Buscar inscrições do evento com seus participantes e retornar a lista de participantes. |

O evento criado no teste 3 tem apenas uma vaga. O teste 10 a ocupa, o 11 tenta repetir a inscrição e o 12 tenta inscrever outra pessoa. Por isso, a sequência das regras afeta o resultado.

O script também cria um segundo participante como preparação para o teste 12; essa criação não é um item pontuado separado. As rotas `/` e `/api/health` não recebem pontos diretamente nesse script.

## 9. Como ficaria uma implementação completa

Os blocos abaixo são uma referência de estudo: mostram o conteúdo completo de cada arquivo indicado. **Eles estão apenas neste Markdown; não foram aplicados aos arquivos da aplicação.** Leia as explicações e compare com sua tentativa.

Para aproveitar sua modelagem e a migração já existente, esta versão mantém **`idLocal` no banco**. A API continua recebendo **`localId`**, como pede o exercício. A tradução acontece exclusivamente no repositório de eventos. A resposta do Prisma terá `idLocal`; o autograder não exige o campo `localId` na resposta, mas exige o objeto `local` na listagem.

### 9.1. `prisma/schema.prisma`

O relacionamento 1-N é o que você já modelou. O bônus acrescenta participante e inscrição; cada inscrição possui duas chaves estrangeiras. A restrição composta impede que o mesmo participante se inscreva duas vezes no mesmo evento.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Local {
  id      Int      @id @default(autoincrement())
  nome    String
  cidade  String
  eventos Evento[]
}

model Evento {
  id         Int         @id @default(autoincrement())
  titulo     String
  data       String
  vagas      Int
  idLocal    Int
  local      Local       @relation(fields: [idLocal], references: [id])
  inscricoes Inscricao[]
}

model Participante {
  id         Int         @id @default(autoincrement())
  nome       String
  email      String      @unique
  inscricoes Inscricao[]
}

model Inscricao {
  id             Int          @id @default(autoincrement())
  participanteId Int
  eventoId       Int
  participante   Participante @relation(fields: [participanteId], references: [id])
  evento         Evento       @relation(fields: [eventoId], references: [id])

  @@unique([participanteId, eventoId])
}
```

### 9.2. `src/middlewares/validacao.middleware.js`

Cada middleware acumula os erros e encerra a requisição com `400` se encontrar algum. A função de data também rejeita dias impossíveis, sem exigir que a data seja futura.

```js
const textoObrigatorio = (valor) =>
  typeof valor === 'string' && valor.trim().length > 0;

const inteiroPositivo = (valor) =>
  Number.isInteger(valor) && valor > 0;

function dataValida(valor) {
  if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return false;
  }

  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(`${valor}T00:00:00.000Z`);

  return !Number.isNaN(data.getTime())
    && data.getUTCFullYear() === ano
    && data.getUTCMonth() + 1 === mes
    && data.getUTCDate() === dia;
}

export function validarLocal(req, res, next) {
  const { nome, cidade } = req.body ?? {};
  const erros = [];

  if (!textoObrigatorio(nome)) erros.push('nome é obrigatório');
  if (!textoObrigatorio(cidade)) erros.push('cidade é obrigatória');

  if (erros.length) return res.status(400).json({ erros });
  return next();
}

export function validarEvento(req, res, next) {
  const { titulo, data, vagas, localId } = req.body ?? {};
  const erros = [];

  if (!textoObrigatorio(titulo)) erros.push('título é obrigatório');
  if (!dataValida(data)) erros.push('data deve ser válida no formato AAAA-MM-DD');
  if (!inteiroPositivo(vagas)) erros.push('vagas deve ser um inteiro maior que zero');
  if (!inteiroPositivo(localId)) erros.push('localId deve ser um inteiro positivo');

  if (erros.length) return res.status(400).json({ erros });
  return next();
}

export function validarParticipante(req, res, next) {
  const { nome, email } = req.body ?? {};
  const erros = [];

  if (!textoObrigatorio(nome)) erros.push('nome é obrigatório');
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erros.push('email deve ter um formato válido');
  }

  if (erros.length) return res.status(400).json({ erros });
  return next();
}

export function validarInscricao(req, res, next) {
  const { participanteId, eventoId } = req.body ?? {};
  const erros = [];

  if (!inteiroPositivo(participanteId)) {
    erros.push('participanteId deve ser um inteiro positivo');
  }
  if (!inteiroPositivo(eventoId)) {
    erros.push('eventoId deve ser um inteiro positivo');
  }

  if (erros.length) return res.status(400).json({ erros });
  return next();
}
```

### 9.3. `src/repositories/locais.repository.prisma.js`

`create` retorna o registro persistido, incluindo o ID gerado. O mesmo registro precisa aparecer em `findMany` para atender ao teste 1.

```js
import { prisma } from '../config/database.js';

export class LocaisRepositoryPrisma {
  async listarTodos() {
    return prisma.local.findMany({ orderBy: { id: 'asc' } });
  }

  async buscarPorId(id) {
    return prisma.local.findUnique({ where: { id } });
  }

  async criar({ nome, cidade }) {
    return prisma.local.create({ data: { nome, cidade } });
  }
}
```

### 9.4. `src/repositories/eventos.repository.prisma.js`

O `include` pertence à consulta do Prisma. Na criação, a desestruturação seleciona os campos esperados e o repositório converte `localId` para `idLocal`.

```js
import { prisma } from '../config/database.js';

export class EventosRepositoryPrisma {
  async listarTodos() {
    return prisma.evento.findMany({
      include: { local: true },
      orderBy: { id: 'asc' },
    });
  }

  async buscarPorId(id) {
    return prisma.evento.findUnique({ where: { id } });
  }

  async criar({ titulo, data, vagas, localId }) {
    return prisma.evento.create({
      data: { titulo, data, vagas, idLocal: localId },
    });
  }
}
```

### 9.5. `src/repositories/participantes.repository.prisma.js`

Como `email` tem `@unique`, ele pode ser usado em `findUnique`.

```js
import { prisma } from '../config/database.js';

export class ParticipantesRepositoryPrisma {
  async buscarPorId(id) {
    return prisma.participante.findUnique({ where: { id } });
  }

  async buscarPorEmail(email) {
    return prisma.participante.findUnique({ where: { email } });
  }

  async criar({ nome, email }) {
    return prisma.participante.create({ data: { nome, email } });
  }
}
```

### 9.6. `src/repositories/inscricoes.repository.prisma.js`

O nome `participanteId_eventoId` da busca composta é gerado pelo Prisma a partir de `@@unique([participanteId, eventoId])`. Para a listagem, carregue também os dados do participante.

```js
import { prisma } from '../config/database.js';

export class InscricoesRepositoryPrisma {
  async buscarPorParticipanteEvento(participanteId, eventoId) {
    return prisma.inscricao.findUnique({
      where: {
        participanteId_eventoId: { participanteId, eventoId },
      },
    });
  }

  async contarPorEvento(eventoId) {
    return prisma.inscricao.count({ where: { eventoId } });
  }

  async listarPorEvento(eventoId) {
    return prisma.inscricao.findMany({
      where: { eventoId },
      include: { participante: true },
      orderBy: { id: 'asc' },
    });
  }

  async criar({ participanteId, eventoId }) {
    return prisma.inscricao.create({ data: { participanteId, eventoId } });
  }
}
```

### 9.7. `src/services/locais.service.js`

O exercício não exige nome de local único. Nesta referência, o serviço apenas encaminha a criação e a listagem, selecionando os campos que serão persistidos.

```js
export class LocaisService {
  constructor(repo) {
    this.repo = repo;
  }

  async listar() {
    return this.repo.listarTodos();
  }

  async criar({ nome, cidade }) {
    return this.repo.criar({ nome: nome.trim(), cidade: cidade.trim() });
  }
}
```

### 9.8. `src/services/eventos.service.js`

A existência do local é uma regra de negócio. O serviço recebe os dois repositórios, consulta o local e só então cria o evento. Esta referência também não impõe título único, pois esse requisito não aparece nas referências disponíveis.

```js
import { AppError } from '../utils/appError.js';

export class EventosService {
  constructor(repo, locaisRepo) {
    this.repo = repo;
    this.locaisRepo = locaisRepo;
  }

  async listar() {
    return this.repo.listarTodos();
  }

  async buscarPorId(id) {
    const evento = await this.repo.buscarPorId(id);
    if (!evento) throw new AppError('Evento inexistente', 404);
    return evento;
  }

  async criar({ titulo, data, vagas, localId }) {
    const local = await this.locaisRepo.buscarPorId(localId);
    if (!local) throw new AppError('Local inexistente', 404);

    return this.repo.criar({ titulo: titulo.trim(), data, vagas, localId });
  }
}
```

### 9.9. `src/services/participantes.service.js`

A busca identifica o e-mail já cadastrado. O tratamento de `P2002`, código de violação de unicidade do Prisma, também traduz uma duplicata detectada pelo banco para `409`.

```js
import { AppError } from '../utils/appError.js';

export class ParticipantesService {
  constructor(repo) {
    this.repo = repo;
  }

  async criar({ nome, email }) {
    const existente = await this.repo.buscarPorEmail(email);
    if (existente) throw new AppError('E-mail já cadastrado', 409);

    try {
      return await this.repo.criar({ nome: nome.trim(), email });
    } catch (erro) {
      if (erro.code === 'P2002') {
        throw new AppError('E-mail já cadastrado', 409);
      }
      throw erro;
    }
  }
}
```

### 9.10. `src/services/inscricoes.service.js`

Observe a ordem: existência → duplicidade → capacidade → criação. Para a listagem, converta as inscrições em um array de participantes; um evento existente sem inscrições retorna `[]`.

```js
import { AppError } from '../utils/appError.js';

export class InscricoesService {
  constructor(repo, participantesRepo, eventosRepo) {
    this.repo = repo;
    this.participantesRepo = participantesRepo;
    this.eventosRepo = eventosRepo;
  }

  async inscrever({ participanteId, eventoId }) {
    const participante = await this.participantesRepo.buscarPorId(participanteId);
    if (!participante) throw new AppError('Participante inexistente', 404);

    const evento = await this.eventosRepo.buscarPorId(eventoId);
    if (!evento) throw new AppError('Evento inexistente', 404);

    const existente = await this.repo.buscarPorParticipanteEvento(
      participanteId,
      eventoId,
    );
    if (existente) throw new AppError('Inscrição já existente', 409);

    const quantidade = await this.repo.contarPorEvento(eventoId);
    if (quantidade >= evento.vagas) {
      throw new AppError('Evento sem vagas disponíveis', 422);
    }

    try {
      return await this.repo.criar({ participanteId, eventoId });
    } catch (erro) {
      if (erro.code === 'P2002') {
        throw new AppError('Inscrição já existente', 409);
      }
      throw erro;
    }
  }

  async listarPorEvento(eventoId) {
    const evento = await this.eventosRepo.buscarPorId(eventoId);
    if (!evento) throw new AppError('Evento inexistente', 404);

    const inscricoes = await this.repo.listarPorEvento(eventoId);
    return inscricoes.map((inscricao) => inscricao.participante);
  }
}
```

Essa implementação cobre o fluxo sequencial avaliado pelo autograder. Para garantir capacidade também com inscrições simultâneas, seria necessário tornar a contagem e a criação uma operação atômica no banco, usando uma transação com isolamento adequado e tratamento de conflitos. A restrição de unicidade já protege o par de IDs, mas sozinha não protege a capacidade.

### 9.11. `src/controllers/locais.controller.js`

Os controllers recebem a requisição, chamam o serviço e escolhem a resposta HTTP. Os métodos abaixo usam arrow functions, preservando `this` ao serem passados para o router; não precisam de `bind` adicional.

```js
export class LocaisController {
  constructor(service) {
    this.service = service;
  }

  listar = async (req, res, next) => {
    try {
      const locais = await this.service.listar();
      return res.status(200).json(locais);
    } catch (erro) {
      return next(erro);
    }
  };

  criar = async (req, res, next) => {
    try {
      const local = await this.service.criar(req.body);
      return res.status(201).json(local);
    } catch (erro) {
      return next(erro);
    }
  };
}
```

### 9.12. `src/controllers/eventos.controller.js`

A API retorna JSON; a tela renderiza EJS usando a mesma listagem do serviço, que já carrega o local.

```js
export class EventosController {
  constructor(service) {
    this.service = service;
  }

  listarApi = async (req, res, next) => {
    try {
      const eventos = await this.service.listar();
      return res.status(200).json(eventos);
    } catch (erro) {
      return next(erro);
    }
  };

  criar = async (req, res, next) => {
    try {
      const evento = await this.service.criar(req.body);
      return res.status(201).json(evento);
    } catch (erro) {
      return next(erro);
    }
  };

  pagina = async (req, res, next) => {
    try {
      const eventos = await this.service.listar();
      return res.status(200).render('eventos/index', {
        titulo: 'Eventos',
        eventos,
      });
    } catch (erro) {
      return next(erro);
    }
  };
}
```

### 9.13. `src/controllers/participantes.controller.js`

```js
export class ParticipantesController {
  constructor(service) {
    this.service = service;
  }

  criar = async (req, res, next) => {
    try {
      const participante = await this.service.criar(req.body);
      return res.status(201).json(participante);
    } catch (erro) {
      return next(erro);
    }
  };
}
```

### 9.14. `src/controllers/inscricoes.controller.js`

Os IDs recebidos no JSON são números, mas parâmetros de URL chegam como strings. Por isso, a listagem confere os dígitos e converte `req.params.id` antes de consultar o banco.

```js
export class InscricoesController {
  constructor(service) {
    this.service = service;
  }

  criar = async (req, res, next) => {
    try {
      const inscricao = await this.service.inscrever(req.body);
      return res.status(201).json(inscricao);
    } catch (erro) {
      return next(erro);
    }
  };

  listarPorEvento = async (req, res, next) => {
    const idRecebido = req.params.id;
    const eventoId = Number(idRecebido);

    if (!/^\d+$/.test(idRecebido)
      || !Number.isSafeInteger(eventoId)
      || eventoId <= 0) {
      return res.status(400).json({ erros: ['id do evento deve ser um inteiro positivo'] });
    }

    try {
      const participantes = await this.service.listarPorEvento(eventoId);
      return res.status(200).json(participantes);
    } catch (erro) {
      return next(erro);
    }
  };
}
```

### 9.15. `src/routes/index.js`

Este arquivo monta as dependências e registra os caminhos. A instância de `EventosService` recebe o repositório de locais; a de `InscricoesService` recebe os três repositórios necessários. Todas as rotas começam com `/`.

```js
import { Router } from 'express';

import { LocaisRepositoryPrisma } from '../repositories/locais.repository.prisma.js';
import { EventosRepositoryPrisma } from '../repositories/eventos.repository.prisma.js';
import { ParticipantesRepositoryPrisma } from '../repositories/participantes.repository.prisma.js';
import { InscricoesRepositoryPrisma } from '../repositories/inscricoes.repository.prisma.js';

import { LocaisService } from '../services/locais.service.js';
import { EventosService } from '../services/eventos.service.js';
import { ParticipantesService } from '../services/participantes.service.js';
import { InscricoesService } from '../services/inscricoes.service.js';

import { LocaisController } from '../controllers/locais.controller.js';
import { EventosController } from '../controllers/eventos.controller.js';
import { ParticipantesController } from '../controllers/participantes.controller.js';
import { InscricoesController } from '../controllers/inscricoes.controller.js';

import {
  validarLocal,
  validarEvento,
  validarParticipante,
  validarInscricao,
} from '../middlewares/validacao.middleware.js';

export function criarRotas() {
  const locaisRepo = new LocaisRepositoryPrisma();
  const eventosRepo = new EventosRepositoryPrisma();
  const participantesRepo = new ParticipantesRepositoryPrisma();
  const inscricoesRepo = new InscricoesRepositoryPrisma();

  const locaisService = new LocaisService(locaisRepo);
  const eventosService = new EventosService(eventosRepo, locaisRepo);
  const participantesService = new ParticipantesService(participantesRepo);
  const inscricoesService = new InscricoesService(
    inscricoesRepo,
    participantesRepo,
    eventosRepo,
  );

  const locais = new LocaisController(locaisService);
  const eventos = new EventosController(eventosService);
  const participantes = new ParticipantesController(participantesService);
  const inscricoes = new InscricoesController(inscricoesService);

  const router = Router();

  router.get('/', (req, res) => res.redirect('/eventos'));
  router.get('/eventos', eventos.pagina);

  router.get('/api/locais', locais.listar);
  router.post('/api/locais', validarLocal, locais.criar);

  router.get('/api/eventos', eventos.listarApi);
  router.post('/api/eventos', validarEvento, eventos.criar);

  router.post('/api/participantes', validarParticipante, participantes.criar);
  router.post('/api/inscricoes', validarInscricao, inscricoes.criar);
  router.get('/api/eventos/:id/participantes', inscricoes.listarPorEvento);

  return router;
}
```

### 9.16. `src/views/eventos/index.ejs`

Sua view atual já percorre `eventos` e exibe `e.local.nome`; ela pode ser mantida. Um exemplo completo equivalente é:

```ejs
<h1>Eventos</h1>

<% if (eventos.length === 0) { %>
  <p>Nenhum evento cadastrado.</p>
<% } else { %>
  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Título</th>
        <th>Data</th>
        <th>Vagas</th>
        <th>Local</th>
      </tr>
    </thead>
    <tbody>
      <% eventos.forEach((evento) => { %>
        <tr>
          <td><%= evento.id %></td>
          <td><%= evento.titulo %></td>
          <td><%= evento.data %></td>
          <td><%= evento.vagas %></td>
          <td><%= evento.local.nome %></td>
        </tr>
      <% }); %>
    </tbody>
  </table>
<% } %>
```

Os arquivos `src/app.js`, `src/config/database.js`, `src/utils/appError.js`, `src/middlewares/erros.middleware.js`, o layout e o `server.js` já fornecem a infraestrutura usada por esses exemplos.

## 10. Como executar essa referência quando você for implementar

Os comandos abaixo são para depois de você aplicar os exemplos aos arquivos correspondentes. Eles não fazem o código sair automaticamente deste Markdown.

1. Instale as dependências com `npm ci`.
2. Se ainda não tiver `.env`, copie `.env.example` para `.env` e confira `DATABASE_URL`.
3. Após acrescentar os models do bônus, crie uma **nova** migração com `npx prisma migrate dev --name adicionar_participantes_inscricoes`. Mantenha a migração inicial existente.
4. Gere o cliente com `npx prisma generate`, caso necessário.
5. Inicie o servidor com `npm run dev`.
6. Em outro terminal, execute `BASE_URL=http://localhost:3000 node autograder/check.mjs`.

Se os 13 cenários passarem, o script exibirá `70/70 (100%)`. Isso corresponde à pontuação automática disponível neste repositório; não comprova a nota da avaliação manual.

Os testes dependem uns dos outros: se o local não for criado, vários testes de eventos e inscrições também falharão por falta dos registros de preparação. Corrija primeiro a primeira falha e execute novamente.

## 11. Verificação dos exemplos deste documento

Os 16 blocos de código da seção 9 foram extraídos deste Markdown e aplicados a uma **cópia temporária do projeto**, com banco SQLite separado. Na cópia, foram instaladas as dependências do `package-lock.json`, aplicadas a migração existente e uma nova migração do bônus, e gerado o Prisma Client 5.22.0.

O autograder original foi executado contra essa cópia. **As 13 verificações passaram:**

```text
Núcleo: 50/50
Bônus:  20/20
NOTA (automático): 70/70 (100%)
```

Também foram conferidas a sintaxe dos arquivos JavaScript e 38 entradas dos middlewares: dados válidos, corpo ausente, cidade vazia, vagas e IDs inválidos, e-mails malformados, datas impossíveis e uma data válida em ano bissexto.

O resultado comprova a execução da referência documentada nos cenários verificados. A aplicação original continua com o código que você entregou; **somente este arquivo `.md` foi atualizado no seu projeto**.
