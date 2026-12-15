// Validação de ENTRADA (formato/obrigatoriedade). Em caso de erro, responda
// `res.status(400).json({ erros: [...] })` e NÃO chame next().
//
// Núcleo:
//   validarLocal  — nome e cidade obrigatórios.
//   validarEvento — titulo obrigatório; data no formato AAAA-MM-DD; vagas inteiro > 0;
//                   localId inteiro válido.
// Bônus:
//   validarParticipante — nome obrigatório; email com formato válido.
//   validarInscricao    — participanteId e eventoId inteiros válidos.

export function validarLocal(req, res, next) {
  // TODO: validar req.body.{nome, cidade}
  next();
}

export function validarEvento(req, res, next) {
  // TODO: validar req.body.{titulo, data, vagas, localId}
  next();
}

// ── BÔNUS ──
export function validarParticipante(req, res, next) {
  // TODO: validar req.body.{nome, email}
  next();
}

export function validarInscricao(req, res, next) {
  // TODO: validar req.body.{participanteId, eventoId}
  next();
}
