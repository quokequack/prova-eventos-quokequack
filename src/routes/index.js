import { Router } from 'express';
import { LocaisRepositoryPrisma } from '../repositories/locais.repository.prisma.js';
import { LocaisService } from '../services/locais.service.js'
import { LocaisController } from '../controllers/locais.controller.js';
import { EventosRepositoryPrisma } from '../repositories/eventos.repository.prisma.js'
import { EventosService, EventosService } from '../services/eventos.service.js';
import { EventosController } from '../controllers/eventos.controller.js'

import {validarLocal, validarEvento} from '../middlewares/validacao.middleware.js'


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
  const locaisRepository = new LocaisRepositoryPrisma();
  const locaisService = new LocaisService(locaisRepository);
  const locais = new LocaisController(locaisService);

  const eventosRepository = new EventosRepositoryPrisma();
  const eventosService = new EventosService(eventosRepository);
  const eventos = new EventosController(eventosService);

  const router = Router();
  router.get("api/locais", locais.listar);
  router.post("api/locais", validarLocal, locais.criar);

  router.get("api/eventos", eventos.listar);
  router.post("api/eventos", validarEvento, eventos.criar);

  return router;
}
