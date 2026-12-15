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

  const { nome, cidade} = req.body ?? {}
  erros = []
  if(typeof nome !== "string") erros.push('nome é obrigatório')
  if(typeof cidade !== "string") erros.push('cidade é obrigatório')


  if(erros.length) return res.status(400).json({erros})
  next();
}

export function validarEvento(req, res, next) {
    const { titulo, data, vagas, localId} = req.body ?? {}
    erros = []

    if(typeof titulo !== string || !titulo) erros.push('titulo é obrigatório')
    if(typeof data !== "string" || !data){
      erros.push('data é obrigatório')
    }

    if(!vagas){
      erros.push('o número de vagas é obrigatório')
    }

    if(typeof vagas !== "number" || preco <= 0){
      erros.push('vagas deve ser um número e maior que 0!')
    }

    if(!localId){
      erros.push('local é obrigatório!')
    }
    
    if(erros.length) return res.status(400).json({erros})
  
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
