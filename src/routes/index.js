import { Router } from 'express';

// COMPOSITION ROOT + ROTAS. Monte a cadeia (repository -> service -> controller)
// e declare as rotas abaixo. Ligue os middlewares de validação nos POST.
//
// Núcleo (obrigatório):
//   GET  /                              -> redireciona para /eventos
//   GET  /eventos                       -> TELA (SSR): lista eventos com o nome do local
//   GET  /api/locais                    -> 200 json (lista)
//   POST /api/locais                    -> validarLocal  -> 201 json
//   GET  /api/eventos                   -> 200 json (cada evento com o nome do local)
//   POST /api/eventos                   -> validarEvento -> 201 json (404 se o local não existe)
//
// Bônus (N-N):
//   POST /api/participantes             -> validarParticipante -> 201 (409 se e-mail duplicado)
//   POST /api/inscricoes                -> validarInscricao     -> 201 (404/409/422)
//   GET  /api/eventos/:id/participantes -> 200 json (lista)
export function criarRotas() {
  const router = Router();

  // TODO: instanciar repositórios, services e controllers; declarar as rotas acima.

  return router;
}
