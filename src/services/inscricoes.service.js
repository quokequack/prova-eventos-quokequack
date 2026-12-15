import { AppError } from '../utils/appError.js';
// BÔNUS — SERVIÇO de Inscricao (N-N). Regras ao inscrever:
//   - participante e evento precisam EXISTIR (404);
//   - não pode haver inscrição DUPLICADA do mesmo par (409);
//   - o evento não pode exceder o número de `vagas` (422).
// Métodos: inscrever({ participanteId, eventoId }), listarPorEvento(eventoId).
export class InscricoesService {
  constructor(repo, participantesRepo, eventosRepo) {
    this.repo = repo; this.participantesRepo = participantesRepo; this.eventosRepo = eventosRepo;
  }
  // TODO: implemente os métodos com as regras acima.
}
