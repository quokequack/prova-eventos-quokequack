import { AppError } from '../utils/appError.js';
// BÔNUS — SERVIÇO de Participante. Regra: e-mail ÚNICO (senão 409). Método: criar({ nome, email }).
export class ParticipantesService {
  constructor(repo) { this.repo = repo; }
  // TODO: criar(dados) com a regra de e-mail único.
}
